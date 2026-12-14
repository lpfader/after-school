// Draws every Bruce sprite frame and writes:
//   assets/sprites/bruce/bruce.png        sprite sheet (all frames, 1px padding) - load this in the game
//   assets/sprites/bruce/bruce.json       frame rectangles + animations + pivot
//   assets/sprites/bruce/bruce@4x.png     4x preview of the sheet for viewing
//   assets/sprites/bruce/frames/*.png     each frame on its own, for editing
// Usage: node tools/draw-bruce.js [projectRoot]
'use strict';
const fs = require('fs');
const path = require('path');
const { encodePNG, upscale } = require('./png');

const FW = 24, FH = 48;           // frame size in pixels
const PIVOT = { x: 12, y: 46 };   // point between the feet: place this on the walk spot

// ---- Palette (edit colours here) ----
const C = {
  ink: '#1a1424',                                          // outline
  hair: '#b08a5a', hairL: '#d4b07c', hairD: '#7e5f3a', brow: '#8e6a42',
  skin: '#f6d2b8', skinD: '#e0ae90', cheek: '#f2b4a4',
  white: '#ffffff', iris: '#6f8fa8',
  mouth: '#c26a60', mouthD: '#7a2a2a', tongue: '#e07a7a',
  nv: '#24305a', nvL: '#36467a', nvD: '#161d3a',           // navy sweater
  jn: '#4a6fa5', jnL: '#6a8cc0', jnD: '#34507d',           // blue jeans
  sh: '#3c9a46', trim: '#9be06a', sole: '#e8e8e8',         // green sneakers
};
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---- Frame drawing helpers ----
function frame(draw, arg) {
  const a = new Uint8ClampedArray(FW * FH * 4);
  const set = (px, py, c) => {
    px = Math.round(px); py = Math.round(py);
    if (px < 0 || py < 0 || px >= FW || py >= FH) return;
    const v = hex(c), i = (py * FW + px) * 4;
    a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; a[i + 3] = 255;
  };
  const rect = (x0, y0, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x0 + i, y0 + j, c); };
  const thick = (x0, y0, x1, y1, w, c) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
    for (let s = 0; s <= n; s++) {
      const t = s / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
      for (let k = 0; k < w; k++) set(Math.round(px - w / 2 + k), Math.round(py), c);
    }
  };
  draw({ set, rect, thick }, arg);
  // 1px dark outline around the silhouette
  const o = new Uint8ClampedArray(a), ink = hex(C.ink);
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const i = (y * FW + x) * 4;
    if (a[i + 3]) continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const X = x + dx, Y = y + dy;
      return X >= 0 && Y >= 0 && X < FW && Y < FH && a[(Y * FW + X) * 4 + 3];
    });
    if (edge) { o[i] = ink[0]; o[i + 1] = ink[1]; o[i + 2] = ink[2]; o[i + 3] = 255; }
  }
  return o;
}

