// Shared tools for drawing scene backgrounds (320x200, 90s VGA style).
// const k = require('./scene-kit')(seed) gives P, rect, ell, line, poly, blob, foliage, brick, win, cloud, rnd, dith,
// and k.save(name, projectRoot) which writes assets/backgrounds/<name>.png and <name>@4x.png.
'use strict';
const fs = require('fs');
const path = require('path');
const { encodePNG, upscale } = require('./png');

module.exports = function sceneKit(startSeed = 11) {
  const W = 320, H = 200;
  const d = new Uint8ClampedArray(W * H * 4);
  const cache = {};
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const v = cache[c] || (cache[c] = hex(c));
    const i = (y * W + x) * 4;
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255;
  }
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const dith = (x, y, t) => BY[((y % 4) + 4) % 4][((x % 4) + 4) % 4] < t * 16;
  let seed = startSeed;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  function rect(x, y, w, h, c, c2, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) P(i, j, c2 && dith(i, j, t) ? c2 : c); }
  function ell(cx, cy, rx, ry, c, c2, t) {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const a = (i - cx) / rx, b = (j - cy) / ry;
        if (a * a + b * b <= 1) P(i, j, c2 && dith(i, j, t) ? c2 : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      P(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(pts, c, c2, t) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) P(x, y, c2 && dith(x, y, t) ? c2 : c);
    }
  }
  function blob(cx, cy, rx, ry, C) {
    ell(cx, cy, rx, ry, C[0]);
    ell(cx - rx * .15, cy - ry * .18, rx * .8, ry * .75, C[1], C[0], .25);
    ell(cx - rx * .32, cy - ry * .38, rx * .45, ry * .38, C[2], C[1], .45);
  }
  function foliage(cx, cy, rx, ry, C, n) {
    const b = [];
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
      b.push([cx + Math.cos(a) * rx * r * .7, cy + Math.sin(a) * ry * r * .7, rx * (.35 + rnd() * .2), ry * (.35 + rnd() * .2)]);
    }
    b.sort((p, q) => p[1] - q[1]).forEach(p => blob(p[0], p[1], p[2], p[3], C));
  }
  function brick(x0, y0, x1, y1, base, dark, mortar, shade) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const r = Math.floor((y - y0) / 3), ry = (y - y0) % 3;
      let c;
      if (ry === 2 || ((x + (r & 1) * 4) % 8) === 0) c = mortar;
      else { c = ((x >> 3) * 31 + r * 17) % 7 === 0 ? dark : base; if (shade && dith(x, y, shade)) c = dark; }
      P(x, y, c);
    }
  }
  function win(x, y, w, h) {
    rect(x - 1, y - 1, w + 2, h + 2, '#e6e0d2'); rect(x, y, w, h, '#26344a');
    line(x + 1, y + h - 2, x + w - 3, y + 1, '#5f82ab'); line(x + 2, y + h - 2, x + w - 2, y + 1, '#4a6a92');
    rect(x + (w >> 1), y, 1, h, '#e6e0d2');
  }
  function cloud(cx, cy, s) {
    const pr = [[0, 0, 1], [-1.1, .3, .7], [1.1, .35, .75], [-.5, -.45, .65], [.55, -.35, .7]];
    pr.forEach(([dx, dy, r]) => ell(cx + dx * s * 1.4, cy + dy * s + 3, r * s * 1.6, r * s * .9, '#b9c6da', '#cfd8e6', .5));
    pr.forEach(([dx, dy, r]) => ell(cx + dx * s * 1.4 - 1, cy + dy * s, r * s * 1.5, r * s * .8, '#f6f8fb', '#e2e8f1', dy > 0 ? .45 : .1));
  }
  function save(name, rootArg) {
    const root = path.resolve(rootArg || path.join(__dirname, '..'));
    const outDir = path.join(root, 'assets', 'backgrounds');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, name + '.png'), encodePNG(W, H, d));
    fs.writeFileSync(path.join(outDir, name + '@4x.png'), encodePNG(W * 4, H * 4, upscale(d, W, H, 4)));
    console.log('Saved ' + name + '.png (320x200) and ' + name + '@4x.png (1280x800) to', outDir);
  }
  return { W, H, P, rect, ell, line, poly, blob, foliage, brick, win, cloud, rnd, dith, save };
};
