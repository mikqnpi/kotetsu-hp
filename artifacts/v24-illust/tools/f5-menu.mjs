// F5 のメニュー表（画面の端の札＋横に出る品書き）の確認。node artifacts/v24-illust/tools/f5-menu.mjs [dir]
//   1) 札の位置と大きさ（44px 以上）。ページを上から下まで 200px ずつ送り、札の四角に重なる「字のある要素・リンク・ボタン・絵」を数える（.m5 自身とヘッダーの帯は除く）
//   2) 開く：aria-expanded、最初の項目にフォーカス、画面を覆っていない（品書きの外の点で elementFromPoint がページの要素）、背景が inert でない、スクロールできる、画面からはみ出さない
//   3) 閉じる：Esc（札へフォーカスが戻る）／外側を押す／項目を選ぶ（その節へ動く）
//   4) 再読み込みのたびにオープニングが出る（intro-on が 2 回とも付く）。?intro=0・#付き・reduced-motion では出ない
//      （plan.opReduce の採用 2 案は reduced-motion でも出る。head の reduce 判定が残っているかで見分ける。閉じるのは 12 秒まで待つ）
//   画像：renders/_s/<dir>-menu-<幅>.jpg
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dir = process.argv[2] || 'f5-wanko';
const url = pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href;
const out = path.resolve('artifacts/v24-illust/renders/_s');
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
const say = (ok, m) => { if (!ok) bad++; console.log(`  ${ok ? 'OK' : 'NG'} ${m}`); };
for (const [W, H] of [[1440, 900], [1280, 900], [1024, 900], [768, 1024], [390, 844], [320, 568]]) {
  console.log(`== ${dir} ${W}x${H}`);
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const tab = await p.evaluate(() => { const r = document.getElementById('menu-trigger').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
  say(tab[2] >= 44 && tab[3] >= 44 && tab[0] >= 0 && tab[0] + tab[2] <= W && tab[1] >= 0 && tab[1] + tab[3] <= H, `札の位置 left ${tab[0]} top ${tab[1]}、大きさ ${tab[2]}x${tab[3]}（画面 ${W}x${H}）`);
  // 重なり
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  const hits = new Map();
  for (let y = 0; y <= total - H; y += 200) {
    await p.evaluate((yy) => scrollTo(0, yy), y);
    const r = await p.evaluate(() => {
      const t = document.getElementById('menu-trigger').getBoundingClientRect(), outp = [];
      for (const e of document.querySelectorAll('#site-header *, main *, footer *')) {
        if (e.closest('svg,[aria-hidden="true"]') && !e.matches('img')) continue;
        const isText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()), isCtl = e.matches('a[href],button,input');
        if (!isText && !isCtl) continue;
        const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden]')) continue;
        let box = q; // 字は、字の入っている範囲で比べる（箱いっぱいに広がる段落の余白は重なりに数えない）
        if (isText && !isCtl) { const rg = document.createRange(); rg.selectNodeContents(e); const rr = [...rg.getClientRects()]; if (!rr.some((k) => k.left < t.right && k.right > t.left && k.top < t.bottom && k.bottom > t.top)) continue; }
        if (!(box.left < t.right && box.right > t.left && box.top < t.bottom && box.bottom > t.top)) continue;
        // 1023 以下では、札は画面の上に貼り付く帯（ヘッダー。アーカイブの中では分類バー）の中にある。帯は不透明なので、帯の下を通っている字は見えない＝重なりに数えない。
        // 帯より上に描かれている物（帯の中の字・リンクを含む）は数える。帯が不透明かどうかも見る
        // 点は、札と重なっている矩形ごとに取る（折り返した字やリンクは、外枠の中心が行と行の間に落ちることがある）。どれか 1 点で「見えている」と分かれば数える
        const rects = (isText && !isCtl ? (() => { const rg = document.createRange(); rg.selectNodeContents(e); return [...rg.getClientRects()]; })() : [...e.getClientRects()]).filter((k) => k.left < t.right && k.right > t.left && k.top < t.bottom && k.bottom > t.top);
        const seen = (rects.length ? rects : [box]).some((k) => { const cx = (Math.max(k.left, t.left) + Math.min(k.right, t.right)) / 2, cy = (Math.max(k.top, t.top) + Math.min(k.bottom, t.bottom)) / 2;
        const stack = document.elementsFromPoint(cx, cy), band = stack.find((x) => x.matches('#site-header, .oc-board') && ['sticky', 'fixed'].includes(getComputedStyle(x.matches('.oc-board') ? x.closest('.oc-side') : x).position) && /^rgb\(|^rgba\([^)]*, 1\)/.test(getComputedStyle(x).backgroundColor));
        if (band && !band.contains(e) && stack.indexOf(e) > stack.indexOf(band)) return false;
        // 横に送る入れ物（分類バーのタブの列）に切り取られて、その点に描かれていない物も数えない（elementsFromPoint に出ない）。pointer-events:none の物は判定できないので数える
        if (getComputedStyle(e).pointerEvents !== 'none' && !stack.some((x) => x === e || e.contains(x))) return false;
        return true; });
        if (!seen) continue;
        outp.push((e.closest('section[id],footer,#site-header') || {}).id || 'footer');
      }
      return outp;
    });
    for (const s of r) hits.set(s, (hits.get(s) || 0) + 1);
  }
  const hs = [...hits].map(([k, v]) => `${k}:${v}`).join(' ');
  console.log(`  -  札に重なる字・リンク（200px ずつ送って数えた延べ数。節ごと）：${hs || 'なし'}`);
  say(!hits.size, W >= 1024 ? '札は中身の幅の外（右の余白）にあり、字・リンク・ボタンに 1 回も重ならない' : '札は上の帯の中にあり、帯より上に描かれた字・リンク・ボタンに 1 回も重ならない');
  // 札がいちばん上に描かれている（札の 4 辺の中ほどと中心で elementFromPoint が札）
  const onTop = await p.evaluate(() => { const t = document.getElementById('menu-trigger'), r = t.getBoundingClientRect(); const mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2; return [[r.left + 6, my], [r.right - 6, my], [mx, r.top + 6], [mx, r.bottom - 6], [mx, my]].every(([x, y]) => t.contains(document.elementFromPoint(x, y))); });
  say(onTop, '札がいちばん上に描かれている');
  // 開く
  await p.evaluate((yy) => scrollTo(0, yy), Math.round(total / 2));
  await p.click('#menu-trigger'); await p.waitForTimeout(500);
  const o = await p.evaluate(() => { const d = document.getElementById('menu-book'), r = d.getBoundingClientRect(), t = document.getElementById('menu-trigger'); const pt = document.elementFromPoint(Math.max(8, r.left - 40), Math.min(innerHeight - 8, Math.max(8, r.top + 40))); return { hidden: d.hidden, exp: t.getAttribute('aria-expanded'), focus: document.activeElement === d.querySelector('a'), box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], inert: !!document.querySelector('#page[inert],#site-header[inert]'), ovf: getComputedStyle(document.body).overflow, behind: pt ? !pt.closest('.m5') : false, n: d.querySelectorAll('a').length, small: [...d.querySelectorAll('a')].filter((a) => a.getBoundingClientRect().height < 43.5).length, scroll: d.scrollHeight > d.clientHeight }; });
  say(!o.hidden && o.exp === 'true' && o.focus, `開く：aria-expanded=${o.exp}、最初の項目にフォーカス ${o.focus}、項目 ${o.n}（44px 未満 ${o.small}）`);
  say(o.box[0] >= 0 && o.box[2] <= W && o.box[1] >= 0 && o.box[3] <= H, `品書きの四角 ${o.box.join(',')} が画面 ${W}x${H} の中${o.scroll ? '（中だけスクロール）' : ''}`);
  say(!o.inert && o.ovf !== 'hidden' && o.behind, `画面を覆わない：背景 inert ${o.inert}、body overflow ${o.ovf}、品書きの外の点はページの要素 ${o.behind}`);
  await p.screenshot({ path: path.join(out, `${dir}-menu-${W}.jpg`), type: 'jpeg', quality: 80 });
  const y0 = await p.evaluate(() => scrollY); const ox = 24, oy = o.box[0] > 60 ? Math.round(H * 0.3) : Math.round((o.box[3] + H) / 2); /* 品書きの外の点。320 では品書きが幅いっぱいなので、その下 */ await p.mouse.move(ox, oy); await p.mouse.wheel(0, 300); await p.waitForTimeout(400);
  say((await p.evaluate(() => scrollY)) !== y0, '開いたままページをスクロールできる');
  // 閉じる
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  say(await p.evaluate(() => document.getElementById('menu-book').hidden && document.activeElement.id === 'menu-trigger'), 'Esc で閉じ、札へフォーカスが戻る');
  await p.click('#menu-trigger'); await p.waitForTimeout(450); await p.mouse.click(ox, oy); await p.waitForTimeout(150); // 品書きの外（左の端）
  say(await p.evaluate(() => document.getElementById('menu-book').hidden), '外側を押すと閉じる');
  await p.click('#menu-trigger'); await p.waitForTimeout(450); await p.click('#menu-book a[href="#contact"]'); await p.waitForTimeout(700);
  const c = await p.evaluate(() => ({ hidden: document.getElementById('menu-book').hidden, top: Math.round(document.getElementById('contact').getBoundingClientRect().top), hash: location.hash }));
  say(c.hidden && c.hash === '#contact' && c.top < H, `項目を選ぶと閉じて、その節へ動く（#contact の上端 ${c.top}px）`);
  say(!errs.length, `JS エラー ${errs.length} ${errs[0] || ''}`);
  await p.close();
}
// オープニング：再読み込みのたび
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const on = () => p.evaluate(() => document.documentElement.classList.contains('intro-on'));
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForTimeout(300); const a = await on();
  const done = await p.evaluate(() => new Promise((r) => { const id = setInterval(() => { if (!document.documentElement.classList.contains('intro-on')) { clearInterval(id); r(true); } }, 50); setTimeout(() => r(false), 12000); }));
  await p.reload({ waitUntil: 'commit' }); await p.waitForTimeout(300); const c = await on();
  await p.click('#intro-skip'); await p.waitForTimeout(150); const skipped = !(await on());
  await p.goto(url + '?intro=0', { waitUntil: 'commit' }); await p.waitForTimeout(300); const z = await on();
  await p.goto(url + '#pick', { waitUntil: 'commit' }); await p.waitForTimeout(300); const h = await on();
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.goto(url, { waitUntil: 'commit' }); await p.waitForTimeout(300); const r = await on();
  console.log(`== ${dir} オープニング`);
  const opReduce = !(await p.content()).includes("prefers-reduced-motion: reduce)').matches))return");
  say(a && done && c && skipped && !z && !h && r === opReduce, `1 回目 ${a}・終わる ${done}・再読み込みでもう 1 回 ${c}・スキップ ${skipped}／?intro=0 ${z}・#pick ${h}（この 2 つは出ないのが正しい）・reduced-motion ${r}（${opReduce ? '採用 2 案は出るのが正しい' : '出ないのが正しい'}）`);
  await ctx.close();
}
await b.close();
console.log(bad ? `NG ${bad} 件` : 'メニューとオープニング すべて OK');
process.exit(bad ? 1 : 0);
