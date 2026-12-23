// A Chinese webfont ships as ~100 subsets so a browser can fetch only the
// slices its text needs. We go one step further: keep the @font-face rules
// whose unicode-range this build actually uses, and drop the rest, which
// removes both dead CSS and ~3 MB of unused font files.
//
// Characters added later simply fall back to the system serif until they are
// picked up by the next build, so this can never show a missing glyph box.
import { readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = 'dist';
const ASSETS = join(DIST, '_astro');

// Only headings use the CJK serif; body text stays on the system sans, so
// subsets for body-only characters would never be requested.
async function collectHeadingText(dir) {
  let text = '';
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) text += await collectHeadingText(path);
    else if (entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      for (const match of html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g)) {
        text += match[1].replace(/<[^>]*>/g, ' ') + ' ';
      }
    }
  }
  return text;
}

const used = new Set();
for (const char of await collectHeadingText(DIST)) {
  const cp = char.codePointAt(0);
  // If the Latin serif covers it, the CJK font never gets consulted.
  if (cp >= 0x2e80) used.add(cp);
}

function rangesOf(value) {
  const out = [];
  for (const part of value.split(',')) {
    const [from, to] = part.trim().replace(/^U\+/i, '').split('-');
    const start = parseInt(from, 16);
    const end = to ? parseInt(to, 16) : start;
    if (!Number.isNaN(start)) out.push([start, to ? end : start]);
  }
  return out;
}

const kept = new Set();
let droppedRules = 0;

for (const name of await readdir(ASSETS)) {
  if (!name.endsWith('.css')) continue;
  const path = join(ASSETS, name);
  const css = await readFile(path, 'utf8');
  const pruned = css
    .replace(/@font-face\{[^}]*\}/g, rule => {
      const range = /unicode-range:([^;}]+)/.exec(rule);
      if (!range) {
        // Inter and Source Serif carry no range and must always survive.
        for (const url of rule.matchAll(/url\(([^)]+)\)/g)) kept.add(url[1].split('/').pop());
        return rule;
      }
      const body = rangesOf(range[1]);
      const intersects = body.some(([start, end]) => {
        for (const cp of used) if (cp >= start && cp <= end) return true;
        return false;
      });
      if (!intersects) {
        droppedRules += 1;
        return '';
      }
      for (const url of rule.matchAll(/url\(([^)]+)\)/g)) kept.add(url[1].split('/').pop());
      return rule;
    })
    .replace(/,url\([^)]*\.woff\) format\("woff"\)/g, '');
  await writeFile(path, pruned);
}

let removed = 0;
for (const name of await readdir(ASSETS)) {
  if (!/\.(woff2?|ttf)$/.test(name)) continue;
  if (kept.has(name)) continue;
  await unlink(join(ASSETS, name));
  removed += 1;
}

console.log(`fonts: kept ${kept.size} files, dropped ${droppedRules} unused ranges and ${removed} files for ${used.size} CJK characters`);
