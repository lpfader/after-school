// Draws Bruce's teacher and writes assets/sprites/teacher/ (teacher.png, @4x, .json, frames/).
// Slim, black clothes, long straight black hair, light olive skin. Front view only: she stands by the entrance.
// Usage: node tools/draw-teacher.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

const FW = 24, FH = 66;
const PIVOT = { x: 12, y: 64 };   // point between the feet

// ---- Palette (edit colours here) ----
const C = {
  ink: '#1a1424',                                            // outline
  hair: '#2a2631', hairL: '#4f4a60', hairD: '#17151c',       // black hair (kept just above the outline so it reads)
  skin: '#e2c29a', skinD: '#c49f76', cheek: '#dca58a',       // light olive
  white: '#ffffff', iris: '#3b2a1e', brow: '#2a2631',
  lip: '#b0645c', lipD: '#6e2e2e',
  bk: '#34323d', bkL: '#4e4c5a', bkD: '#24232b',             // black top + trousers
  shoe: '#3d3846', sole: '#5a5664',
};

function teacher({ blink = false, talk = false } = {}) {
  const g = canvas(FW, FH);
  // hair behind her back (same colour as the rest, so it all reads as one smooth sheet)
  g.rect(7, 3, 10, 27, C.hair);
  // trousers: hips, then two slim legs
  g.rect(8, 40, 8, 7, C.bk); g.rect(13, 41, 3, 6, C.bkD);
  g.rect(8, 47, 3, 14, C.bk); g.rect(13, 47, 3, 14, C.bkD); g.rect(9, 42, 1, 18, C.bkL);
  // shoes
  g.rect(7, 61, 4, 2, C.shoe); g.rect(13, 61, 4, 2, C.shoe); g.rect(7, 63, 4, 1, C.sole); g.rect(13, 63, 4, 1, C.sole);
  // arms + hands (outside the hair)
  g.rect(5, 18, 2, 20, C.bk); g.rect(17, 18, 2, 20, C.bkD); g.rect(5, 19, 1, 17, C.bkL);
  g.rect(5, 38, 2, 2, C.skin); g.rect(17, 38, 2, 2, C.skinD);
  // top: slim, fitted, small V neck
  g.rect(6, 17, 12, 2, C.bk); g.rect(7, 19, 10, 11, C.bk); g.rect(8, 30, 8, 11, C.bk);
  g.rect(14, 19, 3, 11, C.bkD); g.rect(14, 30, 2, 11, C.bkD); g.rect(6, 17, 12, 1, C.bkL);
  g.rect(9, 39, 6, 1, C.bkD);
  g.rect(11, 17, 2, 2, C.skinD); g.set(11, 19, C.skinD);
  // neck + face
  g.rect(10, 15, 4, 2, C.skinD);
  // oval face: narrower at the forehead, cheeks curving in to a soft pointed chin
  g.rect(9, 4, 6, 1, C.skin); g.rect(8, 5, 8, 6, C.skin); g.rect(9, 11, 6, 1, C.skin);
  g.rect(9, 12, 6, 1, C.skin); g.rect(10, 13, 4, 1, C.skin); g.rect(11, 14, 2, 1, C.skin);
  g.rect(14, 5, 2, 6, C.skinD); g.set(14, 11, C.skinD); g.set(14, 12, C.skinD); g.set(13, 13, C.skinD);
  // hair: rounded crown, long straight curtains falling over the shoulders
  g.rect(9, 0, 6, 1, C.hair); g.rect(8, 1, 8, 1, C.hair); g.rect(7, 2, 10, 2, C.hair);
  g.rect(8, 4, 3, 1, C.hair); g.rect(13, 4, 3, 1, C.hair); g.set(8, 5, C.hair); g.set(15, 5, C.hair);

  g.rect(7, 4, 1, 27, C.hair); g.rect(16, 4, 1, 27, C.hair);
  g.rect(8, 11, 1, 4, C.hair); g.rect(15, 11, 1, 4, C.hair);   // hair fills in beside the narrowing jaw
  g.rect(8, 15, 1, 15, C.hair); g.rect(15, 15, 1, 15, C.hair);
  g.set(8, 30, C.hairD); g.set(15, 30, C.hairD);
  g.rect(9, 1, 2, 1, C.hairL);
  // face details
  g.rect(9, 7, 2, 1, C.brow); g.rect(13, 7, 2, 1, C.brow);
  if (blink) { g.rect(9, 9, 2, 1, C.ink); g.rect(13, 9, 2, 1, C.ink); }
  else {
    g.rect(9, 8, 2, 2, C.white); g.rect(10, 8, 1, 2, C.iris); g.set(10, 8, C.ink);
    g.rect(13, 8, 2, 2, C.white); g.rect(13, 8, 1, 2, C.iris); g.set(13, 8, C.ink);
  }
  g.set(12, 10, C.skinD);
  g.set(9, 11, C.cheek); g.set(14, 11, C.cheek);
  if (talk) { g.rect(11, 12, 2, 2, C.lipD); g.set(10, 12, C.lip); g.set(13, 12, C.lip); }
  else { g.rect(11, 12, 2, 1, C.lip); g.set(10, 11, C.lip); g.set(13, 11, C.lip); }   // little smile
  g.outline(C.ink);
  return g;
}

const FRAMES = [
  { name: 'teacher_front_idle_00', c: teacher(), pivot: PIVOT },
  { name: 'teacher_front_blink_00', c: teacher({ blink: true }), pivot: PIVOT },
  { name: 'teacher_front_talk_00', c: teacher({ talk: true }), pivot: PIVOT },
];
const I = 'teacher_front_idle_00', B = 'teacher_front_blink_00', T = 'teacher_front_talk_00';
const ANIMATIONS = {
  idle: { fps: 8, loop: true, flipX: false, frames: [I, I, I, I, I, I, I, I, I, I, I, B] },
  talk: { fps: 8, loop: true, flipX: false, frames: [T, I, T, T, I, T, I, I] },
};

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const out = path.join(root, 'assets', 'sprites', 'teacher');
const r = writeSheet(out, 'teacher', FRAMES, ANIMATIONS,
  'pivot is the point between the feet. Front view only: she stands still by the entrance.');
console.log(`Saved ${r.count} frames -> ${out} (sheet ${r.sheetW}x${r.sheetH})`);
