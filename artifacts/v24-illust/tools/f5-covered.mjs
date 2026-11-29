// 調べもの用：アーカイブの分類バーの項目を 1 つずつ画面に入れ、その上に何が載っているかを出す。node artifacts/v24-illust/tools/f5-covered.mjs [dir] [幅]
//   f-contrast.mjs が「測れなかった」と言うとき、札や帯に隠れた項目を探すのに使う。self＝その項目が見えている。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = process.argv[2] || 'f5-wanko', W = +(process.argv[3] || 390);
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: W, height: 844 } });
await p.goto(url, { waitUntil: 'networkidle' });
if (process.argv[4] === 'stuck') { await p.evaluate(() => scrollTo(0, document.querySelector('#archive').getBoundingClientRect().top + scrollY + 700)); await p.waitForTimeout(300); } // 分類バーが上に貼り付いた状態で調べる
for (const el of await p.$$('.oc-board .oc-bt, .oc-board a')) {
  if (!(await el.evaluate((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; }))) continue;
  await el.scrollIntoViewIfNeeded();
  console.log(await el.evaluate((e) => { const q = e.getBoundingClientRect(); const pts = [0.15, 0.5, 0.85].map((k) => { const t = document.elementFromPoint(q.left + q.width * k, q.top + q.height / 2); return t ? (e.contains(t) ? 'self' : t.tagName + '.' + String(t.className).split(' ')[0]) : 'none'; }); return `${e.textContent.trim().slice(0, 8)} x ${Math.round(q.left)}〜${Math.round(q.right)} y ${Math.round(q.top)} ${pts.join(',')}`; }));
}
await b.close();
