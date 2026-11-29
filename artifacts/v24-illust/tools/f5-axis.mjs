// 節ごとに、中身が使っている幅（左端・右端）と中心線のずれを出す。node artifacts/v24-illust/tools/f5-axis.mjs [dir] [幅…]
//   中身＝各節の「主な箱」。左端と右端は、その箱たちの外周。中心のずれ＝（左端＋右端）/2 − 画面の中心。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const args = process.argv.slice(2);
const dir = args.find((a) => !/^\d+$/.test(a)) || 'f5-wanko';
const Ws = args.filter((a) => /^\d+$/.test(a)).map(Number);
const boxes = [
  ['店先', '#top .s5-win .win, #top .s5-art, #top .s5-side, #top .s5-menu, #top .stage .win, #top .stage .board'],
  ['PICK UP', '#pick .op-card'],
  ['作品アーカイブ', '#archive .oc-board, #archive .oc-main, #archive .oc-list, #archive .oc-search'],
  ['こてつについて', '#profile .p5 > *, #profile .wall > *, #profile .folds > *, #profile .duo > *, #profile .lk-grid'],
  ['お仕事のご依頼', '#contact .c5-slip, #contact .ct-row > *'],
  ['フッター', 'footer .r5, footer .receipt'],
];
const b = await chromium.launch({ channel: 'chrome' });
for (const W of Ws.length ? Ws : [1440, 768, 390]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  const rows = await p.evaluate((bx) => bx.map(([name, sel]) => { let l = 1e9, r = -1e9; for (const e of document.querySelectorAll(sel)) { const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue; l = Math.min(l, q.left); r = Math.max(r, q.right); } return [name, Math.round(l), Math.round(r)]; }), boxes);
  console.log(`== ${dir} ${W}`);
  for (const [n, l, r] of rows) console.log(`  ${n}：左 ${l}・右 ${r}・幅 ${r - l}・右の余白 ${W - r}・中心のずれ ${((l + r) / 2 - W / 2).toFixed(1)}`);
  await p.close();
}
await b.close();
