// Draws the children at the playground and writes assets/sprites/kids/ (kids.png, @4x, .json, frames/).
//   alex    Bruce's friend: light skin, short brown hair, red T-shirt, holding a blue toy figure
//   tag_a   girl with a brown ponytail, pink top, purple leggings  (runs about playing tag)
//   tag_b   boy with curly blond hair, orange T-shirt, shorts      (runs about playing tag)
//   chat_a  girl with black bunches, teal top, navy skirt          (stands chatting)
//   chat_b  boy in a green cap, white T-shirt                      (stands chatting)
//   hop_a   girl with a black ponytail, yellow top, red skirt     (plays hopscotch)
//   hop_b   boy with short ginger hair, light blue top, shorts    (plays hopscotch)
// In the school car park, by the teacher:
//   sch_a   boy with short black hair, yellow T-shirt, jeans
//   sch_b   girl with a blonde ponytail, purple top, grey skirt
//   sch_c   boy with curly dark brown hair, green T-shirt, navy shorts
// Same frame size and pivot as Bruce, so they sit on the ground the same way.
// Side frames face RIGHT; the game mirrors them for left.
// Usage: node tools/draw-kids.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

const FW = 24, FH = 48;
const PIVOT = { x: 12, y: 46 };   // point between the feet
const INK = '#1a1424', WHITE = '#ffffff', MOUTH = '#c26a60', MOUTH_D = '#6e2626';

const KIDS = {
  alex: {
    skin: '#f6d6c0', skinD: '#e2b49a', cheek: '#f2aaa0', iris: '#5a3a24',
    hair: '#6a4226', hairL: '#8e5e38', hairD: '#46280f', style: 'short',
    top: '#d84a3a', topL: '#f06a5a', topD: '#a8322a',
    legs: 'trousers', bot: '#6c6a74', botL: '#8a8892', botD: '#4c4a54',
    shoe: '#f0f0f0', trim: '#3060c0', sole: '#b8b8b8',
  },
  tag_a: {
    skin: '#f2c9a8', skinD: '#dca684', cheek: '#f0a898', iris: '#5a7a4a',
    hair: '#5a3620', hairL: '#7e5232', hairD: '#3a2214', style: 'ponytail', tie: '#ff5fa0',
    top: '#e85aa8', topL: '#ff8ac4', topD: '#b83c80',
    legs: 'trousers', bot: '#6a4aa8', botL: '#8a6ac8', botD: '#4a3080',
    shoe: '#ffffff', trim: '#ff5fa0', sole: '#c8c8c8',
  },
  tag_b: {
    skin: '#f6d6be', skinD: '#e0b498', cheek: '#f2a898', iris: '#5a86b0',
    hair: '#e8c060', hairL: '#ffe08a', hairD: '#b8902c', style: 'curly',
    top: '#f0902a', topL: '#ffb45a', topD: '#c0681a',
    legs: 'shorts', bot: '#3a5aa8', botL: '#5a7ac8', botD: '#283e7a',
    shoe: '#d03030', trim: '#ffffff', sole: '#e8e8e8',
  },
  chat_a: {
    skin: '#f3d3b0', skinD: '#ddb28c', cheek: '#f0aa98', iris: '#2a1c16',
    hair: '#18141a', hairL: '#3a343e', hairD: '#0a080c', style: 'bunches', tie: '#ffd23f',
    top: '#5ac0c8', topL: '#8ae0e6', topD: '#3a9098',
    legs: 'skirt', bot: '#304a8a', botL: '#4a64a8', botD: '#203466',
    shoe: '#2a2a2a', trim: '#5a5a5a', sole: '#e0e0e0',
  },
  chat_b: {
    skin: '#5c3824', skinD: '#432616', cheek: '#6e4430', iris: '#1a100c',
    hair: '#1a1210', hairL: '#3a2a22', hairD: '#0c0806', style: 'cap', cap: '#3a8a3a', capL: '#5ab05a', capD: '#24602a',
    top: '#f2f2f2', topL: '#ffffff', topD: '#c8c8d0',
    legs: 'trousers', bot: '#3a3a46', botL: '#54545e', botD: '#26262e',
    shoe: '#e04040', trim: '#ffffff', sole: '#e8e8e8',
  },
  hop_a: {
    skin: '#c98e62', skinD: '#a8703e', cheek: '#d48a70', iris: '#2a1c16',
    hair: '#1a1416', hairL: '#3c3238', hairD: '#0a0809', style: 'ponytail', tie: '#e83a3a',
    top: '#f2c83a', topL: '#ffe27a', topD: '#c89a1e',
    legs: 'skirt', bot: '#d23a3a', botL: '#f05a5a', botD: '#9a2626',
    shoe: '#f0f0f0', trim: '#e83a3a', sole: '#c8c8c8',
  },
  hop_b: {
    skin: '#f8dcc8', skinD: '#e6b8a0', cheek: '#f4a8a0', iris: '#4a7a3a',
    hair: '#d4692a', hairL: '#f08a48', hairD: '#9e4618', style: 'short',
    top: '#6ab8f0', topL: '#9ad4ff', topD: '#3a88c8',
    legs: 'shorts', bot: '#b89a6a', botL: '#d4b88a', botD: '#8a7048',
    shoe: '#3a6ad0', trim: '#ffffff', sole: '#e8e8e8',
  },
  sch_a: {
    skin: '#e0b088', skinD: '#c4906a', cheek: '#e09a84', iris: '#2a1c16',
    hair: '#16141a', hairL: '#36323e', hairD: '#08070a', style: 'short',
    top: '#f2d23a', topL: '#fff07a', topD: '#c8a41e',
    legs: 'trousers', bot: '#4a6fa5', botL: '#6a8cc0', botD: '#34507d',
    shoe: '#2a2a2a', trim: '#f2d23a', sole: '#e0e0e0',
  },
  sch_b: {
    skin: '#fbe2d0', skinD: '#ecbea4', cheek: '#f4aaa2', iris: '#4a7ab0',
    hair: '#f0d070', hairL: '#fff0a8', hairD: '#c8a040', style: 'ponytail', tie: '#9a5ad0',
    top: '#9a5ad0', topL: '#c08af0', topD: '#6e3aa0',
    legs: 'skirt', bot: '#7a7a86', botL: '#9a9aa6', botD: '#5a5a64',
    shoe: '#e05a9a', trim: '#ffffff', sole: '#e8e8e8',
  },
  sch_c: {
    skin: '#b98058', skinD: '#9a623c', cheek: '#c88a68', iris: '#2a1810',
    hair: '#3a2416', hairL: '#5e3e28', hairD: '#24140a', style: 'curly',
    top: '#3aa05a', topL: '#6ad08a', topD: '#26763e',
    legs: 'shorts', bot: '#283e7a', botL: '#3a56a0', botD: '#1a2a58',
    shoe: '#f0f0f0', trim: '#3aa05a', sole: '#c8c8c8',
  },
};

