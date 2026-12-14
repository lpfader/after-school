// Shared pixel-art helpers: a drawable RGBA buffer, outline pass, and sprite-sheet packer.
'use strict';
const fs = require('fs');
const path = require('path');
const { encodePNG, upscale } = require('./png');

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function canvas(w, h) {
  const a = new Uint8ClampedArray(w * h * 4);
  const set = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    if (c === null) { a[i + 3] = 0; return; }   // null = erase
    const v = hex(c);
    a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; a[i + 3] = 255;
  };
  const rect = (x0, y0, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x0 + i, y0 + j, c); };
  // Filled ellipse using pixel centres, so circles come out symmetric
  const ell = (cx, cy, rx, ry, c) => {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) set(i, j, c);
      }
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  // 1px dark outline around everything drawn so far
  const outline = ink => {
    const src = new Uint8ClampedArray(a), v = hex(ink);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3]) continue;
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const X = x + dx, Y = y + dy;
        return X >= 0 && Y >= 0 && X < w && Y < h && src[(Y * w + X) * 4 + 3];
      });
      if (edge) { a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; a[i + 3] = 255; }
    }
  };
  return { w, h, data: a, set, rect, ell, line, outline };
}

// Packs frames into rows ("shelves") with a 1px transparent gap, then writes
// <dir>/<name>.png, <name>@4x.png, <name>.json and frames/<frame>.png.
// frames: [{ name, c: canvas, pivot: {x, y} }]
function writeSheet(dir, name, frames, animations, notes, maxW = 128) {
  const framesDir = path.join(dir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  let x = 0, y = 0, rowH = 0, sheetW = 0;
  const place = [];
  for (const f of frames) {
    const cw = f.c.w + 2, ch = f.c.h + 2;
    if (x > 0 && x + cw > maxW) { x = 0; y += rowH; rowH = 0; }
    place.push({ f, x: x + 1, y: y + 1 });
    x += cw; rowH = Math.max(rowH, ch); sheetW = Math.max(sheetW, x);
  }
  const sheetH = y + rowH;
  const sheet = new Uint8ClampedArray(sheetW * sheetH * 4);
  const atlas = {};
  for (const { f, x: fx, y: fy } of place) {
    for (let r = 0; r < f.c.h; r++) sheet.set(f.c.data.subarray(r * f.c.w * 4, (r + 1) * f.c.w * 4), ((fy + r) * sheetW + fx) * 4);
    atlas[f.name] = { x: fx, y: fy, w: f.c.w, h: f.c.h, pivot: f.pivot };
    fs.writeFileSync(path.join(framesDir, f.name + '.png'), encodePNG(f.c.w, f.c.h, f.c.data));
  }
  for (const [anim, a] of Object.entries(animations)) {
    for (const fr of a.frames) if (!atlas[fr]) throw new Error(`${name}: animation ${anim} uses unknown frame ${fr}`);
  }
  fs.writeFileSync(path.join(dir, name + '.png'), encodePNG(sheetW, sheetH, sheet));
  fs.writeFileSync(path.join(dir, name + '@4x.png'), encodePNG(sheetW * 4, sheetH * 4, upscale(sheet, sheetW, sheetH, 4)));
  fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify({
    sprite: name, image: name + '.png', imageSize: { w: sheetW, h: sheetH }, notes, frames: atlas, animations,
  }, null, 2) + '\n');
  return { sheetW, sheetH, count: frames.length };
}

module.exports = { canvas, writeSheet };
