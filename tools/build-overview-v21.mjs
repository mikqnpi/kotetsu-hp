// Builds the v21 overview in the earlier side-by-side card format (tools/build-overview.mjs):
// big title, 3-column cards with the hero shot, number, name and the five link buttons
// HTML / PC / SP / OPENING / 全ページ.
//
// Writes:
//   side-by-side.html, index.html, roughs.html   (repo root; links into artifacts/v21/)
//   artifacts/v21/pages.html                     (全ページ: PC + SP full-page captures and the OP frame strip)
//   site-overview.html                           (same overview with links into v21/, used by tools/build-site.mjs)
// Usage: node tools/build-overview-v21.mjs   (run tools/review-images.mjs and tools/export-intro-v21.mjs first)
//
// HTML/OPENING links are ordinary links on http(s) and file://. Inside a sandboxed preview (DSH GUI)
// relative links cannot load, so each design page is embedded (gzip+base64) and opened in a built-in viewer.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium} from 'playwright';

const SRC = 'artifacts/v21';
const D = [
  {id: 'romantic', no: '01', ja: 'サテンとレースの手紙', g: 'ロマンティック'},
  {id: 'y2k', no: '02', ja: 'プリクラとデコ', g: 'Y2K'},
  {id: 'doghouse', no: '03', ja: 'こてつの犬小屋', g: '犬小屋'},
  {id: 'gameroom', no: '04', ja: '犬小屋ゲーム部屋', g: 'ゲーム部屋'},
  {id: 'cafe', no: '05', ja: 'わんこカフェ こてつ', g: 'カフェ'},
  {id: 'walk', no: '06', ja: 'こてとお散歩', g: 'おさんぽ'},
].filter(d => fs.existsSync(`${SRC}/${d.id}/index.html`));
const has = f => fs.existsSync(f);
const jpg64 = f => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
const heroOf = d => has(`${SRC}/${d.id}/review/1440-hero.jpg`) ? jpg64(`${SRC}/${d.id}/review/1440-hero.jpg`) : '';
const pagesGz = Object.fromEntries(D.map(d => [d.id, zlib.gzipSync(fs.readFileSync(`${SRC}/${d.id}/index.html`), {level: 9}).toString('base64')]));

const ROUTER = `<script>(()=>{document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';if(/^(?:\\.\\/)?index\\.html(?:#[\\w-]*)?$/i.test(h)){e.preventDefault();const id=(h.split('#')[1]||'');if(id){const t=document.getElementById(id);if(t)t.scrollIntoView()}else scrollTo(0,0)}},true)})();</script>`;