// ---- Front / back views ----
function shoeFront(g, x, y) { g.rect(x, y, 6, 3, C.sh); g.rect(x + 1, y + 1, 3, 1, C.trim); g.rect(x, y + 2, 6, 1, C.sole); }
function legsFront(g, liftL, liftR) {
  g.rect(7, 31, 5, 12 - liftL, C.jn); g.rect(12, 31, 5, 12 - liftR, C.jn); g.rect(11, 31, 2, 3, C.jn);
  g.rect(8, 32, 1, 9 - liftL, C.jnL); g.rect(15, 32, 2, 10 - liftR, C.jnD); g.rect(11, 34, 1, 8 - liftL, C.jnD);
  shoeFront(g, 6, 43 - liftL); shoeFront(g, 12, 43 - liftR);
}
// One arm reaching up beside the head (climbing). top = y of the hand.
function armUp(g, x, top, shade) {
  g.rect(x, top + 2, 2, 18 - top, shade); g.rect(x, top, 2, 2, C.skin);
}
function sweaterFront(g, back, climb) {
  if (climb === undefined) {
    g.rect(4, 17, 2, 12, C.nv); g.rect(18, 17, 2, 12, C.nvD); g.rect(4, 28, 2, 1, C.nvD); g.rect(18, 28, 2, 1, C.ink);
    g.rect(4, 29, 2, 2, C.skin); g.rect(18, 29, 2, 2, C.skinD);
  } else {                                   // climbing: arms up, one higher than the other
    armUp(g, 4, climb === 0 ? 2 : 7, C.nv); armUp(g, 18, climb === 0 ? 7 : 2, C.nvD);
  }
  g.rect(6, 16, 12, 15, C.nv); g.rect(15, 17, 3, 14, C.nvD); g.rect(6, 16, 12, 1, C.nvL); g.rect(6, 29, 12, 2, C.nvD);
  if (!back) { g.rect(9, 16, 6, 1, C.nvD); g.rect(8, 18, 2, 6, C.nvL); } else { g.rect(8, 17, 8, 1, C.nvD); }
}
function front(g, o = {}) {
  const { talk = false, blink = false, back = false, liftL = 0, liftR = 0, climb } = o;
  legsFront(g, liftL, liftR); sweaterFront(g, back, climb);
  g.rect(10, 15, 4, 2, C.skinD);
  g.rect(7, 4, 10, 9, C.skin); g.rect(8, 13, 8, 2, C.skin); g.rect(9, 15, 6, 1, C.skin); g.rect(15, 5, 2, 8, C.skinD); g.rect(14, 13, 2, 2, C.skinD);
  g.rect(6, 8, 1, 4, C.skin); g.rect(17, 8, 1, 4, C.skinD); g.set(5, 9, C.skin); g.set(18, 9, C.skinD);
  if (back) {
    g.rect(6, 1, 12, 12, C.hair); g.rect(7, 0, 9, 1, C.hair); g.rect(7, 12, 10, 1, C.hairD); g.rect(8, 2, 4, 2, C.hairL); g.rect(9, 5, 6, 1, C.hairD);
    g.rect(9, 13, 6, 2, C.skin); g.rect(10, 15, 4, 1, C.skinD); g.set(5, 9, C.skin); g.set(18, 9, C.skin); g.rect(6, 9, 1, 3, C.skin); g.rect(17, 9, 1, 3, C.skinD);
    return;
  }
  g.rect(7, 1, 10, 4, C.hair); g.rect(6, 3, 12, 2, C.hair); g.rect(8, 0, 7, 1, C.hair); g.rect(6, 5, 1, 3, C.hair); g.rect(17, 5, 1, 3, C.hairD);
  g.rect(7, 5, 3, 1, C.hair); g.rect(12, 5, 4, 1, C.hair); g.set(10, 5, C.hairD); g.set(16, 5, C.hairD);
  g.rect(9, 0, 4, 1, C.hairL); g.rect(8, 1, 5, 1, C.hairL); g.set(13, 0, C.hair); g.rect(14, 2, 3, 1, C.hairD);
  g.rect(9, 8, 2, 1, C.brow); g.rect(13, 8, 2, 1, C.brow);
  if (blink) { g.rect(9, 10, 2, 1, C.ink); g.rect(13, 10, 2, 1, C.ink); }
  else {
    g.rect(9, 9, 2, 2, C.white); g.rect(10, 9, 1, 2, C.iris); g.set(10, 9, C.ink);
    g.rect(13, 9, 2, 2, C.white); g.rect(13, 9, 1, 2, C.iris); g.set(13, 9, C.ink);
  }
  g.set(8, 12, C.cheek); g.set(15, 12, C.cheek); g.set(12, 11, C.skinD);
  if (talk) { g.rect(10, 13, 4, 2, C.mouthD); g.rect(11, 14, 2, 1, C.tongue); }
  else { g.set(10, 13, C.mouth); g.rect(11, 14, 2, 1, C.mouth); g.set(13, 13, C.mouth); }
}

