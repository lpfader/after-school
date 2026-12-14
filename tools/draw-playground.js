// Draws the "playground" scene behind the school, from Lewis's layout sketch:
//   - a grassy field at the back (with a strip of sky and trees along the top, for the flying saucer)
//   - the playground on black rubber ground: a ladder up to a slide tower, and a swing set
//   - a low curved brick ledge in front of it
//   - pavement in the front, where Bruce and the other children walk
// The way back to the school is off the left edge of the pavement.
// Usage: node tools/draw-playground.js [projectRoot]
// Writes assets/backgrounds/bg_playground.png (game size) and bg_playground@4x.png (1280x800 for viewing).
'use strict';
const { W, H, P, rect, ell, line, poly, foliage, cloud, rnd, dith, save } = require('./scene-kit')(23);

// Linear interpolation along a list of [x, y] points (used for the curved ledge)
const along = pts => x => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
// The ledge curves, traced from the sketch (game pixels). The game uses LEDGE_BOTTOM too (walk area edge).
const LEDGE_TOP = along([[0, 86], [83, 79], [167, 83], [250, 93], [320, 106]]);
const LEDGE_BOTTOM = along([[0, 104], [83, 96], [167, 100], [250, 110], [320, 123]]);

// ---- Sky and clouds (thin strip at the top) ----
const SKY = ['#5585d4', '#6f9ce0', '#8ab3ea', '#a7c8f0'];
for (let y = 0; y < 26; y++) {
  const f = Math.min(1, y / 24) * (SKY.length - 1), i0 = Math.min(SKY.length - 2, Math.floor(f)), fr = f - i0;
  for (let x = 0; x < W; x++) P(x, y, dith(x, y, fr) ? SKY[i0 + 1] : SKY[i0]);
}
[[70, 8, 6], [214, 9, 9], [300, 14, 5]].forEach(c => cloud(...c));   // the middle one is where the saucer hides

// ---- Distant trees, then the grass field ----
const GR = ['#2f6b2a', '#46913a', '#6db54e'], GD = ['#24572f', '#2f6b2a', '#46913a'];
const GRASS = ['#3f9a3c', '#4aa845', '#56b44f'];
for (let y = 22; y < 140; y++) for (let x = 0; x < W; x++) {
  const band = Math.floor((x + y * 0.6) / 22) % 2;          // faint mowing stripes
  const c = (rnd() < 0.18) ? GRASS[Math.floor(rnd() * 3)] : GRASS[band ? 1 : 2];
  P(x, y, c);
}
for (let x = -10; x < W + 10; x += 16 + Math.floor(rnd() * 10)) foliage(x, 22, 12 + rnd() * 6, 7 + rnd() * 3, GD, 3);
for (let x = 0; x < W; x++) if (rnd() < .5) P(x, 26 + Math.floor(rnd() * 2), '#2f6b2a');

// ---- Black rubber playground ground (the shape from the sketch) ----
const RUBBER = [[64, 52], [67, 49], [83, 43], [92, 42], [108, 47], [175, 47], [195, 42], [206, 38], [250, 40], [278, 49],
  [320, 63], [320, 110], [250, 97], [167, 87], [83, 83], [79, 77], [64, 66]];
poly(RUBBER, '#2c2c32', '#34343c', .3);
// is (x, y) inside the rubber area?
const onRubber = (x, y) => {
  let c = false;
  for (let a = 0, b = RUBBER.length - 1; a < RUBBER.length; b = a++) {
    const [xa, ya] = RUBBER[a], [xb, yb] = RUBBER[b];
    if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c;
  }
  return c;
};
for (let i = 0; i < 450; i++) {                               // coloured rubber flecks
  const x = Math.floor(64 + rnd() * 256), y = Math.floor(38 + rnd() * 72);
  const fleck = ['#45454e', '#3e2a2a', '#2a3a44', '#4a4a52'][Math.floor(rnd() * 4)];
  if (onRubber(x + .5, y + .5)) P(x, y, fleck);
}
// soft edge where the rubber meets the grass
for (let a = 0; a < RUBBER.length - 6; a++) line(RUBBER[a][0], RUBBER[a][1], RUBBER[a + 1][0], RUBBER[a + 1][1], '#1e1e22');

