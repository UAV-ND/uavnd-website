// AIMM ICC mission: the club quad takes off from the deck of a moving boat,
// flies to a floating kiddie pool, aligns with a downward camera, drops an
// orange foam dart into the pool, and lands back on the boat, which has kept
// moving. Two views share one clock:
//   - the scene: an orbiting 3D camera over the water
//   - the down camera: looking straight down from the drone, used for alignment
// Units are meters; y is up; the boat travels along +x.

import { aircraftBasis, bodyToWorld, DART_BODY, drawAircraft, type AircraftPose } from './aimmAircraft';

type V3 = [number, number, number];
type Context = CanvasRenderingContext2D;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

const TEAL = '158,219,250'; // mission accent
const ORANGE = '#ff6a1a';
const GOLD = '212,175,55';
const PAPER = '#efeee8';
const POOL_RING = '#6fa3bd';
const POOL_WATER = '#1f3a47';
const GRID = '150,175,190'; // water grid

// ---------- world ----------
const DECK_HEIGHT = 0.85;
const PAD_FORWARD = 0.6; // landing pad position along the boat from its center
const DISPLAY_SCALE = 2.4; // modest exaggeration so the airframe reads in the scene
const REST_OFFSET = 0.15 * DISPLAY_SCALE; // under-mount ring sits on the deck
const POOL: V3 = [0, 0.22, -8];
const POOL_R = 1.6;
const POOL_INNER = 1.2;

const CRUISE_ALT = 6.2;
const ALIGN_ALT = 4.6;
const PAD_ALT = 4.2; // above the deck, where the pad search starts
const SPEED = 6; // m/s cruise
const GRAVITY = 9.81;

// Boat obstacle course: slalom around five channel markers, then through a finish gate.
const BUOYS: { at: V3; kind: 'red' | 'green' | 'finish' }[] = [
  { at: [-14, 0, 7], kind: 'red' },
  { at: [-8, 0, 7], kind: 'green' },
  { at: [-2, 0, 7], kind: 'red' },
  { at: [4, 0, 7], kind: 'green' },
  { at: [10, 0, 7], kind: 'red' },
  { at: [17, 0, 4.4], kind: 'finish' },
  { at: [17, 0, 9.6], kind: 'finish' },
];
export const BUOY_COUNT = 5;
const BOAT_WAYPOINTS: V3[] = [
  [-24, 0, 7],
  [-14, 0, 9.5],
  [-8, 0, 4.5],
  [-2, 0, 9.5],
  [4, 0, 4.5],
  [10, 0, 9.5],
  [17, 0, 7],
  [22, 0, 7],
];
const BOAT_COURSE_SPEED = 2.1; // m/s through the course
const BOAT_CRUISE_SPEED = 1.0; // m/s after the finish gate

const BOAT_SAMPLES: V3[] = [];
const BOAT_SEG = 60;
{
  const n = BOAT_WAYPOINTS.length;
  const cp = (i: number): V3 =>
    i < 0 ? sub(scale(BOAT_WAYPOINTS[0], 2), BOAT_WAYPOINTS[1])
      : i >= n ? sub(scale(BOAT_WAYPOINTS[n - 1], 2), BOAT_WAYPOINTS[n - 2])
        : BOAT_WAYPOINTS[i];
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = cp(i - 1);
    const p1 = cp(i);
    const p2 = cp(i + 1);
    const p3 = cp(i + 2);
    for (let j = 0; j < BOAT_SEG; j += 1) {
      const t = j / BOAT_SEG;
      const t2 = t * t;
      const t3 = t2 * t;
      BOAT_SAMPLES.push([0, 1, 2].map((k) =>
        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
      ) as V3);
    }
  }
  BOAT_SAMPLES.push(BOAT_WAYPOINTS[n - 1]);
}
const BOAT_CUM: number[] = [0];
for (let i = 1; i < BOAT_SAMPLES.length; i += 1) BOAT_CUM.push(BOAT_CUM[i - 1] + len(sub(BOAT_SAMPLES[i], BOAT_SAMPLES[i - 1])));
const BOAT_COURSE_LEN = BOAT_CUM[BOAT_CUM.length - 1];
const BUOY_S = [1, 2, 3, 4, 5].map((i) => BOAT_CUM[i * BOAT_SEG]); // passing each marker
const FINISH_S = BOAT_CUM[6 * BOAT_SEG];
export const T_BOAT_DONE = FINISH_S / BOAT_COURSE_SPEED;
const T_BOAT_END = BOAT_COURSE_LEN / BOAT_COURSE_SPEED;

function boatPathPoint(s: number): V3 {
  if (s >= BOAT_COURSE_LEN) {
    const end = BOAT_SAMPLES[BOAT_SAMPLES.length - 1];
    const dir = norm(sub(end, BOAT_SAMPLES[BOAT_SAMPLES.length - 6]));
    return add(end, scale(dir, s - BOAT_COURSE_LEN));
  }
  let lo = 0;
  let hi = BOAT_CUM.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (BOAT_CUM[mid] <= s) lo = mid;
    else hi = mid;
  }
  const span = BOAT_CUM[lo + 1] - BOAT_CUM[lo] || 1;
  return lerp3(BOAT_SAMPLES[lo], BOAT_SAMPLES[lo + 1], (Math.max(0, s) - BOAT_CUM[lo]) / span);
}
function boatDistance(t: number) {
  return t < T_BOAT_END ? BOAT_COURSE_SPEED * t : BOAT_COURSE_LEN + BOAT_CRUISE_SPEED * (t - T_BOAT_END);
}

