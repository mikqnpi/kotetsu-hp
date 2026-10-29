// Overview in the side-by-side card format, v22 first (three café showcase patterns), the six v21 designs below.
// v22 patterns are ONE page each (index.html: TOP + #song #voice #drama); the 歌 / ボイス / 朗読 buttons are anchors into it, and 全ページ shows the whole page.
// Writes side-by-side.html / index.html / roughs.html (repo root, links into artifacts/), artifacts/pages-v22.html
// (全ページ), and site-overview.html (links into v22/ and v21/ for tools/build-site.mjs).
// Usage: node tools/build-overview-v22.mjs   (after tools/review-images.mjs --root=artifacts/v22 and for v21)
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium} from 'playwright';

const has = f => fs.existsSync(f);
const jpg64 = f => has(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : '';
const V22 = [
  {id: 'cafe-a', no: 'A', ja: 'わんこカフェ　店内ギャラリー'},
  {id: 'cafe-b', no: 'B', ja: 'わんこカフェ　夜のカフェバー'},
  {id: 'cafe-c', no: 'C', ja: 'わんこカフェ　季節の特別メニュー'},
].filter(d => has(`artifacts/v22/${d.id}/index.html`));
const V21 = [
  {id: 'romantic', no: '01', ja: 'サテンとレースの手紙'}, {id: 'y2k', no: '02', ja: 'プリクラとデコ'},
  {id: 'doghouse', no: '03', ja: 'こてつの犬小屋'}, {id: 'gameroom', no: '04', ja: '犬小屋ゲーム部屋'},
  {id: 'cafe', no: '05', ja: 'わんこカフェ こてつ'}, {id: 'walk', no: '06', ja: 'こてとお散歩'},
].filter(d => has(`artifacts/v21/${d.id}/index.html`));
const PAGES = [['song', '歌'], ['voice', 'ボイス'], ['drama', '朗読・ドラマ']];

// showcase thumbnail: first screen of the #drama section at 1440 (rendered by check.mjs into renders/drama/), shrunk to JPEG.
const SHOTS = {};
const showcaseShot = id => SHOTS[id] || '';
const prepareShots = async b => {
  for (const d of V22) {
    const src = `artifacts/v22/${d.id}/renders/drama/1440-hero.png`;
    if (!has(src)) continue;
    const p = await b.newPage({viewport: {width: 720, height: 450}});
    await p.setContent(`<body style="margin:0"><img id="i" src="data:image/png;base64,${fs.readFileSync(src).toString('base64')}" style="width:720px;display:block"></body>`);
    await p.waitForFunction(() => document.getElementById('i').complete);
    SHOTS[d.id] = 'data:image/jpeg;base64,' + (await p.screenshot({type: 'jpeg', quality: 72, clip: {x: 0, y: 0, width: 720, height: 450}})).toString('base64');
    await p.close();
  }
};
const card = (d, ver, base, pagesHref) => {
  const dir = `${base}${ver}/${d.id}/`;
  // v22 patterns share the café TOP, so the card shows TOP + the voice-drama showcase side by side.
  const show = ver === 'v22' ? showcaseShot(d.id) : '';
  // v22: 歌・ボイス・朗読は別ページではなく index.html の節（#song #voice #drama）。v21 は従来どおり、別ページがあるものだけ。
  const L = [['HTML', `${dir}index.html`], ...(ver === 'v22' ? PAGES.map(([p, l]) => [l, `${dir}index.html#${p}`]) : PAGES.filter(([p]) => has(`artifacts/${ver}/${d.id}/${p}.html`)).map(([p, l]) => [l, `${dir}${p}.html`])),
    ['OPENING', `${dir}index.html?intro=1`], ['全ページ', `${pagesHref}#${d.id}`]];
  return `<article class="card"><a class="shot${show ? ' pair' : ''}" href="${dir}index.html" aria-label="${d.ja}"><img src="${jpg64(`artifacts/${ver}/${d.id}/review/1440-hero.jpg`)}" alt="${d.ja}">${show ? `<img src="${show}" alt="${d.ja} 朗読・ボイスドラマ">` : ''}</a>
  <div class="body"><div class="no">${d.no}</div><h2>${d.ja}</h2><div class="links">${L.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</div></div></article>`;
};
const overview = (base, pagesHref) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>こてつ — Directions</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--bg:#FFF8EE;--card:#FFFDF9;--line:#EBD9CB;--ink:#2E2528;--mute:#7A5E64;--rose:#E8667F;--deep:#C4344F}*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New",sans-serif;padding:56px 48px 72px}
header{border-bottom:1px solid var(--line);padding-bottom:24px;margin-bottom:36px}
h1{font-family:Syne,sans-serif;font-weight:800;font-size:clamp(44px,5.5vw,84px);line-height:1;color:var(--deep)}
h3{font-family:Syne,sans-serif;font-weight:800;font-size:28px;color:var(--deep);margin:56px 0 20px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
.card{border:1px solid var(--line);background:var(--card);border-radius:2px;box-shadow:3px 3px 0 #8e234033,inset 1px 1px 0 #fff;overflow:hidden;display:flex;flex-direction:column}
.shot{aspect-ratio:1440/900;overflow:hidden;border-bottom:1px solid var(--line);background:#fff;display:block}.shot img{width:100%;display:block}.shot.pair{display:grid;grid-template-columns:1fr 1fr;aspect-ratio:2880/900}.shot.pair img{height:100%;object-fit:cover;object-position:top}
.body{padding:16px 16px 18px;display:flex;flex-direction:column;gap:8px;flex:1}
.no{font-family:"DM Mono",monospace;font-size:16px;letter-spacing:.14em;color:var(--deep)}h2{font-size:18px;font-weight:700;line-height:1.4}
.links{display:flex;flex-wrap:wrap;gap:8px;font-size:15px;font-weight:700;margin-top:auto}
.links a{color:var(--ink);text-decoration:none;border:1px solid var(--rose);padding:6px 10px;min-height:44px;display:inline-flex;align-items:center}.links a:hover{color:var(--rose)}
a:focus-visible{outline:3px solid var(--deep);outline-offset:3px}
@media(max-width:1000px){.grid{grid-template-columns:1fr 1fr}body{padding:32px 20px}}@media(max-width:640px){.grid{grid-template-columns:1fr}}
</style></head><body>
<header><h1>Directions</h1></header>
<main>
<h3>Café × Showcase</h3><div class="grid">${V22.map(d => card(d, 'v22', base, pagesHref)).join('\n')}</div>
<h3>Six Directions</h3><div class="grid">${V21.map(d => card(d, 'v21', base, pagesHref)).join('\n')}</div>
</main></body></html>
`;
const fig = (src, cap, alt) => `<figure><figcaption>${cap}</figcaption><img loading="lazy" src="${src}" alt="${alt}"></figure>`;
const pagesHtml = rel => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>こてつ — 全ページ</title>
<style>:root{--bg:#FFF8EE;--line:#EBD9CB;--ink:#2E2528;--rose:#E8667F;--deep:#C4344F}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 "Zen Kaku Gothic New","Yu Gothic",Meiryo,sans-serif;padding:32px 24px}
nav{position:sticky;top:0;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;z-index:2}nav a{border:1px solid var(--rose);padding:6px 10px;min-height:44px;display:inline-flex;align-items:center;color:var(--ink);text-decoration:none;font-weight:700}
section{padding:32px 0;border-bottom:1px solid var(--line)}h2{color:var(--deep);margin:0 0 16px}.row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px;align-items:start}figure{margin:0 0 24px}figcaption{font-weight:700;margin-bottom:6px}img{width:100%;display:block;border:1px solid var(--line);background:#fff}
a:focus-visible{outline:3px solid var(--deep);outline-offset:3px}@media(max-width:800px){.row{grid-template-columns:1fr}}</style></head><body>
<h1>全ページ</h1><nav>${[...V22, ...V21].map(d => `<a href="#${d.id}">${d.no} ${d.ja}</a>`).join('')}<a href="${rel}index.html">← 一覧へ</a></nav>
${V22.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2>${has(`artifacts/v22/${d.id}/renders/1440-full.jpg`) ? `<div class="row">${fig(`v22/${d.id}/renders/1440-full.jpg`, 'ページ全体（PC）', d.ja)}${fig(`v22/${d.id}/renders/390-full.jpg`, 'ページ全体（SP）', d.ja)}</div>` : ''}${has(`artifacts/v22/${d.id}/renders/intro.jpg`) ? fig(`v22/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING') : ''}</section>`).join('\n')}
${V21.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2><div class="row">${fig(`v21/${d.id}/renders/1440-full.jpg`, 'PC', d.ja)}${fig(`v21/${d.id}/renders/390-full.jpg`, 'SP', d.ja)}</div>${has(`artifacts/v21/${d.id}/renders/intro.jpg`) ? fig(`v21/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING') : ''}</section>`).join('\n')}
</body></html>`;

const b0 = await chromium.launch({channel: 'chrome'}); try { await prepareShots(b0); } finally { await b0.close(); }
const root = overview('artifacts/', 'artifacts/pages.html');
for (const f of ['side-by-side.html', 'index.html', 'roughs.html']) fs.writeFileSync(f, root);
fs.writeFileSync('artifacts/pages.html', pagesHtml('../'));
fs.writeFileSync('site-overview.html', overview('', 'pages.html'));
fs.writeFileSync('site-pages.html', pagesHtml(''));
console.log(`WROTE overview (${V22.length} v22 + ${V21.length} v21), artifacts/pages.html, site-overview.html, site-pages.html`);
const b = await chromium.launch({channel: 'chrome'});
try { const p = await b.newPage({viewport: {width: 1600, height: 1000}}); await p.goto(pathToFileURL(path.resolve('side-by-side.html')).href, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: 'renders/overview-sidebyside.png', fullPage: true}); console.log('PASS renders/overview-sidebyside.png'); } finally { await b.close(); }
