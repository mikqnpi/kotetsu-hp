// F4 の機械チェック（e-check・f-contrast・f2-rhythm・f3-search-check・f4-linebreak が見ない所）。node artifacts/v24-illust/tools/f4-check.mjs [dir]
//   1) ↗ が残っていない：描画後の DOM で、文字（U+2197 ほか斜めの矢印）、矢印の SVG（path の d）、.arc-ext、擬似要素の content を見る。5 つの面・検索中・0 件・メニューを回す
//   2) リンクの文法：外へ出るリンク（target="_blank"）すべてに 見えるシール 1 つ・読み上げの「新しいタブで開く」・rel=noopener。YouTube 行きは名前に YouTube。中で動くリンクにシールがない
//   3) 押せる所が 44px 以上（1440・390・360）、見出しの段が飛んでいない、h1 が 1 つ
//   4) キーボード：Tab で全部たどれて（外へ出るリンクの数と一致）、フォーカスの輪郭が見える
//   5) hover でシールが変わる（色だけでなく傾きと位置）。reduced-motion では動かない。タッチ端末でもシールと下線が見えている
//   6) 軽さ：最初の画面に入る素材の絵（../img/）の合計が 1440 で 250KB 以内、390（DPR2）で 200KB 以内。eager は 2 枚。Web フォントを F3 から足していない
import { chromium } from 'playwright';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const dir = process.argv[2] || 'f4-wanko';
const root = path.resolve('artifacts/v24-illust');
const url = pathToFileURL(path.join(root, dir, 'index.html')).href + '?intro=0';
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const say = (ok, msg) => { if (!ok) bad++; console.log(`  ${ok ? 'OK' : 'NG'} ${msg}`); };
const open = async (W, H, opt = {}) => { const ctx = await b.newContext({ viewport: { width: W, height: H }, ...opt }); const p = await ctx.newPage(); if (!opt.motion) await p.emulateMedia({ reducedMotion: opt.reduced ? 'reduce' : 'no-preference' }); await p.goto(url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); return p; };
const states = (p) => [['音楽・音声', '#music'], ['配信', '#stream'], ['動画', '#video'], ['イラスト', '#illust'], ['実績', '#career']].map(([n, h]) => [n, async () => { await p.evaluate((v) => { location.hash = v; }, h); await p.waitForTimeout(300); }])
  .concat([['検索', async () => { await p.fill('#oc-q', 'pr'); await p.waitForTimeout(300); }], ['0件', async () => { await p.fill('#oc-q', 'zzzz'); await p.waitForTimeout(300); }], ['メニュー', async () => { await p.fill('#oc-q', ''); await p.waitForTimeout(200); await p.click('#menu-trigger'); await p.waitForTimeout(400); }]]);

