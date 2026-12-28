// Fails if any page links to a local file or section that the build didn't produce.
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
