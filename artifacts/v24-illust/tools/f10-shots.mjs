// 4 場面（最初の画面・店先・こてつについて・お仕事のご依頼）を撮り、高さと軽さを出す。node artifacts/v24-illust/tools/f10-shots.mjs <dir> [幅…] [--y 600,1400] [--out <フォルダー>]
//   画像：<out>/<dir>-<幅>-fv.jpg（最初の画面）・-top.jpg・-profile.jpg・-contact.jpg・-y<位置>.jpg。out の既定は renders/_s
//   数字：各場面の高さ（F5 の同じ場面と比べる）、最初の画面に入る素材の絵の KB、下まで見たときに読んだ素材の絵の KB、横スクロールの有無
import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const dir = args[0];
const Ws = args.slice(1).filter((a, i, all) => /^\d+$/.test(a) && !String(all[i - 1]).startsWith('--')).map(Number);
const ys = opt('y', '').split(',').filter(Boolean).map(Number);
const out = path.resolve(opt('out', 'artifacts/v24-illust/renders/_s'));
if (!dir) { console.error('usage: f10-shots.mjs <dir> [幅…] [--y 600,1400] [--out dir]'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0';
const b = await chromium.launch({ channel: 'chrome' });
for (const W of Ws.length ? Ws : [1440, 390]) {
  const H = W > 1000 ? 900 : 844;
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  const fv = await p.evaluate((h) => [...new Set([...document.images].filter((i) => { const q = i.getBoundingClientRect(); return q.width > 1 && q.bottom > 0 && q.top < h && i.currentSrc && !i.closest('#intro,[hidden]'); }).map((i) => i.currentSrc))], H);
  const kb = (list) => Math.round(list.filter((s) => s.startsWith('file:')).reduce((n, s) => n + fs.statSync(fileURLToPath(s)).size, 0) / 1024);
  await p.screenshot({ path: path.join(out, `${dir}-${W}-fv.jpg`), type: 'jpeg', quality: 82 });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 500) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(140); }
  await p.waitForTimeout(900);
  const all = await p.evaluate(() => [...new Set([...document.images].filter((i) => i.currentSrc && i.complete && i.naturalWidth).map((i) => i.currentSrc).concat(performance.getEntriesByType('resource').map((r) => r.name)))].filter((s) => /\/img\//.test(s)));
  // 節ごとの「中身の左端・右端」（字と押せる物の外周。全幅の飾りは入らない）。どの節も同じ幅にそろっているかを見る
  const axis = await p.evaluate(() => ['top', 'pick', 'archive', 'profile', 'contact'].map((id) => { let l = 1e9, r = -1e9; for (const e of document.querySelectorAll(`#${id} *`)) { if (e.closest('svg,[aria-hidden="true"],[hidden]')) continue; const isText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()), isCtl = e.matches('a[href],button,input'); if (!isText && !isCtl) continue; const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || q.right < 0 || q.left > innerWidth) continue; l = Math.min(l, q.left); r = Math.max(r, q.right); } return `${id} ${Math.round(l)}〜${Math.round(r)}`; }).join('／'));
  console.log(`${dir} ${W}: 中身の左端〜右端 ${axis}（画面 ${W}）`);
  const m = await p.evaluate(() => { const h = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().height) : null; }; return { top: h('#top'), profile: h('#profile'), contact: h('#contact'), sw: document.documentElement.scrollWidth, iw: innerWidth, page: document.documentElement.scrollHeight }; });
  for (const id of ['top', 'profile', 'contact']) { const e = await p.$('#' + id); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await e.screenshot({ path: path.join(out, `${dir}-${W}-${id}.jpg`), type: 'jpeg', quality: 80 }); }
  for (const y of ys) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, `${dir}-${W}-y${y}.jpg`), type: 'jpeg', quality: 82 }); }
  console.log(`${dir} ${W}: 高さ 店先 ${m.top}・こてつについて ${m.profile}・お仕事のご依頼 ${m.contact}（3 つの合計 ${m.top + m.profile + m.contact}）／ページ全体 ${m.page}／最初の画面の素材の絵 ${fv.filter((s) => s.startsWith('file:')).length} 枚 ${kb(fv)}KB／下まで見て読んだ素材の絵 ${all.length} 枚 ${kb(all)}KB／横スクロール ${m.sw > m.iw ? 'あり ' + m.sw : 'なし'}／JS エラー ${errs.length}`);
  await p.close();
}
await b.close();
