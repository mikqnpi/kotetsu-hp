// Build site/ = the static site that gets deployed to Cloudflare Pages.
//   site/index.html   <- side-by-side.html (5-pattern overview, regenerate with tools/build-overview.mjs)
//   site/roughs.html  <- vertical list
//   site/patterns/*, site/renders/* (review slices / wireframes / keyvisual checks are left out)
// Usage: node tools/build-site.mjs   (no dependencies)
import fs from 'node:fs';
import path from 'node:path';

const out = 'site';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

fs.copyFileSync('side-by-side.html', path.join(out, 'index.html'));
if (fs.existsSync('roughs.html')) fs.copyFileSync('roughs.html', path.join(out, 'roughs.html'));
fs.cpSync('patterns', path.join(out, 'patterns'), { recursive: true });
fs.cpSync('renders', path.join(out, 'renders'), {
  recursive: true,
  filter: (src) => !/renders[\\/](review|wire|kv)([\\/]|$)/.test(src) && !src.endsWith('.mjs'),
});

let n = 0, bytes = 0, max = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else { n++; const s = fs.statSync(p).size; bytes += s; max = Math.max(max, s); }
  }
})(out);
console.log(`site: ${n} files, ${(bytes / 1048576).toFixed(1)} MiB, largest ${(max / 1048576).toFixed(1)} MiB`);
if (max > 25 * 1048576) { console.error('FAIL: asset over 25 MiB'); process.exit(1); }