// ---- Side view (faces right; the game mirrors it for left) ----
// [front foot dx, back foot dx, front foot lift, back foot lift]
const LEG = { idle: [1, -1, 0, 0], 0: [5, -4, 0, 0], 1: [1, 0, 0, 2], 2: [-4, 5, 0, 0], 3: [0, 1, 2, 0] };
function side(g, p) {
  const [fdx, bdx, fl, bl] = LEG[p], bob = (p === 1 || p === 3) ? -1 : 0, b = bob;
  g.thick(12, 18 + b, 12 - fdx * 0.8, 28 + b, 3, C.nvD); g.rect(11 - fdx * 0.8, 29 + b, 2, 2, C.skinD);
  g.thick(12, 31 + b, 12 + bdx, 42 - bl, 4, C.jnD); g.rect(10 + bdx, 43 - bl, 6, 2, C.sh); g.rect(10 + bdx, 45 - bl, 6, 1, C.sole);
  g.rect(8, 16 + b, 9, 15, C.nv); g.rect(8, 16 + b, 9, 1, C.nvL); g.rect(8, 29 + b, 9, 2, C.nvD); g.rect(15, 17 + b, 2, 12, C.nvD);
  g.thick(12, 31 + b, 12 + fdx, 42 - fl, 4, C.jn); g.thick(11, 32 + b, 11 + fdx, 41 - fl, 1, C.jnL);
  g.rect(10 + fdx, 43 - fl, 6, 2, C.sh); g.rect(12 + fdx, 44 - fl, 3, 1, C.trim); g.rect(10 + fdx, 45 - fl, 6, 1, C.sole);
  g.rect(11, 15 + b, 4, 2, C.skinD);
  g.rect(8, 4 + b, 9, 9, C.skin); g.rect(9, 13 + b, 7, 2, C.skin); g.rect(11, 15 + b, 4, 1, C.skin); g.set(17, 10 + b, C.skin); g.set(17, 11 + b, C.skinD);
  g.rect(10, 8 + b, 2, 4, C.skinD); g.set(9, 9 + b, C.skin);
  g.rect(7, 1 + b, 9, 4, C.hair); g.rect(8, 0 + b, 7, 1, C.hair); g.rect(7, 4 + b, 3, 7, C.hair); g.rect(7, 10 + b, 2, 2, C.hairD);
  g.rect(13, 5 + b, 3, 1, C.hair); g.set(16, 1 + b, C.hair); g.set(17, 2 + b, C.hair); g.rect(16, 2 + b, 1, 3, C.hair);
  g.rect(9, 0 + b, 5, 1, C.hairL); g.rect(10, 1 + b, 4, 1, C.hairL); g.rect(7, 5 + b, 1, 4, C.hairD);
  g.rect(14, 8 + b, 2, 1, C.brow); g.rect(15, 9 + b, 2, 2, C.white); g.rect(15, 9 + b, 1, 2, C.iris); g.set(15, 9 + b, C.ink);
  g.set(15, 12 + b, C.cheek); g.set(16, 13 + b, C.mouth); g.set(15, 13 + b, C.mouth);
  g.thick(12, 18 + b, 12 + fdx * 0.8, 28 + b, 3, C.nv); g.rect(11 + fdx * 0.8, 28 + b, 3, 1, C.nvD); g.rect(11 + fdx * 0.8, 29 + b, 2, 2, C.skin);
}

// ---- Frame catalogue: name = bruce_<view>_<action>_<NN> ----
const FRAMES = [
  ['bruce_front_idle_00', front, {}],
  ['bruce_front_blink_00', front, { blink: true }],
  ['bruce_front_talk_00', front, { talk: true }],
  ['bruce_front_walk_00', front, { liftL: 2 }],
  ['bruce_front_walk_01', front, { liftR: 2 }],
  ['bruce_back_idle_00', front, { back: true }],
  ['bruce_back_walk_00', front, { back: true, liftL: 2 }],
  ['bruce_back_walk_01', front, { back: true, liftR: 2 }],
  ['bruce_side_idle_00', side, 'idle'],
  ['bruce_side_walk_00', side, 0],
  ['bruce_side_walk_01', side, 1],
  ['bruce_side_walk_02', side, 2],
  ['bruce_side_walk_03', side, 3],
  ['bruce_back_climb_00', front, { back: true, climb: 0, liftR: 3 }],
  ['bruce_back_climb_01', front, { back: true, climb: 1, liftL: 3 }],
];

