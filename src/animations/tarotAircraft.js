// Shared Tarot 650 geometry for the RTX and AIMM flight scenes.
const skidDepth = 1.80,
  skidRadius = .045;
const clampJawDepth = extend => .95 + .60 * extend;

/** @typedef {{ x: number, y: number, scale: number, yaw: number, pitch: number, roll: number }} AircraftPose */
/** @typedef {{ extend: number, open: number }} ClampPose */

/** @param {CanvasRenderingContext2D} ctx */
export function createTarotRenderer(ctx) {
  let rig;
  let polys = [];
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const smooth = (min, max, value) => {
    const t = clamp((value - min) / (max - min));
    return t * t * (3 - 2 * t);
  };
  function rotate(p, yaw, pitch, roll = 0) {
    let x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw),
      z = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw),
      y = p[1] * Math.cos(pitch) + z * Math.sin(pitch);
    z = -p[1] * Math.sin(pitch) + z * Math.cos(pitch);
    return [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll), z];
  }
  function project(p) {
    const q = rotate(p, rig.yaw, rig.pitch, rig.roll),
      k = rig.scale * 8 / (8 + q[2]);
    return [rig.x + q[0] * k, rig.y - q[1] * k, q[2]];
  }
  function shade(color, n) {
    return 'rgb(' + color.map(c => Math.round(clamp(c * n, 0, 255))).join(',') + ')';
  }
  function face(points, color, edge = true) {
    const a = rotate(points[0], rig.yaw, rig.pitch, rig.roll),
      b = rotate(points[1], rig.yaw, rig.pitch, rig.roll),
      c = rotate(points[2], rig.yaw, rig.pitch, rig.roll),
      u = b.map((v, i) => v - a[i]),
      v = c.map((x, i) => x - a[i]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      len = Math.hypot(...n) || 1;
    n = n.map(x => x / len);
    const key = Math.abs(n[0] * -.42 + n[1] * .78 - n[2] * .46),
      fill = Math.abs(n[2]),
      metal = Math.min(...color) > 105 && Math.max(...color) - Math.min(...color) < 50;
    const light = .30 + .62 * key + .16 * fill + (metal ? .18 * Math.pow(key, 9) : 0),
      pp = points.map(project);
    polys.push({
      p: pp,
      z: pp.reduce((s, p) => s + p[2], 0) / pp.length,
      color: shade(color, light),
      highlight: shade(color, light * (metal ? 1.15 : 1.06)),
      shadow: shade(color, light * (metal ? .86 : .92)),
      edge,
      metal
    });
  }
  function box(x, y, z, w, h, d, col, angle = 0) {
    let p = [[-w / 2, -h / 2, -d / 2], [w / 2, -h / 2, -d / 2], [w / 2, -h / 2, d / 2], [-w / 2, -h / 2, d / 2], [-w / 2, h / 2, -d / 2], [w / 2, h / 2, -d / 2], [w / 2, h / 2, d / 2], [-w / 2, h / 2, d / 2]].map(q => [x + q[0] * Math.cos(angle) + q[2] * Math.sin(angle), y + q[1], z - q[0] * Math.sin(angle) + q[2] * Math.cos(angle)]);
    [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]].forEach(f => face(f.map(i => p[i]), col));
  }
  function plate(y, w, d, h, col) {
    const outline = [[-.7, -1], [.7, -1], [1, -.65], [1, .65], [.7, 1], [-.7, 1], [-1, .65], [-1, -.65]],
      bottom = outline.map(q => [q[0] * w, y - h / 2, q[1] * d]),
      top = outline.map(q => [q[0] * w, y + h / 2, q[1] * d]);
    face(top, col);
    face([...bottom].reverse(), col);
    for (let i = 0; i < 8; i++) face([bottom[i], bottom[(i + 1) % 8], top[(i + 1) % 8], top[i]], col);
  }
  function cylinder(x, y, z, r, h, col, axis = 'y', segments = 28) {
    let top = [],
      bottom = [];
    for (let i = 0; i < segments; i++) {
      let a = i / segments * Math.PI * 2,
        c = Math.cos(a) * r,
        s = Math.sin(a) * r;
      if (axis === 'y') {
        top.push([x + c, y + h / 2, z + s]);
        bottom.push([x + c, y - h / 2, z + s]);
      } else {
        top.push([x + c, y + s, z - h / 2]);
        bottom.push([x + c, y + s, z + h / 2]);
      }
    }
    face(top, col);
    face(bottom, col);
    for (let i = 0; i < segments; i++) face([bottom[i], bottom[(i + 1) % segments], top[(i + 1) % segments], top[i]], col);
  }
  function tube(a, b, r, col, segments = 18) {
    let axis = b.map((v, i) => v - a[i]),
      len = Math.hypot(...axis);
    axis = axis.map(v => v / len);
    let side = Math.abs(axis[1]) < .9 ? [axis[2], 0, -axis[0]] : [1, 0, 0],
      sl = Math.hypot(...side);
    side = side.map(v => v / sl);
    const up = [axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2], axis[0] * side[1] - axis[1] * side[0]],
      rings = [a, b].map(p => Array.from({
        length: segments
      }, (_, i) => p.map((x, k) => x + r * (side[k] * Math.cos(i / segments * Math.PI * 2) + up[k] * Math.sin(i / segments * Math.PI * 2)))));
    face(rings[0], col, false);
    face(rings[1], col, false);
    for (let i = 0; i < segments; i++) face([rings[0][i], rings[0][(i + 1) % segments], rings[1][(i + 1) % segments], rings[1][i]], col, false);
  }
  function deckSlot(x, y, z) {
    const pts = [[-.025, -.12], [.025, -.12], [.035, -.10], [.035, .10], [.025, .12], [-.025, .12], [-.035, .10], [-.035, -.10]];
    face(pts.map(p => [x + p[0], y, z + p[1]]), [12, 15, 17], false);
  }
  function rotor(x, y, z, a, power) {
    const flying = power > 0;
    if (flying) {
      const center = project([x, y, z]),
        xrim = project([x + 1, y, z]),
        zrim = project([x, y, z + 1]);
      ctx.save();
      ctx.globalAlpha = power;
      ctx.translate(center[0], center[1]);
      ctx.transform(xrim[0] - center[0], xrim[1] - center[1], zrim[0] - center[0], zrim[1] - center[1], 0, 0);
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(148,156,155,.055)';
      ctx.fill();
      ctx.lineWidth = .012;
      ctx.strokeStyle = 'rgba(179,188,187,.12)';
      ctx.stroke();
      ctx.restore();
    }
    const shape = [[-.065, 0], [-.10, .22], [-.125, .74], [-.065, .99], [.015, 1], [.075, .72], [.06, .25], [.065, 0], [.10, -.22], [.125, -.74], [.065, -.99], [-.015, -1], [-.075, -.72], [-.06, -.25]];
    face(shape.map(q => [x + q[0] * Math.cos(a) + q[1] * Math.sin(a), y, z - q[0] * Math.sin(a) + q[1] * Math.cos(a)]), flying ? [39, 44, 48] : [48, 54, 59], false);
  }
  function bar(a, b, r, col) {
    let d = b.map((v, i) => v - a[i]),
      len = Math.hypot(...d);
    d = d.map(v => v / len);
    let side = Math.abs(d[1]) < .9 ? [d[2], 0, -d[0]] : [1, 0, 0],
      sl = Math.hypot(...side);
    side = side.map(v => v / sl * r);
    let up = [d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]];
    let pts = [];
    for (let q of [a, b]) for (let [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pts.push(q.map((n, i) => n + side[i] * u + up[i] * v));
    for (let f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) face(f.map(i => pts[i]), col);
  }
  // Illustrative fasteners: head, socket, threaded shank and a separate washer.
  // Each bolt follows its parent part, then withdraws along its mounting axis.
  function washer(x, y, z, outer, inner, dir) {
    const metal = [156, 166, 169],
      n = 12;
    for (let i = 0; i < n; i++) {
      let a = i / n * Math.PI * 2,
        b = (i + 1) / n * Math.PI * 2;
      let point = (r, t, h) => [x + Math.cos(t) * r, y + dir * h, z + Math.sin(t) * r];
      face([point(inner, a, .012), point(outer, a, .012), point(outer, b, .012), point(inner, b, .012)], metal);
      face([point(outer, a, 0), point(outer, b, 0), point(outer, b, .012), point(outer, a, .012)], metal);
    }
  }
  function fastener(x, y, z, e, dir = 1, travel = .52, length = .19, r = .055) {
    r *= .68;
    length *= .90;
    const lift = travel * smooth(0, .85, e),
      seat = y + dir * (.014 + lift),
      shaft = r * .43,
      metal = [160, 171, 174];
    washer(x, y + dir * lift * .28, z, r * 1.22, shaft * 1.18, dir);
    cylinder(x, seat - dir * length * .5, z, shaft, length, metal, 'y', 10);
    if (e > .08) for (let i = 1; i <= 4; i++) cylinder(x, seat - dir * length * i / 5, z, shaft * 1.17, .009, [144, 157, 153], 'y', 10);
    cylinder(x, seat + dir * .019, z, r, .038, metal, 'y', 6);
    const socket = [];
    for (let i = 0; i < 6; i++) {
      let a = i / 6 * Math.PI * 2;
      socket.push([x + Math.cos(a) * r * .43, seat + dir * .0385, z + Math.sin(a) * r * .43]);
    }
    face(socket, [25, 31, 32]);
  }
  // Mechanical details are illustrative, with simpler geometry at flight-view scale.
  function ring(x, y, z, outer, inner, h, col, axis = 'y', segments = 24) {
    const pt = (r, a, t) => axis === 'y' ? [x + Math.cos(a) * r, y + t, z + Math.sin(a) * r] : [x + Math.cos(a) * r, y + Math.sin(a) * r, z + t];
    for (let i = 0; i < segments; i++) {
      const a = i / segments * Math.PI * 2,
        b = (i + 1) / segments * Math.PI * 2;
      face([pt(outer, a, -h / 2), pt(outer, b, -h / 2), pt(outer, b, h / 2), pt(outer, a, h / 2)], col, false);
      face([pt(inner, a, h / 2), pt(outer, a, h / 2), pt(outer, b, h / 2), pt(inner, b, h / 2)], col);
      face([pt(inner, a, -h / 2), pt(inner, b, -h / 2), pt(outer, b, -h / 2), pt(outer, a, -h / 2)], col);
      face([pt(inner, a, -h / 2), pt(inner, a, h / 2), pt(inner, b, h / 2), pt(inner, b, -h / 2)], col, false);
    }
  }
  function motorAssembly(x, y, z, e) {
    const dark = [44, 49, 54],
      metal = [140, 151, 155],
      copper = [150, 94, 57],
      cap = y + .105 + e * .10;
    cylinder(x, y - .135, z, .213, .026, dark, 'y', 24);
    cylinder(x, y - .109, z, .175, .025, metal, 'y', 24);
    cylinder(x, y - .018, z, .137, .15, [65, 72, 74], 'y', 24);
    cylinder(x, y, z, .204, .19, [66, 75, 82], 'y', 16);
    cylinder(x, y - .080, z, .209, .024, metal, 'y', 16);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const dx = Math.cos(angle),
        dz = Math.sin(angle);
      const vent = (radius, width, low, high, color) => {
        const edge = (side, height) => [x + dx * radius - dz * side * width, y + height, z + dz * radius + dx * side * width];
        face([edge(-1, low), edge(1, low), edge(1, high), edge(-1, high)], color, false);
      };
      vent(.207, .040, -.030, .045, [24, 29, 33]);
      vent(.209, .025, -.022, .016, copper);
    }
    cylinder(x, y + .11, z, .211, .023, metal, 'y', 16);
    cylinder(x, y + .128, z, .165, .012, [61, 72, 79], 'y', 16);
    cylinder(x, cap + .052, z, .028, .10, [173, 183, 188], 'y', 16);
    cylinder(x, cap + .094, z, .022, .014, [95, 108, 115], 'y', 12);
  }
  function frontHousing(x, y, z, w, h, d, col) {
    const hw = w / 2,
      hh = h / 2,
      bevel = Math.min(h * .18, .026);
    const outline = [[-hw + bevel, -hh], [hw - bevel, -hh], [hw, -hh + bevel], [hw, hh - bevel], [hw - bevel, hh], [-hw + bevel, hh], [-hw, hh - bevel], [-hw, -hh + bevel]];
    const front = outline.map(([u, v]) => [x + u, y + v, z - d / 2]);
    const back = outline.map(([u, v]) => [x + u, y + v, z + d / 2]);
    face(front, col, false);
    face(back, col, false);
    for (let i = 0; i < outline.length; i++) {
      const next = (i + 1) % outline.length;
      face([front[i], front[next], back[next], back[i]], col, false);
    }
  }
  function optics(x, y, z, r) {
    const n = 14;
    cylinder(x, y, z, r, .030, [37, 44, 48], 'z', n);
    ring(x, y, z - .018, r * .91, r * .72, .012, [132, 147, 153], 'z', n);
    cylinder(x, y, z - .027, r * .72, .014, [10, 20, 25], 'z', n);
    cylinder(x, y, z - .036, r * .57, .004, [44, 80, 89], 'z', n);
    cylinder(x, y, z - .039, r * .28, .002, [10, 18, 23], 'z', n);
  }
  function stereoCamera(x, y, z, e) {
    const front = z - .105;
    frontHousing(x, y, z, .84, .23, .21, [137, 149, 154]);
    frontHousing(x, y, front - .035, .79, .176, .008, [27, 34, 38]);
    for (const side of [-1, 1]) box(x + side * .30, y + .125, z + .042, .10, .055, .16, [81, 98, 104]);
    optics(x - .286, y, front - .055 - e * .045, .067);
    optics(x + .286, y, front - .055 - e * .045, .067);
    optics(x + .071, y + .007, front - .055 - e * .025, .031);
    box(x - .074, y, front - .045, .092, .056, .008, [63, 74, 76]);
  }
  function visionBoard(x, y, z, kind) {
    const green = [33, 64, 52],
      dark = [29, 36, 40],
      metal = [155, 164, 161],
      w = kind === 'flow' ? .28 : .25,
      d = kind === 'flow' ? .25 : .28;
    function panel(px, py, pz, ww, hh, dd, col) {
      box(x + px, y - py, z + pz, ww, hh, dd, col);
    }
    function round(px, py, pz, r, h, col) {
      cylinder(x + px, y - py, z + pz, r, h, col, 'y', 20);
    }
    panel(0, 0, 0, w, .018, d, green);
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) {
      round(sx * (w / 2 - .025), .012, sz * (d / 2 - .025), .015, .010, [156, 140, 91]);
      round(sx * (w / 2 - .025), .018, sz * (d / 2 - .025), .007, .003, [18, 29, 25]);
    }
    panel(0, .028, 0, .11, .040, .11, dark);
    round(0, .061, 0, .053, .040, [50, 57, 62]);
    round(0, .084, 0, .047, .012, metal);
    round(0, .092, 0, .035, .006, [14, 29, 36]);
    round(-.008, .096, -.009, .009, .002, [75, 110, 118]);
    panel(.01, .028, d / 2 - .025, .10, .035, .04, [174, 177, 163]);
    panel(.01, .047, d / 2 - .02, .067, .003, .017, [54, 62, 54]);
  }
  function drone(e, spin, rotorPower, claw, gps) {
    const dark = [48, 53, 58],
      carbon = [49, 56, 63],
      blue = [49, 78, 137],
      alloy = [151, 161, 164],
      copper = [116, 84, 63];
    const deckY = .12 + e * .24;
    // A light edge between dark laminate layers makes both frame plates read in flight.
    plate(-.08, .64, .98, .055, [81, 91, 97]);
    plate(-.063, .628, .962, .028, carbon);
    plate(deckY, .61, .94, .045, [92, 102, 108]);
    plate(deckY + .015, .598, .924, .021, [55, 63, 70]);
    for (const side of [-1, 1]) {
      const x = side * .595;
      box(x, deckY - .10, .12, .057, .14, .86, [63, 73, 80]);
      for (let slot = 0; slot < 5; slot++) {
        box(x + side * .030, deckY - .086, -.16 + slot * .14, .008, .042, .071, [22, 28, 32]);
      }
      const skidY = -skidDepth - e * .48;
      tube([side * .81, skidY, -1.02], [side * .81, skidY, 1.02], skidRadius, [86, 98, 105], 8);
    }
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) {
      let x = sx * 1.64,
        z = sz * 1.48,
        y = -.03 - e * .12,
        angle = Math.atan2(sx * 1.2, sz * 1.1);
      tube([sx * .36, y, sz * .42], [x, y, z], .073, carbon, 12);
      box(sx * .62, y, sz * .63, .23, .15, .25, [72, 80, 85], angle);
      box(sx * .62, y + .063, sz * .63, .245, .038, .24, [110, 121, 124], angle);
      box(sx * 1.4, y + .01, sz * 1.28, .23, .15, .3, blue, angle);
      let rad = [sx * .74, sz * .67],
        tan = [-rad[1], rad[0]],
        guard = [];
      for (let [r, t] of [[.15, -.86], [.83, -.65], [1.05, 0], [.83, .65], [.15, .86]]) guard.push([x + rad[0] * r + tan[0] * t, y + .22, z + rad[1] * r + tan[1] * t]);
      for (let i = 0; i < guard.length - 1; i++) bar(guard[i], guard[i + 1], .034, blue);
      bar([x, y + .02, z], guard[0], .024, blue);
      bar([x, y + .02, z], guard[4], .024, blue);
      cylinder(x, y + .08, z, .23, .08, blue);
      let my = .19 + e * .70;
      motorAssembly(x, my, z, e);
      let py = .39 + e * 1.36;
      rotor(x, py, z, spin * (sx * sz) + sx + sz * .8, rotorPower);
      fastener(x, py + .009, z, e, 1, .40, .16, .063);
      // Paired motor screws descend from the motor mounting face.
      for (let side of [-1, 1]) fastener(x + tan[0] * side * .15, my - .115, z + tan[1] * side * .15, e, -1, .37, .14, .044);
      // A guard fastener lifts away from each blue mounting bracket.
      fastener(sx * 1.4, y + .09, sz * 1.28, e, 1, .55, .18, .052);
      box(sx * 1.10, y + .08, sz * .98, .19, .11, .42, dark, angle);
      box(sx * 1.10, y + .142, sz * .98, .13, .01, .22, [90, 98, 105], angle);
      const light = sz < 0 ? [226, 84, 56] : [103, 192, 136];
      box(sx * 1.25, y + .105, sz * 1.12, .18, .10, .134, [29, 37, 41], angle);
      box(sx * 1.28, y + .141, sz * 1.15, .142, .035, .073, light, angle);
      const skidY = -skidDepth - e * .48;
      tube([sx * .43, -.2 - e * .12, sz * .58], [sx * .81, skidY, sz * .83], .037, [77, 89, 95], 8);
      cylinder(sx * .81, skidY + .035, sz * .83, .068, .075, dark, 'y', 10);
      cylinder(sx * .42, .26 + e * .43, sz * .61, .025, .26 + e * .1, alloy, 'y', 8);
      fastener(sx * .43, .145 + e * .24, sz * .76, e, 1, .60, .22, .058);
      deckSlot(sx * .25, .146 + e * .24, sz * .60);
      deckSlot(sx * .25, -.050, sz * .60);
      fastener(sx * .46, -.13, sz * .77, e, -1, .46, .20, .055);
    }
    plate(.35 + e * .64, .58, .69, .055, [36, 59, 48]);
    for (let i = 0; i < 6; i++) box(-.34 + i * .13, .39 + e * .64, .57, .045, .025, .075, copper);
    const electronicsY = .3775 + e * 1.58;
    const flightControllerX = -.31,
      jetsonX = .23,
      electronicsZ = .02;
    box(flightControllerX, electronicsY + .135, electronicsZ, .42, .26, .43, [187, 91, 40]);
    box(flightControllerX, electronicsY + .271, electronicsZ, .30, .018, .29, [46, 47, 44]);
    box(jetsonX, electronicsY + .09, electronicsZ, .62, .17, .69, [64, 75, 79]);
    box(jetsonX, electronicsY + .20, electronicsZ, .54, .07, .59, [117, 129, 135]);
    for (let i = 0; i < 7; i++) box(jetsonX - .225 + i * .075, electronicsY + .277, electronicsZ, .035, .10, .55, [135, 146, 151]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      fastener(jetsonX + x * .27, electronicsY + .175, electronicsZ + z * .285, e, 1, .43, .16, .046);
    }
    box(.20, .46 + e * .81, .53, .39, .15, .25, dark);
    bar([.28, .53 + e * .81, .63], [.28, 1.04 + e * .9, .63], .014, dark);
    box(.58, .35 + e * .83, .20, .10, .025, .55, [35, 57, 47]);
    for (let i = 0; i < 6; i++) box(.58, .37 + e * .83, -.02 + i * .067, .08, .012, .025, copper);
    const batteryY = -.38 - e * .87;
    box(0, batteryY, .15, .78, .39, .95, [66, 74, 85]);
    for (const end of [-1, 1]) box(0, batteryY, .15 + end * .447, .805, .397, .061, [37, 43, 49]);
    for (const z of [-.10, .39]) box(0, batteryY, z, .822, .418, .12, [29, 34, 39]);
    box(.395, batteryY, .145, .014, .16, .285, [168, 178, 181]);
    box(.405, batteryY - .018, .145, .006, .048, .245, [55, 85, 138]);
    box(0, batteryY - .205, .15, .57, .022, .46, [49, 63, 75]);
    stereoCamera(0, -.18 - e * .24, -1.08 - e * .30, e);
    visionBoard(.38, -.37 - e * .9, -.35, 'camera');
    visionBoard(-.38, .27 + e * .54, -.67, 'flow');
    for (let i = 0; i < 3; i++) bar([-.33 + i * .11, .42 + e * .64, .54], [jetsonX - .09 + i * .09, electronicsY + .055, electronicsZ + .345], .009, i === 1 ? [191, 60, 40] : [211, 168, 61]);
    if (gps) {
      cylinder(.37, .95, .31, .021, .47, [76, 88, 95], 'y', 10);
      cylinder(.37, 1.20, .31, .14, .062, [180, 190, 192], 'y', 16);
      cylinder(.37, 1.24, .31, .12, .022, [201, 210, 211], 'y', 16);
    }
    drawClamp(claw.extend, claw.open);
  }
  function drawClamp(extend, open) {
    const metal = [157, 172, 181],
      housing = [66, 79, 88],
      jaw = [190, 133, 71],
      rubber = [45, 53, 58];
    const jawY = -clampJawDepth(extend),
      railY = jawY + .16;
    box(0, -.64, 0, .61, .12, .46, housing);
    box(0, (-.69 + railY) / 2, 0, .21, Math.abs(railY + .69) + .06, .21, metal);
    box(0, railY, 0, .92, .12, .36, housing);
    const spread = .63 + open * .30;
    for (const side of [-1, 1]) {
      const x = side * spread;
      box(x / 2, railY + .017, 0, spread, .062, .18, metal);
      box(x, railY - .022, 0, .18, .16, .31, metal);
      box(x, jawY, 0, .13, .34, .43, jaw);
      box(x - side * .075, jawY, 0, .065, .23, .36, rubber);
    }
  }
  function drawPolys() {
    polys.sort((a, b) => b.z - a.z);
    for (const f of polys) {
      ctx.beginPath();
      f.p.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      const minX = Math.min(...f.p.map(p => p[0])),
        maxX = Math.max(...f.p.map(p => p[0])),
        minY = Math.min(...f.p.map(p => p[1])),
        maxY = Math.max(...f.p.map(p => p[1]));
      if (f.edge && maxX - minX > 8 && maxY - minY > 5) {
        const g = ctx.createLinearGradient(minX, minY, maxX + .01, maxY + .01);
        g.addColorStop(0, f.highlight);
        g.addColorStop(.65, f.color);
        g.addColorStop(1, f.shadow);
        ctx.fillStyle = g;
      } else ctx.fillStyle = f.color;
      ctx.fill();
      if (f.edge && f.metal) {
        ctx.lineWidth = .25;
        ctx.strokeStyle = 'rgba(206,214,210,.11)';
        ctx.stroke();
      }
    }
  }

  /**
   * @param {AircraftPose} pose
   * @param {number} spin
   * @param {number} rotorPower
   * @param {ClampPose} claw
   * @param {boolean} [gps]
   */
  function draw(pose, spin, rotorPower, claw, gps = false) {
    rig = pose;
    polys = [];
    drone(0, spin, rotorPower, claw, gps);
    drawPolys();
  }
  return {
    draw,
    rotate,
    skidDepth,
    skidRadius,
    clampJawDepth
  };
}
