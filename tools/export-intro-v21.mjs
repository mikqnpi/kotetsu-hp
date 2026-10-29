// Frame strip of the v21 opening: loads ?intro=hold, pauses every animation and steps time.
// Usage: node tools/export-intro-v21.mjs [design ...]
// Output: artifacts/v21/<design>/renders/intro.jpg (8 frames, 4x2, each 480x300, labelled with ms)
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v21').slice(7);
const named = process.argv.slice(2).filter(a => !a.startsWith('--'));
const designs = named.length ? named : fs.readdirSync(ROOT).filter(d => fs.existsSync(`${ROOT}/${d}/index.html`));
const TIMES = [0, 300, 600, 900, 1250, 1600, 2000, 2400];
const b = await chromium.launch({channel: 'chrome'});
for (const d of designs) {
  const p = await b.newPage({viewport: {width: 1440, height: 900}});
  await p.goto(pathToFileURL(path.resolve(`${ROOT}/${d}/index.html`)).href + '?intro=hold');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.querySelectorAll('canvas[data-kv]')].every(c => c.classList.contains('kv-ready')), null, {timeout: 8000}).catch(() => {});
  const frames = [];
  for (const t of TIMES) {
    await p.evaluate(t => { for (const a of document.getAnimations()) { a.pause(); const delay = a.effect?.getTiming?.().delay || 0; a.currentTime = t; } }, t);
    await p.waitForTimeout(60);
    frames.push((await p.screenshot({type: 'jpeg', quality: 70})).toString('base64'));
  }
  await p.close();
  const sheet = await b.newPage({viewport: {width: 4 * 480 + 5 * 8, height: 2 * 300 + 3 * 8 + 2 * 24}});
  await sheet.setContent(`<body style="margin:0;padding:8px;background:#333;display:grid;grid-template-columns:repeat(4,480px);gap:8px;font:14px sans-serif;color:#fff">${frames.map((f, i) => `<figure style="margin:0"><img src="data:image/jpeg;base64,${f}" style="width:480px;height:300px;display:block"><figcaption>${TIMES[i]} ms</figcaption></figure>`).join('')}</body>`);
  fs.mkdirSync(`${ROOT}/${d}/renders`, {recursive: true});
  await sheet.screenshot({path: `${ROOT}/${d}/renders/intro.jpg`, type: 'jpeg', quality: 72, fullPage: true});
  await sheet.close();
  console.log(`${ROOT}/${d}/renders/intro.jpg ${(fs.statSync(`${ROOT}/${d}/renders/intro.jpg`).size / 1024).toFixed(0)} KB`);
}
await b.close();
