// オープニングを、時刻を指定してコマ撮りする（動きを止めて currentTime を入れる）。node artifacts/v24-illust/tools/f5-intro.mjs [幅…] [--dir f5-wanko --tag F5] [--max 2500] [--free]
//   --free：店先に合わせない独立したオープニング（採用 2 案の op-f7b.mjs・op-omukae3.mjs）。最後のコマと店先の差は見ず、閉じること（intro-on が外れる）と長さの上限（--max）だけを見る。コマは 0〜上限を 9 等分。
//   F5 の既定（上限 2500ms・最後のコマ＝店先）は変えない。
//   出力 renders/_s/<tag>-<幅>-op-N.png。あわせて (1) intro-on が外れるまでの実時間 (2) 最後のコマ（幕が上がりきった所）と ?intro=0 の店先の画素の差 を出す。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import zlib from 'node:zlib';
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const Ws = args.filter((a, i) => /^\d+$/.test(a) && (!String(args[i - 1]).startsWith('--') || args[i - 1] === '--free')).map(Number);
const dir = opt('dir', 'f5-wanko'), tag = opt('tag', 'F5');
const maxLen = Number(opt('max', 2500)), free = args.includes('--free');
const out = path.resolve('artifacts/v24-illust/renders/_s');
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href;
function png(buf) { let o = 8, w = 0, h = 0, ct = 0; const idat = []; while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len); if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d); o += 12 + len; } const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp, px = Buffer.alloc(h * st); for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], s = y * (st + 1) + 1, t = y * st; for (let x = 0; x < st; x++) { const a = x >= bpp ? px[t + x - bpp] : 0, b = y ? px[t - st + x] : 0, c = x >= bpp && y ? px[t - st + x - bpp] : 0; let v = raw[s + x]; if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[t + x] = v & 255; } } return { w, h, bpp, px }; }
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const W of Ws.length ? Ws : [1440, 390]) {
  const H = W > 1000 ? 900 : 844;
  // (1) 実時間
  const t = await b.newPage({ viewport: { width: W, height: H } });
  await t.goto(url, { waitUntil: 'load' });
  // 動きの長さ（全 animation の終わりの最大）と、実際に intro-on が外れるまで（読み込みの時間を含む）
  const len = await t.evaluate(() => Math.max(0, ...document.getElementById('intro').getAnimations({ subtree: true }).map((a) => a.effect.getComputedTiming().endTime)));
  const ms = await t.evaluate(() => new Promise((res) => { if (!document.documentElement.classList.contains('intro-on')) return res(-1); const id = setInterval(() => { if (!document.documentElement.classList.contains('intro-on')) { clearInterval(id); res(Math.round(performance.now())); } }, 10); }));
  await t.close();
  // (2) コマ撮り
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto(url, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { for (const a of document.getElementById('intro').getAnimations({ subtree: true })) a.pause(); const s = document.getElementById('intro-skip'); if (s) s.style.visibility = 'hidden'; });
  const at = free ? Array.from({ length: 9 }, (_, i) => Math.round((maxLen - 100) * i / 8)) : [0, 500, 900, 1150, 1450, 1700, 1900, 2100, 2290];
  let last;
  for (let i = 0; i < at.length; i++) {
    await p.evaluate((ms) => { for (const a of document.getElementById('intro').getAnimations({ subtree: true })) a.currentTime = ms; }, at[i]);
    await p.waitForTimeout(i === at.length - 1 ? 3000 : 120);
    last = await p.screenshot({ path: path.join(out, `${tag}-${W}-op-${i + 1}.png`) });
  }
  await p.close();
  if (free) {
    const ok = ms > 0 && len <= maxLen;
    if (!ok) bad++;
    console.log(`${ok ? 'OK' : 'NG'} ${tag} ${W}: 動きの長さ ${len}ms（上限 ${maxLen}）、読み込みから intro-on が外れるまで ${ms}ms（店先との一致は見ない）`);
    continue;
  }
  const q = await b.newPage({ viewport: { width: W, height: H } });
  await q.goto(url + '?intro=0', { waitUntil: 'load' });
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(3000); // 店先の読み込み時の動き（ランプのゆれ）が止まってから比べる
  const A = png(last), B = png(await q.screenshot({ path: path.join(out, `${tag}-${W}-op-shop.png`) }));
  let diff = 0; for (let i = 0; i < A.px.length; i += A.bpp) if (Math.abs(A.px[i] - B.px[i]) + Math.abs(A.px[i + 1] - B.px[i + 1]) + Math.abs(A.px[i + 2] - B.px[i + 2]) > 24) diff++;
  await q.close();
  // 差が 0 にならない所：ひさしの波のふち（写しと本物の半透明の縁が重なる 1px）と、窓のランプ（読み込み時のゆれの止まり方）。画面の 0.5% までを同じとみなし、数はそのまま出す
  const ok = ms > 0 && len <= 2500 && diff <= W * H * 0.005;
  if (!ok) bad++;
  console.log(`${ok ? 'OK' : 'NG'} ${tag} ${W}: 動きの長さ ${len}ms（上限 2500）、読み込みから intro-on が外れるまで ${ms}ms、最後のコマと店先の差 ${diff} 画素（画面の ${(diff / (W * H) * 100).toFixed(2)}%）`);
}
await b.close();
process.exit(bad ? 1 : 0);
