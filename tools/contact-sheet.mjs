// Combine many images into one small JPEG for visual review (image-budget safe).
// Usage: node tools/contact-sheet.mjs <out.jpg> <tileWidth> <img...>
//   e.g. node tools/contact-sheet.mjs artifacts/x/sheet.jpg 360 a.png b.jpg c.jpg
// Tiles flow left to right, wrapping at 1600px. Each tile is labeled with its file name.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const [out, tw, ...imgs] = process.argv.slice(2);
if (!out || !tw || !imgs.length) { console.error('usage: contact-sheet.mjs <out.jpg> <tileWidth> <img...>'); process.exit(2); }
const W = Math.min(1600, imgs.length * (+tw + 8));
const dir = path.dirname(path.resolve(out));
fs.mkdirSync(dir, {recursive: true});
const host = path.join(dir, `_sheet_${process.pid}.html`);
const rel = f => path.relative(dir, path.resolve(f)).split(path.sep).join('/');
fs.writeFileSync(host, `<html><body style="margin:0;background:#666;width:${W}px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start">${imgs.map(f => `<figure style="margin:0;width:${tw}px"><img src="${rel(f)}" style="display:block;width:100%"><figcaption style="font:13px sans-serif;color:#fff;padding:2px 4px">${path.basename(f)}</figcaption></figure>`).join('')}</body></html>`);
const b = await chromium.launch({channel: 'chrome'});
const p = await b.newPage({viewport: {width: W, height: 600}});
await p.goto(pathToFileURL(host).href);
await p.waitForFunction(() => [...document.images].every(i => i.complete));
await p.screenshot({path: out, type: 'jpeg', quality: 70, fullPage: true});
await b.close();
fs.rmSync(host);
console.log(`${out}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
