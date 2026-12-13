// AI Grand Prix gate run: take off beside gate 1 and weave across the map.
// Two views share one simulation clock:
//   - the course view: a slowly swaying 3D camera over the whole map
//   - the FPV view: the drone's own forward camera, banking into turns
// Units are meters; y is up.

type V3 = [number, number, number];
type Context = CanvasRenderingContext2D;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const flat = (v: V3) => norm([v[0], 0, v[2]]);

const ORANGE = '#FF6B1A';
const ORANGE_DIM = '#F2671F';
const PAPER = '#efeee8';
const BLUE = '77,163,255'; // racing line
const BG = '#191d1f';

// ---------- course ----------
const START_PAD: V3 = [-37, 0.12, 20];
const FINISH_PAD: V3 = [80, 0.12, -23];
const START_ABOVE: V3 = [START_PAD[0], 2.4, START_PAD[2]];
// The finish marker is across the map, but the drone holds in the air above it.
const FINISH_ABOVE: V3 = [FINISH_PAD[0], 8.5, FINISH_PAD[2]];

// The ordered gates trace a wide S. Increasing x keeps the direction clear
// from the course camera while z bends south, north, and south again.
const GATE_CENTERS: V3[] = [
  [-34, 2.4, 20],
  [-22, 7.2, 20],
  [-10, 3.4, -4],
  [2, 8.8, -22],
  [14, 4.0, -31],
  [26, 7.6, -21],
  [38, 3.2, 3],
  [50, 8.4, 13],
  [62, 4.1, 3],
  [74, 6.8, -16],
];
export const GATE_COUNT = GATE_CENTERS.length;
const GATE_HALF = 1.5; // outer half-size of the square gate
const GATE_INNER = 0.8; // inner half-size: a thick frame around a tight opening