function boatPose(t: number) {
  const s = boatDistance(t);
  const p = boatPathPoint(s);
  const ahead = boatPathPoint(s + 0.6);
  const behind = boatPathPoint(Math.max(0, s - 0.6));
  const yaw = Math.atan2(ahead[2] - behind[2], ahead[0] - behind[0]);
  const heave = 0.04 * Math.sin(t * 1.7);
  const turn = Math.atan2(ahead[2] - p[2], ahead[0] - p[0]) - Math.atan2(p[2] - behind[2], p[0] - behind[0]);
  return {
    position: [p[0], heave, p[2]] as V3,
    yaw,
    pitch: 0.015 * Math.sin(t * 1.3),
    roll: 0.02 * Math.sin(t * 1.1) - clamp(turn * 0.6, -0.08, 0.08),
    speed: t < T_BOAT_END ? BOAT_COURSE_SPEED : BOAT_CRUISE_SPEED,
    buoysPassed: BUOY_S.filter((b) => b <= s).length,
    done: s >= FINISH_S,
    s,
  };
}
function deckPad(t: number): V3 {
  const b = boatPose(t);
  return [b.position[0] + Math.cos(b.yaw) * PAD_FORWARD, DECK_HEIGHT + b.position[1], b.position[2] + Math.sin(b.yaw) * PAD_FORWARD];
}
function poolCenter(t: number): V3 {
  return [POOL[0] + 0.25 * Math.sin(t * 0.3), POOL[1] + 0.04 * Math.sin(t * 1.4), POOL[2] + 0.2 * Math.cos(t * 0.27)];
}

// ---------- mission timeline ----------
function bezier(p0: V3, p1: V3, p2: V3, p3: V3, t: number): V3 {
  const u = 1 - t;
  return [0, 1, 2].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) as V3;
}
function curveLength(p: V3[]) {
  let l = 0;
  let prev = p[0];
  for (let i = 1; i <= 40; i += 1) {
    const q = bezier(p[0], p[1], p[2], p[3], i / 40);
    l += len(sub(q, prev));
    prev = q;
  }
  return l;
}

const IDLE = 1.4;
const TAKEOFF = 2.2;
const ALIGN = 2.8;
const HOLD = 1.3; // after release
const CLIMB = 1.2;
const MIN_HOVER = 2.5;
const APPROACH = 2.6;
const PAD_ALIGN = 2.6;
const DESCEND = 3.2;
const REST = 2.0;

const T_TAKEOFF = IDLE;
const T_TRANSIT = T_TAKEOFF + TAKEOFF;
// Lifting off a moving deck: the drone keeps the boat's velocity and eases it to zero while climbing.
const takeoffClock = (tau: number) => T_TAKEOFF + TAKEOFF * (tau - (tau * tau) / 2);
const A = add(deckPad(takeoffClock(1)), [0, CRUISE_ALT - DECK_HEIGHT, 0]);
const ALIGN_OFFSET: V3 = [1.5, 0, -1.0]; // transit ends off-center; the camera corrects it
const B = add(add(poolCenter(T_TRANSIT + 6), [0, CRUISE_ALT, 0]), ALIGN_OFFSET);
const OUT_CURVE: V3[] = [A, add(lerp3(A, B, 0.33), [0, 1.2, 0]), add(lerp3(A, B, 0.66), [0, 0.6, 0]), B];
const TRANSIT = curveLength(OUT_CURVE) / SPEED;
const T_ALIGN = T_TRANSIT + TRANSIT;
const T_RELEASE = T_ALIGN + ALIGN;
const T_CLIMB = T_RELEASE + HOLD;
const T_RETURN = T_CLIMB + CLIMB;
const C = add(poolCenter(T_RELEASE), [0, CRUISE_ALT, 0]);

// Holding point beside the finish gate; the drone waits there while the boat finishes the course.
const HOLD_POINT: V3 = [16, CRUISE_ALT, 0.5];
const BACK_CURVE: V3[] = [C, add(lerp3(C, HOLD_POINT, 0.35), [0, 0.8, 0]), add(lerp3(C, HOLD_POINT, 0.75), [0, 0.3, 0]), HOLD_POINT];
const RETURN = curveLength(BACK_CURVE) / SPEED;
const T_HOVER = T_RETURN + RETURN;
const T_APPROACH = Math.max(T_HOVER + MIN_HOVER, T_BOAT_DONE + 0.6);
const T_PAD_ALIGN = T_APPROACH + APPROACH;
const T_DESCEND = T_PAD_ALIGN + PAD_ALIGN;
const T_REST = T_DESCEND + DESCEND;
export const RUN_SECONDS = T_REST + REST;
export const STILL_TIME = T_RELEASE - 0.25; // reduced-motion still: locked over the pool
export const MARKS = { drop: T_RELEASE / RUN_SECONDS, hold: T_HOVER / RUN_SECONDS, land: T_APPROACH / RUN_SECONDS };

// The approach ends off-center over the deck; the camera's pad detection corrects it.
const PAD_OFFSET: V3 = [-1.1, 0, 0.8];

// Dart: released from the under-mount, falls into the pool.
const RELEASE_HEIGHT = ALIGN_ALT + DART_BODY[1] * DISPLAY_SCALE;
const FALL_TIME = Math.sqrt((2 * Math.max(0.5, RELEASE_HEIGHT - POOL[1])) / GRAVITY);
const T_SPLASH = T_RELEASE + FALL_TIME;

type Mode = 'idle' | 'takeoff' | 'transit' | 'align' | 'hold' | 'climb' | 'return' | 'hover' | 'approach' | 'padalign' | 'descend' | 'rest';

