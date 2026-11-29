// F4 の確認用：9 場面を、指定した幅で撮る。node artifacts/v24-illust/tools/f4-scenes.mjs [幅…] [--dir f4-wanko --tag F4] [--only fv,pick] [--out renders]
//   場面：1 menu（メニューを開いた所）／2 fv（店先）／3 pick／4 archive・search・empty／5 illust・lightbox／6 profile-a・profile-b（長いので 2 つに分ける）／
//         7 contact／8 footer／9 intro-1〜3（シャッター演出の初め・途中・店先に替わる所。ここだけ動きを止めない）
//   出力 <out>/<tag>-s<幅>-<場面>.jpg。各幅の横スクロールと JS エラーも数える（あれば exit 1）
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const Ws = args.filter((a, i) => /^\d+$/.test(a) && !String(args[i - 1]).startsWith('--')).map(Number);
const dir = opt('dir', 'f4-wanko'), tag = opt('tag', 'F4'), only = opt('only', '').split(',').filter(Boolean);
const outDir = path.resolve(opt('out', 'artifacts/v24-illust/renders'));
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href;
const want = (n) => !only.length || only.some((o) => n === o || n.startsWith(o + '-'));
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const W of Ws.length ? Ws : [320, 390, 768, 1024, 1280, 1440]) {
  const H = W > 1000 ? 900 : W > 700 ? 1024 : 844;
  const shot = (p, name, clip) => p.screenshot({ path: path.join(outDir, `${tag}-s${W}-${name}.jpg`), type: 'jpeg', quality: 78, ...(clip ? { clip, fullPage: true } : {}) });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const top = (sel) => p.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), sel);
  const sec = async (name, sel, maxH, from = 0) => {
    if (!want(name)) return;
    const r = await p.evaluate((s) => { const e = document.querySelector(s).getBoundingClientRect(); return { y: Math.round(e.top + scrollY), h: Math.round(e.height) }; }, sel);
    const y = Math.max(0, r.y - 24 + from), h = Math.min(maxH, r.h + 48 - from);
    if (h < 40) return;
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(500);
    await shot(p, name, { x: 0, y, width: W, height: h });
  };
  if (want('fv')) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await shot(p, 'fv'); }
  if (want('fv2') && W < 700) { await p.evaluate((h) => scrollTo(0, h - 80), H); await p.waitForTimeout(300); await shot(p, 'fv2'); }
  await sec('pick', '#pick', 900);
  await sec('archive', '#archive', W < 700 ? 1500 : 1150);
  await sec('profile-a', '#profile', 1400);
  await sec('profile-b', '#profile', 1500, 1376);
  await sec('profile-c', '#profile', 1500, 2852);
  await sec('contact', '#contact', 900);
  await sec('footer', 'footer', 900);
  if (want('illust')) { await p.evaluate(() => { location.hash = '#illust'; }); await p.waitForTimeout(600); await sec('illust', '#illust', W < 700 ? 1500 : 1200); }
  if (want('lightbox')) {
    await p.evaluate(() => { location.hash = '#illust'; }); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('#illust .gw-b, #illust [data-lb], #illust button').click());
    await p.waitForTimeout(700); await shot(p, 'lightbox');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  }
  if (want('search')) {
    await p.evaluate(() => { location.hash = '#music'; }); await p.fill('#oc-q', 'pr'); await p.waitForTimeout(400);
    const y = (await top('#archive')) - 24; await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(300);
    await shot(p, 'search', { x: 0, y, width: W, height: W < 700 ? 1300 : 1000 });
  }
  if (want('empty')) {
    await p.fill('#oc-q', 'zzzz'); await p.waitForTimeout(400);
    const y = (await top('#archive')) - 24; await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(300);
    await shot(p, 'empty', { x: 0, y, width: W, height: 760 });
    await p.fill('#oc-q', ''); await p.waitForTimeout(300);
  }
  if (want('menu')) { await p.evaluate(() => scrollTo(0, 0)); await p.click('#menu-trigger'); await p.waitForTimeout(600); await shot(p, 'menu'); await p.keyboard.press('Escape'); }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(`${tag} ${W}: scrollWidth ${sw}/${W}${sw > W ? ' NG 横スクロール' : ''}, JS エラー ${errs.length}`);
  if (sw > W || errs.length) bad++;
  await p.close();
  if (want('intro')) {
    // シャッター演出は動きを止めずに撮る（?intro=0 を付けない）
    const q = await b.newPage({ viewport: { width: W, height: H } });
    await q.goto(url, { waitUntil: 'commit' });
    for (const [i, ms] of [[1, 900], [2, 1500], [3, 1500], [4, 2200]]) { await q.waitForTimeout(ms); await shot(q, 'intro-' + i); }
    await q.close();
  }
}
await b.close();
process.exit(bad ? 1 : 0);