const overview = base => {
  const cards = D.map(d => {
    const L = [
      ['HTML', `${base}${d.id}/index.html`, `data-open="${d.id}"`],
      ['PC', `${base}${d.id}/renders/1440-full.jpg`, ''],
      ['SP', `${base}${d.id}/renders/390-full.jpg`, ''],
      ['OPENING', `${base}${d.id}/index.html?intro=1`, `data-open="${d.id}"`],
      ['全ページ', `${base}pages.html#${d.id}`, ''],
    ].map(([l, h, a]) => `<a href="${h}" ${a}>${l}</a>`).join('');
    return `  <article class="card">
    <a class="shot" href="${base}${d.id}/index.html" data-open="${d.id}" aria-label="${d.ja}"><img src="${heroOf(d)}" alt="${d.ja}のファーストビュー"></a>
    <div class="body">
      <div class="no">${d.no}</div>
      <h2>${d.ja}</h2>
      <div class="links">${L}</div>
    </div>
  </article>`;
  }).join('\n');
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>こてつ — Six Directions</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root { --bg:#FFF8EE; --card:#FFFDF9; --line:#EBD9CB; --ink:#2E2528; --mute:#7A5E64; --rose:#E8667F; --deep:#C4344F; }
  * { box-sizing:border-box; margin:0; }
  body { background:var(--bg); color:var(--ink); font-family:"Zen Kaku Gothic New",sans-serif; padding:56px 48px 72px; }
  header { display:flex; justify-content:space-between; align-items:end; border-bottom:1px solid var(--line); padding-bottom:24px; margin-bottom:36px; gap:24px; flex-wrap:wrap; }
  h1 { font-family:Syne,sans-serif; font-weight:800; font-size:clamp(44px,5.5vw,84px); line-height:1; color:var(--deep); }
  h1 small { display:block; font-family:"Zen Kaku Gothic New",sans-serif; font-size:16px; color:var(--mute); margin-top:12px; letter-spacing:.08em; }
  .lead { font-size:16px; line-height:1.8; color:#5F4A52; max-width:46em; }
  .grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:28px; }
  .card { border:1px solid var(--line); background:var(--card); border-radius:2px; box-shadow:3px 3px 0 #8e234033,inset 1px 1px 0 #fff; overflow:hidden; display:flex; flex-direction:column; }
  .shot { aspect-ratio:1440/900; overflow:hidden; border-bottom:1px solid var(--line); background:#fff; display:block; }
  .shot img { width:100%; display:block; }
  .body { padding:16px 16px 18px; display:flex; flex-direction:column; gap:8px; flex:1; }
  .no { font-family:"DM Mono",monospace; font-size:16px; letter-spacing:.14em; color:var(--deep); }
  h2 { font-size:18px; font-weight:700; line-height:1.4; }
  h2 small { display:block; font-size:16px; font-weight:500; color:var(--mute); }
  .links { display:flex; flex-wrap:wrap; gap:8px; font-size:15px; font-weight:700; margin-top:auto; }
  .links a { color:var(--ink); text-decoration:none; border:1px solid var(--rose); padding:6px 10px; min-height:44px; display:inline-flex; align-items:center; }
  .links a:hover { color:var(--rose); }
  a:focus-visible, button:focus-visible { outline:3px solid var(--deep); outline-offset:3px; }
  @media (max-width:1000px){ .grid { grid-template-columns:1fr 1fr; } body{padding:32px 20px;} }
  @media (max-width:640px){ .grid { grid-template-columns:1fr; } }
  #viewer{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;background:#fff}#viewer[hidden]{display:none}
  .vbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--bg)}
  .vbar button{font:inherit;min-height:44px;padding:0 14px;border:1px solid var(--rose);background:#fff;color:var(--ink);cursor:pointer}
  #viewer-frame{flex:1;width:100%;border:0} body.viewing{overflow:hidden}
</style>
</head>
<body>
<header>
  <h1>Six Directions</h1>
</header>
<main class="grid">
${cards}
</main>
<div id="viewer" hidden role="dialog" aria-label="ビューア"><div class="vbar"><button type="button" id="viewer-back">← 一覧へ戻る</button><span id="viewer-title"></span></div><iframe id="viewer-frame" title="こてつ"></iframe></div>
<script type="application/json" id="kotetsu-pages">${JSON.stringify(pagesGz)}</script>
<script>(()=>{
const embedded=!/^(file|https?):$/.test(location.protocol);if(!embedded)return;
const P=JSON.parse(document.getElementById('kotetsu-pages').textContent),NAMES=${JSON.stringify(Object.fromEntries(D.map(d => [d.id, d.no + '　' + d.ja])))};
const ROUTER=${JSON.stringify(ROUTER).replace(/<\//g, '<\\/')};
const v=document.getElementById('viewer'),fr=document.getElementById('viewer-frame');
async function open(id){const b=Uint8Array.from(atob(P[id]),c=>c.charCodeAt(0));let t=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();t=t.replace(/<\\/body>(?![\\s\\S]*<\\/body>)/,ROUTER+'</body>');fr.srcdoc=t;document.getElementById('viewer-title').textContent=NAMES[id]||id;v.hidden=false;document.body.classList.add('viewing')}
function close(){v.hidden=true;fr.srcdoc='';document.body.classList.remove('viewing')}
document.getElementById('viewer-back').addEventListener('click',close);addEventListener('keydown',e=>{if(e.key==='Escape'&&!v.hidden)close()});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-open]');if(!a)return;e.preventDefault();open(a.dataset.open)});
})();</script>
</body>
</html>
`;
};

// 全ページ: every design's PC and SP full page plus the OP strip (images are files next to the pages).
const pagesHtml = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>こてつ — 全ページ</title>
<style>:root{--bg:#FFF8EE;--line:#EBD9CB;--ink:#2E2528;--rose:#E8667F;--deep:#C4344F}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 "Zen Kaku Gothic New","Yu Gothic",Meiryo,sans-serif;padding:32px 24px}
nav{position:sticky;top:0;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;z-index:2}nav a{border:1px solid var(--rose);padding:6px 10px;min-height:44px;display:inline-flex;align-items:center;color:var(--ink);text-decoration:none;font-weight:700}
section{padding:32px 0;border-bottom:1px solid var(--line)}h2{color:var(--deep);margin:0 0 16px}.row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px;align-items:start}figure{margin:0}figcaption{font-weight:700;margin-bottom:6px}img{width:100%;display:block;border:1px solid var(--line);background:#fff}.op{margin-top:24px}
a:focus-visible{outline:3px solid var(--deep);outline-offset:3px}@media(max-width:800px){.row{grid-template-columns:1fr}}</style></head><body>
<h1>全ページ</h1><nav aria-label="案">${D.map(d => `<a href="#${d.id}">${d.no} ${d.ja}</a>`).join('')}<a href="../index.html">← 一覧へ</a></nav>
${D.map(d => `<section id="${d.id}"><h2>${d.no}　${d.ja}</h2><div class="row"><figure><figcaption>PC（1440px）</figcaption><img loading="lazy" src="${d.id}/renders/1440-full.jpg" alt="${d.ja} PC 全ページ"></figure><figure><figcaption>SP（390px）</figcaption><img loading="lazy" src="${d.id}/renders/390-full.jpg" alt="${d.ja} SP 全ページ"></figure></div>${has(`${SRC}/${d.id}/renders/intro.jpg`) ? `<figure class="op"><figcaption>OPENING</figcaption><img loading="lazy" src="${d.id}/renders/intro.jpg" alt="${d.ja} OPENING"></figure>` : ''}</section>`).join('\n')}
</body></html>`;

const root = overview(`${SRC}/`);
fs.writeFileSync('side-by-side.html', root);
fs.writeFileSync('index.html', root);
fs.writeFileSync('roughs.html', root);
fs.writeFileSync(`${SRC}/pages.html`, pagesHtml);
fs.writeFileSync('site-overview.html', overview('v21/'));
console.log(`WROTE side-by-side.html / index.html / roughs.html (${(root.length / 1048576).toFixed(2)} MB), ${SRC}/pages.html, site-overview.html`);

const browser = await chromium.launch({channel: 'chrome'});
try {
  const page = await browser.newPage({viewport: {width: 1600, height: 1000}});
  await page.goto(pathToFileURL(path.resolve('side-by-side.html')).href, {waitUntil: 'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: 'renders/overview-sidebyside.png', fullPage: true});
  console.log(`${await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) ? 'OVERFLOW' : 'PASS'} renders/overview-sidebyside.png`);
} finally { await browser.close(); }
