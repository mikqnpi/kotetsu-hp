// Make small review copies of v20/v21 renders so a vision model never receives huge images.
//
// Why: the DSH pi-ai route rejects a request when the images in it exceed a 20 MB base64 bound
// ("pi-ai request images exceed the 20971520-byte base64 bound"). Full-size PNG renders are
// 0.3-1.4 MB each and DPR-2 / full-page captures are larger, so a review that opens 15-20 raw
// renders in one conversation fails every time. Review copies are JPEG, <= 1100 px wide,
// <= 1400 px tall per tile, quality 70 — typically 60-180 KB.
//
// Usage:
//   node tools/review-images.mjs                       # every design under artifacts/v21
//   node tools/review-images.mjs doghouse y2k          # chosen designs
//   node tools/review-images.mjs --root=artifacts/v20  # older round
// Output: <root>/<design>/review/<name>[-partN].jpg and a byte summary.
// Rule: open only files from review/ with an image viewer. Never open renders/*.png directly.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const argv = process.argv.slice(2);
const ROOT = (argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v21').slice(7);
const named = argv.filter(a => !a.startsWith('--'));
const ALL = fs.readdirSync(ROOT).filter(d => fs.existsSync(`${ROOT}/${d}/renders`)).sort();
const designs = named.length ? named : ALL;
const MAX_W = 1100, MAX_TILE_H = 1400, QUALITY = 70;
// Which renders are worth reviewing. Full-page captures are split into tiles.
const PICK = /^(1440|390)-(hero|activity|profile|footer|menu|full)\.(png|jpg)$|^(hover|menu)-.*\.png$|^pages\/(stream|song|voice|profile|works)-(1440|390)-(hero|full|menu)\.(png|jpg)$/;

const browser = await chromium.launch({channel: 'chrome'});
const page = await browser.newPage({deviceScaleFactor: 1});
let grand = 0;
for (const d of designs) {
  const src = `${ROOT}/${d}/renders`;
  if (!fs.existsSync(src)) { console.warn(`skip ${d}: no ${src}`); continue; }
  const out = `${ROOT}/${d}/review`;
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out, {recursive: true});
  let total = 0;
  const listing = [...fs.readdirSync(src), ...(fs.existsSync(src + '/pages') ? fs.readdirSync(src + '/pages').map(f => 'pages/' + f) : [])];
  for (const f of listing.filter(f => PICK.test(f)).sort()) {
    // A file:// host page is required; about:blank cannot load file:// images.
    const host = path.resolve(out, `_host_${process.pid}.html`);
    fs.writeFileSync(host, `<html><body style="margin:0;background:#fff"><img id="i" src="../renders/${f}" style="display:block"></body></html>`);
    await page.goto(pathToFileURL(host).href);
    await page.waitForFunction(() => document.getElementById('i').complete);
    const {w, h} = await page.evaluate(() => { const i = document.getElementById('i'); return {w: i.naturalWidth, h: i.naturalHeight}; });
    fs.rmSync(host);
    if (!w || !h) throw new Error(`could not load ${src}/${f}`);
    // 390-wide captures stay at their size; wide captures scale down to MAX_W.
    const scale = Math.min(1, MAX_W / w);
    const W = Math.round(w * scale), H = Math.round(h * scale);
    await page.evaluate(([W, H]) => { const i = document.getElementById('i'); i.style.width = W + 'px'; i.style.height = H + 'px'; }, [W, H]);
    await page.setViewportSize({width: W, height: Math.min(H, MAX_TILE_H)});
    const base = f.replace(/^pages\//, 'p-').replace(/\.(png|jpg)$/, '');
    const parts = Math.ceil(H / MAX_TILE_H);
    for (let k = 0; k < parts; k++) {
      const y = k * MAX_TILE_H, th = Math.min(MAX_TILE_H, H - y);
      const name = parts > 1 ? `${base}-part${k + 1}.jpg` : `${base}.jpg`;
      await page.screenshot({path: `${out}/${name}`, type: 'jpeg', quality: QUALITY, fullPage: true, clip: {x: 0, y, width: W, height: th}});
      const sz = fs.statSync(`${out}/${name}`).size; total += sz;
      console.log(`${d}/review/${name}  ${W}x${th}  ${(sz / 1024).toFixed(0)} KB  (source ${w}x${h})`);
    }
  }
  grand += total;
  console.log(`== ${d}: ${(total / 1024).toFixed(0)} KB total\n`);
}
// Cross-design contact sheets: one small JPEG per view, all designs side by side.
// <root>/_review/sheet-<view>.jpg  (e.g. sheet-390-hero.jpg). One image instead of five.
const SHEETS = ['390-hero', '390-activity', '390-profile', '390-menu'];
const sheetDir = `${ROOT}/_review`;
fs.mkdirSync(sheetDir, {recursive: true});
for (const v of SHEETS) {
  const imgs = designs.filter(d => fs.existsSync(`${ROOT}/${d}/review/${v}.jpg`));
  if (!imgs.length) continue;
  const host = path.resolve(sheetDir, `_host_${process.pid}.html`);
  fs.writeFileSync(host, `<html><body style="margin:0;display:flex;gap:8px;background:#777;width:max-content">${imgs.map(d => `<figure style="margin:0"><img src="../${d}/review/${v}.jpg" style="display:block;width:390px"><figcaption style="font:16px sans-serif;color:#fff;padding:2px 4px">${d}</figcaption></figure>`).join('')}</body></html>`);
  await page.setViewportSize({width: imgs.length * 398, height: 880});
  await page.goto(pathToFileURL(host).href);
  await page.waitForFunction(() => [...document.images].every(i => i.complete));
  const file = `${sheetDir}/sheet-${v}.jpg`;
  await page.screenshot({path: file, type: 'jpeg', quality: QUALITY, fullPage: true});
  fs.rmSync(host);
  console.log(`${file}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
await browser.close();
console.log(`ALL: ${(grand / 1024 / 1024).toFixed(2)} MB (base64 ≈ ${(grand * 4 / 3 / 1024 / 1024).toFixed(2)} MB; route bound 20 MB per request)`);
