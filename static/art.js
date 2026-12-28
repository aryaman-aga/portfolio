// Every drawing on the site: pixel scenes, project thumbnails, the cat and the plant.
// A drawing is a grid of palette indexes, so switching theme only swaps the palette.
const INK = 1, CREAM = 2, CORAL = 3, PINK = 4, GOLD = 5, BLUE = 6, GREEN = 7, LINE = 8;
const PALETTES = {
  dark: ['#0b0e11', '#f1e7d3', '#bf5a42', '#cf8d82', '#e3a74d', '#58808f', '#78935f', '#f1e7d3'],
  light: ['#232d3b', '#fffdf6', '#bd5840', '#e2a195', '#ecb04f', '#6a919c', '#728c58', '#232d3b'],
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = { off: false };
const theme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
const hash = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
// A 64 x 64 blue-noise tile made by build.mjs, so dithering stays even and never shows stripes.
import { NOISE64 } from './noise.js';
const TILE = 64, NOISE = Float32Array.from(atob(NOISE64), c => c.charCodeAt(0) / 256);
const dither = (x, y, s = 0) => NOISE[(Math.round(y) + s * 23 & TILE - 1) * TILE + (Math.round(x) + s * 41 & TILE - 1)];
const waves = (u, s) => Math.sin(u / 31 + s) * 3 + Math.sin(u / 13 + s * 2.3) * 1.4 + Math.sin(u / 67 + s * 0.7) * 4;

class Grid {
  constructor(w, h, ox = 0) { this.w = w; this.h = h; this.ox = ox; this.d = new Uint8Array(w * h); this.layer = 0; }
  copy() { const g = new Grid(this.w, this.h, this.ox); g.d.set(this.d); return g; }
  px(u, y, c) {
    const x = Math.round(u) + this.ox; y = Math.round(y);
    if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.d[y * this.w + x] = c;
  }
  rect(u, y, w, h, c, density = 1) {
    const s = density < 1 ? ++this.layer : 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (density === 1 || dither(u + i, y + j, s) < density) this.px(u + i, y + j, c);
  }
  frame(u, y, w, h, c) { this.rect(u, y, w, 1, c); this.rect(u, y + h - 1, w, 1, c); this.rect(u, y, 1, h, c); this.rect(u + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // Dither a colour over the whole grid; density(u, y) returns 0..1.
  fill(c, density) {
    const s = ++this.layer;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const p = density(x - this.ox, y);
      if (p > 0 && dither(x - this.ox + 4096, y, s) < p) this.d[y * this.w + x] = c;
    }
  }
  glow(u, y, rx, ry, c, strength = 1) { this.fill(c, (a, b) => strength * (1 - Math.hypot((a - u) / rx, (b - y) / ry))); }
  disc(u, y, r, c) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) this.px(u + i, y + j, c); }
  band(y, half, c, strength, seed) { this.fill(c, (u, b) => strength * (1 - Math.abs(b - y - waves(u, seed) * 0.6) / half)); }
  hill(top, c, shade, shadeAmount = 0.35) {
    this.fill(c, (u, y) => { const d = y - top(u); return d < 0 ? 0 : 1.1 - d / 26; });
    this.fill(shade, (u, y) => { const d = y - top(u); return d < 0 ? 0 : shadeAmount * Math.min(1, d / 7); });
  }
  sprite(u, y, rows, key) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (key[ch]) this.px(u + i, y + j, key[ch]); })); }
  tree(u, base, h, c, shade) {
    this.rect(u, base - Math.floor(h * 0.5), 2, Math.ceil(h * 0.5) + 1, CORAL);
    this.px(u + 1, base - 1, INK); this.px(u - 1, base, CORAL); this.px(u + 2, base, CORAL);
    const r = h * 0.42;
    for (let j = -r; j <= r * 0.7; j++) for (let i = -r * 1.35; i <= r * 1.35; i++) {
      const d = Math.hypot(i / 1.35, j) / r, n = hash(u + i, j);
      if (d + n * 0.3 < 1) this.px(u + i, base - h * 0.62 + j, n > 0.72 || j > r * 0.3 ? shade : c);
    }
  }
  // Break the bottom edge up so the picture dissolves into the page.
  dissolve(from) {
    for (let y = from; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (dither(x - this.ox + 4096, y, 91) < Math.pow((y - from) / (this.h - from), 0.8)) this.d[y * this.w + x] = 0;
  }
  // Show `from` in every cell the dissolve hasn't reached yet.
  blend(from, mix) {
    for (let i = 0; i < this.d.length; i++) if (dither(i % this.w, i / this.w | 0, 7) > mix) this.d[i] = from.d[i];
  }
  paint(ctx) {
    const lut = [0, ...PALETTES[theme()].map(h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })];
    const img = ctx.createImageData(this.w, this.h), out = new Uint32Array(img.data.buffer);
    for (let i = 0; i < this.d.length; i++) out[i] = lut[this.d[i]];
    ctx.putImageData(img, 0, 0);
  }
}

