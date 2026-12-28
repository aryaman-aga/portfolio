// The doodle pad at the end of the home page. Nothing is uploaded or saved: Send only plays the cat taking the drawing away.
import { CORAL, PINK, GOLD, BLUE, GREEN, Grid, LINE, cat, motion, paintCanvas, reduced } from './art.js';

const CELL = 3, CAT = 4; // CSS pixels per drawn pixel, on the sheet and for the cat
const COLOURS = { coral: CORAL, gold: GOLD, green: GREEN, blue: BLUE, pink: PINK };
const fill = (top, row, n, end = []) => [...top, ...Array(n).fill(row), ...end];
const TOOLS = {
  pencil: { r: 0, art: fill(['    t    ', '    t    ', '   www   ', '   www   ', '  wwwww  '], '  yyryy  ', 17) },
  marker: { r: 1, art: fill(['   t     ', '   tt    ', '   ttt   ', '   ttt   ', '  ooooo  ', '  ooooo  ', '  ttttt  ', '  ttttt  '], '  ooooo  ', 14) },
  spray: { r: 4, art: fill(['t        ', '  t  oo  ', 't    oo  ', '   ooooo ', '  ttttttt', '  ttttttt', '  ooooooo', '  ooooooo'], '  ttttttt', 14) },
  eraser: { r: 3, art: fill(['  wwwww  ', ' wwwwwww ', ' wwwwwww ', ' wwwwwww ', ' wwwwwww ', ' ooooooo '], ' bbbbbbb ', 16) },
};

export function doodle(pad) {
  const $ = s => pad.querySelector(s), $$ = s => [...pad.querySelectorAll(s)];
  const sheet = $('.sheet'), page = $('.page'), courier = $('.courier'), pet = document.querySelector('.cat'), note = $('.note'), tray = $('.tray'), ctx = page.getContext('2d');
  let g = new Grid(1, 1), past = [], future = [], tool = 'pencil', colour = 'coral', at = null;

  const draw = () => {
    g.paint(ctx); const empty = !g.d.some(Boolean);
    $('[data-do=undo]').disabled = !past.length; $('[data-do=redo]').disabled = !future.length;
    $('[data-do=clear]').disabled = $('[data-do=send]').disabled = empty;
  };
  const tools = () => {
    for (const b of $$('[data-tool]')) {
      const s = new Grid(9, 22); s.sprite(0, 0, TOOLS[b.dataset.tool].art, { t: COLOURS[colour], w: PINK, y: GOLD, r: CORAL, o: LINE, b: BLUE });
      paintCanvas(b.firstChild, s); b.setAttribute('aria-pressed', b.dataset.tool === tool);
    }
    for (const b of $$('[data-colour]')) { const s = new Grid(7, 7); s.disc(3, 3, 3, COLOURS[b.dataset.colour]); paintCanvas(b.firstChild, s); b.setAttribute('aria-pressed', b.dataset.colour === colour); }
  };
  // A new width (a turned phone) keeps the drawing, centred, but starts a fresh history.
  const fit = () => {
    const w = Math.floor(sheet.clientWidth / CELL), h = Math.floor(sheet.clientHeight / CELL); if (w === g.w && h === g.h) return;
    const old = g; g = new Grid(w, h); const dx = (w - old.w) >> 1;
    for (let y = 0; y < Math.min(h, old.h); y++) for (let x = 0; x < old.w; x++) if (old.d[y * old.w + x]) g.px(x + dx, y, old.d[y * old.w + x]);
    page.width = w; page.height = h; page.style.width = `${w * CELL}px`; page.style.height = `${h * CELL}px`; past = []; future = []; draw();
  };

  const spot = e => { const r = page.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / CELL), Math.floor((e.clientY - r.top) / CELL)]; };
  const dab = (x, y) => {
    const { r } = TOOLS[tool], c = tool === 'eraser' ? 0 : COLOURS[colour];
    if (tool !== 'spray') return g.disc(x, y, r, c);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r && Math.random() < 0.09) g.px(x + i, y + j, c);
  };
  const stroke = (from, to) => {
    const n = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), 1);
    for (let i = 1; i <= n; i++) dab(Math.round(from[0] + (to[0] - from[0]) * i / n), Math.round(from[1] + (to[1] - from[1]) * i / n));
  };
  const keep = () => { past.push(g.d.slice()); if (past.length > 50) past.shift(); future = []; };
  page.onpointerdown = e => { if (e.button || at) return; page.setPointerCapture(e.pointerId); note.textContent = ''; keep(); at = spot(e); at.id = e.pointerId; dab(...at); draw(); };
  page.onpointermove = e => {
    if (e.pointerId !== at?.id) return;
    const moves = e.getCoalescedEvents?.() ?? []; for (const m of moves.length ? moves : [e]) { const to = spot(m); to.id = at.id; stroke(at, to); at = to; } draw();
  };
  page.onpointerup = page.onpointercancel = e => { if (e.pointerId === at?.id) at = null; };

  const sent = () => {
    g.d.fill(0); past = []; future = []; draw(); page.style.transform = ''; page.classList.remove('packed'); courier.hidden = true; pet.style.visibility = ''; tray.inert = page.inert = false;
    note.textContent = 'Sent! The cat ran off with it.';
  };
  // The drawing shrinks to a note on the floor, then the cat walks in, balances it on its ears and tail, and leaves.
  const send = () => {
    at = null; if (reduced.matches || motion.off) return sent();
    tray.inert = page.inert = true; courier.hidden = false; pet.style.visibility = 'hidden'; page.classList.add('packed');
    const W = sheet.clientWidth, H = sheet.clientHeight, small = Math.max(46 / W, 30 / H), floor = H - 8, pick = W * 0.3, speed = Math.max(170, W / 2.8), start = performance.now();
    const frame = now => {
      const t = Math.max(0, now - start) / 1000, p = Math.min(1, t / 0.6), shrink = p * p * (3 - 2 * p), x = speed * t - 18 * CAT - 40;
      const lift = Math.min(1, Math.max(0, (x + 26 - pick) / 22)), nx = Math.max(pick, x + 4), ny = floor - H * small - (10 * CAT - 2) * lift;
      page.style.transform = `translate(${nx * shrink}px, ${ny * shrink}px) scale(${1 + (small - 1) * shrink})`;
      courier.style.translate = `${Math.round(x)}px`; cat(courier, { rise: 1, walked: Math.max(0, x + 200) / CAT, swing: 1 });
      if (x < W) requestAnimationFrame(frame); else sent();
    };
    requestAnimationFrame(frame);
  };
  const acts = {
    undo() { future.push(g.d); g.d = past.pop(); draw(); }, redo() { past.push(g.d); g.d = future.pop(); draw(); },
    clear() { keep(); g.d = new Uint8Array(g.d.length); draw(); }, send,
  };
  tray.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.do) return acts[d.do]();
    if (d.tool) tool = d.tool; else { colour = d.colour; if (tool === 'eraser') tool = 'pencil'; } tools();
  };
  new ResizeObserver(fit).observe(sheet); fit(); tools();
  return () => { draw(); tools(); };
}
