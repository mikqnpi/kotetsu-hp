// 素材（../img/）の重さを、開いた直後と、一番下まで送った後で数える。node artifacts/v24-illust/tools/f5-weight.mjs [dir…]（省くと f4-wanko f5-wanko f5b-wanko）
//   読まれたファイルは、ページの要求（request）を聞いて数える。カーソルの PNG も入る。
//   開いた直後に、画面の外の絵（img）が 1 つも読まれていないこと（＝読まれた img は、どれも最初の画面に掛かっている）も見る。
//   動く絵（アニメーション WebP）は 1 つ 350KB まで。表情の差分は、押すまで読まれない。
import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['f4-wanko', 'f5-wanko', 'f5b-wanko'];
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const say = (ok, m) => { if (!ok) bad++; console.log(`  ${ok ? 'OK' : 'NG'} ${m}`); };
const kb = (set) => [...set].reduce((n, u) => n + fs.statSync(fileURLToPath(u)).size, 0) / 1024;
for (const dir of dirs) {
  console.log(`== ${dir}`);
  for (const [W, H, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
    const p = await ctx.newPage();
    const got = new Set();
    p.on('request', (r) => { const u = r.url().split('?')[0]; if (u.startsWith('file:') && /\/img\/[^/]+\.(webp|png)$/.test(u)) got.add(u); });
    await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
    await p.waitForTimeout(1200);
    const open = new Set(got);
    const off = await p.evaluate((h) => [...document.images].filter((i) => i.currentSrc && i.complete && i.naturalWidth && i.loading === 'lazy').filter((i) => { const q = i.getBoundingClientRect(); return q.bottom < -1200 || q.top > h + 1200 * 2.5 || q.width < 1; }).map((i) => i.currentSrc.split('/').pop()), H);
    const faces = await p.evaluate(() => [...document.querySelectorAll('.x5-face')].flatMap((x) => x.dataset.faces.split(',')).map((u) => u.split('/').pop()));
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += Math.round(H * 0.6)) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(350); }
    await p.waitForTimeout(800);
    const all = new Set(got);
    const anim = [...all].filter((u) => /\/a-[a-z]+-\d+\.webp$/.test(u)).map((u) => [u.split('/').pop(), fs.statSync(fileURLToPath(u)).size / 1024]);
    console.log(`  ${W}（DPR${dpr}）：開いた直後 ${open.size} 枚 ${kb(open).toFixed(0)}KB ／ 一番下まで ${all.size} 枚 ${kb(all).toFixed(0)}KB${anim.length ? ' ／ 動く絵 ' + anim.map((a) => `${a[0]} ${a[1].toFixed(0)}KB`).join('・') : ''}`);
    if (dir !== 'f4-wanko') {
      say(!off.length, `開いた直後、遠くの絵（画面から 1200px 以上先）は読まれていない ${off.slice(0, 4).join(' ')}`);
      say(![...open].some((u) => /\/a-[a-z]+-\d+\.webp$/.test(u)), '開いた直後、動く絵（アニメーション WebP）は読まれていない');
      say(!faces.some((f) => [...all].some((u) => u.endsWith('/' + f))), `表情の差分 ${faces.length} 枚は、押すまで読まれない`);
      say(anim.every((a) => a[1] <= 350), '動く絵は 1 つ 350KB まで');
    }
    await ctx.close();
  }
}
await b.close();
console.log(bad ? `NG ${bad} 件` : '重さ すべて OK');
process.exit(bad ? 1 : 0);
