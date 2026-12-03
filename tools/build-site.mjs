// Build site/ = the static site that gets deployed to Cloudflare Pages (https://kotetsu-hp.pages.dev/).
// v25 (2026-12-03): the official site is public/ (TOP = /, the work page = /work/), copied byte for byte to site/. MiqEdit edits those files in the
//   repository and finds them by their served bytes, so nothing here may rewrite them. The design samples below moved to site/samples/ (old URLs redirect).
//   Production pages never link to /samples/, so MiqEdit's crawl from / never reaches them (docs/v25-production-design.md §3.1).
// v24 (2026-11-29): + two illustration picks (site/v24-illust/<id>/index.html from artifacts/v24-illust/<id>/; the shared ../img/ files they reference go to site/v24-illust/img/).
//   2026-12-02: published under v24-illust/ (was v24/) so the public path mirrors the repository path below artifacts/. MiqEdit maps a picture's URL
//   to its repository file by that path, so a picture replaced in MiqEdit lands in artifacts/v24-illust/img/. The old /v24/ links redirect (site/_redirects).
// v23 (2026-11-01): + three archive patterns (site/v23/<pattern>/index.html, one page each: #pick #archive).
// v22 (2026-10-29): overview = three café showcase patterns (v22) + the six v21 one-page designs.
//   site/index.html, site/roughs.html  <- site-overview.html   (node tools/build-overview-v22.mjs)
//   site/pages.html                    <- site-pages.html      (全ページ)
//   site/v22/<pattern>/index.html + art/ + renders/{1440-full,390-full,intro}.jpg
//       each v22 pattern is ONE page: TOP + the work sections #song #voice #drama (歌・ボイス・朗読 are not separate pages any more)
//   site/v21/<design>/index.html + renders/{1440-full,390-full,intro}.jpg
// Only PUBLISH files of a design are copied. Old separate pages (song/voice/drama.html …) may still sit in artifacts/ but never reach site/.
// Usage: node tools/build-site.mjs   (no dependencies)
import fs from 'node:fs';
import path from 'node:path';

