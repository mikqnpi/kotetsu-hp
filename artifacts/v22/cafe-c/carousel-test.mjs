// C「ショーウィンドウ」3 枚のカードの動きの確認：node artifacts/v22/cafe-c/carousel-test.mjs  （先に node artifacts/v22/cafe-c/build.mjs）
//   番号・矢印・キー・スワイプ・隣の端を押す・直接 URL・戻る進む・再生中の 1 本の停止・reduced-motion・隣の端の見え方・JS なしの横スクロールと番号アンカー・フォーカスの見え方。
//   スクリーンショットは OS の TEMP の cafe-c-carousel/ に出す（リポジトリには書かない）。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const url = pathToFileURL(path.resolve('artifacts/v22/cafe-c/index.html')).href + '?intro=0';
const shots = path.join(os.tmpdir(), 'cafe-c-carousel'); fs.mkdirSync(shots, { recursive: true });
const IDS = ['song', 'voice', 'drama'];
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('  ✗', m); } };
const b = await chromium.launch({ channel: 'chrome' });
const open = async (opts, hash = '') => {
  const ctx = await b.newContext(opts);
  await ctx.route((u) => u.hostname === 'i.ytimg.com', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="100%" height="100%" fill="#456"/></svg>' }));
  await ctx.route((u) => /youtube-nocookie\.com$/.test(u.hostname), (r) => r.fulfill({ contentType: 'text/html', body: '' }));
  const p = await ctx.newPage();
  const pops = []; p.on('popup', (x) => pops.push(x.url())); p.on('pageerror', (e) => { bad++; console.log('  ✗ pageerror', e.message); });
  await p.goto(url + hash, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  return { ctx, p, pops };
};
// 現在の状態：is-cur のカード、列の中央との差、番号の aria-current、URL
const st = (p) => p.evaluate(() => {
  const t = document.querySelector('.cw-track'), cs = [...t.children].filter((k) => k.classList.contains('ws'));
  const cur = cs.filter((k) => k.classList.contains('is-cur')).map((k) => k.id);
  const c = cs.find((k) => k.classList.contains('is-cur'));
  const off = c ? Math.round(c.offsetLeft + c.offsetWidth / 2 - (t.scrollLeft + t.clientWidth / 2)) : null;
  const nums = [...document.querySelectorAll('.cw-num')].filter((n) => n.hasAttribute('aria-current')).map((n) => n.getAttribute('href').slice(1));
  const inert = cs.filter((k) => k.querySelector('.cw-in').inert).map((k) => k.id);
  return { cur, off, nums, inert, hash: location.hash, iframes: document.querySelectorAll('iframe').length, dis: [...document.querySelectorAll('.cw-btn')].map((x) => x.getAttribute('aria-disabled')).join() };
});
// スクロールが止まる（250ms 動かない）まで待つ。滑らかな移動は長さで時間が変わる
const still = async (p) => {
  let last = -1, n = 0;
  for (let k = 0; k < 60 && n < 5; k++) { await p.waitForTimeout(50); const x = await p.evaluate(() => document.querySelector('.cw-track').scrollLeft); n = x === last ? n + 1 : 0; last = x; }
  await p.waitForTimeout(250);
};
const expectAt = async (p, i, what) => {
  await still(p);
  const s = await st(p);
  ok(s.cur.join() === IDS[i] && s.nums.join() === IDS[i], `${what}: current ${s.cur} / number ${s.nums} (expected ${IDS[i]})`);
  ok(Math.abs(s.off) <= 2, `${what}: card is ${s.off}px off the centre`);
  ok(s.inert.length === 2 && !s.inert.includes(IDS[i]), `${what}: inert ${s.inert}`);
  return s;
};
const track = (p) => p.locator('.cw-track');
// クリック／スワイプの座標は、そのカードのサムネイルを縦の画面中央へ寄せてから取る（画面外の座標を押すと何も起きないため）。左右は呼び出し側
// 指のドラッグ（touchStart → touchMove → touchEnd）。Input.synthesizeScrollGesture はこの環境では何も動かさないので使わない
const swipe = async (cdp, x, y, dx) => {
  const steps = 10;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / steps, y }] }); await new Promise((r) => setTimeout(r, 16)); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const artY = (p, id) => p.evaluate((id) => { const a = document.querySelector('#' + id + ' .yt-art').getBoundingClientRect(); scrollBy(0, (a.top + a.bottom) / 2 - innerHeight / 2); const b = document.querySelector('#' + id + ' .yt-art').getBoundingClientRect(); return (b.top + b.bottom) / 2; }, id);

