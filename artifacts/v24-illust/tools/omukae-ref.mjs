// 参考サイト（yejji.net のトップ）の最初の画面を、時間をおいて数枚撮る。考え方を見るためだけ（絵・コードは写さない）。node artifacts/v24-illust/tools/omukae-ref.mjs
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';
const out = path.resolve('artifacts/v24-illust/renders/_s');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
for (const [W, H] of [[1920, 1080], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto('https://yejji.net/', { waitUntil: 'load', timeout: 60000 }).catch((e) => console.log('goto', e.message));
  for (const [i, wait] of [6000, 2000, 2000].entries()) { await p.waitForTimeout(wait); await p.screenshot({ path: path.join(out, `ref-yejji-${W}-${i + 1}.jpg`), type: 'jpeg', quality: 70 }); }
  if (W > 1000) { await p.mouse.move(300, 300); await p.waitForTimeout(900); await p.screenshot({ path: path.join(out, `ref-yejji-${W}-mL.jpg`), type: 'jpeg', quality: 70 }); await p.mouse.move(1600, 800); await p.waitForTimeout(900); await p.screenshot({ path: path.join(out, `ref-yejji-${W}-mR.jpg`), type: 'jpeg', quality: 70 }); }
  // 動いている物（animation・transform の付いた大きな要素）の一覧
  console.log(W, JSON.stringify(await p.evaluate(() => { const an = document.getAnimations().slice(0, 40).map((a) => { const t = a.effect && a.effect.target, tm = a.effect && a.effect.getComputedTiming(); return [t && (t.tagName + '.' + String(t.className).slice(0, 40)), a.animationName || '', tm && tm.duration, tm && tm.iterations]; }); const big = [...document.querySelectorAll('img,canvas,video,picture')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 200 && r.top < innerHeight; }).slice(0, 12).map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.tagName, String(e.className).slice(0, 30), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), c.transform.slice(0, 40), c.filter.slice(0, 30), c.zIndex]; }); return { an, big }; })).slice(0, 3500));
  await p.close();
}
await b.close();
