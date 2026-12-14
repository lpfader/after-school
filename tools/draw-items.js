// Draws item sprites: the red-and-black soccer ball and the Big Tom RC rock crawler.
// Writes assets/sprites/soccer_ball/* and assets/sprites/rc_car/*
// Usage: node tools/draw-items.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

const INK = '#1a1424';
const ICON_W = 48, ICON_H = 36;   // every inventory icon uses this size
const deg = d => d * Math.PI / 180;

// =====================================================================
// Soccer ball: red with black patches, shaded as a real sphere so it can roll
// =====================================================================
const BALL = {
  red: '#d62828', redL: '#f05a5a', redD: '#8f1515',
  blk: '#1c1c22', blkL: '#3a3a46', shine: '#ffd6d6',
};
// Patch centres = the 12 corners of an icosahedron, turned so one faces the viewer.
// Rolling spins the ball around the viewing axis; 72 degrees brings the pattern back to the start.
const PHI = (1 + Math.sqrt(5)) / 2;
const PATCHES = (() => {
  const v = [];
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) v.push([0, s1, s2 * PHI], [s1, s2 * PHI, 0], [s2 * PHI, 0, s1]);
  const al = Math.atan2(1, PHI);
  return v.map(([x, y, z]) => {
    const n = Math.hypot(x, y, z); x /= n; y /= n; z /= n;
    return [x, y * Math.cos(al) - z * Math.sin(al), y * Math.sin(al) + z * Math.cos(al)];
  });
})();
const LIGHT = (() => { const l = [-0.5, -0.6, 0.62], n = Math.hypot(...l); return l.map(c => c / n); })();

function drawBall(c, cx, cy, r, spin) {
  const cs = Math.cos(spin), sn = Math.sin(spin);
  for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++)
    for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
      const dx = (i + 0.5 - cx) / r, dy = (j + 0.5 - cy) / r, d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const p = [dx, dy, Math.sqrt(1 - d2)];
      const q = [p[0] * cs + p[1] * sn, -p[0] * sn + p[1] * cs, p[2]];   // pattern spins with the ball
      let best = -1;
      for (const v of PATCHES) best = Math.max(best, q[0] * v[0] + q[1] * v[1] + q[2] * v[2]);
      const lam = p[0] * LIGHT[0] + p[1] * LIGHT[1] + p[2] * LIGHT[2];   // lighting stays fixed
      const black = best > 0.945;
      let col;
      if (lam > 0.93 && r >= 5) col = BALL.shine;
      else if (lam > 0.7) col = black ? BALL.blkL : BALL.redL;
      else if (lam > 0.25) col = black ? BALL.blk : BALL.red;
      else col = black ? BALL.blk : BALL.redD;
      c.set(i, j, col);
    }
}

function ballWorld(spin) {
  const c = canvas(12, 12);
  drawBall(c, 6, 6, 5, spin);
  c.outline(INK);
  return c;
}
function ballIcon() {
  const c = canvas(ICON_W, ICON_H);
  drawBall(c, 24, 16, 13, deg(10));
  c.outline(INK);
  for (let x = 14; x < 34; x++) if (Math.abs(x - 23.5) < 9.5) c.set(x, 32, '#5a5a66');   // floor shadow
  return c;
}

// =====================================================================
// Big Tom RC rock crawler (side view, faces right)
// =====================================================================
const CAR = {
  tire: '#1e1e22', tread: '#3a3a44', rim: '#d9dade', rimD: '#9a9aa2', hub: '#2a2a30', hubL: '#6a6a74',
  yel: '#f2c230', yelD: '#b38b14', grey: '#8d929b', greyL: '#b9bdc4', blk: '#1e1e22', blk2: '#2a2a30',
  seat: '#141418', light: '#fff6c0',
};