// The blue toy figure Alex carries (4x7): yellow visor, blue suit
const FIG = { c: '#2f62e0', l: '#7aa4ff', d: '#1c3a99', visor: '#ffd23f' };
function figure(g, x, y) {
  g.rect(x + 1, y, 2, 2, FIG.c); g.set(x + 2, y + 1, FIG.visor);
  g.rect(x, y + 2, 4, 3, FIG.c); g.rect(x + 1, y + 2, 1, 3, FIG.l); g.rect(x + 3, y + 2, 1, 3, FIG.d);
  g.rect(x, y + 5, 1, 2, FIG.d); g.rect(x + 3, y + 5, 1, 2, FIG.d);
}

// thick line (arms and legs)
function thick(g, x0, y0, x1, y1, w, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
  for (let s = 0; s <= n; s++) {
    const t = s / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
    for (let k = 0; k < w; k++) g.set(Math.round(px - w / 2 + k), Math.round(py), c);
  }
}

// ---------- Side view (faces right) ----------
// [front foot dx, back foot dx, front foot lift, back foot lift]
const STAND = [1, -1, 0, 0];
const RUN = [[6, -5, 0, 1], [2, -1, 0, 3], [-5, 6, 1, 0], [-1, 2, 3, 0]];

function leg(g, p, dx, lift, b, near) {
  const hipX = 12, hipY = 31 + b, fx = 12 + dx, fy = 42 - lift;
  const skinC = near ? p.skin : p.skinD;
  if (p.legs === 'trousers') thick(g, hipX, hipY, fx, fy, 4, near ? p.bot : p.botD);
  else {
    thick(g, hipX, hipY, fx, fy, 3, skinC);                                  // bare leg
    if (p.legs === 'shorts') thick(g, hipX, hipY, hipX + dx * 0.4, hipY + 4, 4, near ? p.bot : p.botD);
  }
  g.rect(10 + dx, 43 - lift, 6, 2, p.shoe); if (near) g.rect(12 + dx, 44 - lift, 3, 1, p.trim);
  g.rect(10 + dx, 45 - lift, 6, 1, p.sole);
}
// arm from the shoulder to the hand; short sleeve at the top
function sideArm(g, p, hx, hy, b, L, near) {
  const sx = 12 + L, sy = 18 + b;
  thick(g, sx, sy, hx, hy, 3, near ? p.skin : p.skinD);
  thick(g, sx, sy, sx + (hx - sx) * 0.35, sy + (hy - sy) * 0.35, 3, near ? p.top : p.topD);
  g.rect(hx - 1, hy, 2, 2, near ? p.skin : p.skinD);
}
function backHair(g, p, b, swing) {
  if (p.style === 'ponytail') {
    g.rect(3, 5 + b + swing, 3, 7, p.hair); g.rect(3, 5 + b + swing, 1, 6, p.hairD); g.set(4, 6 + b + swing, p.hairL);
    g.rect(5, 4 + b, 2, 2, p.tie);
  }
  if (p.style === 'bunches') { g.ell(5.5, 8 + b, 2.6, 3, p.hair); g.set(5, 7 + b, p.hairL); g.rect(7, 6 + b, 1, 2, p.tie); }
}
function head(g, p, b, L, talk) {
  const x = L;
  g.rect(11 + x, 15 + b, 4, 2, p.skinD);                                      // neck
  g.rect(8 + x, 4 + b, 9, 9, p.skin); g.rect(9 + x, 13 + b, 7, 2, p.skin); g.rect(11 + x, 15 + b, 4, 1, p.skin);
  g.set(17 + x, 10 + b, p.skin); g.set(17 + x, 11 + b, p.skinD);              // nose
  g.rect(10 + x, 8 + b, 2, 4, p.skinD); g.set(9 + x, 9 + b, p.skin);           // ear
  // hair
  const H = (rx, ry, w, h, c) => g.rect(rx + x, ry + b, w, h, c);
  if (p.style === 'cap') {
    H(7, 4, 3, 6, p.hair); H(7, 9, 2, 1, p.hairD);
    H(7, 1, 10, 4, p.cap); H(8, 0, 7, 1, p.cap); H(9, 1, 4, 1, p.capL); H(15, 4, 5, 1, p.capD); H(7, 4, 9, 1, p.capD);
  } else if (p.style === 'curly') {
    H(7, 1, 10, 4, p.hair); H(8, 0, 8, 1, p.hair); H(6, 2, 4, 8, p.hair); H(13, 5, 4, 1, p.hair);
    [[7, 0], [11, -1], [15, 0], [17, 2], [5, 4], [5, 8]].forEach(([cx, cy]) => H(cx, cy, 1, 1, p.hair));
    [[9, 1], [12, 0], [14, 2], [7, 4], [7, 7]].forEach(([cx, cy]) => H(cx, cy, 1, 1, p.hairL));
    [[10, 3], [8, 6], [6, 9]].forEach(([cx, cy]) => H(cx, cy, 1, 1, p.hairD));
  } else {                                                                     // short, ponytail and bunches all start like this
    H(8, 1, 8, 4, p.hair); H(9, 0, 6, 1, p.hair); H(7, 2, 2, 7, p.hair); H(13, 4, 4, 1, p.hair); H(16, 3, 1, 2, p.hair);
    H(9, 1, 4, 1, p.hairL); H(7, 7, 1, 2, p.hairD);
    if (p.style !== 'short') H(7, 9, 2, 3, p.hair);                           // longer at the back
  }
  // face
  H(14, 8, 2, 1, p.hairD);                                                    // eyebrow
  H(15, 9, 2, 2, WHITE); H(15, 9, 1, 2, p.iris); H(15, 9, 1, 1, INK);
  if (talk) H(15, 12, 2, 2, MOUTH_D);
  else { H(15, 12, 1, 1, p.cheek); H(15, 13, 2, 1, MOUTH); }
}

