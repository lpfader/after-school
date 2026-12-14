// Draws the two little girls who play together at the bottom right of the school scene.
//   girl_a: Black girl with dreadlocks, yellow dress
//   girl_b: Irish girl, fair skin with freckles, long auburn hair, green dress
// Side view facing RIGHT; the game mirrors girl_b so they face each other.
// Writes assets/sprites/girls/ (girls.png, @4x, .json, frames/).
// Usage: node tools/draw-girls.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

// Both girls sit cross-legged on the ground.
const FW = 26, FH = 32;           // extra width on the right for her arms reaching out
const PIVOT = { x: 11, y: 30 };   // the spot she's sitting on (not centred: the game allows for that when mirroring)
const INK = '#1a1424';

const GIRLS = {
  girl_a: {
    skin: '#7a4a2e', skinD: '#5c3520', cheek: '#8e5238',
    hair: '#2a1a14', hairL: '#52382a', hairD: '#1c110c', style: 'locs',
    dress: '#f2c230', dressL: '#ffe066', dressD: '#c8941e',
    shoe: '#e0608a', doll: { dress: '#e85a9a', hair: '#3a2418', skin: '#a8714a' },
  },
  girl_b: {
    skin: '#fbe0cf', skinD: '#eab8a0', cheek: '#f4b4a4', freckle: '#d38a62',
    hair: '#b5502a', hairL: '#d9773e', hairD: '#83361c', style: 'long',
    dress: '#4caf6a', dressL: '#7fd492', dressD: '#2f7d48',
    shoe: '#c03838', doll: { dress: '#6a8cf0', hair: '#f0d060', skin: '#f6d2b8' },
  },
};
const EYE = '#20161a', MOUTH = '#c25a5a', MOUTH_D = '#6e2626';

// 2px-thick line for arms
const arm = (g, x0, y0, x1, y1, c) => { g.line(x0, y0, x1, y1, c); g.line(x0, y0 + 1, x1, y1 + 1, c); };

function doll(g, x, y, d) {
  g.rect(x, y, 3, 3, d.skin); g.rect(x, y, 3, 1, d.hair); g.set(x - 1, y + 1, d.hair);   // head
  g.rect(x - 1, y + 3, 5, 4, d.dress); g.rect(x, y + 7, 1, 2, d.skin); g.rect(x + 2, y + 7, 1, 2, d.skin);
}