const PERSON = [' iii ', ' icc ', '  cc ', ' rrr ', 'rrrrr', ' rrr ', ' i i ', ' i i '];
const person = (g, u, y, shirt = CORAL) => g.sprite(u, y - 7, PERSON, { i: INK, c: CREAM, r: shirt });
const bird = (g, u, y, up) => { g.px(u, y, LINE); g.px(u - 1, y + (up ? -1 : 0), LINE); g.px(u + 1, y + (up ? -1 : 0), LINE); g.px(u - 2, y + (up ? -1 : 1), LINE); g.px(u + 2, y + (up ? -1 : 1), LINE); };

const SCENES = {
  // Dawn over India Gate, with the Qutub Minar and a tomb dome further out.
  intro: {
    draw(g) {
      g.band(7, 7, BLUE, 0.28, 1); g.band(16, 11, PINK, 0.6, 2.2); g.band(27, 11, PINK, 0.45, 4);
      g.glow(46, 25, 78, 32, GOLD, 1.05); g.disc(46, 24, 12, GOLD); g.glow(46, 29, 13, 8, PINK, 0.5);
      g.rect(37, 20, 16, 1, CREAM); g.rect(28, 25, 11, 1, CREAM); g.rect(49, 28, 15, 1, CREAM);
      g.fill(BLUE, (u, y) => { const t = 34 + waves(u, 5) * 0.5; return y < t ? 0 : 0.75 - (y - t) / 24; });
      for (let u = -300; u < 300; u += 7) { const h = 3 + hash(u, 3) * 6 | 0; if (Math.abs(u + 28) > 20) g.rect(u, 38 - h, 4 + hash(u) * 4 | 0, h, BLUE, 0.7); }
      for (let i = 0; i < 5; i++) { const w = 9 - i * 1.5 | 0; g.rect(-112 - (w >> 1), 34 - i * 6, w, 6, CORAL); g.rect(-112 + (w >> 2), 34 - i * 6, Math.ceil(w / 3), 6, INK, 0.5); g.rect(-113 - (w >> 1), 34 - i * 6, w + 2, 1, PINK); }
      g.rect(108, 30, 34, 11, PINK); g.rect(108, 30, 34, 11, CORAL, 0.4); g.disc(125, 25, 8, CREAM); g.rect(114, 29, 23, 2, CORAL); g.rect(125, 12, 1, 6, LINE);
      for (const u of [111, 122, 133]) { g.rect(u, 34, 6, 7, INK); g.px(u, 34, PINK); g.px(u + 5, 34, PINK); }
      g.hill(u => 39 + waves(u, 2) * 0.35, GREEN, INK, 0.5);
      // India Gate
      g.rect(-41, 13, 27, 29, CORAL); g.rect(-43, 12, 31, 1, CREAM); g.rect(-42, 17, 29, 1, PINK);
      g.rect(-37, 8, 19, 4, CORAL); g.rect(-38, 7, 21, 1, PINK); g.rect(-33, 4, 11, 3, CORAL); g.rect(-30, 3, 5, 1, PINK);
      g.rect(-41, 18, 5, 24, PINK, 0.45); g.rect(-19, 13, 5, 29, INK, 0.45); g.rect(-24, 8, 6, 4, INK, 0.35);
      g.rect(-33, 24, 11, 18, GOLD); g.rect(-32, 22, 9, 2, GOLD); g.rect(-30, 21, 5, 1, GOLD); g.rect(-33, 30, 11, 12, PINK, 0.4); g.rect(-24, 24, 2, 18, INK);
      g.rect(-39, 32, 3, 10, INK); g.rect(-18, 32, 3, 10, INK); g.rect(-43, 42, 31, 1, CREAM);
      g.tree(-68, 43, 21, GREEN, INK); g.tree(-160, 42, 24, PINK, CORAL); g.tree(82, 43, 16, GREEN, INK); g.tree(172, 43, 25, GREEN, INK); g.tree(-215, 42, 18, GREEN, INK); g.tree(235, 42, 20, PINK, CORAL);
      g.fill(GOLD, (u, y) => y < 43 ? 0 : 0.7 * (1 - Math.abs(u - 46) / (6 + (y - 42) * 1.3)));
        g.dissolve(41); person(g, -4, 45); person(g, 2, 45, BLUE);
    },
    live(g, t) { for (let i = 0; i < 6; i++) { const u = ((t * 2.2 + 40 + i * 13 + hash(i) * 9) % (g.w + 32)) - g.w / 2 - 16; bird(g, u, 6 + hash(i, 2) * 9 + Math.sin(t / 2 + i), (t * 4 + i | 0) % 2); } },
  },
  // Blue hour over a city, with a metro crossing the river.
  work: {
    draw(g) {
      g.band(8, 9, BLUE, 0.5, 3); g.band(20, 9, PINK, 0.65, 1); g.band(31, 9, GOLD, 0.7, 2);
      const tower = (u, w, h, c, lit) => {
        g.rect(u, 43 - h, w, h, c, c === BLUE ? 0.8 : 1);
        for (let y = 45 - h; y < 41; y += 3) for (let x = u + 1; x < u + w - 1; x += 2) if (hash(x, y) < lit) g.px(x, y, hash(y, x) > 0.8 ? CREAM : GOLD);
      };
      for (let u = -310; u < 310; u += 10) tower(u, 6 + hash(u, 8) * 4 | 0, 9 + hash(u, 5) * 17 | 0, BLUE, 0.1);
      for (let u = -304; u < 304; u += 14) if (hash(u, 9) > 0.25) tower(u, 7 + hash(u, 1) * 5 | 0, 7 + hash(u, 2) * 21 | 0, INK, 0.42);
      tower(-34, 13, 36, INK, 0.5); g.rect(-28, 1, 1, 7, LINE); g.rect(-34, 7, 13, 1, CORAL);
      tower(24, 11, 31, INK, 0.55); for (let i = 0; i < 6; i++) g.rect(24 + i, 11 - i, 11 - i * 2, 1, INK);
      g.rect(66, 13, 1, 30, CORAL); g.rect(54, 13, 32, 1, CORAL); g.line(66, 9, 85, 13, CORAL); g.line(66, 9, 55, 13, CORAL); g.rect(80, 14, 1, 7, LINE); g.rect(78, 21, 5, 2, GOLD);
      g.fill(BLUE, (u, y) => y < 47 ? 0 : 0.75 - (y - 47) / 24);
      g.fill(GOLD, (u, y) => y < 48 ? 0 : hash(Math.floor(u / 3), 4) * 0.5 - (y - 48) / 34);
      for (let i = 0; i < 70; i++) g.rect(-300 + hash(i, 6) * 600 | 0, 48 + hash(i, 7) * 8 | 0, 3 + hash(i) * 7 | 0, 1, i % 4 ? BLUE : CREAM);
      g.rect(-320, 43, 640, 2, LINE); g.rect(-320, 45, 640, 1, INK);
      for (let u = -312; u < 312; u += 26) { g.rect(u, 45, 3, 7, INK); g.rect(u, 45, 1, 7, BLUE); }
      g.dissolve(45);
    },
    live(g, t) {
      const u = g.w / 2 + 36 - (t * 13) % (g.w + 212); // loops just past the edges, so a phone never waits for the train
      for (let k = 0; k < 4; k++) { g.rect(u + k * 15, 38, 14, 5, CREAM); g.rect(u + k * 15, 41, 14, 1, CORAL); for (let i = 1; i < 13; i += 4) g.rect(u + k * 15 + i, 39, 3, 2, BLUE); }
      if ((t | 0) % 2) g.px(-28, 0, CORAL);
    },
  },
  // Sky lanterns rising over a lake.
  live: {
    draw(g) {
      g.fill(INK, (u, y) => 0.75 - y / 34); g.band(13, 10, BLUE, 0.55, 2); g.band(26, 8, PINK, 0.7, 4.2); g.band(33, 6, CORAL, 0.35, 1);
      for (let i = 0; i < 60; i++) g.px(-300 + hash(i, 1) * 600, hash(i, 2) * 17, CREAM);
      g.fill(BLUE, (u, y) => { const t = 31 + waves(u, 7) * 0.9; return y < t ? 0 : 0.95 - (y - t) / 20; });
      g.fill(INK, (u, y) => { const t = 36 + waves(u, 3) * 0.8; return y < t || y > 43 ? 0 : 0.8; });
      g.fill(BLUE, (u, y) => y < 42 ? 0 : 0.6 - (y - 42) / 40);
      for (const [u, w] of [[-60, 30], [8, 34], [70, 26], [-150, 28], [150, 30]]) g.fill(GOLD, (a, y) => y < 43 ? 0 : 0.6 * (1 - Math.abs(a - u) / (w / 3)) - (y - 43) / 60);
      for (let i = 0; i < 55; i++) g.rect(-300 + hash(i, 6) * 600 | 0, 43 + hash(i, 7) * 11 | 0, 3 + hash(i) * 6 | 0, 1, i % 5 ? BLUE : CREAM);
      // jetty and boat
      
      
      g.dissolve(42); g.rect(-96, 43, 40, 2, CORAL); for (let u = -94; u < -56; u += 7) g.rect(u, 45, 1, 5, INK); person(g, -66, 42); person(g, -61, 42, BLUE); g.rect(28, 46, 22, 1, CREAM); g.rect(29, 47, 20, 1, CORAL); g.rect(31, 48, 16, 1, CORAL); person(g, 34, 46, GOLD); person(g, 41, 46, CORAL);
    },
    live(g, t) {
      const spots = [[-60, 20], [-22, 12], [8, 23], [38, 9], [70, 18], [-105, 9], [110, 12], [-150, 21], [152, 22], [-195, 12], [200, 9], [-240, 18], [245, 17]];
      spots.forEach(([u, y], i) => {
        const x = u + Math.sin(t / 3 + i) * 1.5, b = y + Math.sin(t / 2.4 + i * 1.7) * 2, r = i % 3 ? 8 : 12;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (dither(k + 50, j + 50, i) < 0.75 * (1 - Math.hypot(k, j) / r)) g.px(x + k, b + j, GOLD);
        g.rect(x - 2, b - 3, 5, 6, i % 2 ? CORAL : GOLD); g.rect(x - 1, b - 1, 3, 4, CREAM); g.rect(x - 1, b - 4, 3, 1, PINK); g.px(x, b + 4, INK);
      });
    },
  },
  // A camp in the woods where things get built.
  projects: {
    draw(g) {
      g.fill(BLUE, (u, y) => 0.62 - Math.abs(u) / 900); g.fill(INK, (u, y) => 0.42 - y / 90);
      g.glow(4, 34, 74, 38, GOLD, 1.15); g.glow(4, 38, 26, 16, PINK, 0.5);
      for (let u = -306; u < 306; u += 17) { const x = u + hash(u, 1) * 9 | 0; if (Math.abs(x - 4) > 34) g.rect(x, 0, 2 + hash(u, 2) * 2 | 0, 43, BLUE); }
      for (let u = -290; u < 300; u += 47) { const x = u + hash(u, 3) * 16 | 0; if (Math.abs(x - 4) > 40) { g.rect(x, 0, 5, 45, INK); g.rect(x, 0, 1, 45, BLUE); g.rect(x - 2, 43, 9, 2, INK); g.line(x + 4, 18, x + 13, 11, INK); } }
      g.hill(u => 41 + waves(u, 1) * 0.3, GREEN, INK, 0.75);
      // tent
      for (let j = 0; j < 19; j++) { g.rect(-52 - j, 25 + j, j * 2 + 2, 1, CORAL); g.rect(-52, 25 + j, j + 1, 1, j % 3 ? CORAL : PINK); }
      for (let j = 0; j < 12; j++) g.rect(-52 - (j >> 1), 32 + j, j + 1, 1, INK);
      g.rect(-52, 22, 1, 3, LINE); g.line(-33, 43, -26, 46, LINE); g.line(-71, 43, -77, 46, LINE);
      // desk with a terminal
      g.rect(28, 38, 30, 2, CORAL); g.rect(30, 40, 2, 6, INK); g.rect(54, 40, 2, 6, INK);
      g.rect(33, 24, 20, 13, CREAM); g.rect(34, 25, 18, 11, INK); g.rect(41, 37, 4, 1, CREAM);
      g.rect(36, 27, 7, 1, GREEN); g.rect(38, 29, 10, 1, GOLD); g.rect(38, 31, 6, 1, PINK); g.rect(36, 33, 4, 1, GREEN);
      
      // lamps on a line
      g.line(-60, 7, -10, 13, LINE); g.line(-10, 13, 60, 6, LINE);
      for (const [u, y] of [[-42, 10], [-22, 12], [10, 12], [34, 9]]) { g.rect(u, y, 2, 3, GOLD); g.px(u, y + 3, CREAM); }
      for (const u of [-3, 1, 5, 9]) g.rect(u, 46, 4, 1, CORAL);
      for (const u of [-130, -98, 84, 118, 160]) { g.rect(u, 42, 1, 3, CREAM); g.rect(u - 1, 40, 3, 2, CORAL); g.px(u, 40, CREAM); }
      g.dissolve(44); person(g, 22, 45, GREEN); g.rect(-20, 46, 9, 2, CORAL); person(g, -17, 45);
    },
    live(g, t) {
      const f = t * 5 | 0;
      for (let i = -3; i <= 3; i++) { const h = 9 - Math.abs(i) * 2 + hash(i, f) * 4; for (let j = 0; j < h; j++) g.px(4 + i, 45 - j, j < h * 0.35 ? CREAM : j < h * 0.7 ? GOLD : CORAL); }
      for (let i = 0; i < 7; i++) { const k = (t * 6 + i * 6) % 36; g.px(4 + Math.sin(k / 4 + i) * (3 + k / 7), 34 - k, i % 2 ? GOLD : CORAL); }
      if (f % 6 < 3) g.rect(41, 33, 2, 1, CREAM);
    },
  },
  // A flag on the summit, under the stars.
  wins: {
    draw(g) {
      g.fill(INK, (u, y) => 1.15 - y / 46); g.band(24, 9, BLUE, 0.4, 2);
      for (let i = 0; i < 190; i++) g.px(-310 + hash(i, 1) * 620, hash(i, 2) * 30, hash(i, 3) > 0.6 ? CREAM : BLUE);
      for (let i = 0; i < 9; i++) { const u = -280 + hash(i, 4) * 560, y = 3 + hash(i, 5) * 18; g.rect(u - 1, y, 3, 1, CREAM); g.rect(u, y - 1, 1, 3, CREAM); }
      g.glow(-52, 14, 25, 21, GOLD, 0.7); g.disc(-52, 13, 9, GOLD); g.glow(-55, 17, 9, 8, PINK, 0.8); g.disc(-49, 10, 1, CREAM);
      const peak = (c, w, h) => u => c.reduce((m, [x, y, s]) => Math.min(m, y + Math.abs(u - x) * s + (hash(Math.round(u / 2), x) - 0.5) * 2.2), 60);
      const far = peak([[-110, 22, 0.4], [-20, 26, 0.5], [88, 20, 0.42], [175, 25, 0.4], [-200, 24, 0.4], [260, 22, 0.4], [-285, 26, 0.4]]);
      const near = peak([[30, 11, 0.62], [-70, 32, 0.45], [120, 30, 0.5], [-160, 30, 0.42], [205, 32, 0.45], [-250, 33, 0.4], [285, 32, 0.45]]);
      g.fill(BLUE, (u, y) => y < far(u) ? 0 : 0.8 - (y - far(u)) / 60); g.fill(CREAM, (u, y) => { const d = y - far(u); return d < 0 || d > 5 ? 0 : 0.5; });
      g.fill(INK, (u, y) => y < near(u) ? 0 : 1); g.fill(BLUE, (u, y) => y < near(u) ? 0 : (u - 30) * 0.02 % 1 < 0 ? 0.5 : 0.22);
      g.fill(CREAM, (u, y) => { const d = y - near(u); return d < 0 || y > 27 ? 0 : 1.05 - d / 13; });
      g.fill(PINK, (u, y) => { const d = y - near(u); return d < 0 || y > 30 || u > 30 ? 0 : 0.4; });
      g.fill(GREEN, (u, y) => y < 45 + waves(u, 2) * 0.4 ? 0 : 0.6);
      for (let u = -300; u < 300; u += 9) { const h = 5 + hash(u, 1) * 6 | 0, x = u + hash(u, 2) * 6 | 0; for (let j = 0; j < h; j++) g.rect(x - (j >> 2) - (j % 3 >> 1), 48 - h + j, 1 + ((j >> 2) + (j % 3 >> 1)) * 2, 1, hash(u, j) > 0.4 ? GREEN : INK); }
      person(g, 23, 15); g.rect(31, 1, 1, 12, CREAM);
      g.dissolve(44);
    },
    live(g, t) {
      for (let i = 0; i < 9; i++) { const y = Math.sin(t * 3 - i * 0.7) > 0.2 ? 1 : 0; for (let j = 0; j < 5; j++) g.px(32 + i, 1 + y + j, j === 2 ? GOLD : CORAL); }
      const k = (t * 40) % 700; for (let i = 0; i < 12; i++) g.px(k - 200 - i, 4 + (k - i) * 0.03, i < 3 ? CREAM : GOLD);
      for (let i = 0; i < 14; i++) if (hash(i, t * 2 | 0) > 0.7) g.px(-150 + hash(i, 8) * 300, hash(i, 9) * 9, CREAM);
    },
  },
};

