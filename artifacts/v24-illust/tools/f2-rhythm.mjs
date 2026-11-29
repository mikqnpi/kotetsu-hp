// F2 の余白が「間隔の段」に乗っているかを測る。node artifacts/v24-illust/tools/f2-rhythm.mjs [dir] [幅…]（幅を省くと 320・390・640・768・1024・1280・1440）
//   段 = 4・8・12・16・24・32・48・64・96（と 0）。行間は 4 の倍数。
//   測るもの：padding の 4 辺、margin の上下、gap（行・列）、文字を直接持つ要素の line-height。計算後の値（px）で見る。
//   測る範囲：PICK UP・アーカイブ・こてつについて・お仕事のご依頼・フッター・拡大表示の中身すべてと、TOP のキャッチ。
//   測らないもの：絵（svg・飾り・--u で置く店先の場面、額と金のプレート。TOP の節の上の余白はヘッダーとひさしの高さ）、左右の margin と .op-go の上の margin（auto が px になるため）、入力欄（ブラウザーの既定値）。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = args.find((a) => !/^\d+$/.test(a)) || 'f2-wanko';
const Ws = args.filter((a) => /^\d+$/.test(a)).map(Number);
const b = await chromium.launch({ channel: 'chrome' });
const found = new Map();
for (const W of Ws.length ? Ws : [320, 390, 640, 768, 1024, 1280, 1440]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  const rows = await p.evaluate(() => {
    const STEP = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96], out = [];
    const on = (v) => STEP.some((s) => Math.abs(v - s) < 0.05);
    const els = [...document.querySelectorAll('#top .catch, :is(#pick,#archive,#profile,#contact,footer,.lb), :is(#pick,#archive,#profile,#contact,footer,.lb) *')];
    for (const el of els) {
      if (el.closest('svg,[aria-hidden="true"],.sr-only,.sr,input,.frame,.brass')) continue;
      const c = getComputedStyle(el), name = el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '');
      for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap']) {
        const v = parseFloat(c[k]);
        if (k === 'marginTop' && el.matches('.op-go')) continue;
        if (!Number.isNaN(v) && !on(v)) out.push(`${name} ${k}=${+v.toFixed(2)}`);
      }
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
        const lh = parseFloat(c.lineHeight);
        if (Number.isNaN(lh)) out.push(`${name} lineHeight=${c.lineHeight}`); // normal は字の大きさ任せで、段に乗らない
        else if (Math.abs(lh / 4 - Math.round(lh / 4)) > 0.02) out.push(`${name} lineHeight=${+lh.toFixed(2)}`);
      }
    }
    return out;
  });
  for (const r of new Set(rows)) found.set(r, [...(found.get(r) || []), W]);
  await p.close();
}
await b.close();
const list = [...found].sort((a, c) => a[0].localeCompare(c[0]));
for (const [r, ws] of list) console.log(`${r}  @${ws.join(',')}`);
console.log(list.length ? `NG 段から外れた値 ${list.length} 件（${dir}）` : `余白と行間 すべて段の上（${dir}）`);
process.exit(list.length ? 1 : 0);
