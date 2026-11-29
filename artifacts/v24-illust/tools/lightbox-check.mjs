import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const b = await chromium.launch({ channel: 'chrome' });
// 石垣並べと拡大表示のある案をすべて確かめる（引数で絞れる：node …/lightbox-check.mjs e1-fuwari）
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['c-gallery', 'e1-fuwari', 'e2-wanko', 'e3-yoru', 'f-wanko', 'f2-wanko', 'f3-wanko', 'f4-wanko'];
for (const dir of dirs) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const got = [];
  p.on('response', r => { if (r.url().includes('/img/')) got.push(r.url().split('/img/')[1]); });
  await p.goto(pathToFileURL(`E:/AI2/Github/kotetsu-hp/artifacts/v24-illust/${dir}/index.html`).href + '?intro=0#illust', { waitUntil: 'networkidle' });
  const n0 = got.length;
  for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(300); }
  await p.evaluate(() => document.querySelector('#illust').scrollIntoView());
  for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 400); await p.waitForTimeout(400); }
  const st = await p.$$eval('.gw-b img', a => a.map(i => [i.complete && i.naturalWidth > 0, i.classList.contains('is-in'), i.currentSrc.split('/img/')[1]]));
  console.log(dir, 'loaded before scroll', n0, 'tiles', JSON.stringify(st));
  const before = got.length;
  await p.click('.gw-b >> nth=0');
  await p.waitForTimeout(1200);
  console.log('dialog open', await p.$eval('.lb', d => d.open), 'new requests', got.slice(before));
  await p.close();
}
await b.close();