// Project thumbnails, 52 x 42 cells.
const ground = (g, sky, c = GREEN) => { g.glow(26, 17, 30, 19, sky, 0.95); g.fill(c, (u, y) => y < 34 ? 0 : 0.85 * (1 - Math.abs(u - 26) / 28) - (y - 34) / 16); };
const card = (g, u, y, w, h, c = CREAM) => { g.rect(u, y, w, h, c); g.frame(u - 1, y - 1, w + 2, h + 2, INK); g.frame(u - 2, y - 2, w + 4, h + 4, LINE === c ? INK : LINE); };
const THUMBS = {
  resonanze(g) {
    ground(g, PINK); g.glow(38, 14, 16, 14, GOLD, 0.7);
    for (let i = 0; i < 17; i++) { const h = 2 + Math.abs(Math.sin(i * 0.9) * 8) + hash(i) * 3 | 0; if (i < 5 || i > 11) g.rect(1 + i * 3, 18 - h, 2, h * 2, i % 2 ? CORAL : GOLD); }
    g.rect(19, 5, 14, 20, INK); g.rect(20, 3, 12, 24, INK); g.rect(20, 5, 12, 20, CREAM); g.rect(21, 4, 10, 22, CREAM); g.rect(27, 5, 4, 20, PINK, 0.6);
    for (let y = 8; y < 18; y += 3) g.rect(22, y, 8, 1, INK);
    g.rect(16, 16, 1, 10, LINE); g.rect(35, 16, 1, 10, LINE); g.rect(17, 26, 1, 2, LINE); g.rect(34, 26, 1, 2, LINE); g.rect(18, 28, 16, 1, LINE); g.rect(25, 29, 2, 6, LINE); g.rect(19, 35, 14, 2, LINE);
  },
  sniplink(g) {
    ground(g, BLUE); g.glow(14, 20, 14, 12, GOLD, 0.6);
    const link = (u, y, c, s) => { g.rect(u + 2, y, 16, 3, c); g.rect(u + 2, y + 9, 16, 3, c); g.rect(u, y + 2, 3, 8, c); g.rect(u + 17, y + 2, 3, 8, c); g.rect(u + 2, y + 11, 16, 1, s); g.rect(u + 19, y + 3, 1, 7, s); };
    link(4, 14, GOLD, CORAL); link(28, 14, BLUE, INK); g.rect(18, 19, 16, 3, CORAL); g.rect(18, 21, 16, 1, INK);
    g.line(22, 4, 30, 30, LINE); g.line(23, 4, 31, 30, LINE); g.line(30, 4, 22, 30, LINE); g.line(31, 4, 23, 30, LINE); g.disc(20, 33, 3, CORAL); g.disc(20, 33, 1, INK); g.disc(33, 33, 3, CORAL); g.disc(33, 33, 1, INK);
  },
  robusthft(g) {
    ground(g, GOLD); card(g, 5, 7, 31, 24, INK);
    [[8, 20, 6, 1], [12, 17, 7, 1], [16, 19, 6, 0], [20, 13, 9, 1], [24, 15, 7, 0], [28, 10, 8, 1], [32, 12, 9, 0]].forEach(([u, y, h, up]) => { g.rect(u + 1, y - 2, 1, h + 4, CREAM); g.rect(u, y, 3, h, up ? GREEN : CORAL); });
    for (let j = 0; j < 19; j++) { const w = j < 10 ? 16 : Math.max(2, 16 - (j - 9) * 1.7 | 0); g.rect(39 - (w >> 1), 18 + j, w, 1, j < 1 ? CREAM : BLUE); g.px(39 - (w >> 1), 18 + j, CREAM); g.px(38 + (w >> 1), 18 + j, CREAM); }
    g.line(35, 25, 38, 28, CREAM); g.line(35, 26, 38, 29, CREAM); g.line(38, 28, 43, 22, CREAM); g.line(38, 29, 43, 23, CREAM);
  },
  oncall(g) {
    ground(g, CORAL); g.glow(26, 18, 30, 18, BLUE, 0.6);
    const node = (u, y, c) => { g.disc(u, y, 4, LINE); g.disc(u, y, 3, c); };
    for (const y of [8, 19, 30]) { g.line(10, 19, 25, y, LINE); g.line(25, y, 40, 19, LINE); }
    node(25, 8, GOLD); node(25, 19, BLUE); node(25, 30, GREEN);
    g.rect(3, 11, 13, 16, INK); g.rect(5, 10, 9, 18, INK); g.disc(9, 17, 4, CORAL); g.rect(5, 17, 9, 5, CORAL); g.rect(4, 22, 11, 2, CREAM); g.rect(8, 24, 3, 2, GOLD); g.px(7, 15, CREAM); g.px(7, 16, CREAM);
    g.rect(35, 11, 13, 17, INK); g.rect(36, 12, 11, 15, CREAM); g.rect(38, 14, 7, 1, BLUE); g.rect(38, 17, 5, 1, BLUE);
    g.line(38, 22, 40, 24, GREEN); g.line(40, 24, 44, 20, GREEN); g.line(38, 23, 40, 25, GREEN); g.line(40, 25, 44, 21, GREEN);
  },
  halfsaid(g) {
    ground(g, GREEN); g.glow(38, 12, 15, 13, GOLD, 0.8); card(g, 6, 6, 24, 29);
    g.rect(9, 9, 12, 2, INK); for (let i = 0; i < 4; i++) { g.rect(9, 15 + i * 5, 18, 1, BLUE); if (i < 3) g.rect(10, 13 + i * 5, [13, 9, 15][i], 1, CORAL); }
    g.rect(27, 9, 21, 13, INK); g.rect(28, 10, 19, 11, CORAL); g.rect(30, 22, 5, 2, INK); g.rect(30, 21, 3, 2, CORAL);
    [2, 5, 8, 4, 7, 3].forEach((h, i) => g.rect(31 + i * 2 + (i >> 1), 16 - (h >> 1), 1, h, CREAM));
  },
  // Wider scenes for the live list, 86 x 54 cells.
  'live-resonanze'(g) {
    g.rect(0, 0, 86, 54, PINK); g.glow(24, 24, 44, 34, GOLD, 1.1); g.fill(CORAL, (u, y) => (y - 26) / 34); g.disc(24, 21, 16, GOLD);
    // Someone singing, in profile.
    g.rect(10, 41, 24, 13, INK); g.rect(12, 39, 20, 2, INK); g.rect(12, 42, 21, 12, BLUE); g.rect(14, 40, 16, 2, BLUE);
    g.disc(20, 20, 11, INK); g.rect(9, 20, 9, 15, INK); g.rect(18, 32, 7, 9, CREAM); g.rect(18, 33, 4, 7, PINK, 0.6);
    g.disc(24, 22, 9, CREAM); g.rect(24, 28, 7, 4, CREAM); g.rect(33, 21, 2, 3, CREAM); g.rect(13, 13, 9, 13, INK); g.rect(16, 11, 14, 4, INK); g.rect(18, 20, 3, 5, CREAM); g.rect(19, 21, 1, 3, PINK);
    g.rect(28, 19, 3, 1, INK); g.rect(29, 27, 5, 3, INK); g.rect(29, 29, 3, 1, CORAL); g.rect(25, 25, 3, 2, PINK, 0.7);
    // Their voice, as bars.
    for (let i = 0; i < 12; i++) { const h = [3, 6, 10, 15, 9, 18, 13, 20, 11, 15, 8, 5][i]; g.rect(40 + i * 4, 28 - h, 2, h * 2, i % 3 === 1 ? CREAM : INK); }
    g.dissolve(41);
  },
  'live-sniplink'(g) {
    g.rect(0, 0, 86, 54, INK); g.fill(BLUE, (u, y) => 0.12 + y / 60); g.glow(70, 9, 20, 16, GOLD, 0.6); g.disc(70, 9, 5, GOLD); g.disc(68, 8, 1, CREAM);
    for (let i = 0; i < 16; i++) g.px(hash(i, 1) * 86, hash(i, 2) * 20, CREAM);
    // Click counts as a skyline.
    [9, 14, 11, 19, 16, 25, 31].forEach((h, i) => { const u = 39 + i * 7, y = 47 - h; g.rect(u - 1, y - 1, 7, h + 9, INK); g.rect(u, y, 5, h + 8, [CORAL, GOLD, GREEN][i % 3]); for (let j = y + 2; j < 45; j += 3) { g.px(u + 1, j, INK); g.px(u + 3, j, hash(i, j) > 0.5 ? CREAM : INK); } });
    // A QR code on a hoarding.
    g.rect(9, 33, 2, 21, CORAL); g.rect(25, 33, 2, 21, CORAL); card(g, 6, 6, 25, 25);
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (hash(x + 3, y + 7) > 0.52) g.px(8 + x, 8 + y, INK);
    for (const [u, y] of [[8, 8], [22, 8], [8, 22]]) { g.rect(u - 1, y - 1, 9, 9, CREAM); g.frame(u, y, 7, 7, INK); g.rect(u + 2, y + 2, 3, 3, CORAL); }
    g.dissolve(41);
  },
  'live-halfsaid'(g) {
    g.rect(0, 0, 86, 54, GREEN); g.fill(INK, (u, y) => 0.1 + Math.hypot(u - 40, y - 20) / 130); g.glow(66, 14, 34, 26, GOLD, 0.7);
    // The paper form, filling itself in.
    card(g, 9, 5, 33, 48); g.rect(13, 9, 17, 2, INK); g.rect(34, 8, 5, 6, BLUE);
    [18, 25, 32, 39].forEach((y, i) => { g.rect(13, y, 26, 1, BLUE); for (let u = 0; u < [21, 15, 24, 9][i]; u++) if (u % 6 !== 5) g.px(14 + u, y - 2 - (hash(u, i) * 2 | 0), CORAL); });
    for (let i = 0; i < 15; i++) { g.rect(25 + i, 35 - i, 3, 2, i < 2 ? CREAM : i > 12 ? PINK : GOLD); g.px(25 + i, 36 - i, INK); } g.rect(23, 36, 2, 2, INK);
    // What was said.
    g.rect(49, 9, 31, 20, INK); g.rect(50, 8, 29, 22, INK); g.rect(51, 9, 27, 20, CORAL); g.rect(50, 10, 29, 18, CORAL); for (let i = 0; i < 6; i++) { g.rect(68 + i, 28 + i, 7 - i, 1, CORAL); g.px(67 + i, 28 + i, INK); g.px(75, 28 + i, INK); } g.rect(68, 28, 7, 2, CORAL);
    [3, 7, 12, 6, 14, 9, 5, 10, 4].forEach((h, i) => g.rect(52 + i * 3, 19 - (h >> 1), 1, h, CREAM));
    g.dissolve(41);
  },
};

