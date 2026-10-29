// Builds side-by-side.html (neko-hp style card overview, hero images embedded) and renders/overview-sidebyside.png
// Usage: node tools/build-overview.mjs   (needs renders/<p>-hero.png, renders/long/*, renders/wire/* optional)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const P = [
  { f: '01-paint-art', no: '01', ja: 'パール・デスクトップ' },
  { f: '02-kennel-room', no: '02', ja: 'ワイン・ナイトプレイヤー' },
  { f: '03-walk-stamp', no: '03', ja: 'キャンディ・シェル' },
  { f: '04-ohayo-oyasumi', no: '04', ja: 'ホロ・ディスク' },
  { f: '05-wantomo-zine', no: '05', ja: 'クローム・ビルボード' },
];
const has = (p) => fs.existsSync(p);
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const cards = P.map((p) => {
  const links = [['HTML', `patterns/${p.f}/index.html`], ['PC', `renders/long/${p.f}-pc.jpg`], ['SP', `renders/long/${p.f}-sp.jpg`], ['OPENING', `renders/${p.f}-intro.jpg`], ['全ページ', `renders/pages/index.html#${p.f}`]]
    .filter(([, h]) => has(h.split('#')[0])).map(([l, h]) => `<a href="${h}"${l === 'HTML' ? ` data-page="${p.f}"` : ''}>${l}</a>`).join('');
  return `  <article class="card">
    <a class="shot" href="patterns/${p.f}/index.html" data-page="${p.f}" aria-label="${p.ja}を開く"><img src="${b64(`renders/${p.f}-hero.png`)}" alt="${p.ja}"></a>
    <div class="body">
      <div class="no">${p.no}</div>
      <h2>${p.ja}</h2>

      <div class="links">${links}</div>
    </div>
  </article>`;
}).join('\n');

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>こてつ 公式サイト — デザイン方向性 叩き台 ${P.length}案</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  :root { --bg:#FFF8EE; --card:#FFFDF9; --line:#EBD9CB; --ink:#2E2528; --mute:#7A5E64; --rose:#E8667F; --deep:#C4344F; }
  * { box-sizing:border-box; margin:0; }
  body { background:var(--bg); color:var(--ink); font-family:"Zen Kaku Gothic New",sans-serif; padding:56px 48px 72px; }
  header { display:flex; justify-content:space-between; align-items:end; border-bottom:1px solid var(--line); padding-bottom:24px; margin-bottom:36px; gap:24px; flex-wrap:wrap; }
  h1 { font-family:Syne,sans-serif; font-weight:800; font-size:clamp(44px,5.5vw,84px); line-height:1; color:var(--deep); }
  h1 small { display:block; font-family:"Zen Kaku Gothic New",sans-serif; font-size:16px; color:var(--mute); margin-top:12px; letter-spacing:.08em; }
  .meta { font-family:"DM Mono",monospace; font-size:12px; letter-spacing:.12em; color:var(--mute); text-transform:uppercase; text-align:right; line-height:1.9; }
  .grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:28px; }
  .card { border:1px solid var(--line); background:var(--card); border-radius:2px; box-shadow:3px 3px 0 #8e234033,inset 1px 1px 0 #fff; overflow:hidden; display:flex; flex-direction:column; }
  .shot { aspect-ratio:1440/900; overflow:hidden; border-bottom:1px solid var(--line); background:#fff; }
  .shot img { width:100%; display:block; }
  .body { padding:16px 16px 18px; display:flex; flex-direction:column; gap:8px; flex:1; }
  .no { font-family:"DM Mono",monospace; font-size:11px; letter-spacing:.14em; color:var(--rose); }
  h2 { font-size:16px; font-weight:700; line-height:1.4; }
  h2 span { display:block; font-family:Syne,sans-serif; font-weight:800; font-size:30px; color:var(--deep); }
  p { font-size:13px; line-height:1.8; color:#5F4A52; }
  .tags { font-family:"DM Mono",monospace; font-size:10.5px; letter-spacing:.06em; color:var(--mute); line-height:1.7; margin-top:auto; }
  .links { display:flex; flex-wrap:wrap; gap:8px; font-family:"Zen Kaku Gothic New",sans-serif; font-size:15px; font-weight:700; }
  .links a { color:var(--ink); text-decoration:none; border:1px solid var(--rose); padding:6px 10px; min-height:44px; display:inline-flex; align-items:center; }
  .links a:hover { color:var(--rose); }
  @media (max-width:1300px){ .grid { grid-template-columns:repeat(3,1fr); } }
  @media (max-width:1000px){ .grid { grid-template-columns:1fr 1fr; } body{padding:32px 20px;} }
  @media (max-width:640px){ .grid { grid-template-columns:1fr; } .meta{text-align:left;} }
</style>
</head>
<body>
<header>
  <h1>Five Directions<small>VTuber「こてつ」公式サイト — デザイン方向性 叩き台 ${P.length}案</small></h1>

</header>
<main class="grid">
${cards}
</main>
<!-- Each site is embedded so the HTML links work even when this page is opened where relative paths do not resolve (previews, shared copies). -->
${P.filter((p) => has(`patterns/${p.f}/index.html`)).map((p) => `<script type="application/octet-stream" id="pg-${p.f}">${fs.readFileSync(`patterns/${p.f}/index.html`).toString('base64')}</script>`).join('\n')}
<script>
// Chrome blocks native #fragment loads in file-origin blob:null documents.
// Keep portable previews navigable without changing the standalone pages or HTTPS navigation.
function installBlobFragmentNavigation() {
  if (location.protocol !== 'blob:' || location.origin !== 'null') return;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    var hash = a.getAttribute('href'), id;
    if (!hash || hash.length < 2) return;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return; }
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    target.scrollIntoView({ block: 'start' });
  });
}
document.querySelectorAll('a[data-page]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var s = document.getElementById('pg-' + a.dataset.page);
    if (!s) return;
    e.preventDefault();
    var bin = atob(s.textContent.trim()), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var contents = new TextDecoder().decode(u8);
    var adapter = '<scr' + 'ipt>(' + installBlobFragmentNavigation.toString() + ')();</scr' + 'ipt>';
    contents = contents.replace('</body>', adapter + '</body>');
    var url = URL.createObjectURL(new Blob([contents], { type: 'text/html;charset=utf-8' }));
    var w = window.open(url, '_blank');
    if (!w) location.href = url;
  });
});
</script>
</body>
</html>
`;
fs.writeFileSync('side-by-side.html', html);
fs.writeFileSync('index.html', html); // Local Vite root and deployed overview must show the same five designs.
fs.writeFileSync('roughs.html', html); // Keep the legacy comparison URL from showing the retired v5 three-world list.

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.goto(pathToFileURL(path.resolve('side-by-side.html')).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'renders/overview-sidebyside.png', fullPage: true });
  const ov = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(`${ov ? 'OVERFLOW' : 'PASS'} side-by-side.html + renders/overview-sidebyside.png`);
} finally { await browser.close(); }
