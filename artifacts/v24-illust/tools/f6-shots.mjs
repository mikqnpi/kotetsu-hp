// 最初の画面を 7 つの幅で撮る（F6 の視覚チェック用）。repo の直下から：
//   node artifacts/v24-illust/tools/f6-shots.mjs [--dir f6-wanko --tag F6] [--sel '#profile' …] [--only 1440x900,390x844]
//   出力 renders/_s/<tag>-fv-<幅>x<高さ>.jpg。--sel を渡すと、その要素を画面の上に合わせた 1 画面ぶんも撮る（<tag>-<id>-<幅>.jpg）
//   動きは止める（reduced-motion）。オープニングは出さない（?intro=0）
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const dir = opt('dir', 'f6-wanko'), tag = opt('tag', 'F6');
const sels = args.flatMap((a, i) => (args[i - 1] === '--sel' ? [a] : []));
const ALL = [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [768, 1024], [390, 844], [320, 568]];
const only = opt('only', '');
const VPS = only ? only.split(',').map((s) => s.split('x').map(Number)) : ALL;
const sDir = path.resolve('artifacts/v24-illust/renders/_s');
fs.mkdirSync(sDir, { recursive: true });
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href;
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const [W, H] of VPS) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(sDir, `${tag}-fv-${W}x${H}.jpg`), type: 'jpeg', quality: 82 });
  const m = await p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { sw: document.documentElement.scrollWidth, top: r('#top'), pick: r('#pick'), ribbon: r('#top .ribbon'), board: r('#top .board') };
  });
  console.log(`${tag} ${W}x${H}: scrollWidth ${m.sw}${m.sw > W ? ' NG' : ''} / #top 下端 ${m.top && m.top[3]} / ボタン下端 ${m.ribbon && m.ribbon[3]} / 黒板 ${m.board && m.board.join(',')} / JS エラー ${errs.length}${errs.length ? ' ' + errs[0] : ''}`);
  if (m.sw > W || errs.length) bad++;
  for (const s of sels) {
    const ok = await p.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); return true; }, s);
    if (!ok) { console.log('  ない: ' + s); bad++; continue; }
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(sDir, `${tag}-${s.replace(/[^a-z0-9]+/gi, '')}-${W}.jpg`), type: 'jpeg', quality: 82 });
  }
  await p.close();
}
await b.close();
process.exit(bad ? 1 : 0);
