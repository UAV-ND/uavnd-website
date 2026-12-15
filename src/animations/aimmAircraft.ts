// The club's AIMM quad, modelled from photos: X-frame with black carbon arms,
// blue 3D-printed side rails joining front and rear arms, red/black motors on
// round mounts with black three-blade props, a GPS puck on a mast, an orange
// printed box, an antenna, a Jetson board with finned heatsink at the front,
// and a blue under-mount ring that holds the orange foam dart.
// Body axes: f = forward, u = up, r = right (meters, before display scale).

export type V3 = [number, number, number];
export type Projected = [number, number, number] | null;
export type Projector = (p: V3) => Projected;

export type AircraftPose = {
  position: V3;
  yaw: number; // radians, heading in the ground plane (0 = +x)
  pitch: number; // nose-down positive
  roll: number; // right-wing-down positive
  scale: number; // display exaggeration
  rotor: number; // 0..1 motor power
  spin: number; // prop angle
  dart: boolean; // dart still held in the under-mount
};

const BLACK = '#16181a';
const CARBON = '#24282b';
const BLUE = '#2f5bd3';
const BLUE_DARK = '#2347a8';
const RED = '#c8202f';
const ORANGE = '#ff6a1a';

type Prim =
  | { kind: 'poly'; pts: V3[]; fill: string; stroke?: string }
  | { kind: 'line'; a: V3; b: V3; color: string; width: number };

export function aircraftBasis(pose: AircraftPose) {
  const cy = Math.cos(pose.yaw);
  const sy = Math.sin(pose.yaw);
  const F0: V3 = [cy, 0, sy];
  const R0: V3 = [-sy, 0, cy];
  const U0: V3 = [0, 1, 0];
  const cp = Math.cos(pose.pitch);
  const sp = Math.sin(pose.pitch);
  const F: V3 = [F0[0] * cp - U0[0] * sp, F0[1] * cp - U0[1] * sp, F0[2] * cp - U0[2] * sp];
  const U1: V3 = [F0[0] * sp + U0[0] * cp, F0[1] * sp + U0[1] * cp, F0[2] * sp + U0[2] * cp];
  const cr = Math.cos(pose.roll);
  const sr = Math.sin(pose.roll);
  const R: V3 = [R0[0] * cr + U1[0] * sr, R0[1] * cr + U1[1] * sr, R0[2] * cr + U1[2] * sr];
  const U: V3 = [-R0[0] * sr + U1[0] * cr, -R0[1] * sr + U1[1] * cr, -R0[2] * sr + U1[2] * cr];
  return { F, U, R };
}

/** World position of a body-frame point (f, u, r) in meters. */
export function bodyToWorld(pose: AircraftPose, f: number, u: number, r: number): V3 {
  const { F, U, R } = aircraftBasis(pose);
  const s = pose.scale;
  return [
    pose.position[0] + (F[0] * f + U[0] * u + R[0] * r) * s,
    pose.position[1] + (F[1] * f + U[1] * u + R[1] * r) * s,
    pose.position[2] + (F[2] * f + U[2] * u + R[2] * r) * s,
  ];
}

// Dart sits in the under-mount; this is its tip position in body coordinates.
export const DART_BODY: [number, number, number] = [0, -0.2, 0];

function circle(cf: number, cu: number, cr: number, radius: number, n = 14): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    out.push([cf + Math.cos(a) * radius, cu, cr + Math.sin(a) * radius]);
  }
  return out;
}

function box(cf: number, cu: number, cr: number, lf: number, lu: number, lr: number) {
  const f0 = cf - lf / 2;
  const f1 = cf + lf / 2;
  const u0 = cu - lu / 2;
  const u1 = cu + lu / 2;
  const r0 = cr - lr / 2;
  const r1 = cr + lr / 2;
  return {
    top: [[f0, u1, r0], [f1, u1, r0], [f1, u1, r1], [f0, u1, r1]] as [number, number, number][],
    bottom: [[f0, u0, r0], [f1, u0, r0], [f1, u0, r1], [f0, u0, r1]] as [number, number, number][],
    front: [[f1, u0, r0], [f1, u1, r0], [f1, u1, r1], [f1, u0, r1]] as [number, number, number][],
    back: [[f0, u0, r0], [f0, u1, r0], [f0, u1, r1], [f0, u0, r1]] as [number, number, number][],
    left: [[f0, u0, r0], [f1, u0, r0], [f1, u1, r0], [f0, u1, r0]] as [number, number, number][],
    right: [[f0, u0, r1], [f1, u0, r1], [f1, u1, r1], [f0, u1, r1]] as [number, number, number][],
  };
}

const MOTORS: [number, number][] = [
  [0.3, 0.3],
  [0.3, -0.3],
  [-0.3, 0.3],
  [-0.3, -0.3],
];

