// v23 の比較ページ：node artifacts/v23/build-index.mjs → artifacts/v23/index.html（＋各パターンの renders/cover-*.jpg）
//   --no-shots で画像を撮り直さない
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const P = [
  { key: 'menu-a', name: 'A メニューブック', line: 'しおりのタブで大カテゴリーを開き、小カテゴリーの札で絞る。カードの格子。', who: 'はじめて来た人が、順にたどって迷わない' },
  { key: 'case-b', name: 'B ショーケース', line: '値札のタブ＋ガラスのショーケース。小カテゴリーごとの棚を横にスワイプして眺める。おすすめは 1 枚ずつ大きなポスター。', who: '何があるかを、眺めて楽しみたい人（スマホ向き）' },
  { key: 'order-c', name: 'C オーダー票', line: '黒板の品書き（全カテゴリーの目次）＋キーワード検索＋伝票の行。おすすめ 4 品は黒板の前に。', who: '曲名・ゲーム名・企業名など、目当てがある人' },
];

if (!process.argv.includes('--no-shots')) {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const p of P) {
    const dir = path.join(here, p.key, 'renders');
    fs.mkdirSync(dir, { recursive: true });
    for (const [w, h, scale] of [[1440, 1500, 0.5], [390, 1500, 1]]) {
      const pg = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: scale });
      await pg.emulateMedia({ reducedMotion: 'reduce' });
      await pg.goto(pathToFileURL(path.join(here, p.key, 'index.html')).href + '?intro=0');
      await pg.evaluate(() => document.fonts.ready);
      const y = await pg.evaluate(() => Math.round(document.querySelector('#pick').getBoundingClientRect().top + scrollY));
      const H = await pg.evaluate(() => document.documentElement.scrollHeight);
      for (let yy = y; yy < y + h + 1600; yy += 600) { await pg.evaluate((v) => scrollTo(0, v), yy); await pg.waitForTimeout(200); }
      await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(1200);
      await pg.screenshot({ path: path.join(dir, `cover-${w}.jpg`), type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(w === 390 ? 1500 : 2200, H - y) } });
      await pg.close();
    }
    console.log('shot', p.key);
  }
  await b.close();
}

// DSH の GUI のプレビューは、ほかのファイル（画像・ページ）を読めない。画像は data URL、ページは中に埋め込んでビューア（iframe srcdoc）で開く
const img = (p, w) => `data:image/jpeg;base64,${fs.readFileSync(path.join(here, p.key, 'renders', `cover-${w}.jpg`)).toString('base64')}`;
const embedAll = () => `<script>window.PAGES=${JSON.stringify(Object.fromEntries(P.map((p) => [p.key, fs.readFileSync(path.join(here, p.key, 'index.html'), 'utf8')]))).replace(/</g, '\\u003c')}</script>`;
const card = (p) => `<article class="c">
  <a class="im" href="${p.key}/index.html" data-view="${p.key}"><img src="${img(p, 1440)}" alt="${p.name}（PC）"><img class="sp" src="${img(p, 390)}" alt="${p.name}（スマホ）"></a>
  <h2>${p.name}</h2>
  <p>${p.line}</p>
  <p class="who">向いている人：${p.who}</p>
  <p class="go"><a href="${p.key}/index.html" data-view="${p.key}">ページを開く</a><a href="${p.key}/index.html#stream-game" data-view="${p.key}" data-hash="#stream-game">直リンクの例（配信 → ゲーム実況）</a><a href="${p.key}/index.html" target="_blank" rel="noopener">別のタブで開く</a></p>
</article>`;

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>こてつ v23 作品アーカイブ 3パターン</title>
<style>
body{margin:0;background:#fff6ea;color:#5a3a2c;font:500 16px/1.8 'Zen Kaku Gothic New',system-ui,sans-serif}
main{max-width:1320px;margin:0 auto;padding:48px 24px 80px}
h1{margin:0;font-size:28px}
.lead{margin:8px 0 32px}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.c{background:#fff;border:2.5px solid #5a3a2c;border-radius:14px;padding:16px;box-shadow:0 6px 0 rgba(90,58,44,.15)}
.im{position:relative;display:block;height:520px;overflow:hidden;border-radius:8px;background:#f3e3cf}
.im img{display:block;width:100%}
.im .sp{position:absolute;right:10px;bottom:10px;width:30%;border:2px solid #5a3a2c;border-radius:10px;box-shadow:0 4px 0 rgba(90,58,44,.2)}
h2{margin:16px 0 4px;font-size:22px}
p{margin:0}
.who{margin-top:8px;font-weight:700;color:#9c2a3e}
.go{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px}
.go a{color:#5a3a2c;font-weight:700}
@media (max-width:1023px){.g{grid-template-columns:1fr}}
#viewer{position:fixed;inset:0;z-index:10;display:flex;flex-direction:column;background:#fff6ea}
#viewer[hidden]{display:none}
.vbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;border-bottom:2.5px solid #5a3a2c;background:#fff}
.vbar button{min-height:40px;padding:0 14px;border:2px solid #5a3a2c;border-radius:999px;background:#fff;color:#5a3a2c;font:700 15px/1 inherit;cursor:pointer}
.vbar button[aria-pressed="true"]{background:#b8334b;border-color:#b8334b;color:#fff}
.vbar .sp2{flex:1}
#vframe{flex:1;width:100%;border:0;background:#fff}
body.viewing{overflow:hidden}
</style></head><body><main>
<h1>こてつ 作品アーカイブ（C「季節の特別メニュー」から 3パターン）</h1>
<p class="lead">トップのカフェはそのまま。作品は 5 つの大カテゴリー（音楽・音声作品／配信アーカイブ／動画コンテンツ／イラストギャラリー／活動・案件実績）で、1 ページの中で探せます。設計は docs/v23-archive-design.md。</p>
<div class="g">
${P.map(card).join('\n')}
</div>
</main>
<div id="viewer" hidden><div class="vbar"><button type="button" id="vback">← 一覧に戻る</button>${P.map((p) => `<button type="button" data-tab="${p.key}">${p.name}</button>`).join('')}<span class="sp2"></span><button type="button" data-w="390">スマホ幅</button><button type="button" data-w="">PC幅</button></div><iframe id="vframe" title="ページの表示"></iframe></div>
${embedAll()}
<script>(()=>{const v=document.getElementById('viewer'),fr=document.getElementById('vframe');let cur=null;
const src=k=>window.PAGES[k];
function open(k,hash){cur=k;let t=src(k);if(hash)t=t.replace('<head>','<head><script>history.replaceState(null,"",location.href.split("#")[0]+"'+hash+'")<'+'/script>');fr.srcdoc=t;v.hidden=false;document.body.classList.add('viewing');v.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===k)))}
document.querySelectorAll('[data-view]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();open(a.dataset.view,a.dataset.hash||'')}));
v.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.tab,'')));
v.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{fr.style.maxWidth=b.dataset.w?b.dataset.w+'px':'';fr.style.margin=b.dataset.w?'0 auto':'';fr.style.borderInline=b.dataset.w?'2px solid #5a3a2c':''}));
document.getElementById('vback').addEventListener('click',()=>{v.hidden=true;document.body.classList.remove('viewing');fr.srcdoc='';cur=null});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!v.hidden&&document.activeElement!==fr)document.getElementById('vback').click()});})()</script>
</body></html>`;
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('WROTE artifacts/v23/index.html');
