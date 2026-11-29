// Overview in the side-by-side card format, v24 first (two illustration picks: F7b and お出迎え3), then v23 (three archive patterns from C), then v22 (three café showcase patterns), the six v21 designs below.
// v22 patterns are ONE page each (index.html: TOP + #song #voice #drama); each card links only to HTML and 全ページ (the whole page).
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
const V23 = [
  {id: 'menu-a', no: 'A', ja: '作品アーカイブ　メニューブック'},
  {id: 'case-b', no: 'B', ja: '作品アーカイブ　ショーケース'},
  {id: 'order-c', no: 'C', ja: '作品アーカイブ　オーダー票'},
].filter(d => has(`artifacts/v23/${d.id}/index.html`));
// v24 sources live in artifacts/v24-illust/<id>/ and are published as site/v24/<id>/ (see tools/build-site.mjs).
const V24 = [
  {id: 'f7b-wanko', no: 'A', ja: 'イラスト入れA'},
  {id: 'f10-omukae3', no: 'B', ja: 'イラスト入れB'},
];
for (const d of V24) if (!has(`artifacts/v24-illust/${d.id}/index.html`)) throw new Error(`missing artifacts/v24-illust/${d.id}/index.html`);
const vdir = (ver, local) => ver === 'v24' && local ? 'v24-illust' : ver;
const V21 = [
  {id: 'romantic', no: '01', ja: 'サテンとレースの手紙'}, {id: 'y2k', no: '02', ja: 'プリクラとデコ'},
  {id: 'doghouse', no: '03', ja: 'こてつの犬小屋'}, {id: 'gameroom', no: '04', ja: '犬小屋ゲーム部屋'},
  {id: 'cafe', no: '05', ja: 'わんこカフェ こてつ'}, {id: 'walk', no: '06', ja: 'こてとお散歩'},
].filter(d => has(`artifacts/v21/${d.id}/index.html`));