function rawDrone(t: number): { mode: Mode; position: V3 } {
  if (t < T_TAKEOFF) return { mode: 'idle', position: add(deckPad(t), [0, REST_OFFSET, 0]) };
  if (t < T_TRANSIT) {
    const tau = (t - T_TAKEOFF) / TAKEOFF;
    const k = smooth(tau);
    return { mode: 'takeoff', position: add(deckPad(takeoffClock(tau)), [0, REST_OFFSET + (CRUISE_ALT - DECK_HEIGHT - REST_OFFSET) * k, 0]) };
  }
  if (t < T_ALIGN) return { mode: 'transit', position: bezier(OUT_CURVE[0], OUT_CURVE[1], OUT_CURVE[2], OUT_CURVE[3], smooth((t - T_TRANSIT) / TRANSIT)) };
  if (t < T_RELEASE) {
    const k = smooth((t - T_ALIGN) / ALIGN);
    const center = poolCenter(t);
    return { mode: 'align', position: lerp3(B, [center[0], ALIGN_ALT, center[2]], k) };
  }
  if (t < T_CLIMB) {
    const c = poolCenter(t);
    return { mode: 'hold', position: [c[0], ALIGN_ALT, c[2]] };
  }
  if (t < T_RETURN) {
    const c = poolCenter(t);
    const k = smooth((t - T_CLIMB) / CLIMB);
    const p: V3 = [c[0], ALIGN_ALT + (CRUISE_ALT - ALIGN_ALT) * k, c[2]];
    return { mode: 'climb', position: lerp3(p, C, k) };
  }
  if (t < T_HOVER) return { mode: 'return', position: bezier(BACK_CURVE[0], BACK_CURVE[1], BACK_CURVE[2], BACK_CURVE[3], smooth((t - T_RETURN) / RETURN)) };
  if (t < T_APPROACH) {
    // Station keeping with a little drift.
    const fade = smooth((t - T_HOVER) / 1.2) * smooth((T_APPROACH - t) / 1.2);
    return { mode: 'hover', position: add(HOLD_POINT, scale([0.12 * Math.sin(t * 0.9), 0.06 * Math.sin(t * 1.3), 0.1 * Math.cos(t * 0.7)], fade)) };
  }
  const overPad = (time: number) => add(deckPad(time), [0, PAD_ALT, 0]);
  if (t < T_PAD_ALIGN) {
    const k = smooth((t - T_APPROACH) / APPROACH);
    return { mode: 'approach', position: lerp3(HOLD_POINT, add(overPad(t), PAD_OFFSET), k) };
  }
  if (t < T_DESCEND) {
    const k = smooth((t - T_PAD_ALIGN) / PAD_ALIGN);
    return { mode: 'padalign', position: add(overPad(t), scale(PAD_OFFSET, 1 - k)) };
  }
  if (t < T_REST) {
    const k = smooth((t - T_DESCEND) / DESCEND);
    return { mode: 'descend', position: add(deckPad(t), [0, REST_OFFSET + (PAD_ALT - REST_OFFSET) * (1 - k), 0]) };
  }
  return { mode: 'rest', position: add(deckPad(t), [0, REST_OFFSET, 0]) };
}

// Every phase hands off at matching points, but speed and heading still change
// abruptly at the seams. A short weighted window over time eases all of it.
const SMOOTH_HALF = 0.45; // seconds either side
const SMOOTH_TAPS = 24;
const SMOOTH_W = Array.from({ length: SMOOTH_TAPS * 2 + 1 }, (_, i) => SMOOTH_TAPS + 1 - Math.abs(i - SMOOTH_TAPS));
const SMOOTH_SUM = SMOOTH_W.reduce((a, b) => a + b, 0);
const clampT = (t: number) => clamp(t, 0, RUN_SECONDS - 0.001);

function dronePosition(t: number): { mode: Mode; position: V3 } {
  const out: V3 = [0, 0, 0];
  for (let i = 0; i < SMOOTH_W.length; i += 1) {
    const p = rawDrone(clampT(t + ((i - SMOOTH_TAPS) / SMOOTH_TAPS) * SMOOTH_HALF)).position;
    const w = SMOOTH_W[i] / SMOOTH_SUM;
    out[0] += p[0] * w;
    out[1] += p[1] * w;
    out[2] += p[2] * w;
  }
  return { mode: rawDrone(clampT(t)).mode, position: out };
}