const CAT = {
  sleep: ['                  ', '     ooooooo  o o ', '   oodoodoooo ooo ', '  oodoodooooooooo ', ' ooooooooooooxoxo ', ' oooooooooooooooo ', '  cccccccccccccc  '],
  walk: ['            o   o ', '            ooooo ', '            oxoxo ', '   oodoodoooooooo ', '  ooodoodoooooo   ', '  oooooooooooo    ', '   ooooooooooo    '],
};
const CAT_KEY = { o: GOLD, d: CORAL, c: CORAL, x: INK };

export { Grid, SCENES, THUMBS, CAT, CAT_KEY, dither, hash, reduced, INK, CREAM, CORAL, PINK, GOLD, BLUE, GREEN, LINE };

export const paintCanvas = (canvas, g) => { canvas.width = g.w; canvas.height = g.h; g.paint(canvas.getContext('2d')); };

export function thumbnails() {
  for (const c of document.querySelectorAll('canvas[data-thumb]')) { const g = new Grid(c.width, c.height); THUMBS[c.dataset.thumb](g); paintCanvas(c, g); }
}

// rise: 0 asleep to 1 standing. walked: distance in cat pixels, which sets the step, so planted feet stay put. swing: how far the legs reach, 0 to 1.
export function cat(canvas, { rise = 0, walked = 0, swing = 0, left = false, zzz = 0 }) {
  const g = new Grid(18, 12), down = Math.round((1 - rise) * 3);
  if (!rise) g.sprite(0, 5, CAT.sleep, CAT_KEY);
  else {
    // Hip, place in the 12-pixel stride, colour: far legs first. A foot is down for 7 pixels and in the air for 5.
    for (const [hip, beat, c] of [[5, 6, CORAL], [10, 9, CORAL], [4, 0, GOLD], [11, 3, GOLD]]) {
      const k = (Math.floor(walked) + beat) % 12, foot = k < 7 ? 3 - k : k - 9;
      g.line(hip, 8 + down, hip + foot * swing, 11 - (k < 7 ? 0 : swing), c);
    }
    g.sprite(0, 2 + down, CAT.walk, CAT_KEY);
    const sway = Math.floor(walked / 12) % 2; [[1, 5], [sway, 4], [0, 3], [1 - sway, 2]].forEach(([x, y]) => g.px(x, y + down, GOLD));
  }
  if (left) for (let y = 0; y < g.h; y++) g.d.subarray(y * g.w, (y + 1) * g.w).reverse();
  if (zzz) { const x = left ? 0 : 14, y = 3 - zzz; g.rect(x, y, 4, 1, BLUE); g.px(x + 2, y + 1, BLUE); g.px(x + 1, y + 2, BLUE); g.rect(x, y + 3, 4, 1, BLUE); }
  paintCanvas(canvas, g);
}