// Left = the real TOP of each pattern's CURRENT index.html (scrollY 0, first 1440x900 screen; the #song works block is below it and not shown).
// Right = the works block (歌・ボイス・朗読: A = the stacked sections, B = the board, C = the carousel) of the same file, real YouTube thumbnails.
// Both are captured here from the live page and shrunk to 720x450 JPEG. They never come from old renders or review/*.jpg, and no file mtimes are compared.
const SHOTS = {};
const showcaseShot = id => SHOTS[id]?.works || '';
const topShot = id => SHOTS[id]?.top || '';
// real-load gate: webfonts, every <img> visible in the current screen decoded, every visible key-visual canvas painted; otherwise stop instead of publishing a placeholder.
const settle = async (page, html, what) => {
  await page.evaluate(() => document.fonts.ready);
  const bad = await page.evaluate(async () => {
    const im = [...document.images].filter(i => i.checkVisibility({visibilityProperty: true}) && (i.getBoundingClientRect().bottom > 0 && i.getBoundingClientRect().top < innerHeight));
    im.forEach(i => { i.loading = 'eager'; });
    await Promise.all(im.map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, {once: true}); i.addEventListener('error', r, {once: true}); setTimeout(r, 10000); })));
    return {imgs: im.length, failed: im.filter(i => !i.naturalWidth).length, yt: im.filter(i => i.classList.contains('yt-img')).length};
  });
  if (bad.failed) throw new Error(`${html}: ${what}: ${bad.failed} image(s) failed to load (network needed for the real YouTube images)`);
  if (what === 'works' && !bad.yt) throw new Error(`${html}: works block: no YouTube thumbnails on screen`);
  await page.waitForFunction(() => [...document.querySelectorAll('canvas[data-kv]')].filter(c => c.checkVisibility({visibilityProperty: true})).every(c => c.classList.contains('kv-ready')), null, {timeout: 15000})
    .catch(() => { throw new Error(`${html}: ${what}: key-visual canvas not painted`); });
  await page.waitForTimeout(400);
};
const shrink = async (b, png) => {
  const p = await b.newPage({viewport: {width: 720, height: 450}});
  await p.setContent(`<body style="margin:0"><img id="i" src="data:image/png;base64,${png.toString('base64')}" style="width:720px;display:block"></body>`);
  await p.waitForFunction(() => document.getElementById('i').complete);
  const jpg = 'data:image/jpeg;base64,' + (await p.screenshot({type: 'jpeg', quality: 72, clip: {x: 0, y: 0, width: 720, height: 450}})).toString('base64');
  await p.close();
  return jpg;
};
const prepareShots = async b => {
  for (const d of V22) {
    const html = `artifacts/v22/${d.id}/index.html`;
    const page = await b.newPage({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
    await page.goto(pathToFileURL(path.resolve(html)).href, {waitUntil: 'networkidle'});
    // TOP: first screen at scrollY 0. #song (the first work section) must start below it, otherwise the "TOP" would show works.
    await settle(page, html, 'top');
    const songTop = await page.evaluate(() => scrollY + document.querySelector('#song').getBoundingClientRect().top);
    if (songTop < 900) throw new Error(`${html}: #song starts at ${Math.round(songTop)}px, inside the first 900px screen (TOP shot would show the works block)`);
    const top = await page.screenshot();
    // WORKS: the top-level block of <main> that holds #song
    await page.evaluate(() => document.querySelector('#song').closest('main > *').scrollIntoView({block: 'start'}));
    await settle(page, html, 'works');
    const works = await page.screenshot();
    await page.close();
    SHOTS[d.id] = {top: await shrink(b, top), works: await shrink(b, works)};
  }
  // v23 / v24: left = TOP (first screen), right = the 作品アーカイブ block (#archive)
  for (const d of [...V23.map(x => ({...x, ver: 'v23'})), ...V24.map(x => ({...x, ver: 'v24-illust'}))]) {
    const html = `artifacts/${d.ver}/${d.id}/index.html`;
    const page = await b.newPage({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
    await page.goto(pathToFileURL(path.resolve(html)).href + '?intro=0', {waitUntil: 'networkidle'});
    await settle(page, html, 'top');
    const top = await page.screenshot();
    await page.evaluate(() => document.querySelector('#archive').scrollIntoView({block: 'start'}));
    await page.waitForTimeout(600);
    await settle(page, html, 'archive');
    const works = await page.screenshot();
    await page.close();
    SHOTS[d.id] = {top: await shrink(b, top), works: await shrink(b, works)};
  }
};
const card = (d, ver, base, pagesHref) => {
  const dir = `${base}${vdir(ver, base)}/${d.id}/`;
  // v22 card: this pattern's real TOP (left) and its works block (right), each tagged with the pattern letter so the pair reads as one proposal.
  const show = ver === 'v22' || ver === 'v23' || ver === 'v24' ? showcaseShot(d.id) : '';
  const right = ver === 'v23' || ver === 'v24' ? 'アーカイブ' : '作品欄';
  // Every card offers only HTML and 全ページ.
  const L = [['HTML', `${dir}index.html`], ['全ページ', `${pagesHref}#${d.id}`]];
  return `<article class="card"><a class="shot${show ? ' pair' : ''}" href="${dir}index.html" aria-label="${d.ja}">${show ? `<span class="ph"><img src="${topShot(d.id)}" alt="${d.ja} トップ"><b>${d.no}　トップ</b></span><span class="ph"><img src="${show}" alt="${d.ja} ${right}"><b>${d.no}　${right}</b></span>` : `<img src="${jpg64(`artifacts/${ver}/${d.id}/review/1440-hero.jpg`)}" alt="${d.ja}">`}</a>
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
.shot{aspect-ratio:1440/900;overflow:hidden;border-bottom:1px solid var(--line);background:#fff;display:block}.shot img{width:100%;display:block}.shot.pair{display:grid;grid-template-columns:1fr 1fr;aspect-ratio:2880/900}.shot.pair .ph{position:relative;display:block;overflow:hidden}.shot.pair .ph+.ph{border-left:1px solid var(--line)}.shot.pair img{height:100%;object-fit:cover;object-position:top}
.ph b{position:absolute;left:8px;top:8px;background:var(--deep);color:#fff;font-family:"DM Mono",monospace;font-size:13px;font-weight:500;letter-spacing:.08em;line-height:1;padding:5px 8px;border-radius:2px}
.body{padding:16px 16px 18px;display:flex;flex-direction:column;gap:8px;flex:1}
.no{font-family:"DM Mono",monospace;font-size:16px;letter-spacing:.14em;color:var(--deep)}h2{font-size:18px;font-weight:700;line-height:1.4}
.links{display:flex;flex-wrap:wrap;gap:8px;font-size:15px;font-weight:700;margin-top:auto}
.links a{color:var(--ink);text-decoration:none;border:1px solid var(--rose);padding:6px 10px;min-height:44px;display:inline-flex;align-items:center}.links a:hover{color:var(--rose)}
a:focus-visible{outline:3px solid var(--deep);outline-offset:3px}
@media(max-width:1000px){.grid{grid-template-columns:1fr 1fr}body{padding:32px 20px}}@media(max-width:640px){.grid{grid-template-columns:1fr}}
</style></head><body>
<header><h1>Directions</h1></header>
<main>
<h3>Café × Illust</h3><div class="grid">${V24.map(d => card(d, 'v24', base, pagesHref)).join('\n')}</div>
<h3>Café × Archive</h3><div class="grid">${V23.map(d => card(d, 'v23', base, pagesHref)).join('\n')}</div>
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
<h1>全ページ</h1><nav>${[...V24, ...V23, ...V22, ...V21].map(d => `<a href="#${d.id}">${d.no} ${d.ja}</a>`).join('')}<a href="${rel}index.html">← 一覧へ</a></nav>
${V24.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2><div class="row">${fig(`${vdir('v24', rel)}/${d.id}/renders/1440-full.jpg`, 'ページ全体（PC）', d.ja)}${fig(`${vdir('v24', rel)}/${d.id}/renders/390-full.jpg`, 'ページ全体（SP）', d.ja)}</div>${fig(`${vdir('v24', rel)}/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING')}</section>`).join('\n')}
${V23.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2><div class="row">${fig(`v23/${d.id}/renders/1440-full.jpg`, 'ページ全体（PC）', d.ja)}${fig(`v23/${d.id}/renders/390-full.jpg`, 'ページ全体（SP）', d.ja)}</div>${fig(`v23/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING')}</section>`).join('\n')}
${V22.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2>${has(`artifacts/v22/${d.id}/renders/1440-full.jpg`) ? `<div class="row">${fig(`v22/${d.id}/renders/1440-full.jpg`, 'ページ全体（PC）', d.ja)}${fig(`v22/${d.id}/renders/390-full.jpg`, 'ページ全体（SP）', d.ja)}</div>` : ''}${has(`artifacts/v22/${d.id}/renders/intro.jpg`) ? fig(`v22/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING') : ''}</section>`).join('\n')}
${V21.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2><div class="row">${fig(`v21/${d.id}/renders/1440-full.jpg`, 'PC', d.ja)}${fig(`v21/${d.id}/renders/390-full.jpg`, 'SP', d.ja)}</div>${has(`artifacts/v21/${d.id}/renders/intro.jpg`) ? fig(`v21/${d.id}/renders/intro.jpg`, 'OPENING', d.ja + ' OPENING') : ''}</section>`).join('\n')}
</body></html>`;

const b0 = await chromium.launch({channel: 'chrome'}); try { await prepareShots(b0); } finally { await b0.close(); }
const root = overview('artifacts/', 'artifacts/pages.html');
for (const f of ['side-by-side.html', 'index.html', 'roughs.html']) fs.writeFileSync(f, root);
fs.writeFileSync('artifacts/pages.html', pagesHtml('../'));
fs.writeFileSync('site-overview.html', overview('', 'pages.html'));
fs.writeFileSync('site-pages.html', pagesHtml(''));
console.log(`WROTE overview (${V24.length} v24 + ${V23.length} v23 + ${V22.length} v22 + ${V21.length} v21), artifacts/pages.html, site-overview.html, site-pages.html`);
const b = await chromium.launch({channel: 'chrome'});
try { const p = await b.newPage({viewport: {width: 1600, height: 1000}}); await p.goto(pathToFileURL(path.resolve('side-by-side.html')).href, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: 'renders/overview-sidebyside.png', fullPage: true}); console.log('PASS renders/overview-sidebyside.png'); } finally { await b.close(); }
