// E1〜E3 の機械チェック。node artifacts/v24-illust/tools/e-check.mjs
//   1) 390 幅の横スクロール、h1 の数、eager の枚数、散らしの絵の alt / aria-hidden、JS エラー
//   2) 文字のコントラスト（地の色が計算できる所だけ＝絵や SVG の上の文字は測れないので目で見る。初期表示と検索 0 件の表示。A 看板娘に無い不足だけを出す）と、44px 未満の押せる所（同じく A との差）
//   3) 動き：マウスで出る・消える／reduced-motion で出ない／タッチ（hasTouch・isMobile）で出ない
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve('artifacts/v24-illust');
// 引数で対象を渡せる（node tools/e-check.mjs f5-wanko f10-madobe）。渡さなければ E〜F5 と、出力のある f10-* 全部
const given = process.argv.slice(2);
const dirs = given.length ? given : ['e1-fuwari', 'e2-wanko', 'e3-yoru', 'f-wanko', 'f2-wanko', 'f3-wanko', 'f4-wanko', 'f5-wanko', 'f5b-wanko', 'f6-wanko', 'f6b-wanko', 'f7-wanko', 'f7b-wanko', ...fs.readdirSync(root).filter((d) => /^f10-[a-z0-9]+$/.test(d) && fs.existsSync(path.join(root, d, 'index.html')))];
const url = (d) => pathToFileURL(path.join(root, d, 'index.html')).href + '?intro=0';
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const fail = (m) => { bad++; console.log('  NG', m); };

const scan = () => {
  const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const over = (f, g) => ({ r: f.r * f.a + g.r * (1 - f.a), g: f.g * f.a + g.g * (1 - f.a), b: f.b * f.a + g.b * (1 - f.a), a: 1 });
  const low = [], small = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg,#intro,#menu-overlay,dialog,.onsvg,.sr-only,.sr,[hidden]')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (!r.width || !r.height || cs.visibility === 'hidden') continue;
    let bg = null, skip = false;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const ps = getComputedStyle(p), c = rgb(ps.backgroundColor);
      if (c.a >= 0.5) { bg = over(c, { r: 255, g: 255, b: 255 }); break; }
      if (ps.backgroundImage.includes('url(') && !ps.backgroundImage.includes('data:image/svg')) { skip = true; break; }
      if (p.querySelector(':scope > svg.d, :scope > canvas')) { skip = true; break; } // 絵の上の文字は計算できない
    }
    if (skip || !bg) continue;
    const fg = over(rgb(cs.color), bg), a = lum(fg), c = lum(bg);
    const ratio = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
    const px = parseFloat(cs.fontSize), big = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (big ? 3 : 4.5)) low.push(`${el.className || el.tagName}|${el.textContent.trim().slice(0, 14)}|${ratio.toFixed(2)}`);
  }
  for (const el of document.querySelectorAll('a,button,input,summary')) {
    if (el.closest('#intro,#menu-overlay,dialog,[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height && (r.width < 44 || r.height < 44)) small.push(`${el.className || el.tagName}|${el.textContent.trim().slice(0, 12)}`);
  }
  return { low, small, sw: document.documentElement.scrollWidth, iw: innerWidth, h1: document.querySelectorAll('h1').length,
    eager: document.querySelectorAll('img[loading="eager"]').length,
    scBad: [...document.querySelectorAll('.sc img,.e-pr img,.e-bowl img,.e-prow img')].filter((i) => i.alt !== '' || !i.closest('[aria-hidden="true"]') || i.loading !== 'lazy' || getComputedStyle(i.parentElement).pointerEvents !== 'none' || !i.width || !i.height || !i.srcset).length,
    scN: document.querySelectorAll('.sc img,.e-pr img,.e-bowl img,.e-prow img').length,
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc.includes('/img/')).length };
};

async function load(d, W, opt = {}) {
  const ctx = await b.newContext({ viewport: { width: W, height: W > 1000 ? 900 : 844 }, deviceScaleFactor: W > 1000 ? 1 : 2, ...opt });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url(d), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  return { ctx, p, errs };
}
// 検索して 0 件のときの表示でも測る（初期表示だけでは見えない状態）
async function scanAll(p) {
  const a = await p.evaluate(scan);
  await p.fill('#oc-q', 'zzzzqqqq'); await p.waitForTimeout(500);
  const e = await p.evaluate(scan);
  await p.fill('#oc-q', ''); await p.waitForTimeout(300);
  return { ...a, low: [...a.low, ...e.low.map((s) => 'empty:' + s)], emptyShown: await p.evaluate(() => !!document.querySelector('.oc-empty')) };
}
async function walk(p) { // 下まで送って lazy の絵を読ませる
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(500);
}

const baseline = {};
for (const W of [1440, 390]) { const { ctx, p } = await load('a-kanban', W); await walk(p); baseline[W] = await scanAll(p); await ctx.close(); }