// o.step: undefined = standing, 0-3 = running frame. o.talk: mouth open. o.fig: holding the figure out.
// o.hop: 0 = crouching to jump (arms back), 1 = in the air (feet tucked up, arms forward)
const HOP = [[2, 0, 0, 0], [3, 1, 3, 3]];
function side(p, o = {}) {
  const g = canvas(FW, FH);
  const run = o.step !== undefined, hop = o.hop;
  const [fdx, bdx, fl, bl] = run ? RUN[o.step] : hop !== undefined ? HOP[hop] : STAND;
  const b = hop === 0 ? 2 : run && o.step % 2 ? -1 : 0, L = run || hop !== undefined ? 1 : 0;
  backHair(g, p, b, run ? (o.step % 2 ? 1 : -1) : hop === 1 ? 1 : 0);
  // back arm swings opposite the back leg
  if (hop === 0) sideArm(g, p, 8, 27, b, L, false);
  else if (hop === 1) sideArm(g, p, 16, 18, b, L, false);
  else if (run) sideArm(g, p, 12 + L + Math.round(bdx * 0.9), 25 + b, b, L, false);
  else sideArm(g, p, 11, 28, b, L, false);
  leg(g, p, bdx, bl, b, false);
  // body
  g.rect(8 + L, 16 + b, 9, 15, p.top); g.rect(8 + L, 16 + b, 9, 1, p.topL); g.rect(15 + L, 17 + b, 2, 13, p.topD);
  leg(g, p, fdx, fl, b, true);
  if (p.legs === 'trousers' || p.legs === 'shorts') g.rect(8 + L, 29 + b, 9, 3, p.bot);
  if (p.legs === 'skirt') { g.rect(7 + L, 29 + b, 11, 3, p.bot); g.rect(6 + L, 32 + b, 13, 3, p.bot); g.rect(6 + L, 34 + b, 13, 1, p.botD); g.rect(16 + L, 29 + b, 2, 5, p.botD); }
  head(g, p, b, L, o.talk);
  // front arm
  if (o.fig) { sideArm(g, p, 16, 23, b, L, true); figure(g, 15, 16); }
  else if (hop === 0) sideArm(g, p, 10, 28, b, L, true);
  else if (hop === 1) sideArm(g, p, 18, 19, b, L, true);
  else if (run) sideArm(g, p, 12 + L + Math.round(fdx * 0.9), 25 + b, b, L, true);
  else sideArm(g, p, 13, 28, b, L, true);
  g.outline(INK);
  return g;
}

