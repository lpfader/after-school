// Draws the alien flying saucer and writes assets/sprites/ufo/.
// It's a big ship: Bruce will go inside it later in the game, so at full size it's about three of him across.
// Silver hull, glass dome with a green alien inside, a hatch in the side, rim lights that flash between two
// frames, and a glowing beam emitter underneath. The game scales it down when it's far away.
// Usage: node tools/draw-ufo.js [projectRoot]
'use strict';
const path = require('path');
const { canvas, writeSheet } = require('./pixel');

const FW = 112, FH = 50;
const PIVOT = { x: 56, y: 25 };   // centre of the saucer
const C = {
  ink: '#1a1424',
  hull: '#b8c0cc', hullL: '#e4e9f0', hullD: '#7a8494', hullDD: '#5a6272', belly: '#5a6272', bellyD: '#434a58',
  glass: '#8ee8f0', glassL: '#d8fbff', glassD: '#4ab0c0',
  alien: '#6ad050', alienD: '#3c9a34', eye: '#1a1424',
  lights: ['#ff5a5a', '#ffd23f', '#5aff8a'], off: '#4a5262',
  beam: '#ffef8a', beamL: '#fffbd0',
};

function ufo(frame) {
  const g = canvas(FW, FH);
  // glass dome
  g.ell(56, 25, 25, 24, C.glassD); g.ell(54, 25, 22, 22, C.glass); g.ell(46, 12, 6, 5, C.glassL);
  // the alien pilot inside: big head, big black eyes, antennae
  g.line(52, 9, 48, 3, C.alienD); g.line(60, 9, 64, 3, C.alienD); g.rect(47, 2, 2, 2, C.alien); g.rect(64, 2, 2, 2, C.alien);
  g.rect(50, 21, 12, 8, C.alienD);
  g.ell(56, 15, 7, 8, C.alien); g.ell(58, 16, 5, 6, C.alienD); g.ell(55, 15, 6, 7, C.alien);
  g.ell(53, 15, 2.2, 3, C.eye); g.ell(59, 15, 2.2, 3, C.eye); g.set(52, 14, '#ffffff'); g.set(58, 14, '#ffffff');
  g.rect(55, 20, 3, 1, C.alienD);                                                    // little mouth
  // hull: dark edge, main silver body, bright top band
  g.ell(56, 31, 56, 9, C.hullD); g.ell(56, 30, 55, 8, C.hull); g.ell(52, 27, 46, 4, C.hullL);
  // panel lines and a hatch (the way in, for later)
  for (const x of [14, 30, 82, 98]) g.line(x, 25 + Math.abs(x - 56) / 14, x + (x < 56 ? -2 : 2), 35, C.hullD);
  g.rect(69, 25, 10, 8, C.hullD); g.rect(70, 26, 8, 7, C.hullDD); g.rect(70, 26, 8, 1, C.hullD);
  g.set(76, 30, C.lights[1]);                                                        // door button
  // dark rim band with the lights in it
  g.ell(56, 34, 55, 3, C.hullDD);
  for (let i = 0; i < 9; i++) {
    const x = 9 + i * 11.6, on = (i + frame) % 2 === 0;
    g.rect(Math.round(x), 33, 3, 2, on ? C.lights[(i + frame) % 3] : C.off);
  }
  // belly with the glowing beam emitter
  g.ell(56, 39, 34, 6, C.belly); g.ell(56, 40, 24, 4, C.bellyD);
  g.ell(56, 42, 11, 3, C.beam); g.ell(56, 42, 6, 1.6, C.beamL);
  g.outline(C.ink);
  return g;
}

// A small piece of the hull that pops off: a curved silver plate with one rim light
function part() {
  const g = canvas(7, 4);
  g.rect(0, 1, 7, 2, C.hull); g.rect(1, 0, 5, 1, C.hullL); g.rect(1, 3, 5, 1, C.hullD); g.set(3, 1, C.lights[0]);
  g.outline(C.ink);
  return g;
}

const FRAMES = [
  ...[0, 1].map(f => ({ name: `ufo_side_fly_0${f}`, c: ufo(f), pivot: PIVOT })),
  { name: 'ufo_world_part_00', c: part(), pivot: { x: 3, y: 3 } },
];
const ANIMATIONS = {
  fly: { fps: 8, loop: true, flipX: false, frames: ['ufo_side_fly_00', 'ufo_side_fly_01'] },
  part: { fps: 1, loop: true, flipX: false, frames: ['ufo_world_part_00'] },
};

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const out = path.join(root, 'assets', 'sprites', 'ufo');
const r = writeSheet(out, 'ufo', FRAMES, ANIMATIONS, 'Pivot is the centre of the saucer. The game scales it down as it zooms off.');
console.log(`Saved ${r.count} frames -> ${out} (sheet ${r.sheetW}x${r.sheetH})`);
