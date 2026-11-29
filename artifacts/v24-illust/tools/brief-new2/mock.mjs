// 新 2 案の最初の画面の静止見本。お出迎え3 のページ（?intro=0）から、ロゴ・ひとこと・X のボタン・行き先 6 行を取り出し、案ごとの入れ物に並べ直して撮る。
//   node mock.mjs [a b] -- [1920 390]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('E:/AI2/Github/kotetsu-hp/package.json');
const { chromium } = require('playwright');
const SC = new URL('./', import.meta.url).href;
const OUT = 'E:/AI2/Github/kotetsu-hp/artifacts/v24-illust/renders/_s/';
const args = process.argv.slice(2); const k = args.indexOf('--');
const vs = (k < 0 ? args : args.slice(0, k)); const ws = (k < 0 ? ['1920', '390'] : args.slice(k + 1)).map(Number);
const css = fs.readFileSync(new URL('./mock.css', import.meta.url), 'utf8');
// 絵（mock-a.webp・mock-b.webp）は、このフォルダーに置いた仮の切り出し（立ち絵の笑みの上 30%／両手を広げた 1 枚絵）
const FACE = process.env.FACE || '';
const V = {
  a: `
<img class="mk-fig" src="${SC}mock-a.webp" alt="">
<div class="mk-col"><div class="mk-pop"><i class="mk-str"></i><i class="mk-str mk-str2"></i>{{h1}}{{catch}}{{ribbon}}</div>
<nav class="mk-nav">{{rows}}</nav></div>
<button class="mk-pat" type="button"><i>{{paw}}</i>なでる</button>
<button class="mk-treat" type="button"><img src="../img/o-bone-160.webp" alt=""><span>おやつをあげる</span></button>
<button class="mk-stop" type="button">動きを止める</button>`,
  b: `
<i class="mk-floor"></i><i class="mk-door"></i>
<div class="mk-figw"><img class="mk-fig" src="${SC}mock-b.webp" alt=""><button class="mk-hi mk-hi-l" type="button" aria-label="右手にハイタッチ"><i>{{paw}}</i></button><button class="mk-hi mk-hi-r" type="button" aria-label="左手にハイタッチ"><i>{{paw}}</i></button></div>
<div class="mk-one"><i class="mk-str"></i><i class="mk-str mk-str2"></i><div class="mk-pop">{{h1}}{{catch}}{{ribbon}}</div><nav class="mk-nav">{{rows}}</nav></div>
<p class="mk-hint">手のひらにタッチ</p>
<button class="mk-stop" type="button">動きを止める</button>`,
  b0: `
<i class="mk-floor"></i><i class="mk-door"></i>
<div class="mk-figw"><img class="mk-fig" src="${SC}mock-b.webp" alt=""><button class="mk-hi mk-hi-l" type="button" aria-label="右手にハイタッチ"><i>{{paw}}</i></button><button class="mk-hi mk-hi-r" type="button" aria-label="左手にハイタッチ"><i>{{paw}}</i></button></div>
<div class="mk-pop"><i class="mk-str"></i><i class="mk-str mk-str2"></i>{{h1}}{{catch}}{{ribbon}}</div>
<nav class="mk-nav"><i class="mk-str"></i><i class="mk-str mk-str2"></i>{{rows}}</nav>
<p class="mk-hint">手のひらにタッチ</p>
<button class="mk-stop" type="button">動きを止める</button>`,
};
const b = await chromium.launch({ channel: 'chrome' });
for (const v of vs.length ? vs : ['a', 'b']) for (const W of ws) {
  const ctx = await b.newContext({ viewport: { width: W, height: W < 600 ? 844 : W === 1440 ? 900 : 1080 }, deviceScaleFactor: W < 600 ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto('file:///E:/AI2/Github/kotetsu-hp/artifacts/v24-illust/f10-omukae3/index.html?intro=0', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: css });
  await p.evaluate(({ v, tpl }) => {
    const q = (s) => document.querySelector(s);
    const g = {
      h1: q('.omukae3-side .h1wrap').outerHTML, catch: q('.omukae3-side .catch').outerHTML, ribbon: q('.omukae3-side .ribbon').outerHTML,
      rows: [...document.querySelectorAll('.omukae3-row')].map((e) => e.outerHTML).join(''),
      paw: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><ellipse cx="12" cy="16" rx="5.2" ry="4.2"/><circle cx="5.2" cy="10.4" r="2.3"/><circle cx="9.6" cy="6.4" r="2.3"/><circle cx="14.4" cy="6.4" r="2.3"/><circle cx="18.8" cy="10.4" r="2.3"/></svg>',
    };
    const kv = q('.omukae3-kv');
    const html = tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => g[k]);
    kv.outerHTML = `<div class="mk mk-${v.slice(0, 1)} mk-${v}${v === 'b' ? ' mk-b2' : ''}">${html}</div>`;
  }, { v, tpl: V[v] });
  if (FACE && v === 'a') await p.evaluate((f) => { document.querySelector('.mk-fig').src = f; }, FACE);
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${OUT}new2-${v}${process.env.TAG || ''}-${W}.jpg`, type: 'jpeg', quality: 86 });
  console.log('shot', v, W);
  await ctx.close();
}
await b.close();
