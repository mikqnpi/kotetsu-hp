// F6（左）と F6b（右）の最初の画面を並べた比較画像を作る。repo の直下から：
//   node artifacts/v24-illust/tools/f6b-compare.mjs
//   出力 renders/fv1920/F6b-compare-<幅>.jpg と、F6b だけの F6b-<幅>.jpg（1920×1080・1440×900・390×844）。390 は DPR2 で撮る（スマホの実ピクセル）
//   等倍で見る用に、窓と看板だけの切り出しも並べる：renders/_s/F6b-crop-<幅>.png（左 F6・右 F6b）
//   動きは止める（reduced-motion）。オープニングは出さない（?intro=0）。条件は f6-shots.mjs と同じ
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve('artifacts/v24-illust');
const outDir = path.join(root, 'renders/fv1920'), sDir = path.join(root, 'renders/_s');
fs.mkdirSync(sDir, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const side = async (bufs, file, type) => { // 画像を横に並べて 1 枚にする
  const p = await b.newPage({ viewport: { width: 100, height: 100 } });
  await p.setContent(`<!doctype html><body style="margin:0;display:flex;gap:8px;align-items:flex-start;width:max-content;background:#fff">${bufs.map((x) => `<img src="data:image/png;base64,${x.toString('base64')}">`).join('')}</body>`);
  const box = await p.evaluate(() => { const r = document.body.getBoundingClientRect(); return [Math.ceil(r.width), Math.ceil(r.height)]; });
  await p.setViewportSize({ width: box[0], height: box[1] });
  await p.screenshot({ path: file, type, ...(type === 'jpeg' ? { quality: 86 } : {}) });
  await p.close();
};
let bad = 0;
for (const [W, H, dpr] of [[1920, 1080, 1], [1440, 900, 1], [390, 844, 2]]) {
  const fv = [], crop = [];
  for (const dir of ['f6-wanko', 'f6b-wanko']) {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(pathToFileURL(path.join(root, dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    fv.push(await p.screenshot({ type: 'png' }));
    // 窓と看板を含む範囲
    const r = await p.evaluate(() => { const a = document.querySelector('#top .s5-win').getBoundingClientRect(), s = document.querySelector('#top .s5-sign').getBoundingClientRect(); const x0 = Math.min(a.left, s.left) - 8, y0 = Math.min(a.top, s.top) - 8; return { x: Math.max(0, x0), y: Math.max(0, y0), width: Math.min(innerWidth, Math.max(a.right, s.right) + 8) - Math.max(0, x0), height: Math.max(a.bottom, s.bottom) + 8 - Math.max(0, y0) }; });
    crop.push(await p.screenshot({ type: 'png', clip: r }));
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, imgs: [...document.querySelectorAll('#top :is(.s6b-kit,.sg-cup img)')].map((i) => { const q = i.getBoundingClientRect(); return `${i.currentSrc.split('/').pop()} ${Math.round(q.width)}×${Math.round(q.height)}${i.complete && i.naturalWidth ? '' : ' 未読込'}`; }) }));
    console.log(`${dir} ${W}x${H}@${dpr}: scrollWidth ${m.sw}${m.sw > W ? ' NG' : ''} / JS エラー ${errs.length} / 素材の絵 ${m.imgs.join('、') || 'なし'}`);
    if (m.sw > W || errs.length || m.imgs.some((s) => s.includes('未読込')) || (dir === 'f6b-wanko' && m.imgs.length !== 2)) bad++; // F6b の素材の絵は 2 枚（窓の中の台所・看板のカップ）
    // F6b だけの画像（DPR1。ほかの案の fv1920/<案>-<幅>.jpg と同じ条件）
    if (dir === 'f6b-wanko') { if (dpr !== 1) { const q = await b.newPage({ viewport: { width: W, height: H } }); await q.emulateMedia({ reducedMotion: 'reduce' }); await q.goto(p.url(), { waitUntil: 'networkidle' }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(300); await q.screenshot({ path: path.join(outDir, `F6b-${W}.jpg`), type: 'jpeg', quality: 86 }); await q.close(); } else await p.screenshot({ path: path.join(outDir, `F6b-${W}.jpg`), type: 'jpeg', quality: 86 }); }
    await p.close();
  }
  await side(fv, path.join(outDir, `F6b-compare-${W}.jpg`), 'jpeg');
  await side(crop, path.join(sDir, `F6b-crop-${W}.png`), 'png');
}
await b.close();
console.log(bad ? `NG ${bad} 件` : 'F6b-compare OK');
process.exit(bad ? 1 : 0);
