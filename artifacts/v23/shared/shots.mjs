// 目視用の縮小画像：node artifacts/v23/shared/shots.mjs <パターン> [幅=1440] [from=#pick] [高さ=2400] [hash]
//   → artifacts/v23/_review/<パターン>-<幅>-<n>.jpg（1440 は 0.5 倍、390 は 1 倍）
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const [pat, w = '1440', from = '#pick', maxH = '2400', hash = ''] = process.argv.slice(2);
const W = +w, scale = W >= 1000 ? 0.5 : 1;
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: scale });
await p.emulateMedia({ reducedMotion: 'reduce' });
await p.goto(pathToFileURL(path.resolve(`artifacts/v23/${pat}/index.html`)).href + '?intro=0' + hash);
await p.evaluate(() => document.fonts.ready);
const y0 = await p.evaluate((sel) => { const e = sel === 'top' ? document.body : document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : 0; }, from);
// lazy 画像を読ませる
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = y0; y < Math.min(H, y0 + +maxH); y += 700) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(250); }
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(1200);
fs.mkdirSync('artifacts/v23/_review', { recursive: true });
const out = [];
const sliceH = W >= 1000 ? 1600 : 1400;
for (let y = y0, i = 0; y < Math.min(H, y0 + +maxH); y += sliceH, i++) {
  const f = `artifacts/v23/_review/${pat}-${W}-${i}.jpg`;
  await p.screenshot({ path: f, type: 'jpeg', quality: 72, fullPage: true, clip: { x: 0, y, width: W, height: Math.min(sliceH, H - y) } });
  out.push(f);
}
console.log('height', H, 'from', y0, out.join(' '));
await b.close();
