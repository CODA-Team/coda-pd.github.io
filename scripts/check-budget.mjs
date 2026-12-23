// Keep the static site small. Sizes are gzipped because that is what a
// visitor downloads; raise a limit deliberately, not by accident.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
const LIMITS = { js: 60 * 1024, css: 32 * 1024, page: 30 * 1024, total: 8 * 1024 * 1024 };

const bytes = { js: 0, css: 0, page: 0, total: 0 };
const gz = { js: 0, css: 0, page: 0 };

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    bytes.total += (await stat(path)).size;
    const ext = extname(entry.name);
    if (ext !== '.js' && ext !== '.mjs' && ext !== '.css' && ext !== '.html') continue;
    const size = gzipSync(await readFile(path)).length;
    if (ext === '.html') {
      gz.page = Math.max(gz.page, size);
      bytes.page = Math.max(bytes.page, size);
    } else {
      const key = ext === '.css' ? 'css' : 'js';
      gz[key] += size;
      bytes[key] += size;
    }
  }
}

await walk(DIST);

const kb = value => `${(value / 1024).toFixed(1)} KB`;
const checks = [
  ['js', gz.js, LIMITS.js, 'gzip, total'],
  ['css', gz.css, LIMITS.css, 'gzip, total'],
  ['page', gz.page, LIMITS.page, 'gzip, largest page'],
  ['total', bytes.total, LIMITS.total, 'raw, whole dist'],
];

let failed = false;
for (const [name, value, limit, note] of checks) {
  const over = value > limit;
  failed ||= over;
  console.log(`${over ? 'FAIL' : ' ok '} ${name.padEnd(5)} ${kb(value).padStart(10)} / ${kb(limit).padEnd(9)} (${note})`);
}
if (failed) {
  console.error('Budget exceeded. Trim the payload, or raise LIMITS in scripts/check-budget.mjs on purpose.');
  process.exit(1);
}
