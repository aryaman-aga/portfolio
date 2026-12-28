import { banner, cat, ditherMask, motion, plant, reduced, thumbnails } from './art.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { index, term } = JSON.parse($('#data').textContent);
const root = document.body.dataset.root;
const redraws = [thumbnails];
ditherMask(); thumbnails();

// theme
const tint = () => { $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).backgroundColor; };
tint(); redraws.push(tint);
$('.theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.theme = next; } catch { /* storage blocked: the choice lasts for this page */ }
  redraws.forEach(f => f());
};

// home: banner, clock, plant and the cat that follows you down the page
if ($('.home')) {
  const art = banner($('.banner canvas')); redraws.push(art.render);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tick = () => { $('.clock').textContent = `${time.format()} ist`; }; tick(); setInterval(tick, 10000);

  const list = $('.timeline > ol'), stem = $('.plant');
  const grow = () => { const top = list.getBoundingClientRect().top; plant(stem, $$('.when', list).map(w => { const r = w.getBoundingClientRect(); return r.top - top + r.height / 2; }), list.offsetHeight, 2.2); };
  new ResizeObserver(grow).observe(list); redraws.push(grow);

  const pet = $('.cat'), nav = $('.sections'); let step = 0, walking = 0, dir = 1, at = null, x = 0;
  const pose = () => { cat(pet, walking > 0 ? `walk${step % 2}` : 'sleep', walking > 0 ? 0 : reduced.matches ? 1 : step % 5); pet.style.scale = walking > 0 && dir < 0 ? '-1 1' : ''; };
  const place = link => { const to = link.getBoundingClientRect(), n = nav.getBoundingClientRect(); return Math.max(0, to.left - n.left + to.width / 2 - 18); };
  const go = id => {
    if (at === id) return; const first = at === null; at = id;
    $$('a', nav).forEach(a => a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const to = place($(`a[href="#${id}"]`, nav)); dir = to < x ? -1 : 1; x = to;
    if (first || reduced.matches || motion.off) pet.style.transition = 'none'; else { pet.style.transition = ''; walking = 6; }
    pet.style.translate = `${x}px`; art.show(id); pose();
  };
  setInterval(() => { if (document.hidden || reduced.matches || motion.off) return; step++; if (walking > 0 || step % 4 === 0) { walking--; pose(); } }, 160);
  redraws.push(pose);
  $('.motion').onclick = e => { motion.off = !motion.off; walking = 0; pose(); e.target.textContent = motion.off ? 'play motion' : 'pause motion'; };
  const sections = $$('.home section');
  const spot = () => { const mid = innerHeight / 2; go(sections.findLast(s => s.getBoundingClientRect().top <= mid)?.id ?? 'intro'); };
  addEventListener('scroll', spot, { passive: true }); spot();
  addEventListener('resize', () => { x = place($('[aria-current]', nav)); pet.style.translate = `${x}px`; });
  document.fonts?.ready.then(() => { x = place($('[aria-current]', nav)); pet.style.translate = `${x}px`; });
}

// smooth scrolling only for clicks, so arriving at /#work lands there at once
addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('ready'), 100));

// share
const share = $('.share'), said = $('.said');
if (share) share.onclick = async () => {
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url: location.href });
    await navigator.clipboard.writeText(location.href); said.textContent = 'link copied';
  } catch (e) { if (e.name === 'AbortError') return; said.textContent = "couldn't copy, use the address bar"; }
  setTimeout(() => { said.textContent = ''; }, 2500);
};

// dialogs
const palette = $('#palette'), shortcuts = $('#shortcuts'), terminal = $('#terminal');
const dialogs = { palette, shortcuts, terminal };
const toggle = d => {
  const open = !d.open; Object.values(dialogs).forEach(o => o.open && o.close());
  if (!open) return; d.showModal();
  if (d === palette) { query.value = ''; search(); }
  if (d === terminal) { if (!out.childNodes.length) print("type 'help' for available commands"); cmd.focus(); }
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
  if (!results.children.length) { const p = document.createElement('p'); p.textContent = 'nothing matches'; results.append(p); }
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
  help: () => 'available commands:\n' + table([['whoami', 'who built this'], ['ls', 'list sections'], ['ls projects', 'list projects'], ['skills', 'tech stack'], ['cat resume', 'work and wins'], ['open <name>', 'go somewhere, e.g. open sniplink'], ['clear', 'clear terminal'], ['exit', 'close']]),
  whoami: () => term.me.description, ls: () => term.sections.map(s => `${s}/`).join('  '), 'ls projects': () => table(term.projects),
  skills: () => table(Object.entries(term.skills)), 'cat resume': () => `${table(term.work.map(([w, n, r]) => [w, `${n}, ${r}`]))}\n\n${table(term.wins)}`,
  clear: () => { out.replaceChildren(); }, exit: () => { terminal.close(); }, q: () => { terminal.close(); },
};
$('form', terminal).onsubmit = e => {
  e.preventDefault(); const line = cmd.value.trim().replace(/\s+/g, ' '); cmd.value = ''; if (!line) return;
  past.push(line); back = past.length; print(line, true);
  const name = line.startsWith('open ') && line.slice(5).replace(/^\/|\/$/g, '').replace('projects/', '');
  if (name) {
    const to = term.sections.includes(name) ? `${root}#${name}` : term.projects.some(p => p[0] === name) ? `${root}projects/${name}/` : null;
    if (to) { terminal.close(); location.href = to; } else print(`open: ${name}: no such page. try 'ls projects'`);
  } else { const text = Object.hasOwn(commands, line) ? commands[line]() : `${line}: command not found. type 'help'`; if (text) print(text); }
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
