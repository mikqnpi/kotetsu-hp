// 案「お出迎え」（f10-omukae）の最初の画面を撮る。repo の直下から：node artifacts/v24-illust/tools/omukae-fv.mjs [幅x高さ …]
//   引数なし … 1920×1080・1440×900・390×844 を renders/fv1920/omukae-<幅>.jpg へ
//   引数あり … その大きさだけを renders/_s/omukae-fv-<幅>x<高さ>.jpg へ（途中の確認用）
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const introMode = process.argv[2] === 'intro';
const extra = introMode ? [] : process.argv.slice(2).map((a) => a.split('x').map(Number));
const sizes = extra.length ? extra : [[1920, 1080], [1440, 900], [390, 844]];
const out = path.resolve('artifacts/v24-illust/renders', extra.length ? '_s' : 'fv1920');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
// node …/omukae-fv.mjs intro … オープニングのコマ（?intro=hold で止めて時刻を入れる）を renders/_s/omukae-hold-<幅>-op-N.png へ。f5-intro.mjs は読み込みが遅いと動きが終わってから撮ることがあるので、見るためのコマはこちらで撮る
if (introMode) {
  for (const [W, H] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust/f10-omukae/index.html')).href + '?intro=hold', { waitUntil: 'load', timeout: 60000 });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(800);
    await p.evaluate(() => { for (const a of document.getElementById('intro').getAnimations({ subtree: true })) a.pause(); document.getElementById('intro-skip').style.visibility = 'hidden'; });
    for (const [i, ms] of [0, 500, 900, 1150, 1450, 1700, 1900, 2100, 2290].entries()) {
      await p.evaluate((t) => { for (const a of document.getElementById('intro').getAnimations({ subtree: true })) a.currentTime = t; }, ms);
      await p.waitForTimeout(150);
      await p.screenshot({ path: path.resolve('artifacts/v24-illust/renders/_s', `omukae-hold-${W}-op-${i + 1}.png`) });
    }
    await p.close();
  }
  await b.close();
  process.exit(0);
}
// node …/omukae-fv.mjs sway … ゆれの途中のコマ（reduced-motion なし・マウスを左上へ。ゆれが始まって 2 秒＝いちばん傾いた所）を renders/fv1920/omukae-1920-sway.jpg へ。止めるスイッチを押した後に止まることも確かめる
if (process.argv[2] === 'sway') {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust/f10-omukae/index.html')).href + '?intro=0', { waitUntil: 'load', timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.mouse.move(300, 300);
  const st = () => p.evaluate(() => { const kv = document.querySelector('.omukae-kv'), i = kv.querySelector('.omukae-who img'), a = i.getAnimations()[0]; return { on: kv.classList.contains('omukae-on'), mx: kv.style.getPropertyValue('--mx'), img: getComputedStyle(i).transform, who: getComputedStyle(kv.querySelector('.omukae-who')).translate, playing: a ? a.playState : 'none', t: a ? Math.round(a.currentTime) : -1, btn: kv.querySelector('.omukae-stop').textContent }; });
  await p.waitForFunction(() => { const a = document.querySelector('.omukae-who img').getAnimations()[0]; return a && a.currentTime >= 6500; }, null, { timeout: 30000 });
  console.log('ゆれの途中', JSON.stringify(await st()));
  await p.screenshot({ path: path.resolve('artifacts/v24-illust/renders/fv1920/omukae-1920-sway.jpg'), type: 'jpeg', quality: 85 });
  await p.click('.omukae-stop'); await p.waitForTimeout(900);
  console.log('止めた後', JSON.stringify(await st()));
  await p.click('.omukae-stop'); await p.waitForTimeout(300);
  console.log('もう一度押した後', JSON.stringify(await st()));
  await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(600);
  console.log('画面の外', JSON.stringify(await st()));
  await p.close(); await b.close(); process.exit(0);
}
for (const [W, H] of sizes) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust/f10-omukae/index.html')).href + '?intro=0', { waitUntil: 'load', timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  const f = path.join(out, extra.length ? `omukae-fv-${W}x${H}.jpg` : `omukae-${W}.jpg`);
  await p.screenshot({ path: f, type: 'jpeg', quality: 85 });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  // 「動きを止める」が、左・中・右のどこを押しても自分に当たること（ほかの層に覆われていない）と、こてつが左の字の列にかかっていないこと
  const hit = await p.evaluate(() => { const b = document.querySelector('.omukae-stop'), r = b.getBoundingClientRect(), w = document.querySelector('.omukae-who').getBoundingClientRect(), t = [...document.querySelectorAll('.omukae-side .h1wrap,.omukae-side .catch,.omukae-side .ribbon')].map((e) => e.getBoundingClientRect()); return { btn: [0.1, 0.5, 0.9].map((k) => b.contains(document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2))), size: [Math.round(r.width), Math.round(r.height)], gap: innerWidth > 899 ? Math.round(w.left - Math.max(...t.map((q) => q.right))) : null }; });
  console.log(f, '横のはみ出し', over, 'ボタン', JSON.stringify(hit));
  await p.close();
}
await b.close();
