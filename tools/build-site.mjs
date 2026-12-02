// Build site/ = the static site that gets deployed to Cloudflare Pages (https://kotetsu-hp.pages.dev/).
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
const PUBLISH = ['index.html'];
// Inputs (site-*.html, artifacts/v21, artifacts/v22, renders/art) are tracked in git and kept in sync when the overview is regenerated; if any is missing, fail loudly instead of publishing a partial site.
const missingInputs = ['site-overview.html', 'site-pages.html', 'artifacts/v21', 'artifacts/v22', 'artifacts/v23', 'artifacts/v24-illust'].filter(f => !fs.existsSync(f));
if (missingInputs.length) { console.error('FAIL: missing build input(s): ' + missingInputs.join(', ') + '\n(see README "公開サイトのビルド入力")'); process.exit(1); }
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
fs.copyFileSync('site-overview.html', path.join(out, 'index.html'));
fs.copyFileSync('site-overview.html', path.join(out, 'roughs.html'));
fs.copyFileSync('site-pages.html', path.join(out, 'pages.html'));
const copy = (src, dst) => { if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(dst), {recursive: true}); fs.copyFileSync(src, dst); } else console.warn('missing ' + src); };
let designs = 0;
for (const ver of ['v23', 'v22', 'v21']) {
  const SRC = `artifacts/${ver}`;
  for (const d of fs.readdirSync(SRC).filter(d => fs.existsSync(`${SRC}/${d}/index.html`) && fs.existsSync(`${SRC}/${d}/build.mjs`))) {
    designs++;
    for (const f of PUBLISH) copy(`${SRC}/${d}/${f}`, `${out}/${ver}/${d}/${f}`);
    if (fs.existsSync(`${SRC}/${d}/art`)) fs.cpSync(`${SRC}/${d}/art`, `${out}/${ver}/${d}/art`, {recursive: true});
    for (const f of ['1440-full.jpg', '390-full.jpg', 'intro.jpg']) copy(`${SRC}/${d}/renders/${f}`, `${out}/${ver}/${d}/renders/${f}`);
  }
}
// v24: only the two picks are published. Each page uses the shared artifacts/v24-illust/img/ folder through ../img/, so copy just the files it references.
//   2026-12-02: the illustration gallery's pictures are in artifacts/v24-illust/assets/works/ (../assets/works/, as in sashimi-hp; MiqEdit uploads land there too).
const SHARED = /\.\.\/((?:img|assets\/works)\/[^"'\s),]+)/g;
const V24 = ['f7b-wanko', 'f10-omukae3'];
for (const d of V24) {
  const SRC = `artifacts/v24-illust/${d}`;
  designs++;
  const html = fs.readFileSync(`${SRC}/index.html`, 'utf8');
  copy(`${SRC}/index.html`, `${out}/v24-illust/${d}/index.html`);
  for (const m of html.matchAll(SHARED)) copy(`artifacts/v24-illust/${m[1]}`, `${out}/v24-illust/${m[1]}`);
  for (const f of ['1440-full.jpg', '390-full.jpg', 'intro.jpg']) copy(`${SRC}/renders/${f}`, `${out}/v24-illust/${d}/renders/${f}`);
}
// The old public path /v24/ (before 2026-12-02) redirects to /v24-illust/ (Cloudflare Pages _redirects).
fs.writeFileSync(`${out}/_redirects`, '/v24/* /v24-illust/:splat 301\n');
// Guards: v22 patterns hold the work sections inside index.html, and nothing else of a design is published as HTML.
const problems = [];
for (const ver of ['v23', 'v22', 'v21']) {
  const base = `${out}/${ver}`;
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
  const html = fs.readFileSync(`${out}/v24-illust/${d}/index.html`, 'utf8');
  for (const id of ['top', 'pick', 'archive', 'profile', 'contact']) if (!html.includes(`id="${id}"`)) problems.push(`${out}/v24-illust/${d}/index.html: #${id} missing`);
  for (const m of html.matchAll(SHARED)) if (!fs.existsSync(`${out}/v24-illust/${m[1]}`)) problems.push(`${out}/v24-illust/${d}/index.html: missing ${m[0]}`);
}
// Guard: every local href/src in the two overview pages must exist in the output (a missing render/design must not ship as "success").
for (const page of ['index.html', 'pages.html']) {
  const html = fs.readFileSync(path.join(out, page), 'utf8');
  for (const m of html.matchAll(/(?<![\w-])(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const ref = (m[1] ?? m[2]).trim();
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) continue; // external, data:, mailto:, pure fragment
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
