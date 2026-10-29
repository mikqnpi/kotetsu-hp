// Build site/ = the static site that gets deployed to Cloudflare Pages (https://kotetsu-hp.pages.dev/).
// v22 (2026-10-29): overview = three café showcase patterns (v22) + the six v21 one-page designs.
//   site/index.html, site/roughs.html  <- site-overview.html   (node tools/build-overview-v22.mjs)
//   site/pages.html                    <- site-pages.html      (全ページ)
//   site/v22/<pattern>/{index,song,voice,drama}.html + art/ + renders/{1440-full,390-full,intro}.jpg + renders/<page>/{1440,390}-full.jpg
//   site/v21/<design>/index.html + renders/{1440-full,390-full,intro}.jpg
// Usage: node tools/build-site.mjs   (no dependencies)
import fs from 'node:fs';
import path from 'node:path';

const out = 'site';
for (const f of ['site-overview.html', 'site-pages.html']) if (!fs.existsSync(f)) { console.error('run node tools/build-overview-v22.mjs first'); process.exit(1); }
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
fs.copyFileSync('site-overview.html', path.join(out, 'index.html'));
fs.copyFileSync('site-overview.html', path.join(out, 'roughs.html'));
fs.copyFileSync('site-pages.html', path.join(out, 'pages.html'));
const copy = (src, dst) => { if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(dst), {recursive: true}); fs.copyFileSync(src, dst); } else console.warn('missing ' + src); };
let designs = 0;
for (const ver of ['v22', 'v21']) {
  const SRC = `artifacts/${ver}`;
  for (const d of fs.readdirSync(SRC).filter(d => fs.existsSync(`${SRC}/${d}/index.html`) && fs.existsSync(`${SRC}/${d}/build.mjs`))) {
    designs++;
    for (const f of fs.readdirSync(`${SRC}/${d}`).filter(f => f.endsWith('.html'))) copy(`${SRC}/${d}/${f}`, `${out}/${ver}/${d}/${f}`);
    if (fs.existsSync(`${SRC}/${d}/art`)) fs.cpSync(`${SRC}/${d}/art`, `${out}/${ver}/${d}/art`, {recursive: true});
    for (const f of ['1440-full.jpg', '390-full.jpg', 'intro.jpg']) copy(`${SRC}/${d}/renders/${f}`, `${out}/${ver}/${d}/renders/${f}`);
    for (const pg of ['song', 'voice', 'drama']) if (fs.existsSync(`${SRC}/${d}/${pg}.html`)) for (const f of ['1440-full.jpg', '390-full.jpg']) copy(`${SRC}/${d}/renders/${pg}/${f}`, `${out}/${ver}/${d}/renders/${pg}/${f}`);
  }
}
let n = 0, bytes = 0, max = 0;
(function walk(d) { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; const s = fs.statSync(p).size; bytes += s; max = Math.max(max, s); } } })(out);
console.log(`site: ${designs} designs, ${n} files, ${(bytes / 1048576).toFixed(1)} MiB, largest ${(max / 1048576).toFixed(1)} MiB`);
if (max > 25 * 1048576) { console.error('FAIL: asset over 25 MiB'); process.exit(1); }