const curveHeading = (curve: V3[], u: number) => {
  const a = bezier(curve[0], curve[1], curve[2], curve[3], clamp(u - 0.01, 0, 1));
  const b = bezier(curve[0], curve[1], curve[2], curve[3], clamp(u + 0.01, 0, 1));
  return Math.atan2(b[2] - a[2], b[0] - a[0]);
};
const OUT_HEADING = curveHeading(OUT_CURVE, 0.02);
const ALIGN_HEADING = curveHeading(OUT_CURVE, 0.98);
const HOME_HEADING = curveHeading(BACK_CURVE, 0.02);
const HOLD_HEADING = curveHeading(BACK_CURVE, 0.98);
const turnTo = (from: number, to: number, k: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

function rawHeading(t: number) {
  const { mode } = rawDrone(t);
  switch (mode) {
    case 'idle':
      return boatPose(t).yaw;
    case 'takeoff':
      return turnTo(boatPose(t).yaw, OUT_HEADING, smooth((t - T_TAKEOFF) / TAKEOFF));
    case 'transit':
      return curveHeading(OUT_CURVE, smooth((t - T_TRANSIT) / TRANSIT));
    case 'align':
    case 'hold':
      return ALIGN_HEADING;
    case 'climb':
      return turnTo(ALIGN_HEADING, HOME_HEADING, smooth((t - T_CLIMB) / CLIMB));
    case 'return':
      return curveHeading(BACK_CURVE, smooth((t - T_RETURN) / RETURN));
    case 'hover':
      return turnTo(HOLD_HEADING, boatPose(t).yaw, smooth((t - T_HOVER) / 2));
    default:
      return boatPose(t).yaw;
  }
}
function headingAt(t: number) {
  let sx = 0;
  let sz = 0;
  for (let i = 0; i < SMOOTH_W.length; i += 1) {
    const a = rawHeading(clampT(t + ((i - SMOOTH_TAPS) / SMOOTH_TAPS) * SMOOTH_HALF));
    sx += Math.cos(a) * SMOOTH_W[i];
    sz += Math.sin(a) * SMOOTH_W[i];
  }
  return Math.atan2(sz, sx);
}

export function missionFrame(rawTime: number) {
  const t = ((rawTime % RUN_SECONDS) + RUN_SECONDS) % RUN_SECONDS;
  const { mode, position } = dronePosition(t);
  const dt = 0.06;
  const p0 = dronePosition(Math.max(0, t - dt)).position;
  const p1 = dronePosition(Math.min(RUN_SECONDS - 0.001, t + dt)).position;
  const velocity = scale(sub(p1, p0), 1 / (2 * dt));
  const pm = dronePosition(Math.max(0, t - 2 * dt)).position;
  const pp = dronePosition(Math.min(RUN_SECONDS - 0.001, t + 2 * dt)).position;
  const acceleration = scale(add(sub(pp, scale(position, 2)), pm), 1 / (4 * dt * dt));

  const boat = boatPose(t);
  const yaw = headingAt(t);
  // Tilt into acceleration like a real multirotor.
  const forward: V3 = [Math.cos(yaw), 0, Math.sin(yaw)];
  const right: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const pitch = clamp(dot(acceleration, forward) * 0.06, -0.3, 0.3);
  const roll = clamp(dot(acceleration, right) * 0.06, -0.3, 0.3);
  const deckBlend = clamp(1 - (position[1] - DECK_HEIGHT - REST_OFFSET) / 1.2, 0, 1);
  const rotor = mode === 'idle' ? smooth((t - (IDLE - 0.7)) / 0.7) : mode === 'rest' ? 1 - smooth((t - T_REST) / 0.8) : 1;

  const dartAttached = t < T_RELEASE;
  const pose: AircraftPose = {
    position,
    yaw,
    // Tilt follows the smoothed acceleration; near the deck it also picks up the boat's sway.
    pitch: pitch + boat.pitch * deckBlend,
    roll: roll + boat.roll * deckBlend,
    scale: DISPLAY_SCALE,
    rotor,
    spin: t * 45,
    dart: dartAttached,
  };
  let dart: V3;
  if (dartAttached) {
    dart = bodyToWorld(pose, DART_BODY[0], DART_BODY[1], DART_BODY[2]);
  } else {
    const release = dronePosition(T_RELEASE).position;
    const start = add(release, [0, DART_BODY[1] * DISPLAY_SCALE, 0]);
    const ft = Math.min(t - T_RELEASE, FALL_TIME);
    dart = [start[0], start[1] - 0.5 * GRAVITY * ft * ft, start[2]];
  }
  const splashAge = t >= T_SPLASH ? t - T_SPLASH : -1;
  const lock = mode === 'align' && t > T_RELEASE - 0.9;
  const padLock = (mode === 'padalign' && t > T_DESCEND - 0.9) || mode === 'descend';
  const altitude = position[1];
  // Which target the down camera's vision is looking for.
  const cvTarget: 'pool' | 'pad' | 'none' =
    mode === 'transit' || mode === 'align' || mode === 'hold' ? 'pool'
      : mode === 'approach' || mode === 'padalign' || mode === 'descend' ? 'pad'
        : 'none';

  const phase = mode === 'idle' ? 'Ready on deck'
    : mode === 'takeoff' ? 'Taking off from moving boat'
      : mode === 'transit' ? 'Flying to pool'
        : mode === 'align' ? (lock ? 'Locked on pool' : 'Target acquired · aligning')
          : mode === 'hold' ? (splashAge < 0 ? 'Dart released' : 'Dart in pool')
            : mode === 'climb' ? 'Dart in pool · climbing'
              : mode === 'return' ? 'Returning to holding point'
                : mode === 'hover' ? (boat.done ? 'Boat clear of course · holding' : `Holding · boat on buoy course ${boat.buoysPassed}/${BUOY_COUNT}`)
                  : mode === 'approach' ? 'Approaching deck · searching for pad'
                    : mode === 'padalign' ? (padLock ? 'Pad locked' : 'Pad acquired · aligning')
                      : mode === 'descend' ? 'Precision landing on moving deck' : 'Landed on deck';

  return {
    t, mode, phase, position, velocity, pose, boat, pool: poolCenter(t), deck: deckPad(t), dart, dartAttached, splashAge,
    lock, padLock, cvTarget, altitude,
    progress: t / RUN_SECONDS,
  };
}
export type MissionFrame = ReturnType<typeof missionFrame>;

// ---------- camera ----------
type Camera = { pos: V3; f: V3; r: V3; u: V3; focal: number; cx: number; cy: number };

function makeCamera(pos: V3, target: V3, fovDeg: number, w: number, h: number, upHint: V3 = [0, 1, 0]): Camera {
  const f = norm(sub(target, pos));
  const r = norm(cross(f, upHint));
  const u = cross(r, f);
  const focal = h / 2 / Math.tan(((fovDeg * Math.PI) / 180) / 2);
  return { pos, f, r, u, focal, cx: w / 2, cy: h / 2 };
}
const NEAR = 0.2;
const toCam = (c: Camera, p: V3): V3 => {
  const d = sub(p, c.pos);
  return [dot(d, c.r), dot(d, c.u), dot(d, c.f)];
};
function project(c: Camera, p: V3): [number, number, number] | null {
  const q = toCam(c, p);
  if (q[2] < NEAR) return null;
  return [c.cx + (q[0] / q[2]) * c.focal, c.cy - (q[1] / q[2]) * c.focal, q[2]];
}
function polyline(ctx: Context, c: Camera, pts: V3[]) {
  let pen = false;
  for (const p of pts) {
    const s = project(c, p);
    if (!s) {
      pen = false;
      continue;
    }
    if (pen) ctx.lineTo(s[0], s[1]);
    else ctx.moveTo(s[0], s[1]);
    pen = true;
  }
}
function fillPoly(ctx: Context, c: Camera, pts: V3[], fill: string, stroke?: string) {
  const s = pts.map((p) => project(c, p));
  if (s.some((q) => !q)) return;
  ctx.beginPath();
  s.forEach((q, i) => (i === 0 ? ctx.moveTo(q![0], q![1]) : ctx.lineTo(q![0], q![1])));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}
const ring = (center: V3, radius: number, n = 36): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [center[0] + Math.cos(a) * radius, center[1], center[2] + Math.sin(a) * radius] as V3;
  });

