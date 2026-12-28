// Turns content.mjs into static pages in dist/. No dependencies.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { me, work, live, projects, wins, skills } from './content.mjs';

const env = process.env;
const site = (env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321')).replace(/\/$/, '');
let commit = env.VERCEL_GIT_COMMIT_SHA || env.GITHUB_SHA || '';
if (!commit) try { commit = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { commit = ''; }

// Pixel icons: one character per pixel, drawn as SVG so they scale and take the text colour.
const COLORS = { r: '#bf5a42', g: '#728c58', y: '#e3a74d', b: '#0a66c2', k: '#1a1a1a', w: '#fff', d: '#58808f' };
const icon = (rows, cls = '') => {
  let rects = '';
  rows.forEach((row, y) => { for (const m of row.matchAll(/([^ .])\1*/g)) rects += `<path d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"${COLORS[m[1]] ? ` fill="${COLORS[m[1]]}"` : ''}/>`; });
  return `<svg class="px ${cls}" viewBox="0 0 ${Math.max(...rows.map(r => r.length))} ${rows.length}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
};
const tile = rows => `<span class="tile">${icon(rows)}</span>`;
const I = {
  pin: ['..rrrrr..', '.rrrrrrr.', '.rrwwwrr.', '.rrwwwrr.', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....', '.........'],
  mail: ['.........', 'ddddddddd', 'dwdddddwd', 'ddwdddwdd', 'dddwdwddd', 'ddddwdddd', 'ddddddddd', 'ddddddddd', '.........'],
  linkedin: ['bbbbbbbbb', 'bbbbbbbbb', 'bwbbbbbbb', 'bbbwwwwbb', 'bwbwbbwbb', 'bwbwbbwbb', 'bwbwbbwbb', 'bbbbbbbbb', 'bbbbbbbbb'],
  twitter: ['kkk....kk', '.kkk..kk.', '..kk.kk..', '...kkk...', '...kkk...', '..kk.kk..', '.kk..kkk.', 'kk....kkk'],
  github: ['.k.....k.', '.kk...kk.', '.kkkkkkk.', 'kkkkkkkkk', 'kkwkkkwkk', 'kkkkkkkkk', '.kkkkkkk.', '...kkk...', '..kk.kk..'],
  leetcode: ['.....y...', '....y....', '...y.....', '..y...yy.', '.y.kkkkk.', '..y...yy.', '...y.y...', '....y....', '.........'],
  nsut: ['....d....', '..ddddd..', 'ddddddddd', '..ddddd.y', '..ddddd.y', '..ddddd.y', '...ddd..y', '.........', '.........'],
  chevron: ['o.....o', '.o...o.', '..o.o..', '...o...'],
  back: ['...o.....', '..o......', '.oooooooo', '..o......', '...o.....'],
  share: ['....o....', '...ooo...', '..o.o.o..', '....o....', 'o...o...o', 'o...o...o', 'o.......o', 'ooooooooo'],
  sun: ['....o....', '.o.....o.', '...ooo...', '..ooooo..', 'o.ooooo.o', '..ooooo..', '...ooo...', '.o.....o.', '....o....'],
  moon: ['...ooo...', '..ooo..o.', '.ooo..ooo', '.ooo...o.', '.ooo.....', '.oooo....', '..oooooo.', '...oooo..', '.........'],
  undo: ['..o......', '.oo......', 'ooooooo..', '.oo....o.', '..o....o.', '.......o.', '..ooooo..'],
  redo: ['......o..', '......oo.', '..ooooooo', '.o....oo.', '.o....o..', '.o.......', '..ooooo..'],
  commit: ['.........', '...ooo...', 'ooo...ooo', '...ooo...', '.........'],
  close: ['o.....o', '.o...o.', '..o.o..', '...o...', '..o.o..', '.o...o.', 'o.....o'],
};
const ext = 'target="_blank" rel="noopener"';
const kbd = k => `<kbd>${k}</kbd>`;
const mark = m => `<span class="tile letter" aria-hidden="true">${m}</span>`;

const index = r => [
  ...['Home:#intro', 'Work:#work', 'Live:#live', 'Projects:#projects', 'Wins:#wins', 'Doodle:#doodle'].map(s => { const [t, h] = s.split(':'); return { t, k: 'Section', u: r + h }; }),
  ...projects.map(p => ({ t: p.title, k: `Project · ${p.year}`, u: `${r}projects/${p.slug}/` })),
];
const terminalData = { me, skills, sections: ['work', 'live', 'projects', 'wins'], projects: projects.map(p => [p.slug, p.line]), work: work.map(w => [w.when, w.name, w.role]), wins: wins.map(w => [w[1], w[2]]) };

const page = ({ r, path, title, description, body, cls = '' }) => `<!doctype html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${description}"><link rel="canonical" href="${site}/${path}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${site}/${path}"><meta property="og:image" content="${site}/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0c0c">
<script>document.documentElement.dataset.theme=(()=>{try{return localStorage.theme}catch{}})()||'dark'</script>
<link rel="icon" href="${r}favicon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:opsz,wght@7..72,400..700&display=swap"><link rel="stylesheet" href="${r}style.css">
<script type="module" src="${r}app.js"></script></head>
<body class="${cls}" data-root="${r}"><a class="skip" href="#main">Skip to content</a>
${body}
<footer><div class="foot"><a href="https://github.com/${me.repo}" ${ext}>${icon(I.commit)} ${me.repo}${commit ? ` <span>${commit.slice(0, 7)}</span>` : ''}</a>
<button data-open="shortcuts">${kbd('/')} Shortcuts</button><button data-open="palette">${kbd('⌘K')} Search</button>${cls === 'home' ? '<button class="motion">Pause motion</button>' : ''}
<details class="colophon"><summary>${icon(I.chevron)} Colophon</summary><p>Plain HTML, CSS and JavaScript from one small build script. Set in Literata. Every drawing is code, dithered onto a canvas.</p></details></div></footer>
<button class="theme" aria-label="Switch between light and dark">${icon(I.sun, 'sun')}${icon(I.moon, 'moon')}</button>
<dialog id="palette" aria-label="Search"><input type="text" placeholder="Jump to a project or section…" aria-label="Search projects and sections" role="combobox" aria-expanded="true" aria-controls="results" autocomplete="off" spellcheck="false"><ul id="results" role="listbox" aria-label="Results"></ul><p class="keys">${kbd('↑')}${kbd('↓')} Move ${kbd('↵')} Open ${kbd('esc')} Close</p></dialog>
<dialog id="shortcuts" aria-labelledby="sc-title"><h2 id="sc-title">Keyboard shortcuts</h2><dl>${[['h', 'Home'], ['w', 'Work'], ['p', 'Projects'], ['⌘K', 'Search'], ['`', 'Toggle terminal'], ['/', 'Show this panel']].map(([k, d]) => `<div><dt>${kbd(k)}</dt><dd>${d}</dd></div>`).join('')}</dl><button data-close>Close</button></dialog>
<dialog id="terminal" aria-label="Terminal"><header><button data-close aria-label="Close terminal"></button><i></i><i></i><span>${me.handle}@corner: bash</span></header><div class="screen"><div class="out" role="log"></div><form><label for="cmd">${me.handle}@corner:~$</label><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div></dialog>
<script type="application/json" id="data">${JSON.stringify({ index: index(r), term: terminalData }).replace(/</g, '\\u003c')}</script>
</body></html>`;

const card = (id, w) => `<span class="hover-card" id="${id}" role="tooltip"><span class="hc-top">${mark(w.mark)}<span><b>${w.name}</b><small>${w.role}</small></span></span>${w.stack ? `<span>${w.stack}</span>` : ''}<small>${w.meta}</small></span>`;
const hover = (w, href) => `<span class="has-card"><a href="${href}" aria-describedby="hc-${w.name}">${w.name}</a>${card(`hc-${w.name}`, w)}</span>`;
const by = n => work.find(w => w.name === n);

const row = w => {
  const head = `<span class="when">${w.when}</span>${mark(w.mark)}<span class="what"><b>${w.name}</b> ${w.line}`;
  return `<li>${w.points ? `<details><summary>${head} ${icon(I.chevron, 'chev')}</span></summary><div class="more"><p class="meta">${w.role} · ${w.meta}</p><ul>${w.points.map(p => `<li>${p}</li>`).join('')}</ul>${w.stack ? `<p class="meta">${w.stack}</p>` : ''}</div></details>` : `<div class="summary">${head}</span></div>`}</li>`;
};

const home = page({ r: './', path: '', cls: 'home', title: `${me.name}'s Corner`, description: me.description, body: `
<div class="banner" aria-hidden="true"><canvas></canvas></div>
<main id="main">
<section id="intro"><header><h1>Hi, I’m <span translate="no">${me.name.split(' ')[0]}</span></h1><p class="place">${tile(I.pin)} ${me.city} · <time class="clock" title="My local time">IST</time></p></header>
<p>Backend engineer, with a soft spot for machine learning you can trust. I like building things people can actually use. Studying maths and computing at <span class="nb">${tile(I.nsut)} ${hover(by('NSUT'), '#work')}</span>, a Knight on <span class="nb">${tile(I.leetcode)} <a href="${me.leetcode}" ${ext}>LeetCode</a></span>, and joining <span class="nb">${mark('B')} ${hover(by('BlackRock'), '#work')}</span> next.</p>
<p>I also take photos (yup, that’s my hobby).</p>
<p class="reach">Reach out on <span class="nb">${tile(I.mail)} <a href="mailto:${me.email}">Email</a>,</span> <span class="nb">${tile(I.linkedin)} <a href="${me.linkedin}" ${ext}>LinkedIn</a>,</span> <span class="nb">${tile(I.twitter)} <a href="${me.twitter}" ${ext}>Twitter</a></span> or <span class="nb">${tile(I.github)} <a href="${me.github}" ${ext}>GitHub</a></span></p></section>
<section id="work"><h2>Work</h2><div class="timeline"><canvas class="plant" aria-hidden="true"></canvas><ol>${work.map(row).join('')}</ol></div></section>
<section id="live"><h2>Live</h2><ul class="cards">${live.map(l => `<li><a href="${l.url}" ${ext}><canvas data-thumb="${l.art}" width="86" height="54" aria-hidden="true"></canvas><span><strong><b>${l.name}</b>${l.host}</strong><span>${l.line}</span></span></a></li>`).join('')}</ul></section>
<section id="projects"><h2>Projects <small>Backend, AI agents and a bit of security</small></h2><ul class="grid">${projects.map(p => `<li><a href="projects/${p.slug}/"><canvas data-thumb="${p.slug}" width="52" height="42" aria-hidden="true"></canvas><span><b>${p.name}</b>${p.badge ? ` <small>${p.badge}</small>` : ''}<span>${p.line}</span></span></a></li>`).join('')}</ul></section>
<section id="wins"><h2>Wins</h2><ol class="wins">${wins.map(([g, v, t, u]) => `<li><span class="group">${g}</span><span class="value">${v}</span>${u ? `<a href="${u}"${u.startsWith('http') ? ` ${ext}` : ''}>${t}</a>` : `<span>${t}</span>`}</li>`).join('')}</ol></section>
<section id="doodle"><h2>Leave me a doodle</h2><div class="pad">
<div class="sheet"><canvas class="page" role="img" aria-label="Doodle pad, draw with a mouse or finger"></canvas><canvas class="courier" aria-hidden="true" hidden></canvas><p class="note" role="status">Draw something here</p></div>
<div class="tray"><div class="tools" role="group" aria-label="Tools">${['Pencil', 'Marker', 'Spray', 'Eraser'].map(t => `<button data-tool="${t.toLowerCase()}" aria-label="${t}" title="${t}"><canvas></canvas></button>`).join('')}</div>
<div class="colours" role="group" aria-label="Colours">${['Coral', 'Gold', 'Green', 'Blue', 'Pink'].map(c => `<button data-colour="${c.toLowerCase()}" aria-label="${c}" title="${c}"><canvas></canvas></button>`).join('')}</div>
<div class="acts"><button data-do="undo" aria-label="Undo" title="Undo">${icon(I.undo)}</button><button data-do="redo" aria-label="Redo" title="Redo">${icon(I.redo)}</button><button data-do="clear">Clear</button><button data-do="send">Send</button></div></div></div></section>
<nav class="sections" aria-label="Sections"><canvas class="cat" aria-hidden="true"></canvas><ul>${['intro', 'work', 'live', 'projects', 'wins'].map(s => `<li><a href="#${s}">${s[0].toUpperCase() + s.slice(1)}</a></li>`).join('')}</ul></nav>
</main>` });

const project = p => page({ r: '../../', path: `projects/${p.slug}/`, cls: 'post', title: `${p.title} | ${me.name}'s Corner`, description: p.sub, body: `
<main id="main"><a class="back" href="../../#projects">${icon(I.back)} Back</a>
<article><p class="meta">${p.year}${p.badge ? ` &nbsp; ${p.badge}` : ''}</p><h1>${p.title}</h1><p class="sub">${p.sub}</p>
<div class="bar"><ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join('')}</ul><button class="share" aria-label="Share this page">${icon(I.share)}</button><span class="said" role="status"></span></div>
${p.shot ? `<img class="hero" src="../../shots/${p.shot}.jpg" alt="Screenshot of the ${p.title} site" width="760" height="475">` : `<div class="hero art"><canvas data-thumb="${p.slug}" width="52" height="42" aria-hidden="true"></canvas></div>`}
${p.body}<p class="links">${p.repo ? `<a href="${p.repo}" ${ext}>Source on GitHub</a>` : ''}${p.demo ? `<a href="${p.demo}" ${ext}>Live demo</a>` : ''}</p></article></main>` });

const lost = page({ r: site === 'http://localhost:4321' ? '/' : `${site}/`, path: '404', cls: 'post', title: 'Page not found', description: 'This page does not exist.', body: `<main id="main"><article><h1>Nothing here</h1><p class="sub">That address doesn't match a page on this site.</p><p class="links"><a href="${site}/">Go to the home page</a></p></article></main>` });

rmSync('dist', { recursive: true, force: true });
cpSync('static', 'dist', { recursive: true });
writeFileSync('dist/index.html', home);
writeFileSync('dist/404.html', lost);
for (const p of projects) { mkdirSync(`dist/projects/${p.slug}`, { recursive: true }); writeFileSync(`dist/projects/${p.slug}/index.html`, project(p)); }
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'oncall/', ...projects.map(p => `projects/${p.slug}/`)].map(u => `<url><loc>${site}/${u}</loc></url>`).join('')}</urlset>`);
writeFileSync('dist/favicon.svg', icon(['..yyyyy..', '.yyyyyyy.', 'yyyyyyyyy', 'yywwwwyyy', 'yyyyyyyyy', 'yyyyywwww', 'rryyyyyrr', '.rrrrrrr.', '..rrrrr..']).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
// Blue noise: each point lands in the emptiest spot left. About 100 ms, so it runs here and not in the browser.
const T = 64, order = new Uint8Array(T * T), energy = Float32Array.from({ length: T * T }, (_, i) => (i * 7919 % 4096) / 4096e3);
for (let k = 0; k < T * T; k++) {
  let at = 0; for (let i = 1; i < T * T; i++) if (energy[i] < energy[at]) at = i;
  order[at] = k * 256 / (T * T); const x = at % T, y = at / T | 0;
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) energy[(y + j & T - 1) * T + (x + i & T - 1)] += Math.exp(-(i * i + j * j) / 4.2);
  energy[at] = Infinity;
}
writeFileSync('dist/noise.js', `export const NOISE64 = '${Buffer.from(order).toString('base64')}';\n`);
console.log(`built ${projects.length + 2} pages for ${site}`);