// ---------- Front view (Alex only) ----------
function front(p, o = {}) {
  const g = canvas(FW, FH);
  // legs
  g.rect(7, 31, 5, 12, p.bot); g.rect(12, 31, 5, 12, p.bot); g.rect(8, 32, 1, 9, p.botL); g.rect(15, 32, 2, 10, p.botD); g.rect(11, 34, 1, 8, p.botD);
  for (const x of [6, 12]) { g.rect(x, 43, 6, 3, p.shoe); g.rect(x + 1, 44, 3, 1, p.trim); g.rect(x, 45, 6, 1, p.sole); }
  // arms behind the body: right one (viewer's right) raised when playing
  if (o.play) { g.rect(18, 9, 2, 8, p.skinD); g.rect(18, 15, 2, 3, p.topD); figure(g, 17, 1); g.rect(18, 8, 2, 2, p.skinD); }
  else g.rect(18, 17, 2, 4, p.topD);
  g.rect(4, 17, 2, 4, p.top);
  // T-shirt
  g.rect(6, 16, 12, 15, p.top); g.rect(15, 17, 3, 14, p.topD); g.rect(6, 16, 12, 1, p.topL); g.rect(9, 16, 6, 1, p.topD); g.rect(8, 18, 2, 6, p.topL);
  g.rect(6, 29, 12, 2, p.bot);
  // arms: holding the figure in both hands in front of his tummy, or one hand up with it
  if (o.play) { thick(g, 5, 20, 7, 28, 2, p.skin); g.rect(6, 28, 2, 2, p.skin); }
  else {
    thick(g, 5, 20, 9, 25, 2, p.skin); thick(g, 18, 20, 14, 25, 2, p.skinD);
    figure(g, 10, 19); g.rect(9, 25, 6, 2, p.skin);
  }
  // head
  g.rect(10, 15, 4, 2, p.skinD);
  g.rect(7, 4, 10, 9, p.skin); g.rect(8, 13, 8, 2, p.skin); g.rect(9, 15, 6, 1, p.skin); g.rect(15, 5, 2, 8, p.skinD); g.rect(14, 13, 2, 2, p.skinD);
  g.rect(6, 8, 1, 4, p.skin); g.rect(17, 8, 1, 4, p.skinD); g.set(5, 9, p.skin); g.set(18, 9, p.skinD);
  // short brown hair
  g.rect(7, 1, 10, 4, p.hair); g.rect(6, 3, 12, 2, p.hair); g.rect(8, 0, 8, 1, p.hair); g.rect(6, 5, 1, 3, p.hair); g.rect(17, 5, 1, 3, p.hairD);
  g.rect(7, 5, 3, 1, p.hair); g.rect(12, 5, 4, 1, p.hair); g.rect(9, 1, 4, 1, p.hairL);
  // face
  g.rect(9, 8, 2, 1, p.hairD); g.rect(13, 8, 2, 1, p.hairD);
  g.rect(9, 9, 2, 2, WHITE); g.rect(10, 9, 1, 2, p.iris); g.set(10, 9, INK);
  g.rect(13, 9, 2, 2, WHITE); g.rect(13, 9, 1, 2, p.iris); g.set(13, 9, INK);
  g.set(8, 12, p.cheek); g.set(15, 12, p.cheek); g.set(12, 11, p.skinD);
  if (o.talk) g.rect(10, 13, 4, 2, MOUTH_D);
  else { g.set(10, 13, MOUTH); g.rect(11, 14, 2, 1, MOUTH); g.set(13, 13, MOUTH); }
  g.outline(INK);
  return g;
}

