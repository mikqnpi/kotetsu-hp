// F2 と F3 を同じ位置で並べた比較画像を作る。node artifacts/v24-illust/tools/f3-compare.mjs
//   出力 renders/F3-compare-<場所>.jpg（左から F2 1440・F3 1440・F2 390・F3 390）。場所は PICK UP・アーカイブ・こてつについて・フッター。動きは止めて撮る
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const places = [['pick', '#pick', 760], ['archive', '#archive', 1000], ['profile', '#profile', 1500], ['footer', 'footer', 700]];
const cols = [['f2-wanko', 'F2', 1440], ['f3-wanko', 'F3', 1440], ['f2-wanko', 'F2', 390], ['f3-wanko', 'F3', 390]];
const outDir = path.resolve('artifacts/v24-illust/renders');
const b = await chromium.launch({ channel: 'chrome' });
const shots = {};
for (const [dir, tag, W] of cols) {
  const p = await b.newPage({ viewport: { width: W, height: W > 1000 ? 900 : 844 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (const [name, sel, h] of places) {
    const y = await p.evaluate((s) => Math.max(0, Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY) - 30), sel);
    const max = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(800);
    const buf = await p.screenshot({ type: 'jpeg', quality: 88, clip: { x: 0, y, width: W, height: Math.min(h, max - y) }, fullPage: true }); // フッターはページの終わりで切る
    (shots[name] ||= []).push({ tag, W, src: 'data:image/jpeg;base64,' + buf.toString('base64') });
  }
  await p.close();
}
const sheet = await b.newPage({ viewport: { width: 2400, height: 900 } });
for (const [name] of places) {
  await sheet.setContent(`<body style="margin:0;padding:24px;display:flex;gap:24px;align-items:flex-start;background:#fff;font:700 22px/1.4 system-ui,sans-serif;color:#5a3a2c;width:max-content">${shots[name].map((s) => `<figure style="margin:0"><figcaption style="margin:0 0 8px">${s.tag}（${s.W}）</figcaption><img src="${s.src}" style="display:block;width:${s.W > 1000 ? 800 : 320}px;height:auto;border:1px solid #d9c7b4"></figure>`).join('')}</body>`);
  await sheet.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  const box = await sheet.evaluate(() => ({ width: document.body.scrollWidth, height: document.body.scrollHeight }));
  await sheet.screenshot({ path: path.join(outDir, `F3-compare-${name}.jpg`), type: 'jpeg', quality: 84, fullPage: true, clip: { x: 0, y: 0, ...box } });
  console.log('WROTE', `F3-compare-${name}.jpg`);
}
await b.close();