// pose: idle | talk | pat_reach | pat_clap | doll_low | doll_high
function girl(p, pose) {
  const g = canvas(FW, FH);
  // hair behind the head
  if (p.style === 'locs') {
    // rounded crown, then dreadlocks hanging to about shoulder length, uneven ends
    g.ell(10.5, 6, 6, 4.5, p.hair);
    const ends = [21, 23, 20, 24, 22, 19, 21];
    ends.forEach((end, i) => {
      const x = 4 + i;
      g.rect(x, 5, 1, end - 5, i % 2 ? p.hair : p.hairD);
      for (let y = 7 + (i % 3); y < end; y += 3) g.set(x, y, p.hairL);   // bumps along each loc
    });
  }
  else { g.rect(5, 3, 9, 4, p.hair); g.rect(5, 7, 5, 15, p.hair); g.rect(6, 8, 1, 12, p.hairL); g.rect(9, 9, 1, 13, p.hairD); }
  // back arm (behind the body)
  const reach = pose === 'pat_reach', clap = pose === 'pat_clap', dollPose = pose.startsWith('doll');
  if (reach) { arm(g, 10, 17, 21, 15, p.skinD); }
  else if (clap) { arm(g, 10, 19, 14, 19, p.skinD); }
  else if (dollPose) { arm(g, 10, 18, 14, 21, p.skinD); }
  else { g.rect(9, 18, 2, 8, p.skinD); }
  // sitting cross-legged on the ground: crossed shins, knee poking out in front, feet tucked under
  g.rect(9, 27, 9, 2, p.skinD);                        // far shin, crossing behind
  g.rect(8, 28, 3, 2, p.shoe);                         // far foot, tucked by her hip
  // dress: bodice, then the skirt spread over her lap and on the ground behind her
  g.rect(8, 17, 7, 8, p.dress); g.rect(13, 18, 2, 7, p.dressD); g.rect(8, 17, 7, 1, p.dressL);
  g.rect(6, 24, 11, 3, p.dress); g.rect(4, 26, 4, 2, p.dress); g.rect(6, 26, 11, 1, p.dressD); g.rect(14, 24, 3, 2, p.dressD);
  g.rect(11, 27, 6, 2, p.skin);                        // near shin, crossing in front
  g.rect(16, 25, 3, 3, p.skin); g.set(18, 25, p.skinD); // near knee
  g.rect(16, 28, 4, 2, p.shoe);                        // near foot, under the knee
  // neck + head (face on the right)
  g.rect(10, 15, 3, 2, p.skinD);
  g.rect(9, 6, 7, 9, p.skin); g.rect(10, 15, 4, 0, p.skin); g.set(16, 10, p.skin);
  g.rect(9, 6, 2, 9, p.skinD);
  // hair in front: afro hairline / auburn fringe
  if (p.style === 'locs') {
    g.rect(9, 4, 6, 2, p.hair); g.set(12, 4, p.hairL);
    g.rect(9, 6, 1, 12, p.hairD); g.rect(10, 6, 1, 10, p.hair); g.set(10, 9, p.hairL); g.set(9, 12, p.hairL);   // locs falling past her ear
  }
  else { g.rect(9, 4, 7, 2, p.hair); g.rect(14, 6, 2, 1, p.hair); g.rect(9, 6, 3, 5, p.hair); g.rect(10, 4, 3, 1, p.hairL); }
  // face: eye, cheek, smile
  g.rect(14, 8, 1, 2, EYE); g.set(15, 8, '#ffffff');
  g.set(13, 11, p.cheek);
  if (p.freckle) { g.set(12, 10, p.freckle); g.set(14, 11, p.freckle); g.set(12, 12, p.freckle); }
  if (pose === 'talk') { g.rect(14, 12, 2, 2, MOUTH_D); }
  else { g.set(14, 12, MOUTH); g.set(15, 12, MOUTH); g.set(13, 12, MOUTH); }
  // front arm (over the body) + hands, and the doll
  if (reach) { arm(g, 11, 18, 21, 17, p.skin); g.rect(21, 14, 2, 5, p.skin); }               // palms out to her friend
  else if (clap) { arm(g, 11, 20, 14, 20, p.skin); g.rect(14, 17, 2, 5, p.skin); }           // clapping her own hands
  else if (dollPose) {
    const dy = pose === 'doll_high' ? -2 : 0;
    doll(g, 17, 15 + dy, p.doll);
    arm(g, 11, 19, 15, 20 + dy, p.skin); g.rect(15, 19 + dy, 2, 2, p.skin);
  }
  else { g.rect(11, 18, 2, 3, p.dressD); g.rect(11, 21, 2, 6, p.skin); }                     // short sleeve, arm down
  g.outline(INK);
  return g;
}

const POSES = { idle: 'idle', talk: 'talk', pat_00: 'pat_reach', pat_01: 'pat_clap', doll_00: 'doll_low', doll_01: 'doll_high' };
const FRAMES = [];
const ANIMATIONS = {};
for (const [id, p] of Object.entries(GIRLS)) {
  for (const [action, pose] of Object.entries(POSES)) {
    const [act, nn = '00'] = action.split('_');
    FRAMES.push({ name: `${id}_side_${act}_${nn}`, c: girl(p, pose), pivot: PIVOT });
  }
  const f = a => `${id}_side_${a}`;
  ANIMATIONS[`${id}_idle`] = { fps: 1, loop: true, flipX: false, frames: [f('idle_00')] };
  ANIMATIONS[`${id}_talk`] = { fps: 6, loop: true, flipX: false, frames: [f('talk_00'), f('idle_00'), f('talk_00'), f('talk_00'), f('idle_00')] };
  ANIMATIONS[`${id}_pattycake`] = { fps: 3, loop: true, flipX: false, frames: [f('pat_00'), f('pat_01')] };
  ANIMATIONS[`${id}_dolls`] = { fps: 2, loop: true, flipX: false, frames: [f('doll_00'), f('doll_01')] };
}

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const out = path.join(root, 'assets', 'sprites', 'girls');
const r = writeSheet(out, 'girls', FRAMES, ANIMATIONS,
  'Side view facing right. Pivot is under the feet. The game mirrors girl_b (flip) so the two face each other.', 168);
console.log(`Saved ${r.count} frames -> ${out} (sheet ${r.sheetW}x${r.sheetH})`);
