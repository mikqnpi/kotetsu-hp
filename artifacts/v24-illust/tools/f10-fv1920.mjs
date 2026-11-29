// 10 案の最初の画面を 1920×1080 で撮る。node artifacts/v24-illust/tools/f10-fv1920.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ids = ['madobe', 'ichimai', 'menubook', 'zine', 'scrap', 'counter', 'tray', 'card', 'shimei', 'sanpo'];
const out = path.resolve('artifacts/v24-illust/renders/fv1920');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
for (const [i, id] of ids.entries()) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve(`artifacts/v24-illust/f10-${id}/index.html`)).href + '?intro=0', { waitUntil: 'load', timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  const f = path.join(out, `${String(i + 1).padStart(2, '0')}-${id}.jpg`);
  await p.screenshot({ path: f, type: 'jpeg', quality: 85 });
  console.log(f);
  await p.close();
}
await b.close();