const out = 'site';
const SAMPLES = `${out}/samples`;
const PUBLISH = ['index.html'];
// Inputs (site-*.html, artifacts/v21, artifacts/v22, renders/art) are tracked in git and kept in sync when the overview is regenerated; if any is missing, fail loudly instead of publishing a partial site.
const missingInputs = ['public/index.html', 'site-overview.html', 'site-pages.html', 'artifacts/v21', 'artifacts/v22', 'artifacts/v23', 'artifacts/v24-illust'].filter(f => !fs.existsSync(f));
if (missingInputs.length) { console.error('FAIL: missing build input(s): ' + missingInputs.join(', ') + '\n(see README "公開サイトのビルド入力")'); process.exit(1); }
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
fs.cpSync('public', out, {recursive: true});
fs.mkdirSync(SAMPLES, {recursive: true});
fs.copyFileSync('site-overview.html', path.join(SAMPLES, 'index.html'));
fs.copyFileSync('site-overview.html', path.join(SAMPLES, 'roughs.html'));
fs.copyFileSync('site-pages.html', path.join(SAMPLES, 'pages.html'));
const copy = (src, dst) => { if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(dst), {recursive: true}); fs.copyFileSync(src, dst); } else console.warn('missing ' + src); };
let designs = 0;
for (const ver of ['v23', 'v22', 'v21']) {
  const SRC = `artifacts/${ver}`;
  for (const d of fs.readdirSync(SRC).filter(d => fs.existsSync(`${SRC}/${d}/index.html`) && fs.existsSync(`${SRC}/${d}/build.mjs`))) {
    designs++;
    for (const f of PUBLISH) copy(`${SRC}/${d}/${f}`, `${SAMPLES}/${ver}/${d}/${f}`);
    if (fs.existsSync(`${SRC}/${d}/art`)) fs.cpSync(`${SRC}/${d}/art`, `${SAMPLES}/${ver}/${d}/art`, {recursive: true});
    for (const f of ['1440-full.jpg', '390-full.jpg', 'intro.jpg']) copy(`${SRC}/${d}/renders/${f}`, `${SAMPLES}/${ver}/${d}/renders/${f}`);
  }
}
// v24: only the two picks are published. Each page uses the shared artifacts/v24-illust/img/ folder through ../img/, so copy just the files it references.
//   2026-12-02: the illustration gallery's pictures are in assets/works/ (../assets/works/, as in sashimi-hp). Since v25 that folder lives in public/assets/works/
//   (the official site's, where MiqEdit uploads land); the samples get a copy of the files they reference from there.
const SHARED = /\.\.\/((?:img|assets\/works)\/[^"'\s),]+)/g;
const V24 = ['f7b-wanko', 'f10-omukae3'];
for (const d of V24) {
  const SRC = `artifacts/v24-illust/${d}`;
  designs++;
  const html = fs.readFileSync(`${SRC}/index.html`, 'utf8');
  copy(`${SRC}/index.html`, `${SAMPLES}/v24-illust/${d}/index.html`);
  for (const m of html.matchAll(SHARED)) copy(m[1].startsWith('assets/works/') ? `public/${m[1]}` : `artifacts/v24-illust/${m[1]}`, `${SAMPLES}/v24-illust/${m[1]}`);
  for (const f of ['1440-full.jpg', '390-full.jpg', 'intro.jpg']) copy(`${SRC}/renders/${f}`, `${SAMPLES}/v24-illust/${d}/renders/${f}`);
}
// Old public paths redirect to the samples (Cloudflare Pages _redirects): /v24/ (before 2026-12-02) and every sample path before v25.
fs.writeFileSync(`${out}/_redirects`, ['/v24/* /samples/v24-illust/:splat 301', '/v24-illust/* /samples/v24-illust/:splat 301',
  ...['v21', 'v22', 'v23'].map(v => `/${v}/* /samples/${v}/:splat 301`), '/roughs.html /samples/roughs.html 301', '/roughs /samples/roughs.html 301', '/pages.html /samples/pages.html 301', '/pages /samples/pages.html 301'].join('\n') + '\n');
// Guards: v22 patterns hold the work sections inside index.html, and nothing else of a design is published as HTML.
const problems = [];
for (const ver of ['v23', 'v22', 'v21']) {
  const base = `${SAMPLES}/${ver}`;
  if (!fs.existsSync(base)) continue;
  for (const d of fs.readdirSync(base)) {
    const extra = fs.readdirSync(`${base}/${d}`).filter(f => f.endsWith('.html') && !PUBLISH.includes(f));
    if (extra.length) problems.push(`${base}/${d}: unexpected HTML ${extra.join(', ')}`);
    if (ver === 'v22') {
      const html = fs.readFileSync(`${base}/${d}/index.html`, 'utf8');
      for (const id of ['song', 'voice', 'drama']) if (!html.includes(`<section id="${id}"`)) problems.push(`${base}/${d}/index.html: section #${id} missing`);
      if (/href="(?:\.\/)?(song|voice|drama)\.html/.test(html)) problems.push(`${base}/${d}/index.html: links to an old separate page`);
    }
    if (ver === 'v23') {
      const html = fs.readFileSync(`${base}/${d}/index.html`, 'utf8');
      for (const id of ['pick', 'archive', 'music', 'stream', 'video', 'illust', 'career']) if (!html.includes(`id="${id}"`)) problems.push(`${base}/${d}/index.html: #${id} missing`);
    }
  }
}
// Guard: v24 pages keep every section, and every ../img/ and ../assets/works/ file they reference is in the output.
for (const d of V24) {
  const html = fs.readFileSync(`${SAMPLES}/v24-illust/${d}/index.html`, 'utf8');
  for (const id of ['top', 'pick', 'archive', 'profile', 'contact']) if (!html.includes(`id="${id}"`)) problems.push(`${SAMPLES}/v24-illust/${d}/index.html: #${id} missing`);
  for (const m of html.matchAll(SHARED)) if (!fs.existsSync(`${SAMPLES}/v24-illust/${m[1]}`)) problems.push(`${SAMPLES}/v24-illust/${d}/index.html: missing ${m[0]}`);
}
// Guard: the official pages are published byte for byte (MiqEdit matches them by their bytes), and never link to the samples.
const PUBLIC_PAGES = [];
(function walk(d) { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) PUBLIC_PAGES.push(path.relative('public', p).replaceAll('\\', '/')); } })('public');
for (const page of PUBLIC_PAGES) {
  if (!fs.readFileSync(path.join('public', page)).equals(fs.readFileSync(path.join(out, page)))) problems.push(`${out}/${page}: differs from public/${page}`);
  const text = fs.readFileSync(path.join(out, page), 'utf8');
  // 見本への直リンクと、見本へ転送される旧パス（_redirects）へのリンク。MiqEdit の巡回が見本に届かないように
  if (/(?:href|src)\s*=\s*["']?(?:https?:\/\/kotetsu-hp\.pages\.dev)?(?:\/|(?:\.\.?\/)+)?(?:samples\/|v2[1-4](?:-illust)?\/|roughs(?:\.html)?["'#?]|pages(?:\.html)?["'#?])/i.test(text)) problems.push(`${out}/${page}: links to the samples`);
  // <use href> は同じページの記号だけを指す（別の文書の記号は描かれない）
  for (const m of text.matchAll(/<use\b[^>]*\bhref="([^"]*)"/g)) if (!m[1].startsWith('#')) problems.push(`${out}/${page}: <use href="${m[1]}"> points outside the page`);
}
// Guard: url() in the official site's own CSS files (public/*.css) must point at files in the output too (the page guard below reads HTML only)
(function walk(d) { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.css')) {
  for (const m of fs.readFileSync(p, 'utf8').matchAll(/url\(\s*(["']?)([^)"']+)\1\s*\)/g)) { const ref = m[2].trim(); if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|%23)/i.test(ref)) continue;
    const file = path.join(path.dirname(path.join(out, path.relative('public', p))), ref.split(/[?#]/)[0]); if (!fs.existsSync(file)) problems.push(`${p}: url(${ref}) -> not in output`); } } } })('public');
// Guard: every local href/src/srcset in the official pages and the two overview pages must exist in the output (a missing file must not ship as "success").
const refsOf = (html) => [...html.matchAll(/(?<![\w-])(?:href|src|data-anim|data-full)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(m => (m[1] ?? m[2]).trim())
  .concat([...html.matchAll(/(?<![\w-])srcset\s*=\s*"([^"]*)"/gi)].flatMap(m => m[1].split(',').map(x => x.trim().split(/\s+/)[0])))
  .concat([...html.matchAll(/url\((["']?)([^)"']+)\1\)/g)].map(m => m[2]));
for (const page of [...PUBLIC_PAGES, 'samples/index.html', 'samples/pages.html']) {
  const html = fs.readFileSync(path.join(out, page), 'utf8');
  for (const ref of refsOf(html)) {
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|%23)/i.test(ref)) continue; // external, data:, mailto:, pure fragment (also escaped, inside an inline SVG)
    let rel = ref.split(/[?#]/)[0];
    try { rel = decodeURIComponent(rel); } catch {}
    const target = rel.startsWith('/') ? path.join(out, rel) : path.join(out, path.dirname(page), rel);
    const file = rel === '' ? path.join(out, page) : rel.endsWith('/') ? path.join(target, 'index.html') : target;
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) problems.push(`${out}/${page}: broken link "${ref}" -> ${file.replaceAll('\\', '/')} not in output`);
  }
}
if (problems.length) { console.error('FAIL:\n' + problems.join('\n')); process.exit(1); }
let n = 0, bytes = 0, max = 0;
(function walk(d) { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; const s = fs.statSync(p).size; bytes += s; max = Math.max(max, s); } } })(out);
console.log(`site: ${designs} designs, ${n} files, ${(bytes / 1048576).toFixed(1)} MiB, largest ${(max / 1048576).toFixed(1)} MiB`);
if (max > 25 * 1048576) { console.error('FAIL: asset over 25 MiB'); process.exit(1); }
