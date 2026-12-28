import { banner, cat, motion, plant, reduced, thumbnails } from './art.js';
import { doodle } from './doodle.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { index, term } = JSON.parse($('#data').textContent);
const root = document.body.dataset.root;
const redraws = [thumbnails];
thumbnails();

// theme
const tint = () => { $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).backgroundColor; };
tint(); redraws.push(tint);
const flip = () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.theme = next; } catch { /* storage blocked: the choice lasts for this page */ }
  redraws.forEach(f => f());
};
// The new theme spreads out from the button. Browsers without view transitions just switch.
let spreading;
$('.theme').onclick = e => {
  if (!document.startViewTransition || reduced.matches || motion.off) return flip();
  const page = document.documentElement, b = e.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  page.classList.add('theming'); const turn = spreading = document.startViewTransition(flip);
  turn.ready.then(() => page.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.45, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  turn.finished.finally(() => { if (spreading === turn) page.classList.remove('theming'); });
};

// home: banner, clock, plant and the cat that follows you down the page
if ($('.home')) {
  const art = banner($('.banner canvas')); redraws.push(art.render);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => { $('.clock').textContent = `${time.format()} IST`; }; tick(); setInterval(tick, 10000);

  const list = $('.timeline > ol'), stem = $('.plant');
  const grow = () => { const top = list.getBoundingClientRect().top; plant(stem, $$('.when', list).map(w => { const r = w.getBoundingClientRect(); return r.top - top + r.height / 2; }), list.offsetHeight, 2.2); };
  new ResizeObserver(grow).observe(list); redraws.push(grow);

  const pet = $('.cat'), nav = $('.sections'); let at = null, x = 0, to = 0, speed = 0, walked = 0, rise = 0, left = false, zzz = 0, last = 0, frame = 0;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n)), still = () => reduced.matches || motion.off;
  const pose = () => {
    cat(pet, { rise, walked, swing: clamp(Math.abs(speed) / 50, 0, 1), left, zzz: rise ? 0 : reduced.matches ? 2 : zzz });
    pet.style.translate = `${Math.round(x * devicePixelRatio) / devicePixelRatio}px`;
  };
  // One clock for the whole walk: get up, speed up, slow down on arrival, lie down. A new target mid-walk just changes where it is heading.
  const walk = now => {
    const dt = Math.min(0.05, (now - last) / 1000), gap = to - x, there = Math.abs(gap) < 0.5 && Math.abs(speed) < 25; last = now;
    if (there) { x = to; speed = 0; }
    rise = clamp(rise + dt * (there ? -3 : 6), 0, 1);
    if (!there && rise === 1) {
      const want = Math.sign(gap) * Math.min(110, Math.sqrt(500 * Math.abs(gap)));
      speed += clamp(want - speed, -500 * dt, 500 * dt); x += speed * dt; walked += Math.abs(speed) * dt / 2; if (speed) left = speed < 0;
    }
    pose(); frame = there && !rise ? 0 : requestAnimationFrame(walk);
  };
  const jump = () => { cancelAnimationFrame(frame); frame = speed = rise = 0; x = to; pose(); };
  const place = link => { const to = link.getBoundingClientRect(), n = nav.getBoundingClientRect(); return Math.max(0, to.left - n.left + to.width / 2 - 18); };
  const go = id => {
    if (at === id) return; const first = at === null; at = id;
    $$('a', nav).forEach(a => a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    to = place($(`a[href="#${id}"]`, nav)); art.show(id);
    if (first || still()) jump(); else if (!frame) { last = performance.now(); frame = requestAnimationFrame(walk); }
  };
  setInterval(() => { if (document.hidden || still() || frame) return; zzz = (zzz + 1) % 4; pose(); }, 640);
  redraws.push(pose);
  $('.motion').onclick = e => { motion.off = !motion.off; jump(); e.target.textContent = motion.off ? 'Play motion' : 'Pause motion'; };
  redraws.push(doodle($('.pad')));
  const sections = $$('.home section').filter(s => $(`a[href="#${s.id}"]`, nav)); // the doodle pad is a surprise, so the cat stays on Wins
  const spot = () => { const mid = innerHeight / 2; go(sections.findLast(s => s.getBoundingClientRect().top <= mid)?.id ?? 'intro'); };
  addEventListener('scroll', spot, { passive: true }); spot();
  const settle = () => { to = place($('[aria-current]', nav)); if (!frame) jump(); };
  addEventListener('resize', settle); document.fonts?.ready.then(settle);
}

// smooth scrolling only for clicks, so arriving at /#work lands there at once
addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('ready'), 100));

// share
const share = $('.share'), said = $('.said');
if (share) share.onclick = async () => {
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
    await navigator.clipboard.writeText(location.href); said.textContent = 'Link copied';
  } catch (e) { if (e.name === 'AbortError') return; said.textContent = "Couldn't copy, use the address bar"; }
  setTimeout(() => { said.textContent = ''; }, 2500);
};