for (const [w, h, touch] of [[1440, 900, false], [390, 844, true], [320, 700, true]]) {
  console.log(`[${w}]`);
  const { ctx, p, pops } = await open({ viewport: { width: w, height: h }, hasTouch: touch });
  await p.locator('.sx-sheet').evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await expectAt(p, 0, 'initial');
  let s = await st(p); ok(s.hash === '' && s.dis === 'true,false', `initial hash "${s.hash}" arrows ${s.dis}`);

  // 隣の端が見える：中央のカードの両側に、隣のカードが 8px 以上見える（1 枚目と 3 枚目は片側）。16:9 は崩れない
  await p.locator('.cw-num[href="#voice"]').click(); await expectAt(p, 1, 'number 2');
  const pk = await p.evaluate(() => { const t = document.querySelector('.cw-track').getBoundingClientRect(); return [...document.querySelectorAll('.cw-track>.ws')].map((k) => { const r = k.getBoundingClientRect(); return Math.round(Math.min(r.right, t.right) - Math.max(r.left, t.left)); }); });
  ok(pk[0] >= 8 && pk[2] >= 8, `neighbour edges visible: ${pk}`);
  const art = await p.evaluate(() => { const r = document.querySelector('#voice .yt-art').getBoundingClientRect(); return [r.width, r.height, document.documentElement.scrollWidth]; });
  ok(Math.abs(art[0] / art[1] - 16 / 9) < 0.02 && art[2] <= w, `16:9 ${art[0]}x${art[1]}, page width ${art[2]}`);
  console.log(`  visible neighbour px ${pk}, video ${Math.round(art[0])}x${Math.round(art[1])}`);
  await p.screenshot({ path: path.join(shots, `${w}-voice.png`) });
  s = await st(p); ok(s.hash === '#voice', `number pushes #voice (${s.hash})`);

  // 矢印・端での無効
  await p.locator('.cw-btn[data-dir="1"]').click(); await expectAt(p, 2, 'next arrow');
  s = await st(p); ok(s.dis === 'false,true', `arrows at the end ${s.dis}`);
  await p.locator('.cw-btn[data-dir="1"]').click({ force: true }); await expectAt(p, 2, 'next arrow at the end');
  await p.locator('.cw-btn[data-dir="-1"]').click(); await expectAt(p, 1, 'prev arrow');

  // 戻る・進む：song → #voice → #drama → #voice を戻る/進む
  // 履歴：(なし) → #voice → #drama → #voice
  await p.goBack(); await expectAt(p, 2, 'back'); await p.goBack(); await expectAt(p, 1, 'back 2'); await p.goBack(); await expectAt(p, 0, 'back to start'); await p.goForward(); await expectAt(p, 1, 'forward'); await p.goForward(); await expectAt(p, 2, 'forward 2'); await p.goForward(); await expectAt(p, 1, 'forward 3');

  // キーボード：列にフォーカスして ← →、番号にフォーカスしても動く。Tab で番号・矢印・列・カードの順
  await track(p).focus(); await p.keyboard.press('ArrowRight'); await expectAt(p, 2, 'key →');
  await p.keyboard.press('ArrowLeft'); await expectAt(p, 1, 'key ←');
  await p.locator('.cw-num[href="#song"]').focus(); await p.keyboard.press('ArrowRight'); await expectAt(p, 2, 'key → from a number link (relative to the current card)');
  // フォーカスの見え方
  await p.locator('.cw-num[href="#song"]').focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
  const ring = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return [e.className, c.outlineStyle, parseFloat(c.outlineWidth)]; });
  ok(ring[1] === 'solid' && ring[2] >= 3, `focus ring ${ring}`);
  await track(p).focus(); await p.keyboard.press('Tab');
  const inCur = await p.evaluate(() => !!document.activeElement.closest('.ws.is-cur'));
  ok(inCur, 'Tab from the track goes into the current card only');

  // 再生中に移動すると止まる（yt-stop）
  await p.locator('.cw-num[href="#song"]').click(); await expectAt(p, 0, 'to song');
  await p.locator('#song .yt-play').click(); await p.waitForSelector('#song iframe');
  s = await st(p); ok(s.iframes === 1, `playing: ${s.iframes} iframe`);
  await p.locator('.cw-btn[data-dir="1"]').click(); await expectAt(p, 1, 'move while playing');
  s = await st(p); ok(s.iframes === 0, `iframe stopped on a move (${s.iframes})`);
  ok(await p.locator('#song .yt-play').evaluate((e) => getComputedStyle(e).visibility !== 'hidden'), 'song play button is back');

  // 隣の端を押すと移るだけ（再生も外部リンクも起こさない）
  await p.locator('.cw-num[href="#voice"]').click(); await expectAt(p, 1, 'to voice');
  const edge = await p.evaluate(() => { const t = document.querySelector('.cw-track').getBoundingClientRect(), r = document.querySelector('#drama').getBoundingClientRect(), a = document.querySelector('#drama .yt-art').getBoundingClientRect(); const x = (r.left + Math.min(r.right, t.right)) / 2; return { x, onArt: x >= a.left && x <= a.right }; });
  edge.y = await artY(p, 'drama'); ok(await p.evaluate((e) => { const h = document.elementFromPoint(e.x, e.y); return !!h && !!h.closest('#drama'); }, edge), 'peek click point hits the drama card');
  await p.mouse.click(edge.x, edge.y); await expectAt(p, 2, 'peek click');
  s = await st(p); ok(s.iframes === 0 && pops.length === 0, `peek click played/opened something (iframes ${s.iframes}, popups ${pops})`);
  console.log(`  peek click x=${Math.round(edge.x)} on the thumbnail=${edge.onArt}`);
  const ly = await artY(p, 'voice');
  await p.mouse.click(...(await p.evaluate((ly) => { const t = document.querySelector('.cw-track').getBoundingClientRect(), r = document.querySelector('#voice').getBoundingClientRect(), a = document.querySelector('#voice .yt-art').getBoundingClientRect(); return [(Math.max(r.left, t.left) + r.right) / 2, ly]; }, ly)));
  await expectAt(p, 1, 'peek click (left)');
  s = await st(p); ok(s.iframes === 0 && pops.length === 0, `left peek click played/opened something`);

  // スワイプ（タッチ端末）。PC はスクロール位置の変更（トラックパッド相当）
  if (touch) {
    const cdp = await ctx.newCDPSession(p);
    const box = await track(p).boundingBox(); const sy = await artY(p, IDS[1]);
    await swipe(cdp, box.x + box.width / 2, sy, -200);
    await expectAt(p, 2, 'swipe left'); s = await st(p); ok(s.hash === '#drama', `swipe pushes #drama (${s.hash})`);
    await swipe(cdp, box.x + box.width / 2, sy, 200);
    await expectAt(p, 1, 'swipe right');
    await swipe(cdp, box.x + box.width / 2, sy, 20);
    await expectAt(p, 1, 'short swipe snaps back');
  } else {
    await track(p).evaluate((t) => t.scrollBy({ left: 700, behavior: 'instant' })); await expectAt(p, 2, 'scroll (trackpad)');
  }
  await ctx.close();
}

