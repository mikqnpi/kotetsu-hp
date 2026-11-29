// F の確認用：6 幅 × 7 か所を撮り、各幅の横スクロールも測る。node artifacts/v24-illust/tools/f-shots.mjs [幅…] [--dir e2-wanko --tag E2] [--only fv,pick] [--dpr 2] [--motion]
//   出力 renders/<tag>-w<幅>-<場所>.jpg。動きは止めて撮る（--motion で止めない）
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const widths = args.filter((a, i) => /^\d+$/.test(a) && !String(args[i - 1]).startsWith('--')).map(Number);
const Ws = widths.length ? widths : [320, 390, 768, 1024, 1280, 1440];
const dir = opt('dir', 'f-wanko'), tag = opt('tag', 'F'), only = opt('only', '').split(',').filter(Boolean), dpr = +opt('dpr', 1);
const places = [['fv', 'body', 0], ['pick', '#pick', 760], ['archive', '#archive', 1000], ['illust', '#illust', 1300], ['profile', '#profile', 1500], ['contact', '#contact', 1100], ['footer', 'footer', 900]];
const outDir = path.resolve('artifacts/v24-illust/renders');
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const W of Ws) {
  const H = W > 1000 ? 900 : W > 700 ? 1024 : 844;
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  if (!args.includes('--motion')) await p.emulateMedia({ reducedMotion: 'reduce' });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  for (const [name, sel, h] of places) {
    if (only.length && !only.includes(name)) continue;
    if (name === 'illust') { await p.evaluate(() => { location.hash = '#illust'; }); await p.waitForTimeout(500); }
    if (name === 'fv') { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await p.screenshot({ path: path.join(outDir, `${tag}-w${W}-fv.jpg`), type: 'jpeg', quality: 80 }); continue; }
    const y = await p.evaluate((s) => Math.max(0, Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY) - 30), sel);
    const max = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(outDir, `${tag}-w${W}-${name}.jpg`), type: 'jpeg', quality: 76, clip: { x: 0, y, width: W, height: Math.min(h, max - y) }, fullPage: true });
  }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(`${tag} ${W}: scrollWidth ${sw}/${W}${sw > W ? ' NG 横スクロール' : ''}, JS エラー ${errs.length}`);
  if (sw > W || errs.length) bad++;
  await p.close();
}
await b.close();
process.exit(bad ? 1 : 0);
