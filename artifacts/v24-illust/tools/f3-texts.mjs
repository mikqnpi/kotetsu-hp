// 画面に見えている文字の棚卸し。node artifacts/v24-illust/tools/f3-texts.mjs [dir] [幅…]
//   見えている文字（場所・クラス・文言）を、通常／小カテゴリーで絞った状態／検索中／0 件 の 4 つの状態で書き出す。同じ場所の同じ文言は 1 行にまとめる
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = args.find((a) => !/^\d+$/.test(a)) || 'f2-wanko';
const Ws = args.filter((a) => /^\d+$/.test(a)).map(Number);
const b = await chromium.launch({ channel: 'chrome' });
const collect = () => {
  const out = [];
  const seen = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.hidden) return false; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); const el = n.parentElement;
    if (!t || el.closest('script,style,svg,#intro')) continue;
    const sec = el.closest('section[id],header,footer,#menu-dialog,dialog');
    const sr = !!el.closest('.sr-only,.sr') || el.closest('[aria-hidden="true"]') ? (el.closest('[aria-hidden="true"]') ? '飾り' : '読み上げ') : '';
    if (!seen(el) && !el.closest('.sr-only,.sr')) continue;
    out.push([sec ? (sec.id || sec.tagName.toLowerCase()) : '-', (el.className && String(el.className).split(' ')[0]) || el.tagName.toLowerCase(), sr, t].join('\t'));
  }
  return out;
};
for (const W of Ws.length ? Ws : [1440, 390]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  const states = [['通常', async () => {}], ['絞り込み', async () => { await p.evaluate(() => window.arcGo('music-cover')); }], ['検索', async () => { await p.fill('#oc-q', 'pr'); await p.waitForTimeout(300); }], ['0件', async () => { await p.fill('#oc-q', 'zzzz'); await p.waitForTimeout(300); }], ['メニュー', async () => { await p.fill('#oc-q', ''); await p.waitForTimeout(300); await p.click('#menu-trigger'); await p.waitForTimeout(400); }]];
  const base = new Set();
  for (const [name, act] of states) {
    await act();
    const rows = await p.evaluate(collect);
    const cnt = new Map(); for (const r of rows) cnt.set(r, (cnt.get(r) || 0) + 1);
    console.log(`\n## ${dir} ${W} ${name}`);
    for (const [r, n] of cnt) { if (name !== '通常' && base.has(r)) continue; console.log(r + (n > 1 ? `\t×${n}` : '')); if (name === '通常') base.add(r); }
  }
  console.log('live:', await p.evaluate(() => document.querySelector('[data-live]').textContent));
  await p.close();
}
await b.close();
