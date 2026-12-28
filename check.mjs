// Fails if any page links to a local file or section that the build didn't produce.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
const pages = globSync('dist/**/index.html'), bad = [];
for (const page of pages) for (const [, url] of readFileSync(page, 'utf8').matchAll(/(?:href|src|"u")[=:]"([^"]+)"/g)) {
  if (/^(https?:|mailto:|data:)/.test(url)) continue;
  const [path, id] = url.split('#');
  let file = path ? join(dirname(page), path) : page;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file) || (id && !readFileSync(file, 'utf8').includes(`id="${id}"`))) bad.push(`${page} -> ${url}`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${pages.length} pages, all local links resolve`);

// The on-call demo: right with every agent on, wakes you when it should, and never confidently wrong.
const { AGENTS, INCIDENTS, investigate } = await import('./static/oncall/engine.js');
for (const i of INCIDENTS) for (let mask = 0; mask < 2 ** AGENTS.length; mask++) {
  const on = AGENTS.filter((_, k) => mask >> k & 1).map(a => a.id), r = investigate(i, on), known = i.truth.length === 1 && i.truth[0] !== 'other';
  assert(!r.sure || (known && r.top.id === i.truth[0]), `${i.id} with ${on}: confidently wrong (${r.top.id})`);
  if (on.length < 2) assert(!r.sure, `${i.id} with ${on}: one clue should not be enough`);
  if (on.length === AGENTS.length) assert.equal(r.sure, known, `${i.id} with every agent`);
}
console.log(`on-call demo: ${INCIDENTS.length * 2 ** AGENTS.length} investigations hold`);