// The stem that runs down the work list: a flower on top, a leaf per row, roots below.
export function plant(canvas, rowYs, height, cell) {
  const g = new Grid(20, Math.ceil(height / cell), 10);
  const ys = rowYs.map(y => Math.round(y / cell)), end = g.h - 7;
  for (let y = ys[0]; y < end; y++) { g.px(hash(y >> 3, 5) > 0.82 ? 1 : 0, y, hash(y) > 0.8 ? BLUE : GREEN); if (y % 7 === 3) g.px(y % 2 ? 1 : -1, y, GREEN); }
  const LEAF = ['    gg ', '  gggig', ' ggiigg', 'ggigg  ', 'ggg    '];
  ys.slice(1).forEach((y, i) => LEAF.forEach((r, j) => [...r].forEach((ch, k) => { if (ch !== ' ') g.px((k + 1) * (i % 2 ? -1 : 1), y + j - 3, ch === 'g' ? GREEN : INK); })));
  const f = ys[0]; for (const [a, b] of [[-3, -1], [3, -1], [-2, -3], [2, -3], [0, -4], [-3, 2], [3, 2], [0, 3]]) g.disc(a, f + b, 1, PINK); g.disc(0, f, 2, CORAL); g.px(0, f, GOLD); g.px(1, f - 1, GOLD); g.px(-1, f, GOLD);
  for (let i = -7; i <= 7; i++) { g.px(i, end + Math.abs(i) * 0.6 + hash(i) * 2, i % 3 ? CORAL : BLUE); } g.rect(-2, end - 1, 5, 2, CORAL);
  canvas.style.height = g.h * cell + 'px'; paintCanvas(canvas, g);
}


