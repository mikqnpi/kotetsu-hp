// F3 の確認：画面から外したタグ・小カテゴリー・前の呼び名で検索しても、該当の作品が出るか。見出しの段が飛んでいないか。副ラベルが残っていないか。
//   node artifacts/v24-illust/tools/f3-search-check.mjs [dir]
//   ついでに、f-shots が撮らない状態（絞り込み・検索中・0 件・メニュー）を renders/F3-w<幅>-<状態>.jpg に撮る
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = process.argv[2] || 'f3-wanko';
const outDir = path.resolve('artifacts/v24-illust/renders');
// [検索語, 出るはずの題（一部）, 出る件数の下限]
const cases = [
  ['DECO*27', 'おじゃま虫', 1], ['シチュエーションボイス', '雨の日、泣いてた犬耳少女', 4], ['企業案件', 'NTE: Neverness', 4],
  ['こてつぼいす', 'ずっと好きでした', 4], ['一発撮り', 'ピースサイン', 1], ['音楽・音声作品', 'おじゃま虫', 10], ['動画コンテンツ', '今日もおつかれさま。ぎゅーして元気あげるね', 4], ['イラストギャラリー', 'カフェ（仮題）', 10],
  ['歌ってみた', 'こてつとなぁさんが行く', 5], ['制作者名', 'カフェ（仮題）', 10],
];
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const fail = (m) => { bad++; console.log('  NG', m); };
for (const W of [1440, 768, 390]) {
  const p = await b.newPage({ viewport: { width: W, height: W > 1000 ? 900 : 844 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  console.log(`== ${dir} ${W}`);
  // 見えている見出しの段（h1 → h2 → h3 → h4 を飛ばさない）と、今いる面の見出し
  const heads = async (state) => {
    const r = await p.evaluate(() => {
      const vis = (e) => { const c = e.getBoundingClientRect(); return c.width > 0 && c.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => +h.tagName[1]);
      let skip = 0;
      for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skip++;
      return { n: hs.length, skip, first: hs[0], h1: hs.filter((x) => x === 1).length, ph: [...document.querySelectorAll('.oc-ph')].filter(vis).map((h) => h.textContent.trim()) };
    });
    console.log(`  見出し（${state}）: ${r.n} 個、段の飛び ${r.skip}、面の見出し ${JSON.stringify(r.ph)}`);
    if (r.skip || r.first !== 1 || r.h1 !== 1) fail(`見出しの段（${state}）`);
    return r;
  };
  if ((await heads('通常')).ph.length !== 1) fail('通常の表示で、面の見出しが 1 つではない');
  const shot = async (name, sel, h) => {
    const y = await p.evaluate((s) => Math.max(0, Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY) - 30), sel);
    const max = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.evaluate((yy) => scrollTo(0, yy), y);
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(outDir, `F3-w${W}-${name}.jpg`), type: 'jpeg', quality: 78, clip: { x: 0, y, width: W, height: Math.min(h, max - y) }, fullPage: true });
  };
  // 絞り込み
  await p.evaluate(() => window.arcGo('music-situation'));
  await p.waitForTimeout(300);
  if ((await heads('絞り込み')).ph.join() !== '音楽・音声') fail('絞り込み中の面の見出し');
  if (!(await p.evaluate(() => document.querySelector('[data-live]').textContent)).includes('音楽・音声のシチュエーションボイス')) fail('絞り込み中の読み上げ');
  await shot('filter', '#archive', 900);
  // 検索
  for (const [q, title, min] of cases) {
    // F5 からは、イラストのカードの制作者名の行（仮の文言）を外し、検索用の data-q からも外した。「制作者名」は 0 件が正しい（下で別に確かめる）
    // F7・F7b は F6・F6b の店先に光と壁を重ねただけ（検索とメニューは F6 と同じ）なので、F5 以降と同じ期待値で見る
    if (/^f(5|6|7|10)/.test(dir) && q === '制作者名') { await p.fill('#oc-q', q); await p.waitForTimeout(400); const n = await p.evaluate(() => [...document.querySelectorAll('[data-item]')].filter((e) => !e.hidden && e.getBoundingClientRect().height > 1).length); if (n) fail('「制作者名」で ' + n + ' 件出る（0 件のはず）'); else console.log('  OK 「制作者名」 0 件（仮の文言では当たらない）'); continue; }
    await p.fill('#oc-q', q);
    await p.waitForTimeout(350);
    const r = await p.evaluate(() => {
      const its = [...document.querySelectorAll('#archive [data-item]')].filter((e) => !e.hidden && e.getBoundingClientRect().height > 0);
      return { n: its.length, text: its.map((e) => e.textContent).join('|'), live: document.querySelector('[data-live]').textContent, empty: !document.querySelector('[data-empty]').hidden };
    });
    const ok = r.n >= min && r.text.includes(title) && !r.empty && r.live.includes(r.n + '件見つかりました');
    console.log(`  ${ok ? 'OK' : 'NG'} 「${q}」 ${r.n} 件 / 読み上げ「${r.live}」`);
    if (!ok) bad++;
    if (q === '歌ってみた') { if ((await heads('検索中')).ph.join() !== '音楽・音声,活動・案件実績') fail('検索中の面の見出し'); await shot('search', '#archive', 1500); }
  }
  await p.fill('#oc-q', 'zzzzqqqq');
  await p.waitForTimeout(350);
  const e = await p.evaluate(() => ({ empty: !document.querySelector('[data-empty]').hidden, live: document.querySelector('[data-live]').textContent, text: document.querySelector('[data-empty]').innerText.replace(/\s+/g, ' ') }));
  console.log(`  ${e.empty ? 'OK' : 'NG'} 0 件: 「${e.text}」 / 読み上げ「${e.live}」`);
  if (!e.empty || !e.live.includes('見つかりませんでした')) bad++;
  await shot('empty', '#archive', 700);
  await p.click('.oc-reset');
  await p.waitForTimeout(300);
  // タブ（data-go）と、ハッシュでの切り替え
  for (const k of ['stream', 'video-clip', 'illust', 'career-pr']) {
    await p.evaluate((kk) => { location.hash = '#' + kk; }, k);
    await p.waitForTimeout(350);
    const r = await p.evaluate(() => {
      const a = document.querySelector('#archive'), seen = (x) => x.getBoundingClientRect().height > 0;
      return { cat: a.dataset.cat, sub: a.dataset.sub, ph: [...document.querySelectorAll('.oc-ph')].filter(seen).length, items: [...a.querySelectorAll('[data-item]')].filter(seen).length };
    });
    const ok = (r.cat + (r.sub ? '-' + r.sub : '')) === k && r.ph === 1 && r.items > 0;
    console.log(`  ${ok ? 'OK' : 'NG'} #${k}: 見えている作品 ${r.items}`);
    if (!ok) bad++;
  }
  // 副ラベルが残っていないこと
  const left = await p.evaluate(() => ['.oc-chips', '.oc-chip', '.oc-tag', '.op-cats', '.op-sub', '.op-stamp', '.oc-bt', '.brass', '.oc-cls', '.oc-status'].filter((s) => document.querySelector(s)));
  if (left.length) fail('副ラベルが残っている: ' + left.join(' '));
  // メニュー
  await p.evaluate(() => scrollTo(0, 0));
  await p.click('#menu-trigger');
  await p.waitForTimeout(700);
  const m = await p.evaluate(() => [...document.querySelectorAll(':is(#menu-dialog,#menu-book) nav a')].map((a) => [a.textContent.trim(), Math.round(a.getBoundingClientRect().height)]));
  console.log('  メニュー:', m.map((x) => `${x[0]}(${x[1]})`).join(' / '));
  // F6（f6-wanko）は F5 の磨き直しで、メニューと検索用の語は F5 と同じ。期待値は F5 の枝を使う
  // F5 からは、メニューは画面の端の札から出る品書き（#menu-overlay はない）。「上へもどる」の丸を最後の行にまとめたので 10 項目
  // 採用 2 案（plan.menuFold）：一番上に TOP（リンク）を足し、作品アーカイブはリンクから畳みのボタンになったので、リンクの数は同じ 10。
  //   下の 5 項目は押すまで畳むので、畳みを開いてから高さを測る
  const fold = await p.evaluate(() => !!document.querySelector('#menu-book .m5-fold'));
  const MENU_N = /^f(5|6|7|10)/.test(dir) ? 10 : 9;
  if (fold) { await p.click('#menu-book .m5-fold'); await p.waitForTimeout(300); }
  const mh = fold ? await p.evaluate(() => [...document.querySelectorAll('#menu-book nav a')].map((a) => Math.round(a.getBoundingClientRect().height))) : m.map((x) => x[1]);
  if (m.length !== MENU_N || mh.some((h) => h < 44)) fail('メニューの項目');
  await p.screenshot({ path: path.join(outDir, `F3-w${W}-menu.jpg`), type: 'jpeg', quality: 78 });
  await p.click(':is(#menu-dialog,#menu-book) nav a[href="#video"]');
  await p.waitForTimeout(700);
  const after = await p.evaluate(() => ({ open: !(document.querySelector('#menu-overlay') || document.querySelector('#menu-book')).hidden, cat: document.querySelector('#archive').dataset.cat }));
  if (after.open || after.cat !== 'video') fail('メニューから動画へ: ' + JSON.stringify(after));
  if (errs.length) fail('JS エラー: ' + errs.slice(0, 2).join(' / '));
  await p.close();
}
await b.close();
console.log(bad ? `NG ${bad} 件` : '検索・見出し・メニュー すべて OK');
process.exit(bad ? 1 : 0);