for (const W of [1440, 390, 360]) {
  console.log(`== ${dir} ${W}`);
  const p = await open(W, 900, { reduced: true });
  // ---- 1) ↗
  let arrows = 0; const where = [];
  for (const [name, act] of states(p)) {
    await act();
    const r = await p.evaluate(() => {
      const out = [];
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) if (/[↖-↙⬈⬉⬊⬋➚⤤⤥]|&nearr;/.test(n.textContent) && !n.parentElement.closest('script,style')) out.push('字 ' + n.textContent.trim().slice(0, 20));
      for (const e of document.querySelectorAll('path')) if (/M7 4h9v9M16 4 5 15/.test(e.getAttribute('d') || '')) out.push('SVG の矢印');
      if (document.querySelector('.arc-ext')) out.push('.arc-ext');
      for (const e of document.querySelectorAll('body *')) for (const ps of ['::before', '::after']) { const c = getComputedStyle(e, ps).content; if (c && /[↖-↙⬈➚]/.test(c)) out.push('擬似要素 ' + c); }
      return out;
    });
    arrows += r.length; if (r.length) where.push(name + ':' + r[0]);
  }
  await p.keyboard.press('Escape');
  say(arrows === 0, `↗ の残り ${arrows} 件（8 つの状態）${where.join(' / ')}`);
  // ---- 2) リンクの文法
  const g = await p.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    const ext = [...document.querySelectorAll('a[target="_blank"]')], bad = [];
    for (const a of ext) {
      const seals = a.querySelectorAll('.go'), name = (a.getAttribute('aria-label') || a.textContent).replace(/\s+/g, ' ').trim(), yt = /youtube\.com|youtu\.be/.test(a.href);
      if (seals.length !== 1) bad.push('シールが ' + seals.length + ' 個：' + name.slice(0, 20));
      else if (seals[0].getAttribute('aria-hidden') !== 'true') bad.push('シールが読み上げられる：' + name.slice(0, 20));
      else if (!seals[0].classList.contains(yt ? 'go-yt' : 'go-paw')) bad.push('絵と行き先が合わない：' + name.slice(0, 20));
      if (!/新しいタブで開く/.test(name)) bad.push('「新しいタブで開く」がない：' + name.slice(0, 20));
      if (yt && !/YouTube/.test(name)) bad.push('名前に YouTube がない：' + name.slice(0, 20));
      if (!/noopener/.test(a.rel)) bad.push('rel：' + name.slice(0, 20));
    }
    const inner = [...document.querySelectorAll('a:not([target="_blank"]) .go, button .go')].length;
    const outNoTarget = [...document.querySelectorAll('a[href^="http"]:not([target="_blank"])')].length;
    // 文字リンク（中の強さ）は、いつも下線
    const noUl = [...document.querySelectorAll('.asm .go-l,.amore .go-l,.rc-links .rv,a.lk,.op-go,.lk-card span,.ct-link,.p5-ll,.c5-link,.x5-ll,.x5-link')].filter((e) => vis(e) && !/underline/.test(getComputedStyle(e).textDecorationLine) && !/underline/.test(getComputedStyle(e.parentElement).textDecorationLine)).map((e) => e.className + ':' + e.textContent.trim().slice(0, 10));
    const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => !h.closest('[hidden]')).map((h) => +h.tagName[1]); let skip = 0, prev = 0; for (const l of heads) { if (prev && l > prev + 1) skip++; prev = l; }
    return { ext: ext.length, bad, inner, outNoTarget, noUl, h1: document.querySelectorAll('h1').length, skip, heads: heads.length };
  });
  // 外へ出るリンクの数：F4 までは 92。F5・F5b は 82（リンクの一覧を「こてつについて」の 1 か所にまとめ、リンクのカード 4・こてつについての下の X・レシートの 4 行をやめて、SNS のリンク 3 を置いた。アーカイブの面の末尾の「「◯◯」をYouTubeで見る」4 本も外した。内訳は f5-wanko.mjs）
  // f10 の各案は F5 と同じ内訳（4 場面に X 3・イラル様 1・チャンネル 1・リンク集 1。f10/shell.mjs と f5-wanko.mjs が組み立てのときにも確かめる）
  // F6（f6-wanko）は F5 の磨き直しで、外へ出るリンクの内訳は F5 と同じ（f5Build が組み立てのときにも確かめる）。82 の枝を使う
  // F7・F7b は F6・F6b の店先に光と壁を重ねただけ（リンクは F6 と同じ 82 本）なので、F5 以降と同じ数で見る
  const EXT = /^f(5|6|7|10)/.test(dir) ? 82 : 92;
  say(g.ext === EXT && !g.bad.length, `外へ出るリンク ${g.ext}：シール 1 つ・行き先の絵・「新しいタブで開く」・rel の不備 ${g.bad.length} 件 ${g.bad.slice(0, 3).join(' / ')}`);
  say(g.inner === 0 && g.outNoTarget === 0, `中で動くリンクに付いたシール ${g.inner}、同じタブで外へ出るリンク ${g.outNoTarget}`);
  say(!g.noUl.length, `文字リンクの下線：ないもの ${g.noUl.length} 件 ${g.noUl.slice(0, 3).join(' / ')}`);
  say(g.h1 === 1 && g.skip === 0, `h1 ${g.h1} つ、見出し ${g.heads} 個のうち段の飛び ${g.skip}`);
  // ---- 3) 44px（5 つの面とメニュー）
  const small = new Set();
  for (const [name, act] of states(p)) {
    if (name === '検索' || name === '0件') continue;
    await act();
    for (const s of await p.evaluate(() => [...document.querySelectorAll('a[href],button,input,[tabindex="0"]')].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 2 || r.height < 2 || c.visibility === 'hidden' || e.closest('[hidden],[inert],#intro')) return false; return r.height < 43.5 || r.width < 43.5; }).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} ${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 12)}`))) small.add(s);
  }
  await p.keyboard.press('Escape');
  say(small.size === 0, `44px 未満の押せる所 ${small.size} 件 ${[...small].slice(0, 4).join(' / ')}`);
  await p.close();

  // ---- 4) キーボード（マウスなし）
  const k = await open(W, 900, { reduced: true });
  await k.evaluate(() => { location.hash = '#music'; scrollTo(0, 0); }); await k.waitForTimeout(300);
  const want = await k.evaluate(() => [...document.querySelectorAll('a[href],button,input,[tabindex="0"]')].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && !e.closest('[hidden],[inert],#intro,#menu-overlay') && !e.disabled && e.tabIndex >= 0; }).length);
  let seen = 0, noRing = [], extSeen = 0; const ids = new Set();
  for (let i = 0; i < want + 40; i++) {
    await k.keyboard.press('Tab');
    const r = await k.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; if (!e.dataset.fk) e.dataset.fk = String(Math.random()); const has = (x) => { if (!x) return false; const c = getComputedStyle(x); return (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2) || (c.boxShadow !== 'none' && /0px 0px 0px/.test(c.boxShadow)); }; const ring = has(e) || (e.tagName === 'INPUT' && has(e.closest('form'))); return { id: e.dataset.fk, ring, ext: e.matches('a[target="_blank"]'), name: e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 12) }; });
    if (!r) continue;
    if (ids.has(r.id)) break;
    ids.add(r.id); seen++; if (r.ext) extSeen++; if (!r.ring) noRing.push(r.name);
  }
  const extVis = await k.evaluate(() => [...document.querySelectorAll('a[target="_blank"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('[hidden],[inert]'); }).length);
  say(seen >= want && extSeen === extVis, `Tab でたどれた所 ${seen}／見えている押せる所 ${want}（うち外へ出るリンク ${extSeen}／${extVis}）`);
  say(!noRing.length, `フォーカスの輪郭（2px 以上の outline。検索の入力欄は外の枠に出る）が出ない所 ${noRing.length} 件 ${noRing.slice(0, 4).join(' / ')}`);
  await k.close();

  // ---- 5) 手触り
  if (W === 1440) {
    const m = await open(W, 900, { motion: true });
    const sel = '#pick .op-card';
    const at = () => m.evaluate((s) => { const g = document.querySelector(s + ' .go'), c = getComputedStyle(g); return [c.backgroundColor, c.rotate, c.translate, c.transitionDuration].join('|'); }, sel);
    await m.evaluate(() => document.querySelector('#pick').scrollIntoView()); await m.waitForTimeout(300);
    const rest = await at(); await m.hover(sel); await m.waitForTimeout(900); const hov = await at();
    const [bg0, ro0, tr0] = rest.split('|'), [bg1, ro1, tr1] = hov.split('|');
    say(bg0 !== bg1 && ro0 !== ro1 && tr0 !== tr1, `hover でシールが変わる：色 ${bg0}→${bg1}、傾き ${ro0}→${ro1}、位置 ${tr0}→${tr1}`);
    await m.close();
    const q = await open(W, 900, { reduced: true });
    await q.evaluate(() => document.querySelector('#pick').scrollIntoView()); await q.hover(sel); await q.waitForTimeout(300);
    const red = await q.evaluate((s) => { const c = getComputedStyle(document.querySelector(s + ' .go')); return [c.rotate, c.translate, c.transitionDuration]; }, sel);
    say(red[0] === '-8deg' && red[1] === 'none' && /^0s/.test(red[2]), `reduced-motion：hover でも傾き ${red[0]}・位置 ${red[1]}・時間 ${red[2]}（色だけ変わる）`);
    await q.close();
  } else {
    const t = await open(W, 844, { reduced: true, hasTouch: true, isMobile: true });
    const r = await t.evaluate(() => { const vis = (e) => { const q = e.getBoundingClientRect(); return q.width > 1 && q.height > 1 && !e.closest('[hidden],[inert]'); }; const ext = [...document.querySelectorAll('a[target="_blank"]')].filter(vis); return { ext: ext.length, noSeal: ext.filter((a) => { const g = a.querySelector('.go'); return !g || !vis(g) || +getComputedStyle(g).opacity < 1; }).length }; });
    say(r.noSeal === 0, `タッチ端末：見えている外へ出るリンク ${r.ext} のうち、シールが見えないもの ${r.noSeal}`);
    await t.close();
  }
}
// ---- 6) 軽さ
console.log(`== ${dir} 軽さ`);
for (const [W, H, dpr, max] of [[1440, 900, 1, 250], [390, 844, 2, 200]]) {
  const p = await open(W, H, { reduced: true, deviceScaleFactor: dpr });
  await p.waitForTimeout(500);
  const r = await p.evaluate((h) => { const fv = [...document.images].filter((i) => { const q = i.getBoundingClientRect(); return q.width > 1 && q.bottom > 0 && q.top < h && i.currentSrc && !i.closest('#intro,[hidden]') && getComputedStyle(i).visibility !== 'hidden'; }).map((i) => i.currentSrc); return { fv: [...new Set(fv)], eager: [...document.images].filter((i) => i.loading === 'eager').length }; }, H);
  const local = r.fv.filter((s) => s.startsWith('file:'));
  const kb = local.reduce((n, s) => n + fs.statSync(fileURLToPath(s)).size, 0) / 1024;
  say(kb <= max && r.eager === 2 && local.length === r.fv.length, `${W}（DPR${dpr}）：最初の画面の素材の絵 ${local.length} 枚 ${kb.toFixed(0)}KB（上限 ${max}KB）、eager ${r.eager} 枚、外から読む絵 ${r.fv.length - local.length} 枚`);
  await p.close();
}
// オープニングだけで使う書体（使う文字だけに絞った &text= の読み込み）は数えない。#intro が出ないときは文字を描かないので書体ファイルを取りに行かず、最初の画面の重さに入らないため（2026-11-30、F7b・お出迎え3 の新しいオープニング）
const fonts = (d) => { const h = fs.readFileSync(path.join(root, d, 'index.html'), 'utf8'); return [(h.match(/@font-face/g) || []).length, (h.match(/fonts\.(googleapis|gstatic)[^"')]*/g) || []).filter((u) => !/[?&]text=/.test(u)).sort().join(' ')]; };
const f3 = fonts('f3-wanko'), f4 = fonts(dir);
say(f3[0] === f4[0] && f3[1] === f4[1], `Web フォント：F3 と同じ（@font-face ${f4[0]}、読み込み先 ${f4[1] ? f4[1].split(' ').length : 0} か所）`);
await b.close();
console.log(bad ? `NG ${bad} 件` : 'F4 の確認 すべて OK');
process.exit(bad ? 1 : 0);
