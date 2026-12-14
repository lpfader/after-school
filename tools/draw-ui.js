// Draws interface art and writes assets/ui/ (ui.png, @4x, .json, frames/).
//   ui_backpack_00       Bruce's inventory button, top right of the screen (20x20)
//   ui_backpack_open_00  same, flap open: shown while the inventory is open
// Usage: node tools/draw-ui.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

const C = {
  ink: '#1a1424',
  bag: '#e0782e', bagL: '#f4a052', bagD: '#a8501c', strap: '#6b3412',
  buckle: '#ffd23f', inside: '#3a1e10',
};

function backpack(open) {
  const g = canvas(20, 20);
  // carry handle
  g.rect(8, 1, 4, 1, C.strap); g.set(7, 2, C.strap); g.set(12, 2, C.strap);
  // body with rounded corners
  g.rect(4, 4, 12, 14, C.bag); g.set(4, 4, null); g.set(15, 4, null); g.set(4, 17, null); g.set(15, 17, null);
  g.rect(5, 5, 1, 11, C.bagL); g.rect(14, 5, 1, 12, C.bagD); g.rect(5, 17, 10, 1, C.bagD);
  // front pocket
  g.rect(6, 12, 8, 4, C.bagD); g.rect(7, 12, 6, 1, C.bagL);
  if (open) {
    // flap thrown back, dark opening at the top
    g.rect(5, 4, 10, 2, C.inside);
    g.rect(5, 2, 10, 2, C.bagD); g.rect(6, 1, 8, 1, C.bagD);
  } else {
    // flap with a buckle
    g.rect(4, 4, 12, 5, C.bagD); g.set(4, 4, null); g.set(15, 4, null); g.rect(5, 4, 10, 1, C.bag);
    g.rect(9, 8, 2, 3, C.buckle);
  }
  g.outline(C.ink);
  return g;
}

const P = { x: 10, y: 10 };
const FRAMES = [
  { name: 'ui_backpack_00', c: backpack(false), pivot: P },
  { name: 'ui_backpack_open_00', c: backpack(true), pivot: P },
];
const ANIMATIONS = {
  backpack: { fps: 1, loop: false, flipX: false, frames: ['ui_backpack_00'] },
  backpack_open: { fps: 1, loop: false, flipX: false, frames: ['ui_backpack_open_00'] },
};

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const out = path.join(root, 'assets', 'ui');
const r = writeSheet(out, 'ui', FRAMES, ANIMATIONS, 'Interface art. Pivot is the centre.');
console.log(`Saved ${r.count} frames -> ${out} (sheet ${r.sheetW}x${r.sheetH})`);