// ---- Animations: what the game plays. flipX mirrors the side view for left ----
const ANIMATIONS = {
  idle_front: { fps: 8, loop: true, flipX: false, frames: ['bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_idle_00', 'bruce_front_blink_00'] },
  idle_back: { fps: 8, loop: true, flipX: false, frames: ['bruce_back_idle_00'] },
  idle_right: { fps: 8, loop: true, flipX: false, frames: ['bruce_side_idle_00'] },
  idle_left: { fps: 8, loop: true, flipX: true, frames: ['bruce_side_idle_00'] },
  walk_right: { fps: 10, loop: true, flipX: false, speed: 50, frames: ['bruce_side_walk_00', 'bruce_side_walk_01', 'bruce_side_walk_02', 'bruce_side_walk_03'] },
  walk_left: { fps: 10, loop: true, flipX: true, speed: 50, frames: ['bruce_side_walk_00', 'bruce_side_walk_01', 'bruce_side_walk_02', 'bruce_side_walk_03'] },
  walk_toward: { fps: 10, loop: true, flipX: false, speed: 33, frames: ['bruce_front_walk_00', 'bruce_front_idle_00', 'bruce_front_walk_01', 'bruce_front_idle_00'] },
  walk_away: { fps: 10, loop: true, flipX: false, speed: 33, frames: ['bruce_back_walk_00', 'bruce_back_idle_00', 'bruce_back_walk_01', 'bruce_back_idle_00'] },
  climb: { fps: 4, loop: true, flipX: false, speed: 22, frames: ['bruce_back_climb_00', 'bruce_back_climb_01'] },
  kick_right: { fps: 1, loop: true, flipX: false, frames: ['bruce_side_walk_00'] },   // leg swung forward
  kick_left: { fps: 1, loop: true, flipX: true, frames: ['bruce_side_walk_00'] },
  talk: { fps: 8, loop: true, flipX: false, frames: ['bruce_front_talk_00', 'bruce_front_idle_00', 'bruce_front_talk_00', 'bruce_front_talk_00', 'bruce_front_idle_00', 'bruce_front_talk_00', 'bruce_front_idle_00', 'bruce_front_idle_00'] },
};

// ---- Build sheet ----
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const outDir = path.join(root, 'assets', 'sprites', 'bruce');
const framesDir = path.join(outDir, 'frames');
fs.mkdirSync(framesDir, { recursive: true });

const COLS = 7, CW = FW + 2, CH = FH + 2;   // 1px transparent border around each frame
const rows = Math.ceil(FRAMES.length / COLS);
const SW = COLS * CW, SH = rows * CH;
const sheet = new Uint8ClampedArray(SW * SH * 4);
const atlas = {};

FRAMES.forEach(([name, fn, arg], i) => {
  const px = frame(fn, arg);
  const x0 = (i % COLS) * CW + 1, y0 = Math.floor(i / COLS) * CH + 1;
  for (let y = 0; y < FH; y++) {
    sheet.set(px.subarray(y * FW * 4, (y + 1) * FW * 4), ((y0 + y) * SW + x0) * 4);
  }
  atlas[name] = { x: x0, y: y0, w: FW, h: FH };
  fs.writeFileSync(path.join(framesDir, name + '.png'), encodePNG(FW, FH, px));
});

// Check animations only reference real frames
for (const [anim, a] of Object.entries(ANIMATIONS)) {
  for (const f of a.frames) if (!atlas[f]) throw new Error(`Animation ${anim} uses unknown frame ${f}`);
}

fs.writeFileSync(path.join(outDir, 'bruce.png'), encodePNG(SW, SH, sheet));
fs.writeFileSync(path.join(outDir, 'bruce@4x.png'), encodePNG(SW * 4, SH * 4, upscale(sheet, SW, SH, 4)));
fs.writeFileSync(path.join(outDir, 'bruce.json'), JSON.stringify({
  character: 'bruce',
  image: 'bruce.png',
  imageSize: { w: SW, h: SH },
  frameSize: { w: FW, h: FH },
  pivot: PIVOT,
  notes: 'pivot is the point between the feet. flipX: mirror the frame horizontally. speed: pixels per second at 1x scale.',
  frames: atlas,
  animations: ANIMATIONS,
}, null, 2) + '\n');

console.log(`Saved ${FRAMES.length} frames, ${Object.keys(ANIMATIONS).length} animations -> ${outDir}`);
console.log(`Sheet: bruce.png ${SW}x${SH}`);