const TIRE_R = 8.5, KNOBS = 14, KNOB_STEP = 360 / KNOBS;
function wheel(c, cx, cy, phase) {
  c.ell(cx, cy, TIRE_R, TIRE_R, CAR.tire);
  for (let k = 0; k < KNOBS; k++) {            // knobby tread; 4 phases = one knob step, so it loops
    const a = deg(k * KNOB_STEP + phase * KNOB_STEP / 4);
    const a2 = a + deg(KNOB_STEP / 2);
    c.set(cx - 0.5 + Math.cos(a) * (TIRE_R - 1.2), cy - 0.5 + Math.sin(a) * (TIRE_R - 1.2), CAR.tread);
    c.set(cx - 0.5 + Math.cos(a2) * (TIRE_R - 0.3), cy - 0.5 + Math.sin(a2) * (TIRE_R - 0.3), null);   // gaps between knobs
  }
  c.ell(cx, cy, 4.8, 4.8, CAR.rim);            // white beadlock ring
  c.ell(cx, cy, 3.6, 3.6, CAR.rimD);
  c.ell(cx, cy, 3, 3, CAR.hub);
  for (let s = 0; s < 3; s++) {                // spokes turn with the wheel
    const a = deg(s * 120 + phase * 30);
    c.set(cx - 0.5 + Math.cos(a) * 1.6, cy - 0.5 + Math.sin(a) * 1.6, CAR.hubL);
  }
}

function shock(c, x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let s = 0; s <= n; s++) {
    const t = s / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    c.set(x, y, s % 2 ? CAR.yelD : CAR.yel);
    c.set(x + 1, y, CAR.yelD);
  }
}

// Layout (relative to ox, oy): 44 wide x 33 tall. Big wheels, tall stance, open cage.
const WHEEL_REAR = 9.5, WHEEL_FRONT = 34.5, WHEEL_Y = 24;
function drawCar(c, ox, oy, phase, bob) {
  const b = oy + bob;                                    // everything on the springs bounces
  // axles / links under the body
  c.rect(ox + 12, b + 20, 20, 2, CAR.blk2);
  c.line(ox + 16, b + 19, ox + WHEEL_REAR, oy + WHEEL_Y, CAR.blk2);
  c.line(ox + 28, b + 19, ox + WHEEL_FRONT, oy + WHEEL_Y, CAR.blk2);
  // body tub
  c.rect(ox + 4, b + 12, 4, 6, CAR.blk2);                // rear
  c.rect(ox + 8, b + 11, 28, 5, CAR.grey);               // side panel
  c.rect(ox + 8, b + 11, 28, 1, CAR.greyL);
  c.rect(ox + 7, b + 16, 30, 3, CAR.blk);                // lower body
  c.rect(ox + 36, b + 12, 5, 5, CAR.blk2);               // hood / nose
  c.rect(ox + 36, b + 12, 5, 1, CAR.grey);
  c.rect(ox + 41, b + 13, 2, 5, CAR.blk);                // front bumper
  c.set(ox + 42, b + 13, CAR.light); c.set(ox + 42, b + 14, CAR.light);
  // yellow coil-over shocks in the gap between the tyres, body down to the axle links
  shock(c, ox + 18, b + 15, ox + 17, oy + 23);
  shock(c, ox + 25, b + 15, ox + 26, oy + 23);
  // yellow lightning bolt
  [[9, 15], [10, 14], [11, 13], [12, 14], [13, 15], [14, 14], [15, 13], [16, 12], [17, 12], [12, 13], [13, 14]]
    .forEach(([x, y]) => c.set(ox + x, b + y, CAR.yel));
  // high-back seats seen through the open cage
  c.rect(ox + 17, b + 5, 3, 6, CAR.seat); c.rect(ox + 26, b + 5, 3, 6, CAR.seat);
  c.set(ox + 17, b + 5, CAR.blk2); c.set(ox + 26, b + 5, CAR.blk2);
  // yellow roll cage
  c.line(ox + 14, b + 2, ox + 33, b + 2, CAR.yel);       // roof rail
  c.line(ox + 15, b + 3, ox + 32, b + 3, CAR.yelD);
  c.line(ox + 14, b + 2, ox + 8, b + 10, CAR.yel);       // rear hoop
  c.line(ox + 15, b + 3, ox + 9, b + 10, CAR.yelD);
  c.line(ox + 23, b + 3, ox + 23, b + 10, CAR.yel);      // centre post
  c.line(ox + 33, b + 2, ox + 39, b + 11, CAR.yel);      // windscreen pillar
  c.line(ox + 33, b + 3, ox + 38, b + 11, CAR.yelD);
  // wheels last so they sit in front
  wheel(c, ox + WHEEL_REAR, oy + WHEEL_Y, phase);
  wheel(c, ox + WHEEL_FRONT, oy + WHEEL_Y, phase);
}

