// v23 の検査：node artifacts/v23/shared/check.mjs <menu-a|case-b|order-c>
//   作品の過不足・リンク・クレジット／はみ出し／文字の大きさ／タブ・直リンク・黒板・キーボード・「すべて見る」・検索／
//   開いていないタブの絵を取りに行かない／JS なしで全部見える／コンソールのエラー なし
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { categories, featuredItems, groupsLimited, subMore } from './archive-kit.mjs';

const pat = process.argv[2];
if (!pat) { console.error('usage: check.mjs <pattern>'); process.exit(2); }
const url = pathToFileURL(path.resolve(`artifacts/v23/${pat}/index.html`)).href + '?intro=0';
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };

const b = await chromium.launch({ channel: 'chrome' });

async function open(width, hash = '', js = true) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, javaScriptEnabled: js, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errors = [], thumbs = new Set();
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' && !/i\.ytimg\.com|fonts\.g/.test(m.text())) errors.push(m.text()); });
  p.on('request', (r) => { const m = /i\.ytimg\.com\/vi\/([\w-]{11})\//.exec(r.url()); if (m) thumbs.add(m[1]); });
  await p.goto(url + hash);
  await p.waitForTimeout(600);
  return { p, ctx, errors, thumbs };
}
const vis = (p, sel) => p.$$eval(sel, (es) => es.filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').length);

const LIMIT = { 'menu-a': 4, 'case-b': 6, 'order-c': 4 }[pat];
const items = categories.flatMap((c) => groupsLimited(c.key, LIMIT).flatMap((g) => g.items));
const videos = items.filter((i) => !i.illust);
const illusts = items.filter((i) => i.illust);
const mode = pat === 'case-b' ? 'scroll' : 'filter';


for (const W of [1440, 390]) {
  console.log(`\n== ${pat} @${W}`);
  const { p, ctx, errors, thumbs } = await open(W);
  // 1. 作品の過不足とリンク
  const data = await p.$$eval('[data-item]', (es) => es.map((e) => { const a = e.querySelector('a[href*="youtube.com"]'); return { a: a && a.href, t: a && a.target, r: a && a.rel, credit: !!e.querySelector('.acr') }; }));
  ok(data.length === items.length, `作品の数 ${data.length} = 各小カテゴリー先頭 ${LIMIT} 本の合計 ${items.length}`);
  const hrefs = new Set(data.map((d) => d.a).filter(Boolean));
  ok(videos.every((v) => hrefs.has(v.href)), '載せた動画はすべて YouTube へのリンク');
  ok(data.filter((d) => d.a).every((d) => d.t === '_blank' && /noopener/.test(d.r)), 'YouTube のリンクは新しいタブ（noopener）');
  ok(data.filter((d) => d.credit).length === illusts.length, `イラスト ${illusts.length} 点すべてにクレジット`);
  const fe = await p.$$eval('#pick a[href*="youtube.com"]', (as) => [...new Set(as.map((a) => a.href))]);
  ok(featuredItems().every((f) => fe.includes(f.href)), '本日のおすすめ 4 本が YouTube へ');
  // 2. はみ出し・文字
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(ov <= 0, `横のはみ出し なし（${ov}px）`);
  const small = await p.evaluate(() => {
    const out = [];
    for (const root of document.querySelectorAll('#pick,#archive,#contact')) {
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) { const n = tw.currentNode; if (!n.textContent.trim()) continue; const e = n.parentElement; if (!e.offsetParent || e.closest('.sr-only,svg')) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 14) out.push(`${fs}px「${n.textContent.trim().slice(0, 12)}」`); }
    }
    return out;
  });
  ok(small.length === 0, `14px 未満の文字 なし${small.length ? '：' + small.slice(0, 5).join(' ') : ''}`);
  const tiny = await p.$$eval('#archive [data-go], #archive button, #pick button', (es) => es.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 10)));
  ok(tiny.length === 0, `押せるものは高さ 44px 以上${tiny.length ? '：' + tiny.join(' / ') : ''}`);
  // 3. 最初の状態：最初の大カテゴリーだけ。ほかのタブの絵は取りに行かない
  const first = categories[0].key;
  ok(await vis(p, '[data-panel]') === 1 && await p.$eval(`[data-panel="${first}"]`, (e) => !e.hidden), `最初は「${categories[0].label}」だけ`);
  const fids = new Set(featuredItems().map((f) => f.id));
  const hiddenIds = videos.filter((v) => v.cat.key !== first && !fids.has(v.id)).map((v) => v.id);
  await p.evaluate(() => scrollTo(0, document.querySelector('#archive').offsetTop)); await p.waitForTimeout(400);
  const leaked = hiddenIds.filter((id) => thumbs.has(id));
  ok(leaked.length === 0, `開いていないタブのサムネイルを取りに行かない${leaked.length ? '：' + leaked.length + ' 枚' : ''}`);
  // 4. 各小カテゴリーは先頭 LIMIT 本まで。「すべて見る」は YouTube へ（再生リストなら本数つき、それ以外は本数なし、行き先が無ければ出さない）
  const gs = await p.$$eval('[data-group]', (gs) => gs.map((g) => { const a = g.querySelector('[data-sub-more]'); return { k: g.dataset.group, n: g.querySelectorAll('[data-item]').length, href: a && a.href, t: a && a.target, txt: a && a.textContent }; }));
  const exp = categories.flatMap((c) => c.subs.map((s) => ({ k: `${c.key}-${s.key}`, m: subMore(s) })));
  ok(gs.every((g) => g.n <= LIMIT), `各小カテゴリーは ${LIMIT} 本まで`);
  const bad = exp.filter(({ k, m }) => { const g = gs.find((x) => x.k === k); if (!g) return false; if (!m) return !!g.href; return g.href !== m.href || g.t !== '_blank' || (m.count ? !g.txt.includes(`（${m.count}本）`) : /本）/.test(g.txt)); });
  ok(bad.length === 0, `「すべて見る」の行き先と本数（再生リストだけ本数）${bad.length ? '：' + bad.map((b) => b.k).join(', ') : ''}`);
  const cnt = await p.evaluate(() => [...document.querySelectorAll('#archive *')].filter((e) => e.offsetParent && e.children.length === 0 && /\d+\s*件/.test(e.textContent)).map((e) => e.textContent.trim()));
  ok(cnt.length === 0, `アーカイブに件数の表示なし${cnt.length ? '：' + cnt.slice(0, 3).join(' / ') : ''}`);
  // 5. タブ（大カテゴリー）の切り替え
  const goSel = (k) => (pat === 'order-c' ? `.oc-cats [data-go="${k}"]` : `[data-tablist] [data-go="${k}"]`);
  await p.click(goSel('career')); await p.waitForTimeout(500);
  ok(await vis(p, '[data-panel]') === 1 && await p.$eval('#career', (e) => !e.hidden), '押すと「活動・案件実績」に切り替わる');
  ok(await p.evaluate(() => location.hash) === '#career', 'URL が #career');
  await p.evaluate(() => document.querySelector('#career [data-item]').scrollIntoView()); await p.waitForTimeout(800);
  ok(thumbs.has(itemsOfCat('career')[0]), '開いたタブのサムネイルは読み込む');
  if (pat !== 'order-c') {
    await p.focus('[data-tablist] [aria-selected="true"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
    const sel = await p.$eval('[data-tablist] [aria-selected="true"]', (e) => e.dataset.go);
    ok(sel === categories[0].key, `→ キーで次のタブ（${sel}）`);
    ok(await p.$eval('[data-tablist]', (e) => e.getAttribute('role')) === 'tablist' && await p.$eval('[role=tabpanel]:not([hidden])', (e) => !!e.getAttribute('aria-labelledby')), 'tablist / tab / tabpanel の役割');
  }
  // 6. 黒板の行から開く
  await p.evaluate(() => scrollTo(0, 0));
  await p.click('#top .rows a[href="#video"]'); await p.waitForTimeout(700);
  const inView = await p.evaluate(() => { const r = document.querySelector('#video').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
  ok(await p.$eval('#video', (e) => !e.hidden) && inView, '黒板の「動画」で、動画コンテンツが開いて画面に入る');
  // 7. 検索（C）
  if (pat === 'order-c') {
    await p.fill('[data-q]', 'FF14'); await p.waitForTimeout(400);
    const hit = await p.$$eval('[data-item]', (es) => es.filter((e) => e.offsetParent).map((e) => e.dataset.q));
    ok(hit.length > 0 && hit.every((q) => q.includes('ff14')), `検索「FF14」→ ${hit.length} 件、すべて当てはまる`);
    await p.fill('[data-q]', 'ぶいきゃす'); await p.waitForTimeout(400);
    ok(await vis(p, '[data-item]') === items.filter((i) => i.q.includes('ぶいきゃす')).length, '検索「ぶいきゃす」→ 全カテゴリーから');
    await p.fill('[data-q]', 'zzzzz'); await p.waitForTimeout(400);
    ok(await vis(p, '[data-empty]') === 1, '0 件のとき「見つかりませんでした」');
    await p.click('[data-empty] [data-q-clear]'); await p.waitForTimeout(300);
    ok(await vis(p, '[data-empty]') === 0 && await vis(p, '[data-panel]') === 1, '検索をやめると元に戻る');
  }
  ok(errors.length === 0, `コンソールのエラー なし${errors.length ? '：' + errors.slice(0, 3).join(' | ') : ''}`);
  await ctx.close();

  // 8. 直リンク #stream-game
  const d = await open(W, '#stream-game');
  await d.p.waitForTimeout(800);
  const st = await d.p.evaluate(() => ({ panel: [...document.querySelectorAll('[data-panel]')].filter((e) => !e.hidden).map((e) => e.id), groups: [...document.querySelectorAll('#stream [data-group]')].filter((e) => !e.hidden).map((e) => e.id), top: document.querySelector('#stream-game').getBoundingClientRect().top }));
  ok(st.panel.join() === 'stream', '直リンク #stream-game で配信アーカイブが開く');
  ok(mode === 'filter' ? st.groups.join() === 'stream-game' : st.groups.length === 5, mode === 'filter' ? '…ゲーム実況だけに絞られる' : '…棚はすべて並ぶ');
  ok(st.top > -40 && st.top < 900, `…画面に入る（top ${Math.round(st.top)}）`);
  await d.ctx.close();
}

// 9. JS なし：全部見える
const n = await open(1440, '', false);
const shown = await vis(n.p, '[data-item]');
ok(shown === items.length, `JS なしで全作品が見える（${shown}/${items.length}）`);
ok(await vis(n.p, '[data-panel]') === categories.length, 'JS なしで 5 つの大カテゴリーが縦に並ぶ');
await n.ctx.close();

await b.close();
function itemsOfCat(k) { return items.filter((i) => i.cat.key === k && !i.illust).map((i) => i.id); }
console.log(fails.length ? `\n${fails.length} FAIL` : '\nALL OK');
process.exit(fails.length ? 1 : 0);