console.log('[direct URL / history]');
for (const [i, id] of IDS.entries()) {
  const { ctx, p } = await open({ viewport: { width: 1440, height: 900 } }, '#' + id);
  await expectAt(p, i, `direct #${id}`);
  const r = await p.locator('#' + id).evaluate((e) => { const b = e.getBoundingClientRect(); return [b.top, b.bottom, innerHeight]; });
  ok(r[0] < r[2] * 0.6 && r[1] > 0, `direct #${id}: card in view (top ${Math.round(r[0])})`);
  await ctx.close();
}
{ // メニューとトップのリンク
  const { ctx, p } = await open({ viewport: { width: 390, height: 844 } });
  for (const [i, id] of [[2, 'drama'], [0, 'song'], [1, 'voice']]) {
    await p.evaluate(() => { history.replaceState(null, '', location.pathname); scrollTo(0, 0); });
    await p.locator('#menu-trigger').click(); await p.waitForTimeout(450);
    await p.locator(`#menu-dialog a[href="#${id}"]`).first().click(); await expectAt(p, i, `menu #${id}`);
  }
  await ctx.close();
}

console.log('[reduced motion]');
for (const rm of ['reduce', 'no-preference']) {
  const { ctx, p } = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: rm });
  await p.locator('.cw-btn[data-dir="1"]').click();
  await p.waitForTimeout(30);
  const mid = await p.evaluate(() => { const t = document.querySelector('.cw-track'), c = document.querySelector('#voice'); return Math.abs(c.offsetLeft + c.offsetWidth / 2 - (t.scrollLeft + t.clientWidth / 2)); });
  console.log(`  ${rm}: ${Math.round(mid)}px from the target 30ms after the click`);
  if (rm === 'reduce') ok(mid <= 2, 'reduced motion: the move is not animated'); else ok(mid > 2, 'no-preference: the move is animated');
  const tr = await p.evaluate(() => getComputedStyle(document.querySelector('.cw-in')).transitionDuration);
  if (rm === 'reduce') ok(/^0s/.test(tr), `reduced motion: transition ${tr}`);
  await ctx.close();
}

