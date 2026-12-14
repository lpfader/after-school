// Draws the "path" scene: the stretch of pavement beside a long brick wall that leads from the school
// round to the playground. It's meant to be plain. The school is at the far left; the path carries on
// off the right edge to the playground.
// Usage: node tools/draw-path.js [projectRoot]
// Writes assets/backgrounds/bg_path.png (game size) and bg_path@4x.png (1280x800 for viewing).
'use strict';
const { W, P, rect, line, foliage, brick, win, cloud, rnd, dith, save } = require('./scene-kit')(23);

// ---- Sky and clouds ----
const SKY = ['#3d6fc4', '#5585d4', '#6f9ce0', '#8ab3ea', '#a7c8f0', '#c6dcf4'];
for (let y = 0; y < 150; y++) {
  const f = Math.min(1, y / 110) * (SKY.length - 1), i0 = Math.min(SKY.length - 2, Math.floor(f)), fr = f - i0;
  for (let x = 0; x < W; x++) P(x, y, dith(x, y, fr) ? SKY[i0 + 1] : SKY[i0]);
}
[[90, 24, 9], [214, 14, 11], [292, 46, 7]].forEach(c => cloud(...c));   // the middle one is where the saucer hides

// ---- Tree tops peeking over the wall ----
const GR = ['#2f6b2a', '#46913a', '#6db54e'], GL = ['#3f8a30', '#5fab3f', '#8fd060'];
foliage(130, 78, 30, 18, GR, 8); foliage(250, 74, 26, 20, GL, 7); foliage(310, 84, 18, 14, GR, 4);

// ---- Far left: the way back to the school (brick corner and its tree) ----
brick(0, 92, 22, 150, '#9c4e38', '#7f3e2c', '#bf9a84', .3);
rect(0, 90, 22, 2, '#cfc9bd');
win(4, 108, 8, 9);
foliage(8, 80, 14, 14, GL, 4);

// ---- The long wall ----
const WALL_TOP = 96, WALL_BOT = 152;
brick(30, WALL_TOP, 320, WALL_BOT, '#a65a40', '#874431', '#c7a28c', .15);
rect(28, WALL_TOP - 4, 292, 3, '#d6d0c4'); rect(28, WALL_TOP - 1, 292, 1, '#8a8478');     // stone coping
// end pillar where the wall stops and the path goes round
rect(24, WALL_TOP - 8, 10, WALL_BOT - WALL_TOP + 8, '#b4644a');
rect(24, WALL_TOP - 8, 10, 1, '#e2dcd0'); rect(23, WALL_TOP - 10, 12, 2, '#d6d0c4');
rect(33, WALL_TOP - 8, 1, WALL_BOT - WALL_TOP + 8, '#874431');
for (let y = WALL_TOP - 5; y < WALL_BOT; y += 3) rect(24, y, 9, 1, '#c7a28c');
// grubby bottom of the wall and a drainpipe
rect(30, WALL_BOT - 3, 290, 3, '#7a4232', '#874431', .4);
rect(196, WALL_TOP - 1, 3, WALL_BOT - WALL_TOP + 1, '#4c5058'); rect(198, WALL_TOP - 1, 1, WALL_BOT - WALL_TOP + 1, '#33363c');
rect(195, WALL_TOP + 14, 5, 1, '#33363c'); rect(195, WALL_TOP + 38, 5, 1, '#33363c'); rect(194, WALL_BOT - 2, 6, 2, '#33363c');
// a faded sign on the wall
rect(84, 110, 30, 14, '#e6e0d2'); rect(85, 111, 28, 12, '#f4f0e6');
rect(88, 114, 22, 1, '#6a7890'); rect(88, 117, 18, 1, '#6a7890'); rect(88, 120, 20, 1, '#6a7890');

// ---- Pavement ----
rect(0, 150, 320, 50, '#a19f9b', '#93918d', .3);
// the paler path along the foot of the wall, which carries on to the left back to the school
rect(0, 150, 320, 7, '#c2c0ba', '#b3b1ab', .3); rect(0, 157, 320, 1, '#8d8b87');
for (let x = 34; x < W; x += 26) rect(x, 150, 1, 7, '#a9a7a1');
// cracks and a drain
line(60, 172, 70, 175, '#86847f'); line(70, 175, 74, 174, '#86847f'); line(232, 186, 241, 183, '#86847f');
rect(192, 158, 10, 4, '#5b5a58'); for (let x = 193; x < 202; x += 2) rect(x, 159, 1, 2, '#2f2f30');
// faded hopscotch squares
const CHALK = '#dedcd6';
[[150, 178], [158, 178], [166, 174], [166, 182], [174, 178], [182, 174], [182, 182]].forEach(([x, y]) => {
  for (let i = 0; i < 8; i++) { if (rnd() < .94) P(x + i, y, CHALK); if (rnd() < .94) P(x + i, y + 8, CHALK); if (rnd() < .94) P(x, y + i, CHALK); if (rnd() < .94) P(x + 8, y + i, CHALK); }
});
// a few weeds where the pavement meets the wall
for (let x = 36; x < W; x += 31 + Math.floor(rnd() * 20)) { P(x, 149, '#62a83a'); P(x + 1, 148, '#4f8f2f'); P(x - 1, 148, '#78bf4a'); }

// ---- Foreground: grass edge ----
for (let y = 195; y < 200; y++) for (let x = 0; x < W; x++) P(x, y, ['#4f8f2f', '#62a83a', '#5a9a35'][Math.floor(rnd() * 3)]);
for (let x = 0; x < W; x++) if (rnd() < .45) P(x, 194, '#62a83a');
rect(0, 193, 320, 1, '#8d8b87');

save('bg_path', process.argv[2]);