function carWorld(phase, bob) {
  const c = canvas(46, 36);
  drawCar(c, 1, 2, phase, bob);
  c.outline(INK);
  return c;
}
function carIcon() {
  const c = canvas(ICON_W, ICON_H);
  drawCar(c, 2, 0, 0, 0);
  c.outline(INK);
  return c;
}

// =====================================================================
// Write sheets
// =====================================================================
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));

const ballFrames = [
  { name: 'soccer_ball_world_idle_00', c: ballWorld(0), pivot: { x: 6, y: 11 } },
  ...[0, 1, 2, 3].map(k => ({ name: `soccer_ball_world_roll_0${k}`, c: ballWorld(deg(k * 18)), pivot: { x: 6, y: 11 } })),
  { name: 'soccer_ball_icon_00', c: ballIcon(), pivot: { x: 24, y: 18 } },
];
const ballAnims = {
  idle: { fps: 1, loop: true, flipX: false, frames: ['soccer_ball_world_idle_00'] },
  roll_right: { fps: 12, loop: true, flipX: false, speed: 40, frames: ['soccer_ball_world_roll_00', 'soccer_ball_world_roll_01', 'soccer_ball_world_roll_02', 'soccer_ball_world_roll_03'] },
  roll_left: { fps: 12, loop: true, flipX: false, speed: 40, frames: ['soccer_ball_world_roll_03', 'soccer_ball_world_roll_02', 'soccer_ball_world_roll_01', 'soccer_ball_world_roll_00'] },
  icon: { fps: 1, loop: false, flipX: false, frames: ['soccer_ball_icon_00'] },
};
const b = writeSheet(path.join(root, 'assets', 'sprites', 'soccer_ball'), 'soccer_ball', ballFrames, ballAnims,
  'World frames are 12x12 (pivot = bottom centre, put it on the ground). Icon is the inventory picture (48x36). speed: pixels per second.');

const carFrames = [
  { name: 'rc_car_side_idle_00', c: carWorld(0, 0), pivot: { x: 23, y: 34 } },
  ...[0, 1, 2, 3].map(k => ({ name: `rc_car_side_drive_0${k}`, c: carWorld(k, k % 2), pivot: { x: 23, y: 34 } })),
  { name: 'rc_car_icon_00', c: carIcon(), pivot: { x: 24, y: 18 } },
];
const carAnims = {
  idle_right: { fps: 1, loop: true, flipX: false, frames: ['rc_car_side_idle_00'] },
  idle_left: { fps: 1, loop: true, flipX: true, frames: ['rc_car_side_idle_00'] },
  drive_right: { fps: 12, loop: true, flipX: false, speed: 60, frames: ['rc_car_side_drive_00', 'rc_car_side_drive_01', 'rc_car_side_drive_02', 'rc_car_side_drive_03'] },
  drive_left: { fps: 12, loop: true, flipX: true, speed: 60, frames: ['rc_car_side_drive_00', 'rc_car_side_drive_01', 'rc_car_side_drive_02', 'rc_car_side_drive_03'] },
  icon: { fps: 1, loop: false, flipX: false, frames: ['rc_car_icon_00'] },
};
const r = writeSheet(path.join(root, 'assets', 'sprites', 'rc_car'), 'rc_car', carFrames, carAnims,
  'Side frames face right (flipX mirrors for left). Pivot = between the wheels on the ground. Icon is the inventory picture (48x36). speed: pixels per second.', 96);

console.log(`soccer_ball: ${b.count} frames, sheet ${b.sheetW}x${b.sheetH}`);
console.log(`rc_car: ${r.count} frames, sheet ${r.sheetW}x${r.sheetH}`);
