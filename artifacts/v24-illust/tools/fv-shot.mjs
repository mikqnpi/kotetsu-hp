// 指定した案の最初の画面を撮る。node artifacts/v24-illust/tools/fv-shot.mjs <dir> <tag> [幅x高さ…]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [dir, tag, ...sizes] = process.argv.slice(2);
const list = sizes.length ? sizes : ['1920x1080', '1440x900', '390x844'];
const b = await chromium.launch({ channel: 'chrome' });
for (const s of list) {
  const [w, h] = s.split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 768 ? 2 : 1 });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve(`artifacts/v24-illust/${dir}/index.html`)).href + '?intro=0', { waitUntil: 'load', timeout: 60000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
  const f = path.resolve(`artifacts/v24-illust/renders/fv1920/${tag}-${w}.jpg`);
  await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); console.log(f); await p.close();
}
await b.close();
