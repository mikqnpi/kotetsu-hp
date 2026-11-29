// 各案の確認用スクリーンショットと、画像の読み込み量。node artifacts/v24-illust/tools/shots.mjs
//   読み込み量 = 開いた直後（スクロールなし）に読んだ画像の合計。素材の絵（img/）と YouTube サムネを分けて数える
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve('artifacts');
const pats = [['v23/order-c', 'base'], ['v24-illust/a-kanban', 'A'], ['v24-illust/b-staff', 'B'], ['v24-illust/c-gallery', 'C'], ['v24-illust/d-hero1', 'D1'], ['v24-illust/d-hero2', 'D2'], ['v24-illust/e1-fuwari', 'E1'], ['v24-illust/e2-wanko', 'E2'], ['v24-illust/e3-yoru', 'E3'], ['v24-illust/f-wanko', 'F'], ['v24-illust/f2-wanko', 'F2'], ['v24-illust/f3-wanko', 'F3']];
const only = process.argv.slice(2); // 例：node …/shots.mjs E1 E2（指定したときは weight.json を書かない）
const outDir = path.resolve('artifacts/v24-illust/renders');
fs.mkdirSync(outDir, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const rows = [];
for (const [dir, tag] of pats) {
  if (only.length && !only.includes(tag)) continue;
  for (const W of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: W, height: W > 1000 ? 900 : 844 }, deviceScaleFactor: W > 1000 ? 1 : 2 });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const got = { art: 0, yt: 0, n: 0 };
    p.on('response', async (r) => {
      if (r.request().resourceType() !== 'image') return;
      const u = r.url();
      let len = 0;
      try { len = (await r.body()).length; } catch { len = +(r.headers()['content-length'] || 0); }
      if (u.includes('/img/')) got.art += len; else if (u.includes('ytimg')) got.yt += len;
      got.n++;
    });
    const url = pathToFileURL(path.join(root, dir, 'index.html')).href + '?intro=0';
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(800);
    rows.push({ tag, W, artKB: Math.round(got.art / 1024), ytKB: Math.round(got.yt / 1024), images: got.n });
    if (tag !== 'base') {
      const shot = async (name, sel, h) => {
        const y = await p.evaluate((s) => { const e = document.querySelector(s); return e ? Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY) - 40) : 0; }, sel);
        await p.evaluate((yy) => scrollTo(0, yy), y);
        await p.waitForTimeout(900);
        await p.screenshot({ path: path.join(outDir, `${tag}-${W}-${name}.jpg`), type: 'jpeg', quality: 74, clip: { x: 0, y, width: W, height: h }, fullPage: true });
      };
      // 開いた直後に見える範囲そのまま（ファーストビュー）
      await p.screenshot({ path: path.join(outDir, `${tag}-${W}-fv.jpg`), type: 'jpeg', quality: 78 });
      await shot('top', 'body', W > 1000 ? 900 : 1300);
      await p.evaluate(() => { location.hash = '#illust'; });
      await p.waitForTimeout(600);
      await shot('illust', '#illust', W > 1000 ? 1300 : 1700);
      await shot('profile', '#profile', W > 1000 ? 900 : 1200);
      if (tag === 'D1' || tag === 'D2') { await p.close(); continue; }
      if (tag[0] === 'E' || tag[0] === 'F') { await shot('pick', '#pick', W > 1000 ? 760 : 700); await shot('archive', '#archive', W > 1000 ? 900 : 1100); await shot('prow', '.cta-row', W > 1000 ? 520 : 620); await shot('contact', '#contact', W > 1000 ? 1100 : 1500); }
      if (tag === 'B') { await shot('pick', '#pick', W > 1000 ? 700 : 600); await shot('contact', '#contact', W > 1000 ? 1100 : 1300); }
    }
    await p.close();
  }
}
await b.close();
console.table(rows);
if (!only.length) fs.writeFileSync(path.join(outDir, 'weight.json'), JSON.stringify(rows, null, 1));