// The banner: dissolves between scenes and keeps the moving parts going at about 30 frames a second.
export function banner(canvas) {
  const ctx = canvas.getContext('2d'), HEIGHT = 64, DISSOLVE = 500;
  let cache = {}, now = null, shown = null, from = null, started = 0, last = 0;
  const still = name => { if (!cache[name]) { const g = new Grid(canvas.width, HEIGHT, canvas.width >> 1); SCENES[name].draw(g); cache[name] = g; } return cache[name]; };
  const idle = window.requestIdleCallback ?? (f => setTimeout(f, 50));
  // Drawing a scene takes tens of milliseconds, so do them all while idle and never mid-scroll.
  const prepare = () => { const next = Object.keys(SCENES).find(n => !cache[n]); if (next) idle(() => { still(next); prepare(); }); };
  const size = () => {
    // Phones get a shorter banner: smaller pixels, still a whole number of screen pixels each.
    const small = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--banner')) < 100;
    const cell = small ? Math.max(1, Math.floor(1.5 * devicePixelRatio) / devicePixelRatio) : devicePixelRatio >= 2 ? 2.5 : 3, w = Math.ceil(innerWidth / cell / 2) * 2;
    if (canvas.width === w && canvas.height === HEIGHT) return;
    canvas.width = w; canvas.height = HEIGHT; canvas.style.width = w * cell + 'px'; canvas.style.height = HEIGHT * cell + 'px';
    cache = {}; from = shown = null; prepare();
  };
  const render = () => {
    if (!now) return;
    const time = performance.now(), quiet = reduced.matches || motion.off, g = still(now).copy();
    SCENES[now].live(g, reduced.matches ? 3 : time / 1000);
    const mix = quiet ? 1 : (time - started) / DISSOLVE;
    if (from && mix < 1) g.blend(from, mix); else from = null;
    g.paint(ctx); shown = g;
  };
  const loop = time => { if (!reduced.matches && !motion.off && time - last > 30) { last = time; render(); } requestAnimationFrame(loop); };
  size(); requestAnimationFrame(loop);
  addEventListener('resize', () => { size(); render(); });
  // Dissolve from whatever is on screen, even if that is itself half way through a dissolve.
  return { show(name) { if (name === now) return; from = shown; now = name; started = performance.now(); if (!from || reduced.matches || motion.off) render(); }, render };
}