// ---------- shared world drawing ----------
const wave = (x: number, z: number, t: number) => 0.05 * Math.sin(0.45 * x + 1.1 * t) + 0.04 * Math.sin(0.6 * z - 0.8 * t);

function drawWater(ctx: Context, c: Camera, around: V3, radius: number, step: number, t: number, alpha: number) {
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${GRID},${alpha})`;
  const x0 = Math.floor((around[0] - radius) / step) * step;
  const z0 = Math.floor((around[2] - radius) / step) * step;
  ctx.beginPath();
  for (let x = x0; x <= around[0] + radius; x += step) {
    const pts: V3[] = [];
    for (let z = z0; z <= around[2] + radius; z += step / 2) pts.push([x, wave(x, z, t), z]);
    polyline(ctx, c, pts);
  }
  for (let z = z0; z <= around[2] + radius; z += step) {
    const pts: V3[] = [];
    for (let x = x0; x <= around[0] + radius; x += step / 2) pts.push([x, wave(x, z, t), z]);
    polyline(ctx, c, pts);
  }
  ctx.stroke();
}

function drawPool(ctx: Context, c: Camera, frame: MissionFrame) {
  const p = frame.pool;
  fillPoly(ctx, c, ring(p, POOL_R), POOL_RING, 'rgba(10,20,26,0.6)');
  fillPoly(ctx, c, ring([p[0], p[1] + 0.01, p[2]], POOL_INNER), POOL_WATER);
  if (frame.splashAge >= 0 && frame.splashAge < 2.4) {
    for (let k = 0; k < 2; k += 1) {
      const age = frame.splashAge - k * 0.35;
      if (age <= 0) continue;
      const r = Math.min(POOL_INNER * 0.95, 0.15 + age * 0.7);
      ctx.beginPath();
      polyline(ctx, c, [...ring([p[0], p[1] + 0.02, p[2]], r, 28), ring([p[0], p[1] + 0.02, p[2]], r, 28)[0]]);
      ctx.strokeStyle = `rgba(220,230,235,${0.45 * (1 - age / 2.4)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  // Dart floating in the pool after the splash.
  if (frame.splashAge >= 0) {
    const d: V3 = [p[0] + 0.1, p[1] + 0.03, p[2] - 0.05];
    ctx.beginPath();
    polyline(ctx, c, [d, add(d, [0.3, 0, 0.09])]);
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = Math.max(1.5, c.focal * 0.07 / (toCam(c, d)[2] || 1));
    ctx.stroke();
  }
}

const BUOY_COLORS = { red: '#a8443b', green: '#3d7d57', finish: '#c9a83a' };
function drawBuoys(ctx: Context, c: Camera, frame: MissionFrame) {
  // Boat's course (faint dashed), only the part still ahead of it.
  ctx.save();
  ctx.setLineDash([2, 5]);
  ctx.strokeStyle = 'rgba(239,238,232,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const pts: V3[] = [];
  for (let d = frame.boat.s; d <= BOAT_COURSE_LEN; d += 0.6) pts.push(add(boatPathPoint(d), [0, 0.03, 0]));
  polyline(ctx, c, pts);
  ctx.stroke();
  ctx.restore();
  const sorted = [...BUOYS].sort((a, b) => toCam(c, b.at)[2] - toCam(c, a.at)[2]);
  for (const buoy of sorted) {
    const bob = 0.04 * Math.sin(frame.t * 1.6 + buoy.at[0]);
    const base: V3 = [buoy.at[0], bob, buoy.at[2]];
    fillPoly(ctx, c, ring(base, 0.32, 14), BUOY_COLORS[buoy.kind], 'rgba(0,0,0,0.35)');
    const top = project(c, add(base, [0, 0.95, 0]));
    const l = project(c, add(base, [-0.3, 0, 0]));
    const r = project(c, add(base, [0.3, 0, 0]));
    if (top && l && r) {
      ctx.beginPath();
      ctx.moveTo(l[0], l[1]);
      ctx.lineTo(top[0], top[1]);
      ctx.lineTo(r[0], r[1]);
      ctx.closePath();
      ctx.fillStyle = BUOY_COLORS[buoy.kind];
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.stroke();
    }
  }
}

function boatPoint(frame: MissionFrame, f: number, u: number, r: number): V3 {
  const b = frame.boat;
  const F: V3 = [Math.cos(b.yaw), 0, Math.sin(b.yaw)];
  const R: V3 = [-Math.sin(b.yaw), 0, Math.cos(b.yaw)];
  return add(add(add(b.position, scale(F, f)), scale(R, r)), [0, u + f * b.pitch + r * b.roll, 0]);
}

function drawBoat(ctx: Context, c: Camera, frame: MissionFrame, wake: boolean, marker = false) {
  const P = (f: number, u: number, r: number) => boatPoint(frame, f, u, r);
  if (wake) {
    ctx.beginPath();
    polyline(ctx, c, [P(-3.4, 0.02, 1.1), P(-13, 0.02, 4.5)]);
    polyline(ctx, c, [P(-3.4, 0.02, -1.1), P(-13, 0.02, -4.5)]);
    ctx.strokeStyle = 'rgba(200,215,222,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  const hullTop: V3[] = [P(3.6, DECK_HEIGHT, 0), P(2.2, DECK_HEIGHT, 1.3), P(-3.4, DECK_HEIGHT, 1.3), P(-3.4, DECK_HEIGHT, -1.3), P(2.2, DECK_HEIGHT, -1.3)];
  const hullBottom: V3[] = [P(3.3, 0, 0), P(2.0, 0, 1.05), P(-3.2, 0, 1.05), P(-3.2, 0, -1.05), P(2.0, 0, -1.05)];
  // Sides (painter's order: far sides first by camera depth).
  const sides = hullTop.map((top, i) => {
    const j = (i + 1) % hullTop.length;
    const quad = [top, hullTop[j], hullBottom[j], hullBottom[i]];
    const depth = quad.reduce((s, p) => s + toCam(c, p)[2], 0) / 4;
    return { quad, depth, shade: i % 2 === 0 ? '#7d8487' : '#6b7174' };
  }).sort((a, b) => b.depth - a.depth);
  sides.forEach((s) => fillPoly(ctx, c, s.quad, s.shade, 'rgba(0,0,0,0.25)'));
  fillPoly(ctx, c, hullTop, '#2a2f32', '#4a5054');
  // Console at the stern.
  fillPoly(ctx, c, [P(-2.6, DECK_HEIGHT + 0.9, 0.7), P(-1.6, DECK_HEIGHT + 0.9, 0.7), P(-1.6, DECK_HEIGHT + 0.9, -0.7), P(-2.6, DECK_HEIGHT + 0.9, -0.7)], '#3a4044', '#5a6064');
  // Landing pad: a square fiducial frame with an H. Bright white in the
  // down camera (that is what pad detection keys on), muted in the scene.
  const pf = PAD_FORWARD;
  const y = DECK_HEIGHT + 0.01;
  const sq = (half: number): V3[] => [P(pf - half, y, -half), P(pf + half, y, -half), P(pf + half, y, half), P(pf - half, y, half)];
  if (marker) {
    const outer = sq(0.9).map((p) => project(c, p));
    const inner = sq(0.72).map((p) => project(c, p));
    if (outer.every(Boolean) && inner.every(Boolean)) {
      ctx.beginPath();
      outer.forEach((q, i) => (i === 0 ? ctx.moveTo(q![0], q![1]) : ctx.lineTo(q![0], q![1])));
      ctx.closePath();
      inner.forEach((q, i) => (i === 0 ? ctx.moveTo(q![0], q![1]) : ctx.lineTo(q![0], q![1])));
      ctx.closePath();
      ctx.fillStyle = '#f2f2ee';
      ctx.fill('evenodd');
    }
    for (const bar of [
      [P(pf - 0.38, y, -0.42), P(pf + 0.38, y, -0.42), P(pf + 0.38, y, -0.3), P(pf - 0.38, y, -0.3)],
      [P(pf - 0.38, y, 0.3), P(pf + 0.38, y, 0.3), P(pf + 0.38, y, 0.42), P(pf - 0.38, y, 0.42)],
      [P(pf - 0.06, y, -0.3), P(pf + 0.06, y, -0.3), P(pf + 0.06, y, 0.3), P(pf - 0.06, y, 0.3)],
    ]) fillPoly(ctx, c, bar, '#f2f2ee');
  } else {
    ctx.beginPath();
    polyline(ctx, c, [...sq(0.9), sq(0.9)[0]]);
    polyline(ctx, c, [P(pf - 0.38, y, -0.36), P(pf + 0.38, y, -0.36)]);
    polyline(ctx, c, [P(pf - 0.38, y, 0.36), P(pf + 0.38, y, 0.36)]);
    polyline(ctx, c, [P(pf, y, -0.36), P(pf, y, 0.36)]);
    ctx.strokeStyle = 'rgba(239,238,232,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawDart(ctx: Context, c: Camera, frame: MissionFrame, size: number) {
  if (frame.dartAttached || frame.splashAge >= 0) return;
  const p = project(c, frame.dart);
  const q = project(c, add(frame.dart, [0, 0.18 * size, 0]));
  if (!p || !q) return;
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  ctx.lineTo(q[0], q[1]);
  ctx.strokeStyle = ORANGE;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(3, (c.focal * 0.05 * size) / p[2]);
  ctx.stroke();
}

// ---------- scene view ----------
// The camera looks between the boat and the pool, leaning toward the drone.
function viewCenter(frame: MissionFrame): V3 {
  const mid = lerp3(frame.boat.position, frame.pool, 0.5);
  const c = lerp3(mid, frame.position, 0.35);
  return [c[0], 0, c[2]];
}

export function drawScene(ctx: Context, w: number, h: number, frame: MissionFrame) {
  const narrow = w < 520;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#151b20');
  sky.addColorStop(1, '#121a20');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const center = viewCenter(frame);
  const angle = 1.25 + Math.sin(frame.t * 0.05) * 0.22;
  const radius = narrow ? 40 : 31;
  const pos: V3 = [center[0] + Math.cos(angle) * radius, narrow ? 26 : 17, center[2] + Math.sin(angle) * radius];
  const cam = makeCamera(pos, [center[0], 1.5, center[2]], narrow ? 50 : 42, w, h);
  cam.cx = w * (narrow ? 0.5 : 0.53);
  cam.cy = h * (narrow ? 0.6 : 0.58);

  drawWater(ctx, cam, center, 30, 1.5, frame.t, 0.06);

  // Planned legs (dashed teal).
  ctx.save();
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = `rgba(${TEAL},0.55)`;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  const leg = (curve: V3[]) => polyline(ctx, cam, Array.from({ length: 41 }, (_, i) => bezier(curve[0], curve[1], curve[2], curve[3], i / 40)));
  if (frame.mode === 'idle' || frame.mode === 'takeoff' || frame.mode === 'transit') leg(OUT_CURVE);
  if (frame.mode === 'hold' || frame.mode === 'climb' || frame.mode === 'return') leg(BACK_CURVE);
  if (frame.mode === 'hover' || frame.mode === 'approach') {
    polyline(ctx, cam, [frame.position, add(frame.deck, [0, PAD_ALT, 0]), frame.deck]);
  }
  ctx.stroke();
  ctx.restore();

  drawPool(ctx, cam, frame);
  drawBuoys(ctx, cam, frame);
  drawBoat(ctx, cam, frame, true);

  // Drone trail (gold).
  if (frame.mode !== 'idle' && frame.mode !== 'rest' && frame.mode !== 'hover') {
    for (let k = 0; k < 24; k += 1) {
      const a = rawDrone(Math.max(0, frame.t - k * 0.12)).position;
      const b = rawDrone(Math.max(0, frame.t - (k + 1) * 0.12)).position;
      ctx.beginPath();
      polyline(ctx, cam, [a, b]);
      ctx.strokeStyle = `rgba(${GOLD},${0.6 * (1 - k / 24)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Altitude line + shadow on the water.
  const ground: V3 = [frame.position[0], 0.05, frame.position[2]];
  if (frame.position[1] > DECK_HEIGHT + REST_OFFSET + 0.3) {
    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    polyline(ctx, cam, [frame.position, ground]);
    ctx.strokeStyle = 'rgba(239,238,232,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    const s = project(cam, ground);
    if (s) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(s[0], s[1], 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDart(ctx, cam, frame, DISPLAY_SCALE);
  drawAircraft(ctx, (p) => project(cam, p), cam.focal, frame.pose);

  // Labels: small, muted, technical.
  ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  const poolLabel = project(cam, add(frame.pool, [0, 0, POOL_R + 1.2]));
  if (poolLabel) {
    ctx.fillStyle = 'rgba(239,238,232,0.5)';
    ctx.fillText('TGT · POOL', poolLabel[0], poolLabel[1] + 12);
  }
  const boatLabel = project(cam, boatPoint(frame, 0, 0, 2.6));
  if (boatLabel) {
    ctx.fillStyle = 'rgba(239,238,232,0.5)';
    ctx.fillText('USV · DECK', boatLabel[0], boatLabel[1] + 12);
  }
  ctx.textAlign = 'left';

  // Telemetry block, bottom left.
  const groundSpeed = Math.hypot(frame.velocity[0], frame.velocity[2]);
  const toPool = Math.hypot(frame.position[0] - frame.pool[0], frame.position[2] - frame.pool[2]);
  const deck = frame.deck;
  const toDeck = Math.hypot(frame.position[0] - deck[0], frame.position[2] - deck[2]);
  const homing = !(frame.mode === 'idle' || frame.mode === 'takeoff' || frame.mode === 'transit' || frame.mode === 'align');
  const rows: [string, string][] = [
    ['ALT', `${frame.altitude.toFixed(1)} m`],
    ['GS', `${groundSpeed.toFixed(1)} m/s`],
    ['USV', `${frame.boat.speed.toFixed(1)} m/s`],
    ['COURSE', frame.boat.done ? 'complete' : `buoy ${frame.boat.buoysPassed}/${BUOY_COUNT}`],
    [homing ? 'RNG DECK' : 'RNG TGT', `${(homing ? toDeck : toPool).toFixed(1)} m`],
  ];
  const left = narrow ? 16 : 40;
  const base = h - (narrow ? 18 : 28) - (rows.length - 1) * 16;
  // On narrow screens the status line and down camera carry this instead.
  if (!narrow) rows.forEach(([k, v], i) => {
    ctx.fillStyle = 'rgba(239,238,232,0.45)';
    ctx.fillText(k, left, base + i * 16);
    ctx.fillStyle = 'rgba(239,238,232,0.85)';
    ctx.fillText(v, left + 72, base + i * 16);
  });

  // Fade across the loop seam so the boat's reset isn't a jump.
  const seam = Math.min(frame.t / 0.5, (RUN_SECONDS - frame.t) / 0.5);
  if (seam < 1) {
    ctx.fillStyle = `rgba(18,22,26,${1 - seam})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// ---------- down camera ----------
export type RingDetection = { found: boolean; x: number; y: number; r: number; w: number; h: number; pixels: number };
export const DETECT_GREEN = '#b7ff25'; // same detection green as the AI GP vision

/** What the vision has confirmed about the current target: shape, color and (for the pad) the H symbol. */
export function detectionChecks(found: RingDetection, target: 'pool' | 'pad' | 'none') {
  if (target === 'none') return [];
  const aspect = found.h > 0 ? found.w / found.h : 0;
  const square = found.found && aspect > 0.7 && aspect < 1.4 && found.w < 0.97 && found.h < 0.97;
  const resolved = found.found && found.w * 112 > 16; // enough pixels to read the H
  return target === 'pool'
    ? [
        { label: 'SHAPE · RING', ok: square },
        { label: 'COLOR · BLUE-GREY', ok: found.found },
      ]
    : [
        { label: 'SHAPE · SQUARE', ok: square || (found.found && found.w > 0.9) },
        { label: 'COLOR · WHITE', ok: found.found },
        { label: 'SYMBOL · H', ok: resolved },
      ];
}
const DOWN_FOV = 72;

export function drawDownCam(ctx: Context, w: number, h: number, frame: MissionFrame, detect: (ctx: Context, w: number, h: number) => RingDetection) {
  const { F } = aircraftBasis({ ...frame.pose, pitch: 0, roll: 0 });
  const eye = add(frame.position, [0, -0.1, 0]);
  const cam = makeCamera(eye, add(eye, [0, -10, 0]), DOWN_FOV, w, h, F);

  ctx.fillStyle = '#0d171d';
  ctx.fillRect(0, 0, w, h);
  drawWater(ctx, cam, eye, 14, 1, frame.t, 0.1);
  drawPool(ctx, cam, frame);
  drawBoat(ctx, cam, frame, false, true);
  drawDart(ctx, cam, frame, 1);

  // Detection runs on the raw camera image, before any overlay is drawn.
  const found = detect(ctx, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const plane = frame.cvTarget === 'pad' ? DECK_HEIGHT : POOL[1];
  const metersPerPx = (2 * Math.max(0.3, eye[1] - plane) * Math.tan((DOWN_FOV * Math.PI) / 360)) / h;
  const locked = frame.cvTarget === 'pad' ? frame.padLock : frame.lock || frame.mode === 'hold';
  if (found.found) {
    const tx = found.x * w;
    const ty = found.y * h;
    const bw = (found.w * w) / 2;
    const bh = (found.h * h) / 2;
    ctx.strokeStyle = DETECT_GREEN;
    ctx.fillStyle = DETECT_GREEN;
    ctx.lineWidth = locked ? 2 : 1.25;
    ctx.beginPath();
    if (frame.cvTarget === 'pad') ctx.rect(tx - bw, ty - bh, bw * 2, bh * 2);
    else ctx.ellipse(tx, ty, bw, bh, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Corner / extreme points, AI GP style.
    const pts: [number, number][] = frame.cvTarget === 'pad'
      ? [[tx - bw, ty - bh], [tx + bw, ty - bh], [tx + bw, ty + bh], [tx - bw, ty + bh]]
      : [[tx, ty - bh], [tx + bw, ty], [tx, ty + bh], [tx - bw, ty]];
    for (const [px, py] of pts) ctx.fillRect(px - 3, py - 3, 6, 6);
    // The pad's H symbol: an inner box once it is resolved.
    if (frame.cvTarget === 'pad' && found.w * 112 > 16 && found.w < 0.9) {
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(tx - bw * 0.45, ty - bh * 0.45, bw * 0.9, bh * 0.9);
      ctx.setLineDash([]);
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
    const label = frame.cvTarget === 'pad' ? (locked ? 'PAD · LOCK' : 'PAD') : locked ? 'POOL · LOCK' : 'POOL';
    // Tag above the box, unless the target already fills the frame.
    const ly = ty - bh - 7;
    if (ly > 44) {
      ctx.fillStyle = 'rgba(8,12,15,0.72)';
      ctx.fillRect(tx - bw - 3, ly - 10, ctx.measureText(label).width + 6, 13);
      ctx.fillStyle = DETECT_GREEN;
      ctx.fillText(label, tx - bw, ly);
    }
  }

  // Sensor frame: vignette and corner brackets.
  const vignette = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(239,238,232,0.45)';
  ctx.lineWidth = 1;
  const b = 14;
  const m = 8;
  ctx.beginPath();
  for (const [x, y, dx, dy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) {
    ctx.moveTo(x, y + dy * b);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * b, y);
  }
  ctx.stroke();

  // Crosshair at the camera center (where the dart will fall).
  ctx.strokeStyle = 'rgba(239,238,232,0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy);
  ctx.lineTo(cx - 5, cy);
  ctx.moveTo(cx + 5, cy);
  ctx.lineTo(cx + 14, cy);
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx, cy - 5);
  ctx.moveTo(cx, cy + 5);
  ctx.lineTo(cx, cy + 14);
  ctx.stroke();

  // OSD.
  const pad = Math.max(10, Math.round(w * 0.04));
  ctx.font = `600 ${w < 300 ? 10 : 11}px "IBM Plex Mono", ui-monospace, monospace`;
  // Dark backing so readouts stay legible over a bright deck marker.
  const chip = (text: string, x: number, y: number, align: 'left' | 'right', top: boolean) => {
    const tw = ctx.measureText(text).width;
    const x0 = align === 'left' ? x - 4 : x - tw - 4;
    ctx.fillStyle = 'rgba(8,12,15,0.72)';
    ctx.fillRect(x0, top ? y - 3 : y - 14, tw + 8, 17);
  };
  ctx.textBaseline = 'top';
  const timeLabel = `T+${frame.t.toFixed(1)} S`;
  const altLabel = `ALT ${frame.altitude.toFixed(1)} M`;
  chip('DOWN CAM', pad, pad, 'left', true);
  chip(timeLabel, pad, pad + 16, 'left', true);
  chip(altLabel, w - pad, pad, 'right', true);
  ctx.fillStyle = PAPER;
  ctx.fillText('DOWN CAM', pad, pad);
  ctx.fillStyle = 'rgba(239,238,232,0.6)';
  ctx.fillText(timeLabel, pad, pad + 16);
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'right';
  ctx.fillText(altLabel, w - pad, pad);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const off = found.found ? Math.hypot(found.x * w - cx, found.y * h - cy) * metersPerPx : 0;
  let status = 'SEARCHING';
  if (frame.mode === 'idle' || frame.mode === 'rest') status = 'ON DECK';
  else if (frame.mode === 'takeoff') status = 'CLIMBING';
  else if (frame.mode === 'hold' || frame.mode === 'climb') status = frame.splashAge >= 0 ? 'DART IN POOL' : 'RELEASE';
  else if (frame.mode === 'return') status = 'TO HOLDING POINT';
  else if (frame.mode === 'hover') status = frame.boat.done ? 'HOLD · USV CLEAR' : 'HOLD · USV IN COURSE';
  else if (frame.mode === 'descend') status = `DESCENT · ${Math.max(0, frame.altitude - DECK_HEIGHT - REST_OFFSET).toFixed(1)} M · ${off.toFixed(2)} M OFF`;
  else if (frame.cvTarget === 'pad') status = !found.found ? 'SEARCHING PAD' : frame.padLock ? `PAD LOCKED · ${off.toFixed(1)} M` : `PAD · OFFSET ${off.toFixed(1)} M`;
  else if (found.found) status = frame.lock ? `LOCKED · ${off.toFixed(1)} M` : `TARGET · OFFSET ${off.toFixed(1)} M`;
  chip(status, pad, h - pad, 'left', false);
  ctx.fillStyle = found.found && frame.cvTarget !== 'none' ? DETECT_GREEN : `rgba(${TEAL},1)`;
  ctx.fillText(status, pad, h - pad);

  // What the vision has confirmed: shape, color, symbol.
  const checks = detectionChecks(found, frame.cvTarget);
  ctx.textAlign = 'right';
  checks.forEach((c, i) => {
    const y = h - pad - (checks.length - 1 - i) * 16 - (w < 300 ? 18 : 20);
    const text = `${c.label} ${c.ok ? 'OK' : '··'}`;
    chip(text, w - pad, y, 'right', false);
    ctx.fillStyle = c.ok ? DETECT_GREEN : 'rgba(239,238,232,0.45)';
    ctx.fillText(text, w - pad, y);
  });
  ctx.textAlign = 'left';
}