// dialogs
const palette = $('#palette'), shortcuts = $('#shortcuts'), terminal = $('#terminal');
const dialogs = { palette, shortcuts, terminal };
const toggle = d => {
  const open = !d.open; Object.values(dialogs).forEach(o => o.open && o.close());
  if (!open) return; d.showModal();
  if (d === palette) { query.value = ''; search(); }
  if (d === terminal) { if (!out.childNodes.length) print("Type 'help' for available commands"); cmd.focus(); }
};
$$('[data-open]').forEach(b => { b.onclick = () => toggle(dialogs[b.dataset.open]); });
$$('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
Object.values(dialogs).forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// search
const query = $('input', palette), results = $('#results'); let picked = 0;
const mark = () => $$('li[role=option]', results).forEach((li, i) => { li.setAttribute('aria-selected', i === picked); if (i === picked) { li.scrollIntoView({ block: 'nearest' }); query.setAttribute('aria-activedescendant', li.id); } });
const search = () => {
  const q = query.value.trim().toLowerCase(); picked = 0; query.removeAttribute('aria-activedescendant');
  results.replaceChildren(...index.filter(i => `${i.t} ${i.k}`.toLowerCase().includes(q)).map((i, n) => {
    const li = document.createElement('li'), a = document.createElement('a'), k = document.createElement('small');
    li.id = `r${n}`; li.setAttribute('role', 'option'); a.href = i.u; a.tabIndex = -1; a.textContent = i.t; k.textContent = i.k; a.append(k); li.append(a); a.onclick = () => palette.close(); return li;
  }));
  if (!results.children.length) { const p = document.createElement('p'); p.textContent = 'Nothing matches'; results.append(p); }
  mark();
};
query.oninput = search;
query.onkeydown = e => {
  const n = $$('li[role=option]', results).length; if (!n) return;
  if (e.key === 'ArrowDown') picked = (picked + 1) % n; else if (e.key === 'ArrowUp') picked = (picked + n - 1) % n;
  else if (e.key === 'Enter') { e.preventDefault(); return $$('li a', results)[picked].click(); } else return;
  e.preventDefault(); mark();
};

// terminal
const out = $('.out', terminal), cmd = $('#cmd'), past = []; let back = 0;
const print = (text, prompt) => { const d = document.createElement('div'); if (prompt) { const p = document.createElement('span'); p.className = 'p'; p.textContent = `${term.me.handle}@corner:~$ `; d.append(p); } d.append(text); out.append(d); };
const table = rows => rows.map(([a, ...b]) => `  ${a.padEnd(14)} ${b.join('  ')}`).join('\n');
const commands = {
  help: () => 'Available commands:\n' + table([['whoami', 'Who built this'], ['ls', 'List sections'], ['ls projects', 'List projects'], ['skills', 'Tech stack'], ['cat resume', 'Work and wins'], ['open <name>', 'Go somewhere, e.g. open sniplink'], ['clear', 'Clear terminal'], ['exit', 'Close']]),
  whoami: () => term.me.description, ls: () => term.sections.map(s => `${s}/`).join('  '), 'ls projects': () => table(term.projects),
  skills: () => table(Object.entries(term.skills)), 'cat resume': () => `${table(term.work.map(([w, n, r]) => [w, `${n}, ${r}`]))}\n\n${table(term.wins)}`,
  clear: () => { out.replaceChildren(); }, exit: () => { terminal.close(); }, q: () => { terminal.close(); },
};
$('form', terminal).onsubmit = e => {
  e.preventDefault(); const line = cmd.value.trim().replace(/\s+/g, ' '); cmd.value = ''; if (!line) return;
  past.push(line); back = past.length; print(line, true);
  const name = line.startsWith('open ') && line.slice(5).toLowerCase().replace(/^\/|\/$/g, '').replace('projects/', '');
  if (name) {
    const to = term.sections.includes(name) ? `${root}#${name}` : term.projects.some(p => p[0] === name) ? `${root}projects/${name}/` : null;
    if (to) { terminal.close(); location.href = to; } else print(`open: ${name}: no such page. Try 'ls projects'`);
  } else { const text = Object.hasOwn(commands, line) ? commands[line]() : `${line}: command not found. Type 'help'`; if (text) print(text); }
  cmd.scrollIntoView({ block: 'nearest' });
};
cmd.onkeydown = e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); back = Math.min(past.length, Math.max(0, back + (e.key === 'ArrowUp' ? -1 : 1))); cmd.value = past[back] ?? ''; };

// keys
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return toggle(palette); }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '`') { e.preventDefault(); return toggle(terminal); }
  if (e.target.matches('input, textarea') || $('dialog[open]')) return;
  const jump = { h: '#intro', w: '#work', p: '#projects' }[e.key];
  if (jump) location.href = root + jump; else if (e.key === '/' || e.key === '?') { e.preventDefault(); toggle(shortcuts); }
});
