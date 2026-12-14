// Draws the "school pickup" scene (320x200, 90s VGA style) and saves it as PNG.
// Usage: node tools/draw-school.js [projectRoot]
// Writes assets/backgrounds/bg_school.png (game size) and bg_school@4x.png (1280x800 for viewing).
'use strict';
const { W, P, rect, ell, line, poly, foliage, brick, win, cloud, rnd, dith, save } = require('./scene-kit')(11);

// ---- Sky and clouds ----
const SKY = ['#3d6fc4', '#5585d4', '#6f9ce0', '#8ab3ea', '#a7c8f0', '#c6dcf4'];
for (let y = 0; y < 142; y++) {
  const f = Math.min(1, y / 130) * (SKY.length - 1), i0 = Math.min(SKY.length - 2, Math.floor(f)), fr = f - i0;
  for (let x = 0; x < W; x++) P(x, y, dith(x, y, fr) ? SKY[i0 + 1] : SKY[i0]);
}
[[64, 30, 10], [152, 20, 12], [250, 42, 9], [205, 72, 7], [98, 64, 7], [302, 16, 8]].forEach(c => cloud(...c));

// ---- Background trees and buildings ----
const GR = ['#2f6b2a', '#46913a', '#6db54e'], GL = ['#3f8a30', '#5fab3f', '#8fd060'], GD = ['#173d22', '#24572f', '#35703c'];
foliage(262, 110, 52, 28, GR, 12); foliage(214, 118, 22, 15, GR, 5); foliage(300, 100, 26, 32, GR, 7);
brick(300, 112, 320, 141, '#9c4e38', '#7f3e2c', '#bf9a84', .35);
rect(150, 102, 84, 2, '#cfc9bd'); brick(150, 104, 232, 141, '#9c4e38', '#7f3e2c', '#bf9a84', .3);
[156, 170, 198, 212].forEach(x => win(x, 118, 10, 9)); rect(185, 116, 9, 25, '#3a2f2a'); rect(185, 116, 9, 1, '#d9d4c9');
rect(16, 83, 136, 3, '#d6d0c4'); rect(16, 86, 136, 1, '#6e3a2a'); brick(18, 87, 150, 141, '#ad583f', '#8a4330', '#c9a48e', 0);
for (let i = 0; i < 6; i++) win(22 + i * 12, 124, 9, 12);
win(104, 96, 7, 9);
// Front doors
rect(124, 113, 22, 2, '#d9d4c9'); rect(124, 115, 22, 1, '#8a8478'); rect(127, 116, 16, 25, '#e6e0d2');
rect(128, 117, 7, 24, '#35505a'); rect(136, 117, 6, 24, '#35505a');
line(129, 138, 133, 119, '#6f8f96'); line(137, 138, 140, 120, '#6f8f96'); rect(134, 128, 1, 2, '#d9b43a'); rect(136, 128, 1, 2, '#d9b43a');
// Flagpole
rect(112, 40, 1, 43, '#d7dbe0'); rect(113, 40, 1, 43, '#8d9299'); ell(112.5, 38.5, 1.6, 1.6, '#e8c547');

// ---- Schoolyard ----
rect(0, 141, 320, 36, '#a19f9b', '#93918d', .3);
poly([[262, 141], [286, 141], [320, 160], [320, 177], [236, 177]], '#c2c0ba', '#b3b1ab', .3);
for (let a = 0; a < Math.PI * 2; a += .01) P(75 + Math.cos(a) * 36, 157 + Math.sin(a) * 6, '#ecebe6');
line(39, 157, 111, 157, '#ecebe6'); line(75, 151, 75, 163, '#ecebe6');
ell(171, 150, 27, 4, '#83817d', '#93918d', .4);
// Center tree, planter, shade canopy
foliage(121, 96, 26, 26, GL, 10); rect(118, 116, 4, 34, '#5a4030'); rect(121, 116, 1, 34, '#3f2d22');
rect(108, 151, 44, 7, '#a8916a'); rect(108, 150, 44, 1, '#cdb88f'); rect(108, 157, 44, 1, '#7c6a4c');
foliage(117, 146, 9, 6, GR, 4); foliage(143, 147, 8, 5, GR, 3);
poly([[150, 124], [192, 123], [197, 131], [146, 132]], '#2e5fd4', '#2552bd', .3);
line(151, 124, 191, 123, '#5c8af0'); line(146, 132, 196, 131, '#1c3f93');
[[149, 132, 18], [171, 132, 18], [195, 131, 19]].forEach(([x, y, h]) => { rect(x, y, 1, h, '#40403f'); rect(x + 1, y, 1, h, '#6a6a68'); });

// ---- Big pine, telephone pole, wires ----
for (let k = 0; k < 11; k++) {
  const ty = 4 + k * 13.5, rx = 4 + k * 3.7, cx = 26 + (k % 2 ? 1.5 : -1);
  ell(cx, ty + 6, rx, 7, GD[0]); ell(cx - rx * .25, ty + 4, rx * .72, 4.6, GD[1], GD[0], .3);
  ell(cx - rx * .45, ty + 2.5, rx * .36, 2.4, GD[2], GD[1], .4); P(cx + rx, ty + 8, GD[0]); P(cx - rx - 1, ty + 8, GD[0]);
}
rect(49, 0, 4, 177, '#6f5d47'); rect(52, 0, 1, 177, '#4d4032'); rect(40, 13, 24, 2, '#5e4d3a');
P(41, 12, '#cfd6dc'); P(62, 12, '#cfd6dc'); P(51, 4, '#cfd6dc');
[[42, 13, 320, 9, 7], [62, 13, 320, 22, 6], [51, 4, 320, 2, 5]].forEach(([sx, sy, ex, ey, sag]) => {
  for (let x = sx; x < ex; x++) { const t = (x - sx) / (ex - sx); P(x, sy + (ey - sy) * t + sag * Math.sin(Math.PI * t), '#2b2b33'); }
});
for (let x = 0; x < 42; x++) { const t = x / 42; P(x, 18 - 5 * t + 3 * Math.sin(Math.PI * t), '#2b2b33'); }

// ---- Foreground: grass, sidewalk, curb, posts ----
for (let y = 177; y < 183; y++) for (let x = 0; x < W; x++) P(x, y, ['#4f8f2f', '#62a83a', '#78bf4a'][Math.floor(rnd() * 3)]);
for (let x = 0; x < W; x++) if (rnd() < .45) P(x, 176, '#62a83a');
rect(0, 183, 320, 8, '#c9c6bf', '#bdbab3', .25); rect(0, 183, 320, 1, '#e2dfd8'); rect(0, 190, 320, 1, '#9c9892');
for (let x = 20; x < W; x += 38) rect(x, 184, 1, 6, '#a9a59f');
for (let y = 191; y < 196; y++) for (let x = 0; x < W; x++) P(x, y, ['#4f8f2f', '#62a83a', '#5a9a35'][Math.floor(rnd() * 3)]);
rect(0, 196, 320, 1, '#a29f99'); rect(0, 197, 320, 3, '#5b5a58');
for (let k = 0; k < 3; k++) line(3 + k, 148, 13 + k, 182, k === 2 ? '#a88d1a' : '#e2c12b');
rect(306, 40, 3, 160, '#8d939a'); rect(308, 40, 1, 160, '#62676d'); rect(305, 38, 5, 2, '#b6bcc2');

save('bg_school', process.argv[2]);