console.log('[no JS]');
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: false });
  await ctx.route((u) => u.hostname === 'i.ytimg.com', (r) => r.abort());
  const p = await ctx.newPage(); await p.goto(url, { waitUntil: 'load' });
  const d = await p.evaluate(() => { const t = document.querySelector('.cw-track'); return { sc: t.scrollWidth > t.clientWidth + 100, ox: getComputedStyle(t).overflowX, snap: getComputedStyle(t).scrollSnapType, btn: [...document.querySelectorAll('.cw-btn')].some((x) => getComputedStyle(x).display !== 'none'), nums: [...document.querySelectorAll('.cw-num')].map((a) => a.getBoundingClientRect().height) }; });
  ok(d.sc && d.ox === 'auto' && /x mandatory/.test(d.snap), `no-JS track scrolls horizontally with snap (${JSON.stringify(d)})`);
  ok(!d.btn && d.nums.length === 3 && d.nums.every((x) => x >= 44), `no-JS: arrows hidden, 3 numbers >= 44px (${d.nums})`);
  for (const [i, id] of [[1, 'voice'], [2, 'drama'], [0, 'song']]) {
    await p.locator(`.cw-num[href="#${id}"]`).click(); await p.waitForTimeout(500);
    const off = await p.evaluate((id) => { const t = document.querySelector('.cw-track'), c = document.getElementById(id); return Math.round(c.offsetLeft + c.offsetWidth / 2 - (t.scrollLeft + t.clientWidth / 2)); }, id);
    ok(Math.abs(off) <= 2, `no-JS number ${i + 1} → #${id} centres the card (${off}px)`);
  }
  await p.goto(url + '#drama', { waitUntil: 'load' }); await p.waitForTimeout(500);
  const off = await p.evaluate(() => { const t = document.querySelector('.cw-track'), c = document.getElementById('drama'); return Math.round(c.offsetLeft + c.offsetWidth / 2 - (t.scrollLeft + t.clientWidth / 2)); });
  ok(Math.abs(off) <= 2, `no-JS direct #drama centres the card (${off}px)`);
  console.log(`  ${w}: ok`);
  await ctx.close();
}
await b.close();
console.log(bad ? `FAIL ${bad}` : 'CAROUSEL OK');
process.exit(bad ? 1 : 0);