export function drawAircraft(ctx: CanvasRenderingContext2D, project: Projector, focal: number, pose: AircraftPose) {
  const W = (f: number, u: number, r: number) => bodyToWorld(pose, f, u, r);
  const prims: Prim[] = [];
  const poly = (pts: [number, number, number][], fill: string, stroke?: string) =>
    prims.push({ kind: 'poly', pts: pts.map(([f, u, r]) => W(f, u, r)), fill, stroke });
  const line = (a: [number, number, number], b: [number, number, number], color: string, width: number) =>
    prims.push({ kind: 'line', a: W(...a), b: W(...b), color, width });
  const boxFaces = (b: ReturnType<typeof box>, top: string, side: string) => {
    poly(b.bottom, side);
    poly(b.front, side);
    poly(b.back, side);
    poly(b.left, side);
    poly(b.right, side);
    poly(b.top, top);
  };

  // Under-mount: blue struts down to a ring, with the dart held through it.
  for (const [f, r] of [[0.07, 0.07], [0.07, -0.07], [-0.07, 0]] as [number, number][]) {
    line([f, -0.02, r], [f * 0.6, -0.14, r * 0.6], BLUE, 0.03);
  }
  poly(circle(0, -0.14, 0, 0.075), BLUE_DARK, BLUE);
  if (pose.dart) {
    line([0, -0.06, 0], [0, -0.2, 0], ORANGE, 0.05);
  }

  // Arms (black carbon) from the center plate to the motors.
  for (const [f, r] of MOTORS) line([0, 0.02, 0], [f, 0.02, r], CARBON, 0.035);
  // Center plate.
  boxFaces(box(0, 0.01, 0, 0.2, 0.03, 0.2), BLACK, '#0f1112');
  // Blue side rails joining front and rear arms on each side.
  for (const side of [1, -1]) {
    boxFaces(box(0, 0.035, 0.32 * side, 0.62, 0.035, 0.045), BLUE, BLUE_DARK);
    boxFaces(box(0.3, 0.03, 0.3 * side, 0.08, 0.04, 0.08), BLUE, BLUE_DARK);
    boxFaces(box(-0.3, 0.03, 0.3 * side, 0.08, 0.04, 0.08), BLUE, BLUE_DARK);
  }
  // Jetson board + finned heatsink on the front edge.
  boxFaces(box(0.15, 0.045, 0, 0.1, 0.02, 0.13), '#1d2124', '#101213');
  for (let i = -2; i <= 2; i += 1) line([0.11, 0.065, i * 0.022], [0.19, 0.065, i * 0.022], '#3a3f43', 0.008);
  // Orange printed box and antenna.
  boxFaces(box(-0.05, 0.065, 0.06, 0.07, 0.06, 0.07), ORANGE, '#c9521a');
  line([-0.07, 0.03, -0.07], [-0.07, 0.2, -0.07], BLACK, 0.012);
  // GPS mast and puck.
  line([0, 0.03, 0], [0, 0.24, 0], BLACK, 0.018);
  poly(circle(0, 0.24, 0, 0.07), '#1f2326', '#0c0d0e');

  // Motors (mount disc, red can) and props.
  for (const [f, r] of MOTORS) {
    poly(circle(f, 0.04, r, 0.055), BLACK);
    poly(circle(f, 0.075, r, 0.035), RED, '#7d1520');
    if (pose.rotor > 0.25) {
      poly(circle(f, 0.095, r, 0.19, 18), `rgba(190,198,204,${0.05 + 0.07 * pose.rotor})`, 'rgba(200,208,214,0.14)');
    } else {
      const dir = (f > 0) === (r > 0) ? 1 : -1;
      for (let k = 0; k < 3; k += 1) {
        const a = pose.spin * dir + (k * Math.PI * 2) / 3;
        line([f, 0.095, r], [f + Math.cos(a) * 0.19, 0.095, r + Math.sin(a) * 0.19], BLACK, 0.03);
      }
    }
  }

  // Painter's sort by average camera depth, then draw.
  const drawn = prims
    .map((p) => {
      const pts = p.kind === 'poly' ? p.pts.map(project) : [project(p.a), project(p.b)];
      if (pts.some((q) => !q)) return null;
      const depth = pts.reduce((s, q) => s + (q as [number, number, number])[2], 0) / pts.length;
      return { p, pts: pts as [number, number, number][], depth };
    })
    .filter((x): x is { p: Prim; pts: [number, number, number][]; depth: number } => !!x)
    .sort((a, b) => b.depth - a.depth);

  for (const { p, pts, depth } of drawn) {
    if (p.kind === 'poly') {
      ctx.beginPath();
      pts.forEach((q, i) => (i === 0 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1])));
      ctx.closePath();
      ctx.fillStyle = p.fill;
      ctx.fill();
      if (p.stroke) {
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1, (p.width * pose.scale * focal) / depth);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
}
