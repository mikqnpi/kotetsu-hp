// Export every page of every pattern as sequential JPG slices + a viewer (pages.html).
//   renders/pages/<pattern>/pc-01.jpg ... (1440 x 1000 slices)   sp-01.jpg ... (390 x 1400 slices)
// Usage: node tools/export-pages.mjs [pattern-folder ...]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html'))).map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
const SLICE = { pc: 1000, sp: 1400 };
const manifest = fs.existsSync('renders/pages/manifest.json') ? JSON.parse(fs.readFileSync('renders/pages/manifest.json', 'utf8')) : {};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const name of selected) {
    if (!all.includes(name)) throw Error(`Unknown pattern: ${name}`);
    const parent = path.resolve('renders/pages'), dir = path.resolve(parent, name);
    if (path.dirname(dir) !== parent) throw Error(`Unexpected generated-page target: ${dir}`);
    console.log('REFRESH generated slices only:', dir);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    manifest[name] = {};
    for (const [fmt, width] of [['pc', 1440], ['sp', 390]]) {
      const page = await browser.newPage({ viewport: { width, height: SLICE[fmt] }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
      await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle', timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}' });
      await page.waitForTimeout(300);
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      let n = 0;
      for (let y = 0; y < h; y += SLICE[fmt]) {
        n++;
        // Capture real scrolled viewports, so fixed side art and sky state remain visible.
        const sliceHeight=Math.min(SLICE[fmt],h-y);
        await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        const actualY=await page.evaluate(()=>scrollY);
        await page.screenshot({path:`${dir}/${fmt}-${String(n).padStart(2,'0')}.jpg`,type:'jpeg',quality:84,clip:{x:0,y:Math.max(0,y-actualY),width,height:sliceHeight}});
      }
      manifest[name][fmt] = { slices: n, height: h };
      console.log(`PASS ${name}/${fmt}: ${n} slices (${width}x${h})`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
fs.writeFileSync('renders/pages/manifest.json', JSON.stringify(manifest, null, 2));

// ---- viewer ----
const titles = {
  '01-paint-art': ['01 パール・デスクトップ', ''],
  '02-kennel-room': ['02 ワイン・ナイトプレイヤー', ''],
  '03-walk-stamp': ['03 キャンディ・シェル', ''],
  '04-ohayo-oyasumi': ['04 ホロ・ディスク', ''],
  '05-wantomo-zine': ['05 クローム・ビルボード', ''],
};
const names = Object.keys(manifest).sort();
const nav = names.map((n) => `<a href="#${n}">${(titles[n] || [n])[0]}</a>`).join('');
const sec = names.map((n) => {
  const m = manifest[n];
  const pc = Array.from({ length: m.pc.slices }, (_, i) => `<img loading="lazy" src="${n}/pc-${String(i + 1).padStart(2, '0')}.jpg" alt="${n} PC ${i + 1}/${m.pc.slices}">`).join('');
  const sp = Array.from({ length: m.sp.slices }, (_, i) => `<img loading="lazy" src="${n}/sp-${String(i + 1).padStart(2, '0')}.jpg" alt="${n} SP ${i + 1}/${m.sp.slices}">`).join('');
  const [t, j] = titles[n] || [n, ''];
  return `<section id="${n}"><h2>${t}<small>${j}</small></h2>
<div class="tabs"><a href="#${n}-pc">PC 全ページ（${m.pc.slices}枚）</a><a href="#${n}-sp">スマホ 全ページ（${m.sp.slices}枚）</a><a href="../../patterns/${n}/index.html">HTMLで動かす →</a><a href="../${n}-intro.jpg">オープニング</a></div>
<h3 id="${n}-pc">PC（1440px）— 上から順に</h3><div class="pc">${pc}</div>
<h3 id="${n}-sp">スマホ（390px）— 左から順に、上から下へ</h3><div class="sp">${sp}</div></section>`;
}).join('\n');
fs.writeFileSync('renders/pages/index.html', `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>こてつ 全ページ画像ビューア</title>
<style>body{margin:0;background:#2b2326;color:#fff;font:14px/1.7 system-ui,'Hiragino Sans','Yu Gothic',sans-serif}
header{position:sticky;top:0;z-index:5;background:#1d1719;padding:10px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
header b{font-size:15px}header a{color:#ffd4dc;text-decoration:none;border:1px solid #5a4a4f;border-radius:999px;padding:4px 14px}
section{padding:32px 20px 60px;border-bottom:1px solid #4a3d41}
h2{margin:0 0 6px;font-size:24px}h2 small{font-size:14px;color:#c9b3b9;margin-left:12px}
h3{margin:36px 0 12px;font-size:15px;color:#ffd4dc}
.tabs{display:flex;gap:10px;flex-wrap:wrap}.tabs a{color:#fff;background:#4a3d41;border-radius:999px;padding:5px 14px;text-decoration:none}
.pc{max-width:1440px;margin:0 auto}.pc img{display:block;width:100%;height:auto}
.sp{display:flex;gap:14px;align-items:flex-start;overflow-x:auto;padding-bottom:14px}.sp img{display:block;width:390px;flex:none}
</style></head><body><header><b>こてつ 全ページ画像（v13）</b>${nav}<a href="../../side-by-side.html">← 比較一覧</a></header>${sec}</body></html>`);
console.log('PASS renders/pages/index.html');
