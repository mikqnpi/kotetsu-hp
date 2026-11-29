// F4 の調べもの用（こてつについての高さ、「上へもどる」の重なり）。node artifacts/v24-illust/tools/f4-probe.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const url = pathToFileURL(path.resolve('artifacts/v24-illust/f4-wanko/index.html')).href + '?intro=0';
const b = await chromium.launch({ channel: 'chrome' });
for (const W of [320, 390, 768, 1024, 1100, 1280, 1440]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.goto(url);
  const r = await p.evaluate(async () => {
    const h = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().height) : null; };
    const g = document.querySelector('.tg-grid');
    // 一番下までゆっくり下り、「上へもどる」が見えている間に、下のリンク・ボタンと重なった回数を数える
    const top = document.querySelector('.e-top');
    let hit = 0, shown = 0;
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      scrollTo(0, y);
      await new Promise((f) => setTimeout(f, 30));
      if (getComputedStyle(top).visibility === 'hidden') continue;
      shown++;
      const t = top.getBoundingClientRect();
      for (const a of document.querySelectorAll('main a, main button, footer a')) {
        const q = a.getBoundingClientRect();
        if (q.width && q.left < t.right && q.right > t.left && q.top < t.bottom && q.bottom > t.top) { hit++; break; }
      }
    }
    return { tags: getComputedStyle(g).gridTemplateColumns.split(' ').length, hist: h('.hist'), photos: h('.hist .photos'), board: h('.cboard'), goal: h('.goal'), paw: h('.duo-goal .blk:last-child .kraft'), topShown: shown, topHit: hit };
  });
  console.log(W, JSON.stringify(r));
  await p.close();
}
await b.close();
