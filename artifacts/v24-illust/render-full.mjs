// 公開サイトの「全ページ」用の画像：node artifacts/v24-illust/render-full.mjs
//   → artifacts/v24-illust/<案>/renders/1440-full.jpg・390-full.jpg（絵を読み込んでから撮る）、intro.jpg（オープニングの途中の 1 枚）
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const PATS = ['f7b-wanko', 'f10-omukae3'];
const b = await chromium.launch({ channel: 'chrome' });
try {
for (const key of PATS) {
  const dir = path.join(here, key, 'renders');
  const url = pathToFileURL(path.join(here, key, 'index.html')).href;
  fs.mkdirSync(dir, { recursive: true });
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(url + '?intro=0');
    await p.evaluate(() => document.fonts.ready);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 600) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); }
    await p.evaluate(async () => {
      const im = [...document.images].filter((i) => i.checkVisibility());
      await Promise.all(im.map((i) => (i.complete ? 0 : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); setTimeout(r, 8000); }))));
    });
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(dir, `${w}-full.jpg`), type: 'jpeg', quality: 68, fullPage: true });
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(url);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(dir, 'intro.jpg'), type: 'jpeg', quality: 72 });
  await p.close();
  console.log('rendered', key, fs.readdirSync(dir).map((f) => `${f} ${Math.round(fs.statSync(path.join(dir, f)).size / 1024)}KB`).join(', '));
}
} finally { await b.close(); }