// Open Catmull-Rom spline: start (above pad) -> gates -> finish (above pad).
const WAYPOINTS: V3[] = [START_ABOVE, ...GATE_CENTERS, FINISH_ABOVE];
const SAMPLES_PER_SEGMENT = 90;
const samples: V3[] = [];
const control = (i: number): V3 => {
  if (i < 0) return sub(scale(WAYPOINTS[0], 2), WAYPOINTS[1]);
  if (i >= WAYPOINTS.length) {
    const n = WAYPOINTS.length - 1;
    return sub(scale(WAYPOINTS[n], 2), WAYPOINTS[n - 1]);
  }
  return WAYPOINTS[i];
};
for (let i = 0; i < WAYPOINTS.length - 1; i += 1) {
  const p0 = control(i - 1);
  const p1 = control(i);
  const p2 = control(i + 1);
  const p3 = control(i + 2);
  for (let j = 0; j < SAMPLES_PER_SEGMENT; j += 1) {
    const t = j / SAMPLES_PER_SEGMENT;
    const t2 = t * t;
    const t3 = t2 * t;
    samples.push([0, 1, 2].map((k) =>
      0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
    ) as V3);
  }
}
samples.push(FINISH_ABOVE);
const cumulative: number[] = [0];
for (let i = 1; i < samples.length; i += 1) {
  const a = samples[i - 1];
  const b = samples[i];
  cumulative.push(cumulative[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
}
const PATH_LEN = cumulative[cumulative.length - 1];

function pointAt(d: number): V3 {
  const x = clamp(d, 0, PATH_LEN);
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= x) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[Math.min(lo + 1, samples.length - 1)];
  const span = cumulative[lo + 1] - cumulative[lo] || 1;
  const t = (x - cumulative[lo]) / span;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const tangentAt = (d: number) => norm(sub(pointAt(Math.min(PATH_LEN, d + 0.4)), pointAt(Math.max(0, d - 0.4))));

// Gates face along the path tangent where the path passes through them.
const GATES = GATE_CENTERS.map((center, index) => {
  const d = cumulative[(index + 1) * SAMPLES_PER_SEGMENT];
  const forward = tangentAt(d);
  const right = norm(cross(forward, [0, 1, 0]));
  return { index, d, center, forward, right };
});
const FORWARD_START = flat(tangentAt(0.5));
const FORWARD_FINISH = flat(tangentAt(PATH_LEN - 0.5));

// ---------- mission timeline ----------
const CRUISE_SPEED = 8.5; // m/s, about 31 km/h
const RAMP = 0.07; // share of the flight spent accelerating (and braking)
const IDLE = 0;
const CLIMB = 2.2;
const FLY = PATH_LEN / (CRUISE_SPEED * (1 - RAMP));
const HOLD = 4;
const T_CLIMB = IDLE;
const T_FLY = T_CLIMB + CLIMB;
const T_LAND = T_FLY + FLY;
const T_REST = T_LAND + HOLD;
export const RUN_SECONDS = T_REST;

// Approach gate 6 with enough distance for the FPV camera to see its corners.
export const STILL_TIME = T_FLY + (GATES[5].d - 5) / CRUISE_SPEED + (FLY * RAMP) / 2;

const smoothstep = (t: number) => t * t * (3 - 2 * t);
function flightDistance(u: number) {
  const x = clamp(u, 0, 1);
  const d = x < RAMP ? (0.5 * x * x) / RAMP
    : x < 1 - RAMP ? RAMP / 2 + (x - RAMP)
      : RAMP / 2 + (1 - 2 * RAMP) + (RAMP / 2 - (0.5 * (1 - x) * (1 - x)) / RAMP);
  return (d / (1 - RAMP)) * PATH_LEN;
}

function flightTimeForDistance(distance: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i += 1) {
    const middle = (low + high) / 2;
    if (flightDistance(middle) < distance) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

// Both the gate position and flightDistance use distance in meters.
const LAST_GATE_TIME = T_FLY + FLY * flightTimeForDistance(GATES[GATE_COUNT - 1].d);
export const LOOP_SECONDS = LAST_GATE_TIME + 0.2;

type Mode = 'idle' | 'climb' | 'fly' | 'land' | 'rest';
function locate(time: number): { mode: Mode; d: number; position: V3 } {
  if (time < T_CLIMB) return { mode: 'idle', d: 0, position: START_PAD };
  if (time < T_FLY) {
    const k = smoothstep((time - T_CLIMB) / CLIMB);
    return { mode: 'climb', d: 0, position: [START_PAD[0], START_PAD[1] + (START_ABOVE[1] - START_PAD[1]) * k, START_PAD[2]] };
  }
  if (time < T_LAND) {
    const d = flightDistance((time - T_FLY) / FLY);
    return { mode: 'fly', d, position: pointAt(d) };
  }
  return { mode: 'rest', d: PATH_LEN, position: FINISH_ABOVE };
}

export function raceFrame(rawTime: number) {
  const time = clamp(rawTime, 0, RUN_SECONDS);
  const { mode, d, position } = locate(time);
  const before = locate(Math.max(0, time - 0.05)).position;
  const after = locate(Math.min(RUN_SECONDS - 0.001, time + 0.05)).position;
  const speed = Math.hypot(after[0] - before[0], after[1] - before[1], after[2] - before[2]) / 0.1;

  const forward = mode === 'fly' ? tangentAt(d) : mode === 'idle' || mode === 'climb' ? FORWARD_START : FORWARD_FINISH;
  let turn = 0;
  if (mode === 'fly') {
    const ahead = tangentAt(d + 2.5);
    turn = Math.atan2(forward[0] * ahead[2] - forward[2] * ahead[0], forward[0] * ahead[0] + forward[2] * ahead[2]);
  }
  const passed = mode === 'fly' || mode === 'rest' ? GATES.filter((g) => g.d <= d + 0.01).length : 0;
  const next = passed < GATE_COUNT ? passed : -1;
  const sinceLast = passed > 0 && mode === 'fly' ? d - GATES[passed - 1].d : Infinity;
  const phase = mode === 'idle' ? 'Ready on start pad'
    : mode === 'climb' ? 'Taking off'
      : mode === 'land' ? 'Holding altitude'
        : mode === 'rest' ? `Finished · ${GATE_COUNT}/${GATE_COUNT} gates · holding altitude`
          : sinceLast < 1.4 ? `Through gate ${passed} of ${GATE_COUNT}`
            : next >= 0 ? `Lining up gate ${next + 1}` : 'Course complete · heading to finish';
  const runTime = clamp(time - T_CLIMB, 0, T_REST - T_CLIMB);
  return { mode, time, runTime, d, position, forward, turn, passed, next, sinceLast, speed, phase, progress: clamp(time / LOOP_SECONDS, 0, 1) };
}
export type RaceFrame = ReturnType<typeof raceFrame>;

// ---------- camera ----------
type Camera = { pos: V3; f: V3; r: V3; u: V3; focal: number; cx: number; cy: number; roll: number };

function makeCamera(pos: V3, target: V3, fovDeg: number, w: number, h: number, roll = 0): Camera {
  const f = norm(sub(target, pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const focal = h / 2 / Math.tan(((fovDeg * Math.PI) / 180) / 2);
  return { pos, f, r, u, focal, cx: w / 2, cy: h / 2, roll };
}

const NEAR = 0.25;
const toCam = (c: Camera, p: V3): V3 => {
  const d = sub(p, c.pos);
  return [dot(d, c.r), dot(d, c.u), dot(d, c.f)];
};
function screen(c: Camera, q: V3): [number, number] {
  let x = (q[0] / q[2]) * c.focal;
  let y = -(q[1] / q[2]) * c.focal;
  if (c.roll) {
    const cos = Math.cos(c.roll);
    const sin = Math.sin(c.roll);
    [x, y] = [x * cos - y * sin, x * sin + y * cos];
  }
  return [c.cx + x, c.cy + y];
}
function project(c: Camera, p: V3): [number, number, number] | null {
  const q = toCam(c, p);
  if (q[2] < NEAR) return null;
  const [x, y] = screen(c, q);
  return [x, y, q[2]];
}
function line3(ctx: Context, c: Camera, a: V3, b: V3) {
  let qa = toCam(c, a);
  let qb = toCam(c, b);
  if (qa[2] < NEAR && qb[2] < NEAR) return;
  if (qa[2] < NEAR || qb[2] < NEAR) {
    const t = (NEAR - qa[2]) / (qb[2] - qa[2]);
    const hit: V3 = [qa[0] + (qb[0] - qa[0]) * t, qa[1] + (qb[1] - qa[1]) * t, NEAR];
    if (qa[2] < NEAR) qa = hit;
    else qb = hit;
  }
  const [x1, y1] = screen(c, qa);
  const [x2, y2] = screen(c, qb);
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}

// ---------- shared drawing ----------
function drawGrid(ctx: Context, c: Camera, radius: number, around: V3, alpha: number) {
  const step = 2;
  const x0 = Math.floor((around[0] - radius) / step) * step;
  const z0 = Math.floor((around[2] - radius) / step) * step;
  ctx.lineWidth = 1;
  for (let x = x0; x <= around[0] + radius; x += step) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,255,255,${x % 10 === 0 ? alpha * 1.8 : alpha})`;
    line3(ctx, c, [x, 0, around[2] - radius], [x, 0, around[2] + radius]);
    ctx.stroke();
  }
  for (let z = z0; z <= around[2] + radius; z += step) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,255,255,${z % 10 === 0 ? alpha * 1.8 : alpha})`;
    line3(ctx, c, [around[0] - radius, 0, z], [around[0] + radius, 0, z]);
    ctx.stroke();
  }
}

type Gate = (typeof GATES)[number];
function gateCorners(g: Gate, half: number): V3[] {
  const up: V3 = [0, 1, 0];
  return [
    add(add(g.center, scale(g.right, -half)), scale(up, half)),
    add(add(g.center, scale(g.right, half)), scale(up, half)),
    add(add(g.center, scale(g.right, half)), scale(up, -half)),
    add(add(g.center, scale(g.right, -half)), scale(up, -half)),
  ];
}

function drawGate(ctx: Context, c: Camera, g: Gate, state: 'next' | 'ahead' | 'passed') {
  const outer = gateCorners(g, GATE_HALF).map((p) => project(c, p));
  const inner = gateCorners(g, GATE_INNER).map((p) => project(c, p));
  const legL = add(g.center, scale(g.right, -GATE_HALF * 0.9));
  const legR = add(g.center, scale(g.right, GATE_HALF * 0.9));
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(239,238,232,0.26)';
  ctx.lineWidth = 1.1;
  line3(ctx, c, [legL[0], g.center[1] - GATE_HALF, legL[2]], [legL[0], 0, legL[2]]);
  line3(ctx, c, [legR[0], g.center[1] - GATE_HALF, legR[2]], [legR[0], 0, legR[2]]);
  ctx.stroke();
  if (outer.some((p) => !p) || inner.some((p) => !p)) return;
  ctx.beginPath();
  outer.forEach((p, i) => (i === 0 ? ctx.moveTo(p![0], p![1]) : ctx.lineTo(p![0], p![1])));
  ctx.closePath();
  inner.forEach((p, i) => (i === 0 ? ctx.moveTo(p![0], p![1]) : ctx.lineTo(p![0], p![1])));
  ctx.closePath();
  ctx.globalAlpha = state === 'next' ? 1 : state === 'ahead' ? 0.9 : 0.45;
  ctx.fillStyle = state === 'next' ? ORANGE : ORANGE_DIM;
  ctx.fill('evenodd');
  ctx.globalAlpha = 1;
}

function gateState(frame: RaceFrame, index: number): 'next' | 'ahead' | 'passed' {
  if (index === frame.next) return 'next';
  return index < frame.passed ? 'passed' : 'ahead';
}

const sortedGates = (c: Camera) => [...GATES].sort((a, b) => toCam(c, b.center)[2] - toCam(c, a.center)[2]);

function drawPad(ctx: Context, cam: Camera, pad: V3, label: string, highlight: boolean) {
  const h = 1.1;
  const corners: V3[] = [
    [pad[0] - h, 0.01, pad[2] - h],
    [pad[0] + h, 0.01, pad[2] - h],
    [pad[0] + h, 0.01, pad[2] + h],
    [pad[0] - h, 0.01, pad[2] + h],
  ];
  ctx.beginPath();
  const color = label === 'FINISH' ? '183,255,37' : '212,175,55';
  ctx.strokeStyle = `rgba(${color},${highlight ? 0.95 : 0.65})`;
  ctx.lineWidth = 1.3;
  corners.forEach((p, i) => line3(ctx, cam, p, corners[(i + 1) % 4]));
  line3(ctx, cam, [pad[0] - h * 0.45, 0.01, pad[2] - h * 0.5], [pad[0] - h * 0.45, 0.01, pad[2] + h * 0.5]);
  line3(ctx, cam, [pad[0] + h * 0.45, 0.01, pad[2] - h * 0.5], [pad[0] + h * 0.45, 0.01, pad[2] + h * 0.5]);
  line3(ctx, cam, [pad[0] - h * 0.45, 0.01, pad[2]], [pad[0] + h * 0.45, 0.01, pad[2]]);
  ctx.stroke();
  const at = project(cam, [pad[0], 0, pad[2] + h + 0.6]);
  if (at) {
    ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = `rgba(${color},${highlight ? 1 : 0.85})`;
    ctx.textAlign = 'center';
    ctx.fillText(label, at[0], at[1] + 12);
    ctx.textAlign = 'left';
  }
}

// ---------- course view ----------
const VIEW_CENTER: V3 = [20, 0, -5];

export function drawCourse(ctx: Context, w: number, h: number, time: number, frame: RaceFrame) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const narrow = w < 520;
  const angle = 1.5 + Math.sin(time * 0.06) * 0.1;
  const radius = narrow ? 115 : 90;
  const pos: V3 = [VIEW_CENTER[0] + Math.cos(angle) * radius, narrow ? 125 : 105, VIEW_CENTER[2] + Math.sin(angle) * radius];
  const cam = makeCamera(pos, [VIEW_CENTER[0], 1.5, VIEW_CENTER[2]], narrow ? 52 : 44, w, h);
  cam.focal = Math.min(cam.focal, w * 0.94);
  cam.cy = h * (narrow ? 0.57 : 0.53);

  drawGrid(ctx, cam, 70, VIEW_CENTER, 0.045);
  drawPad(ctx, cam, START_PAD, 'START', frame.mode === 'idle' || frame.mode === 'climb');
  drawPad(ctx, cam, FINISH_PAD, 'FINISH', frame.mode === 'land' || frame.mode === 'rest');

  // Racing line (blue): climb off the start pad and finish airborne across the map.
  ctx.save();
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle = `rgba(${BLUE},0.65)`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  line3(ctx, cam, START_PAD, START_ABOVE);
  for (let d = 0; d < PATH_LEN; d += 0.5) line3(ctx, cam, pointAt(d), pointAt(d + 0.5));
  line3(ctx, cam, FINISH_ABOVE, FINISH_PAD);
  ctx.stroke();
  ctx.restore();

  // Arrowheads on each leg make the gate order readable at a glance.
  ctx.strokeStyle = 'rgba(119,163,255,0.95)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < GATE_COUNT; i += 1) {
    const before = i === 0 ? 0 : GATES[i - 1].d;
    const at = before + (GATES[i].d - before) * 0.55;
    const tail = project(cam, pointAt(at - 1));
    const tip = project(cam, pointAt(at + 1));
    if (!tail || !tip) continue;
    const heading = Math.atan2(tip[1] - tail[1], tip[0] - tail[0]);
    const size = narrow ? 5 : 7;
    ctx.beginPath();
    ctx.moveTo(tip[0] - Math.cos(heading - 0.65) * size, tip[1] - Math.sin(heading - 0.65) * size);
    ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(tip[0] - Math.cos(heading + 0.65) * size, tip[1] - Math.sin(heading + 0.65) * size);
    ctx.stroke();
  }

  sortedGates(cam).forEach((g) => drawGate(ctx, cam, g, gateState(frame, g.index)));

  // Trail behind the drone.
  if (frame.mode === 'fly') {
    for (let k = 0; k < 30; k += 1) {
      const from = frame.d - k * 0.5;
      if (from <= 0) break;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(212,175,55,${0.9 * (1 - k / 30)})`;
      ctx.lineWidth = 2;
      line3(ctx, cam, pointAt(from), pointAt(Math.max(0, from - 0.5)));
      ctx.stroke();
    }
  }

  drawDrone(ctx, cam, frame);

  ctx.font = `600 ${narrow ? 9 : 10}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  for (const gate of GATES) {
    const label = project(cam, add(gate.center, [0, GATE_HALF, 0]));
    if (!label) continue;
    ctx.fillStyle = gate.index === frame.next ? ORANGE : 'rgba(239,238,232,0.68)';
    ctx.fillText(`${gate.index + 1}`, label[0], label[1] - 8);
  }
  ctx.textAlign = 'left';
}

function drawDrone(ctx: Context, cam: Camera, frame: RaceFrame) {
  const p = project(cam, frame.position);
  const shadow = project(cam, [frame.position[0], 0, frame.position[2]]);
  if (!p) return;
  if (shadow) {
    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = 'rgba(239,238,232,0.25)';
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(shadow[0], shadow[1]);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(shadow[0], shadow[1], 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const nose = project(cam, add(frame.position, scale(frame.forward, 0.8)));
  const heading = nose ? Math.atan2(nose[1] - p[1], nose[0] - p[0]) : 0;
  const size = clamp((cam.focal * 0.55) / p[2], 6, 13);
  ctx.save();
  ctx.translate(p[0], p[1]);
  ctx.rotate(heading);
  ctx.strokeStyle = PAPER;
  for (const a of [Math.PI / 4, -Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4]) {
    const x = Math.cos(a) * size;
    const y = Math.sin(a) * size;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a2f32';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-size * 0.38, -size * 0.24, size * 0.76, size * 0.48);
  ctx.strokeRect(-size * 0.38, -size * 0.24, size * 0.76, size * 0.48);
  ctx.fillStyle = '#D4AF37'; // camera nose
  ctx.fillRect(size * 0.38, -size * 0.13, size * 0.22, size * 0.26);
  ctx.restore();
}

// ---------- FPV view ----------
const two = (n: number) => String(Math.floor(n)).padStart(2, '0');

export function drawFpv(
  ctx: Context,
  w: number,
  h: number,
  frame: RaceFrame,
  drawDetection: (ctx: Context, w: number, h: number) => void
) {
  const eye = add(frame.position, [0, 0.08, 0]);
  const target =
    (frame.mode === 'climb' || frame.mode === 'fly') && frame.d + 4 <= PATH_LEN
      ? add(pointAt(frame.d + 4), [0, 0.25, 0])
      : frame.mode === 'idle' || frame.mode === 'climb'
        ? add(eye, add(scale(FORWARD_START, 5), [0, 0.3, 0]))
        : add(eye, add(scale(FORWARD_FINISH, 5), [0, frame.mode === 'fly' ? -0.6 : -1.6, 0]));
  const roll = clamp(-frame.turn * 0.9, -0.6, 0.6);
  const cam = makeCamera(eye, target, 78, w, h, roll);

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1a222b');
  sky.addColorStop(1, '#2b3540');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Ground below the (banked) horizon.
  const level = norm([cam.f[0], 0, cam.f[2]]);
  const q: V3 = [dot(level, cam.r), dot(level, cam.u), dot(level, cam.f)];
  const [hx, hy] = screen(cam, q);
  const dir: [number, number] = [Math.cos(roll), Math.sin(roll)];
  const far = w + h;
  ctx.fillStyle = '#141819';
  ctx.beginPath();
  ctx.moveTo(hx - dir[0] * far, hy - dir[1] * far);
  ctx.lineTo(hx + dir[0] * far, hy + dir[1] * far);
  ctx.lineTo(hx + dir[0] * far - dir[1] * far, hy + dir[1] * far + dir[0] * far);
  ctx.lineTo(hx - dir[0] * far - dir[1] * far, hy - dir[1] * far + dir[0] * far);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,238,232,0.18)';
  ctx.beginPath();
  ctx.moveTo(hx - dir[0] * far, hy - dir[1] * far);
  ctx.lineTo(hx + dir[0] * far, hy + dir[1] * far);
  ctx.stroke();

  drawGrid(ctx, cam, 30, eye, 0.07);
  drawPad(ctx, cam, FINISH_PAD, 'FINISH', frame.mode !== 'idle' && frame.mode !== 'climb');

  // Racing line ahead (blue).
  ctx.save();
  ctx.setLineDash([3, 6]);
  ctx.strokeStyle = `rgba(${BLUE},0.7)`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (frame.mode !== 'land' && frame.mode !== 'rest') {
    const from = frame.mode === 'fly' ? frame.d + 1.5 : 0;
    for (let d = from; d < Math.min(from + 45, PATH_LEN); d += 0.8) line3(ctx, cam, pointAt(d), pointAt(d + 0.8));
  }
  ctx.stroke();
  ctx.restore();

  sortedGates(cam).forEach((g) => drawGate(ctx, cam, g, gateState(frame, g.index)));

  // Send the rendered camera image to the detector before drawing any HUD elements.
  drawDetection(ctx, w, h);

  // Gate-pass flash on the frame edges.
  if (frame.sinceLast >= 0 && frame.sinceLast < 1.2) {
    ctx.strokeStyle = `rgba(255,107,26,${0.75 * (1 - frame.sinceLast / 1.2)})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  }

  // OSD.
  const pad = Math.max(10, Math.round(w * 0.035));
  ctx.fillStyle = PAPER;
  ctx.font = `600 ${w < 360 ? 10 : 11}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.textBaseline = 'top';
  ctx.fillText('FPV · DRONE CAM', pad, pad);
  ctx.textAlign = 'right';
  const t = frame.runTime;
  ctx.fillText(`TIME ${two(t)}.${two((t % 1) * 100)}`, w - pad, pad);
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${Math.round(frame.speed * 3.6)} KM/H · ALT ${frame.position[1].toFixed(1)} M`, w - pad, h - pad);
  ctx.textAlign = 'left';
  ctx.fillStyle = ORANGE;
  ctx.fillText(
    frame.mode === 'idle' ? 'ARMED'
      : frame.mode === 'climb' ? 'TAKEOFF'
        : frame.mode === 'rest' ? 'AIRBORNE · FINISH'
          : frame.mode === 'land' ? 'AIRBORNE · FINISH'
          : frame.next >= 0 ? `GATE ${frame.next + 1}/${GATE_COUNT}` : 'TO FINISH PAD',
    pad,
    h - pad
  );

  ctx.strokeStyle = 'rgba(239,238,232,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 10, h / 2);
  ctx.lineTo(w / 2 - 4, h / 2);
  ctx.moveTo(w / 2 + 4, h / 2);
  ctx.lineTo(w / 2 + 10, h / 2);
  ctx.moveTo(w / 2, h / 2 - 10);
  ctx.lineTo(w / 2, h / 2 - 4);
  ctx.moveTo(w / 2, h / 2 + 4);
  ctx.lineTo(w / 2, h / 2 + 10);
  ctx.stroke();
}