for (const d of dirs) {
  console.log('==', d);
  const html = fs.readFileSync(path.join(root, d, 'index.html'), 'utf8');
  if (html.includes('$1')) fail('$1 が残っている');
  if (html.includes('ロゴは仮')) fail('ロゴは仮の札');
  for (const W of [1440, 390]) {
    const { ctx, p, errs } = await load(d, W);
    await walk(p);
    const r = await scanAll(p), base = baseline[W];
    const key = (s) => s.split('|').slice(0, 2).join('|');
    const low = r.low.filter((s) => !base.low.some((t) => key(t) === key(s)));
    const small = [...new Set(r.small)].filter((s) => !base.small.includes(s));
    console.log(` ${W}: scrollWidth ${r.sw}/${r.iw}, h1 ${r.h1}, eager ${r.eager}, 散らし ${r.scN} 枚（属性の不備 ${r.scBad}）, 読めない絵 ${r.broken}, JS エラー ${errs.length}, コントラスト不足（A に無いもの） ${low.length}, 44px 未満（A に無いもの） ${small.length}`);
    if (r.sw > r.iw) fail('横スクロール'); if (r.h1 !== 1) fail('h1'); if (r.eager !== 2) fail('eager ' + r.eager); if (r.scBad) fail('散らしの属性'); if (r.broken) fail('読めない絵');
    if (errs.length) fail('JS: ' + errs.slice(0, 3).join(' / ')); if (low.length) fail('contrast: ' + low.slice(0, 12).join(' , ')); if (small.length) fail('tap: ' + small.join(' , '));
    await ctx.close();
  }
  // 動き
  const count = (p) => p.evaluate(() => document.querySelectorAll('.fx-i').length);
  const play = async (p) => { // 動かす → 押す。押した直後の数と、足あと・近づいた反応の有無を返す
    // 足あとは「地面」（絵や字の上でない所）でだけ出る。F5b は店先の左に大きな一枚絵があるので、その外（左の余白）を動かす
    // f10 の各案も、最初の画面を絵や窓が占める構図があるので、同じく左の余白を動かす（1440 で中身の幅の外＝x 120 未満）
    // F7・F7b は窓が F6 より大きく高い位置にあり、(200,300)→(700,420) の道の 25 点のうち 23 点が窓・ロゴ・字（足あとを出さない所）の上になる（F6 は 19 点）ので、F10 と同じ左の壁の道で見る
    if (d === 'f5b-wanko' || d.startsWith('f10-') || d === 'f7-wanko' || d === 'f7b-wanko') { await p.mouse.move(40, 300); await p.mouse.move(100, 640, { steps: 24 }); } else { await p.mouse.move(200, 300); await p.mouse.move(700, 420, { steps: 24 }); }
    await p.waitForTimeout(60);
    const trail = await count(p);
    // F5 は店先の散らし（窓の SD・テーブルの一式）を外したので、ページの中の最初の散らし（.sc。お仕事のご依頼の SD）まで送ってから近づく
    const s = await p.evaluate(() => { const e = document.querySelector('.e-sill') || document.querySelector('.e-tp') || document.querySelector('.sc'); if (!e.matches('.e-sill,.e-tp')) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.move(s.x, s.y, { steps: 6 }); await p.waitForTimeout(150);
    const near = await p.evaluate(() => document.querySelectorAll('.sc.is-near').length);
    await p.mouse.move(640, 600, { steps: 4 }); await p.waitForTimeout(1300);
    await p.mouse.click(640, 600); await p.waitForTimeout(80);
    const click = await count(p);
    await p.waitForTimeout(1800);
    return { trail, near, click, after: await count(p), glow: await p.evaluate(() => document.querySelectorAll('.fx-glow').length), cursor: await p.evaluate(() => getComputedStyle(document.body).cursor.includes('cur-')), linkCursor: await p.evaluate(() => getComputedStyle(document.querySelector('.ribbon')).cursor.includes('cur-')) };
  };
  {
    const { ctx, p, errs } = await load(d, 1440);
    const r = await play(p);
    console.log(' マウス:', JSON.stringify(r), 'JS エラー', errs.length);
    if (!r.click || r.after || !r.cursor || !r.linkCursor || !r.near || errs.length) fail('マウスの動き');
    if ((d === 'e2-wanko' || d === 'f-wanko' || d === 'f2-wanko' || d === 'f3-wanko' || d === 'f4-wanko' || d === 'f5-wanko' || d === 'f5b-wanko' || d === 'f6-wanko' /* F6 は F5 の磨き直し。足あとも同じく出るはず */ || d === 'f6b-wanko' /* F6b は F6 の店先の小物を素材の絵に替えただけ。遊び（足あと）は F6 と同じく出るはず */ || d === 'f7-wanko' || d === 'f7b-wanko' /* F7・F7b は F6・F6b の店先に光と壁を重ねただけ。足あとも同じく出るはず */ || d.startsWith('f10-')) && !r.trail) fail('足あと'); if (d === 'e3-yoru' && !r.glow) fail('灯り');
    await ctx.close();
  }
  {
    const { ctx, p, errs } = await load(d, 1440, { reducedMotion: 'reduce' });
    const r = await play(p);
    console.log(' reduced-motion:', JSON.stringify(r), 'JS エラー', errs.length);
    if (r.click || r.trail || r.near || r.glow || errs.length) fail('reduced-motion で動いた');
    await ctx.close();
  }
  {
    const { ctx, p, errs } = await load(d, 390, { hasTouch: true, isMobile: true });
    await p.touchscreen.tap(200, 400); await p.waitForTimeout(80);
    const tap = await count(p);
    const r = await play(p);
    console.log(' タッチ:', JSON.stringify({ tap, ...r }), 'JS エラー', errs.length);
    if (tap || r.click || r.trail || r.near || r.glow || r.cursor || errs.length) fail('タッチで動いた');
    await ctx.close();
  }
}
await b.close();
console.log(bad ? `NG ${bad} 件` : 'すべて OK');
process.exit(bad ? 1 : 0);
