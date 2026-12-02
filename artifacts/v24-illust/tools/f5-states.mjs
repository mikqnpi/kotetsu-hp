// F5 で足した状態を撮って確かめる。node artifacts/v24-illust/tools/f5-states.mjs [dir]
//   1) アーカイブの途中（分類バーが上に貼り付く幅では、メニューの札と重なっていないか）  2) 表情：窓と額を押すと絵が替わる（大きさ・位置は同じ）
//   3) イラストの面  4) 検索 0 件の顔  5) 面ごとの末尾のリンク（小カテゴリーごとの「YouTubeですべて見る」の数）
//   画像：renders/_s/<dir>-st-<幅>-<名前>.jpg
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const dir = process.argv[2] || 'f5-wanko';
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0';
const out = path.resolve('artifacts/v24-illust/renders/_s');
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const say = (ok, m) => { if (!ok) bad++; console.log(`  ${ok ? 'OK' : 'NG'} ${m}`); };
for (const [W, H] of [[1440, 900], [768, 1024], [390, 844]]) {
  console.log(`== ${dir} ${W}`);
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const shot = (n) => p.screenshot({ path: path.join(out, `${dir}-st-${W}-${n}.jpg`), type: 'jpeg', quality: 80 });
  // 2) 表情
  for (const [name, sel] of [['窓', '#top .x5-face'], ['額', '#profile .x5-face']]) {
    const btn = await p.$(sel);
    if (!btn) { console.log(`  -  ${name}：表情のボタンなし`); continue; }
    await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    const get = () => btn.evaluate((x) => { const i = x.parentElement.querySelector('img'), r = i.getBoundingClientRect(); return [i.currentSrc.split('/').pop(), Math.round(r.width), Math.round(r.height), Math.round(r.left), Math.round(r.top + scrollY)]; });
    const a = await get(); await btn.click(); await p.waitForTimeout(900); const c = await get();
    if (name === '額' || W !== 768) await shot(name === '窓' ? 'face-win' : 'face-fr');
    await btn.click(); await p.waitForTimeout(700); const d2 = await get(); await btn.click(); await p.waitForTimeout(700); const e = await get();
    say(a[0] !== c[0] && c[0] !== d2[0] && e[0] === a[0] && a.slice(1).join() === c.slice(1).join() && a.slice(1).join() === d2.slice(1).join(), `${name}：押すと ${a[0]} → ${c[0]} → ${d2[0]} → ${e[0]}。大きさと位置 ${a.slice(1).join(',')} のまま`);
  }
  // 1) アーカイブの途中
  await p.evaluate(() => { location.hash = '#music'; }); await p.waitForTimeout(500);
  await p.evaluate(() => { const g = document.querySelector('#music [data-group]:nth-of-type(2)') || document.querySelector('#music'); scrollTo(0, g.getBoundingClientRect().top + scrollY - 40); }); await p.waitForTimeout(500);
  await shot('archive-mid');
  const ov = await p.evaluate(() => { const t = document.getElementById('menu-trigger').getBoundingClientRect(); return [...document.querySelectorAll('#archive a, #archive button, #archive input')].filter((e) => { const q = e.getBoundingClientRect(), c = getComputedStyle(e); return q.width > 1 && c.visibility !== 'hidden' && ['sticky', 'fixed'].includes(getComputedStyle(e.closest('.oc-board, .oc-side, nav, form') || e).position) && q.left < t.right && q.right > t.left && q.top < t.bottom && q.bottom > t.top; }).map((e) => e.textContent.trim().slice(0, 10)); });
  say(!ov.length, `貼り付いた分類バーと札の重なり ${ov.length} 件 ${ov.join(' / ')}`);
  // 3) イラスト
  await p.evaluate(() => { location.hash = '#illust'; }); await p.waitForTimeout(700);
  await p.evaluate(() => scrollTo(0, document.querySelector('#illust').getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(600);
  await shot('illust');
  // カードの数は build.mjs の works の件数。MiqEdit で編集する採用 2 案（宣言 data-miq-fields がある）は、編集で増減するので 1 枚以上だけを見る
  const nWorks = (fs.readFileSync(path.resolve('artifacts/v24-illust/build.mjs'), 'utf8').match(/^  \{ key: '(?:g|gal)-[\w-]+', sub: /gm) || []).length;
  const ill = await p.evaluate(() => ({ acr: !!document.querySelector('#illust .acr'), n: document.querySelectorAll('#illust .gw-it').length, miq: !!document.querySelector('script[data-miq-fields]') }));
  say(!ill.acr && (ill.miq ? ill.n >= 1 : ill.n === nWorks), `イラスト：カード ${ill.n} 枚（${ill.miq ? 'MiqEdit の案は 1 枚以上' : `build.mjs の ${nWorks} 件`}）、制作者名の行なし`);
  // 採用 2 案（タグとページ）：見えているカード（computed display）を数える。タグごとに「そのタグの枚数」と「1 ページの枚数（PC 24・スマホ 12）」の小さい方。
  //   2 ページ目・検索中（絞り込みとページを効かせない）も見る。2026-12-02 に、並べ方の CSS が隠す規則に勝って、タグが効かなくなったのを見逃したので足した
  if (ill.miq) {
    const per = W <= 767 ? 12 : 24;
    const vis = () => p.evaluate(() => [...document.querySelectorAll('#illust .gw-it')].filter((x) => x.getClientRects().length).length);
    const tags = await p.evaluate(() => [...document.querySelectorAll('#illust [data-tag-btn]')].map((x) => x.dataset.tagBtn));
    const bad0 = [];
    for (const t of tags) {
      await p.click(`#illust [data-tag-btn="${t}"]`); await p.waitForTimeout(150);
      const n = await p.evaluate((t) => [...document.querySelectorAll('#illust .gw-it[data-tag]')].filter((c) => t === 'all' || c.dataset.tag === t).length, t);
      const v = await vis(); if (v !== Math.min(n, per)) bad0.push(`${t} ${v}/${Math.min(n, per)}`);
      if (n > per) {
        await p.click('#illust .gw-pages [data-page-go="2"]'); await p.waitForTimeout(150);
        const v2 = await vis(); if (v2 !== Math.min(n - per, per)) bad0.push(`${t} の 2 ページ目 ${v2}/${Math.min(n - per, per)}`);
      }
    }
    await p.click('#illust [data-tag-btn="sd"]'); await p.waitForTimeout(150);
    await p.fill('#oc-q', 'クリスマス'); await p.waitForTimeout(500);
    const want = await p.evaluate(() => [...document.querySelectorAll('#illust .gw-it')].filter((c) => (c.dataset.q || '').includes('クリスマス')).length);
    const vq = await vis(); if (vq !== want) bad0.push(`検索 ${vq}/${want}`);
    await p.fill('#oc-q', ''); await p.waitForTimeout(400);
    await p.click('#illust [data-tag-btn="all"]'); await p.waitForTimeout(150);
    say(!bad0.length, `イラスト：タグ ${tags.length} 種・2 ページ目・検索で、見えるカードの数が合う ${bad0.join(' ／ ')}`);
  }
  // 4) 0 件
  await p.evaluate(() => { location.hash = '#music'; }); await p.waitForTimeout(300);
  await p.fill('#oc-q', 'zzzz'); await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo(0, document.querySelector('#archive').getBoundingClientRect().top + scrollY - 70)); await p.waitForTimeout(500);
  await shot('empty');
  say(await p.evaluate(() => { const i = document.querySelector('.x5-cry img'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width > 40; }), '0 件：しょんぼりの顔が読まれて出ている');
  await p.fill('#oc-q', '');
  say(!errs.length, `JS エラー ${errs.length} ${errs[0] || ''}`);
  if (W === 1440) {
    // 5) 面ごとの末尾のリンク
    const t = await p.evaluate(() => [...document.querySelectorAll('.oc-panel')].map((pn) => { const gs = [...pn.querySelectorAll('[data-group]')]; return `${pn.dataset.label}：小カテゴリー ${gs.length}（「YouTubeですべて見る」あり ${gs.filter((g) => g.querySelector('a.asm')).length}。なし＝${gs.filter((g) => !g.querySelector('a.asm')).map((g) => g.dataset.label).join('・') || 'なし'}）、面の末尾の別リンク ${pn.querySelectorAll('a.amore').length}`; }));
    for (const x of t) console.log('  -  ' + x);
  }
  await p.close();
}
await b.close();
console.log(bad ? `NG ${bad} 件` : '状態の確認 すべて OK');
process.exit(bad ? 1 : 0);