// ---- Slide tower with the ladder (from the sketch), and the slide ----
const BLUE = '#3060c0', BLUE_L = '#5a8ae8', BLUE_D = '#1e3e8a', RED = '#d23a3a', RED_D = '#9a2626', YEL = '#f2c83a', YEL_D = '#c8941e';
// tower: four posts, a platform, and a pointed red roof
[[176, 18], [196, 18]].forEach(([x]) => { rect(x, 18, 2, 46, BLUE); rect(x + 1, 18, 1, 46, BLUE_D); });
rect(174, 38, 26, 3, '#c8a06a'); rect(174, 41, 26, 1, '#8a6a40');                    // wooden platform
rect(176, 41, 22, 1, BLUE_D);
rect(174, 30, 26, 1, BLUE); rect(174, 34, 26, 1, BLUE);                                // safety rails
for (let x = 178; x < 196; x += 4) rect(x, 30, 1, 8, BLUE_L);
poly([[172, 18], [187, 6], [202, 18]], RED, RED_D, .25); line(172, 18, 202, 18, RED_D);
// the ladder leaning up to the platform (the one in the sketch)
line(137, 62, 158, 38, BLUE_D); line(138, 62, 159, 38, BLUE);
line(152, 66, 172, 40, BLUE_D); line(153, 66, 173, 40, BLUE);
for (let k = 1; k <= 4; k++) {
  const t = k / 5;
  line(137 + 21 * t, 62 - 24 * t, 152 + 20 * t, 66 - 26 * t, '#d0d4da');
}
// the slide coming down to the right
poly([[198, 39], [204, 39], [236, 70], [230, 72]], YEL, YEL_D, .2);
line(198, 38, 236, 69, YEL_D); line(204, 38, 238, 69, '#ffe27a');
rect(229, 71, 10, 2, YEL); rect(229, 73, 10, 1, YEL_D);

// ---- Swing set on the right ----
const FRAME = '#d23a3a', FRAME_D = '#8a2222';
line(252, 70, 262, 34, FRAME_D); line(253, 70, 263, 34, FRAME); line(272, 70, 263, 34, FRAME);
line(296, 78, 304, 40, FRAME_D); line(297, 78, 305, 40, FRAME); line(314, 78, 305, 40, FRAME);
line(262, 34, 305, 40, FRAME_D); line(262, 33, 305, 39, FRAME);                        // top bar
[[274, 35], [290, 37]].forEach(([x, y]) => {
  line(x, y, x - 1, y + 26, '#b8bcc4'); line(x + 6, y + 1, x + 7, y + 27, '#b8bcc4');      // chains
  rect(x - 2, y + 26, 10, 2, '#1e1e22'); rect(x - 2, y + 26, 10, 1, '#4a4a52');           // seat
});

// ---- The brick ledge (top surface, then the brick front face, both following the curve) ----
for (let x = 0; x < W; x++) {
  const top = Math.round(LEDGE_TOP(x)), bot = Math.round(LEDGE_BOTTOM(x));
  for (let y = top; y < top + 3; y++) P(x, y, y === top ? '#e6e0d2' : '#d0c9bb');           // stone coping
  P(x, top + 3, '#8a8478');
  for (let y = top + 4; y < bot; y++) {                                                   // bricks follow the curve
    const r = Math.floor((y - top - 4) / 3), ry = (y - top - 4) % 3;
    let c;
    if (ry === 2 || ((x + (r & 1) * 4) % 8) === 0) c = '#c7a28c';
    else c = ((x >> 3) * 31 + r * 17) % 7 === 0 ? '#874431' : '#a65a40';
    P(x, y, c);
  }
  P(x, bot, '#5a3428');                                                                   // shadow line at the foot
}

// ---- Pavement ----
for (let x = 0; x < W; x++) for (let y = Math.round(LEDGE_BOTTOM(x)) + 1; y < H; y++) P(x, y, dith(x, y, .3) ? '#93918d' : '#a19f9b');
// shadow of the ledge on the pavement
for (let x = 0; x < W; x++) { const b = Math.round(LEDGE_BOTTOM(x)) + 1; P(x, b, '#86847f'); if (x % 2) P(x, b + 1, '#8d8b87'); }
// cracks
line(60, 150, 70, 153, '#86847f'); line(70, 153, 74, 152, '#86847f'); line(232, 186, 241, 183, '#86847f'); line(280, 140, 288, 144, '#86847f');
// chalk hopscotch squares at the front
const CHALK = '#dedcd6';
[[150, 178], [158, 178], [166, 174], [166, 182], [174, 178], [182, 174], [182, 182]].forEach(([x, y]) => {
  for (let i = 0; i < 8; i++) { if (rnd() < .94) P(x + i, y, CHALK); if (rnd() < .94) P(x + i, y + 8, CHALK); if (rnd() < .94) P(x, y + i, CHALK); if (rnd() < .94) P(x + 8, y + i, CHALK); }
});
// a few weeds along the foot of the ledge
for (let x = 12; x < W; x += 29 + Math.floor(rnd() * 22)) { const b = Math.round(LEDGE_BOTTOM(x)) + 1; P(x, b, '#62a83a'); P(x + 1, b - 1, '#4f8f2f'); P(x - 1, b - 1, '#78bf4a'); }

save('bg_playground', process.argv[2]);
