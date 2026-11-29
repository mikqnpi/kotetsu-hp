// 全ページを 1 枚に撮る（通しで見るため）。node artifacts/v24-illust/tools/f5-full.mjs [幅…] [--dir f5-wanko --tag F5] [--intro] [--slices]
//   出力 renders/<tag>-full-<幅>.png（等倍。縮小と結合は tools/f5-sheet.py）
//   --slices … 画面 1 枚ぶんずつ renders/_s/<tag>-<幅>-NN.jpg にも切って出す（等倍で見るため）
//   --intro  … オープニングを 8 コマ撮る（renders/_s/<tag>-<幅>-intro-N.jpg）。動きは止めない
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const has = (k) => args.includes('--' + k);
const Ws = args.filter((a, i) => /^\d+$/.test(a) && !String(args[i - 1]).startsWith('--')).map(Number);
const dir = opt('dir', 'f5-wanko'), tag = opt('tag', 'F5');
const outDir = path.resolve('artifacts/v24-illust/renders');
const sDir = path.join(outDir, '_s');
fs.mkdirSync(sDir, { recursive: true });
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href;
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const W of Ws.length ? Ws : [1440, 390]) {
  const H = W > 1000 ? 900 : W > 700 ? 1024 : 844;
  if (!has('intro-only')) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(url + '?intro=0', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // lazy の絵を読ませる：下まで送ってから戻る
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += H) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(120); }
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(outDir, `${tag}-full-${W}.png`), fullPage: true });
    if (has('slices')) {
      const h2 = await p.evaluate(() => document.documentElement.scrollHeight);
      let n = 0;
      for (let y = 0; y < h2; y += H) { n++; await p.screenshot({ path: path.join(sDir, `${tag}-${W}-${String(n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80, fullPage: true, clip: { x: 0, y, width: W, height: Math.min(H, h2 - y) } }); }
    }
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    console.log(`${tag} ${W}: 高さ ${total}, scrollWidth ${sw}/${W}${sw > W ? ' NG 横スクロール' : ''}, JS エラー ${errs.length}${errs.length ? ' ' + errs[0] : ''}`);
    if (sw > W || errs.length) bad++;
    await p.close();
  }
  if (has('intro') || has('intro-only')) {
    const q = await b.newPage({ viewport: { width: W, height: H } });
    await q.goto(url, { waitUntil: 'commit' });
    const t0 = Date.now();
    const at = [150, 500, 850, 1200, 1550, 1900, 2250, 2700, 3300];
    for (let i = 0; i < at.length; i++) {
      const wait = at[i] - (Date.now() - t0);
      if (wait > 0) await q.waitForTimeout(wait);
      await q.screenshot({ path: path.join(sDir, `${tag}-${W}-intro-${i + 1}.jpg`), type: 'jpeg', quality: 80 });
    }
    console.log(`${tag} ${W}: intro ${at.length} コマ（最後 ${Date.now() - t0}ms）`);
    await q.close();
  }
}
await b.close();
process.exit(bad ? 1 : 0);