// ---------- Frames and animations ----------
const FRAMES = [];
const ANIMATIONS = {};
const add = (name, c) => FRAMES.push({ name, c, pivot: PIVOT });
for (const [id, p] of Object.entries(KIDS)) {
  const f = a => `${id}_${a}`;
  if (id === 'alex') {
    add(f('front_idle_00'), front(p));
    add(f('front_talk_00'), front(p, { talk: true }));
    add(f('front_play_00'), front(p, { play: true }));
    add(f('side_idle_00'), side(p, { fig: true }));
    add(f('side_talk_00'), side(p, { fig: true, talk: true }));
    add(f('side_kick_00'), side(p, { fig: true, step: 0 }));                   // kicking a ball, figure still in hand
    ANIMATIONS.alex_front = { fps: 1, loop: true, flipX: false, frames: [f('front_idle_00')] };
    ANIMATIONS.alex_play = { fps: 1.5, loop: true, flipX: false, frames: [f('front_idle_00'), f('front_idle_00'), f('front_idle_00'), f('front_idle_00'), f('front_play_00'), f('front_play_00')] };
    ANIMATIONS.alex_side = { fps: 1, loop: true, flipX: false, frames: [f('side_idle_00')] };
    ANIMATIONS.alex_kick = { fps: 1, loop: true, flipX: false, frames: [f('side_kick_00')] };
    ANIMATIONS.alex_side_talk = { fps: 6, loop: true, flipX: false, frames: [f('side_talk_00'), f('side_idle_00'), f('side_talk_00'), f('side_talk_00'), f('side_idle_00')] };
    continue;
  }
  add(f('side_idle_00'), side(p));
  add(f('side_talk_00'), side(p, { talk: true }));
  for (let s = 0; s < 4; s++) add(f(`side_run_0${s}`), side(p, { step: s }));
  if (id.startsWith('hop')) {
    add(f('side_hop_00'), side(p, { hop: 0 }));
    add(f('side_hop_01'), side(p, { hop: 1 }));
    ANIMATIONS[f('crouch')] = { fps: 1, loop: true, flipX: false, frames: [f('side_hop_00')] };
    ANIMATIONS[f('air')] = { fps: 1, loop: true, flipX: false, frames: [f('side_hop_01')] };
  }
  ANIMATIONS[f('idle')] = { fps: 1, loop: true, flipX: false, frames: [f('side_idle_00')] };
  ANIMATIONS[f('talk')] = { fps: 6, loop: true, flipX: false, frames: [f('side_talk_00'), f('side_idle_00'), f('side_talk_00'), f('side_talk_00'), f('side_idle_00')] };
  ANIMATIONS[f('run')] = { fps: 10, loop: true, flipX: false, speed: 58, frames: [0, 1, 2, 3].map(s => f(`side_run_0${s}`)) };
  ANIMATIONS[f('kick')] = { fps: 1, loop: true, flipX: false, frames: [f('side_run_00')] };   // leg swung forward
}

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const out = path.join(root, 'assets', 'sprites', 'kids');
const r = writeSheet(out, 'kids', FRAMES, ANIMATIONS,
  'Side frames face right; the game mirrors them (flip) for left. Pivot is the point between the feet, same as Bruce. speed: pixels per second at 1x scale.', 26 * 8);
console.log(`Saved ${r.count} frames -> ${out} (sheet ${r.sheetW}x${r.sheetH})`);
