// Design-quality gate for the v22 showcase pages (docs/v22-design-quality.md).
// Usage: node tools/design-lint.mjs <pattern> <page> [--root=artifacts/v22]
// Measures layout facts a reviewer would otherwise eyeball. Exit 1 on any failure.
//  1 type scale        every visible text size in <main> is a token of the scale (1440 and 390)
//  2 hero above fold   [data-hero-title], the hero [data-art] and [data-hero-cta] fully inside the first viewport
//  3 hero title size   [data-hero-title] >= 56px at 1440, >= 32px at 390
//  4 titles            every [data-work-title]: word-break auto-phrase, text-wrap balance, <= 2 lines, not clipped
//  5 grid              at 1440 the left edge of h1/h2, [data-hero-title], [data-art], [data-index] sits on a 12-col grid line
//  6 empty bands       no vertical band inside <main> taller than 200px (1440) / 160px (390) without content
//  7 index rhythm      inside each [data-index]: equal art sizes per ratio, equal gaps, one title size
//  8 clipping          no text element is cut by overflow (scrollWidth > clientWidth without ellipsis)
//  9 footer            footer <= 260px tall at 1440 and <= 320px at 390 on showcase pages
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const pos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const [design, page] = pos;
if (!design || !page) { console.error('usage: design-lint.mjs <pattern> <page> [--root=artifacts/v22]'); process.exit(2); }
const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v22').slice(7);
const file = path.resolve(`${ROOT}/${design}/${page}.html`);
if (!fs.existsSync(file)) { console.error('missing ' + file); process.exit(2); }
const SCALE = [16, 17, 18, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 120];
const GRID = {max: 1200, cols: 12, gutter: 24};
const fails = [], notes = [];
const b = await chromium.launch({channel: 'chrome'});

for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({viewport: {width: w, height: h}, reducedMotion: 'reduce'});
  const p = await ctx.newPage();
  await p.goto(pathToFileURL(file).href + '?intro=0', {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.querySelectorAll('canvas[data-kv]')].every(c => c.classList.contains('kv-ready')), null, {timeout: 8000}).catch(() => {});
  await p.waitForTimeout(200);
  const r = await p.evaluate(({SCALE, GRID, w, h}) => {
    const out = {fail: [], note: []}; const F = m => out.fail.push(m);
    const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const main = document.querySelector('main'); if (!main) { F('no <main>'); return out; }
    const header = document.querySelector('#site-header'); const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    // 1 type scale
    const sizes = new Map();
    const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const leaves = [];
    while (tw.nextNode()) { const t = tw.currentNode; const el = t.parentElement; if (!t.textContent.trim() || !el || !vis(el) || el.closest('[aria-hidden="true"],svg,.sr-only')) continue; const fs = Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10; leaves.push({el, fs}); if (!SCALE.some(s => Math.abs(s - fs) <= 0.6)) sizes.set(fs, (sizes.get(fs) || 0) + 1); }
    if (sizes.size) F(`type scale: off-scale sizes ${[...sizes].map(([s, n]) => `${s}px×${n}`).join(', ')} (scale ${SCALE.join('/')})`);
    // 2/3 hero
    const ht = document.querySelector('[data-hero-title]'), hc = document.querySelector('[data-hero-cta]');
    const art = [...document.querySelectorAll('[data-art]')].filter(vis).sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0];
    const inFold = (e, n) => { if (!e) { F(`hero: missing ${n}`); return; } const b = e.getBoundingClientRect(); if (b.top < headerBottom - 1 || b.bottom > h + 1 || b.left < -1 || b.right > w + 1) F(`hero: ${n} not fully in the first viewport (top ${Math.round(b.top)}, bottom ${Math.round(b.bottom)}, header ${Math.round(headerBottom)})`); };
    inFold(ht, '[data-hero-title]'); inFold(hc, '[data-hero-cta]');
    if (art) { const b = art.getBoundingClientRect(); const visH = Math.min(b.bottom, h) - Math.max(b.top, headerBottom); if (visH < Math.min(b.height, h - headerBottom) * 0.85) F(`hero: main artwork mostly below the fold (visible ${Math.round(visH)} of ${Math.round(b.height)}px)`); out.note.push(`hero art ${Math.round(b.width)}×${Math.round(b.height)}`); }
    else F('hero: no [data-art]');
    // minimum depends on the title-length step from keyvisual.titleHTML (docs/v22-design-quality.md 1-4/1-5)
    if (ht) { const fs = parseFloat(getComputedStyle(ht).fontSize); const step = ht.matches('.kv-tstep-3') || ht.querySelector('.kv-tstep-3') ? 3 : ht.matches('.kv-tstep-2') || ht.querySelector('.kv-tstep-2') ? 2 : 1; const min = w >= 1024 ? [56, 48, 40][step - 1] : [32, 28, 28][step - 1]; if (fs < min) F(`hero title ${fs}px < ${min}px (title step ${step})`); }
    // 4 titles
    for (const t of document.querySelectorAll('[data-work-title]')) {
      if (!vis(t)) continue; const s = getComputedStyle(t); const name = t.textContent.trim().slice(0, 18);
      if (s.wordBreak !== 'auto-phrase') F(`title 「${name}」: word-break must be auto-phrase (is ${s.wordBreak})`);
      if (!/balance|pretty/.test(s.textWrap || s.textWrapStyle || '')) F(`title 「${name}」: text-wrap must be balance`);
      const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.5; const lines = Math.round(t.getBoundingClientRect().height / lh);
      if (lines > 2 && !t.hasAttribute('data-title-long')) F(`title 「${name}」: ${lines} lines (max 2)`);
      if (t.scrollWidth > t.clientWidth + 1 && s.textOverflow !== 'ellipsis') F(`title 「${name}」: clipped horizontally`);
    }
    // 5 grid (desktop)
    if (w >= 1440) {
      const cont = Math.min(GRID.max, w - 2 * 48), left0 = (w - cont) / 2, colW = (cont - GRID.gutter * (GRID.cols - 1)) / GRID.cols;
      const lines = [0, ...Array.from({length: GRID.cols}, (_, i) => i * (colW + GRID.gutter))].map(x => left0 + x).concat([left0 + cont]);
      const off = [];
      for (const e of main.querySelectorAll('h1,h2,[data-hero-title],[data-art],[data-index]')) {
        if (!vis(e) || e.closest('[data-index] [data-index]') || e.hasAttribute('data-bleed')) continue;
        if (e.matches('[data-art]') && e.closest('[data-index]')) continue; // items inside an index are checked by rhythm
        const x = e.getBoundingClientRect().left; if (x <= 1) continue; // full-bleed
        if (!lines.some(l => Math.abs(l - x) <= 3)) off.push(`${e.tagName.toLowerCase()}${e.dataset.workTitle !== undefined ? '[title]' : ''}${e.hasAttribute('data-art') ? '[art]' : ''}${e.hasAttribute('data-index') ? '[index]' : ''}@${Math.round(x)}`);
      }
      if (off.length) F(`grid: left edges off the 12-col grid (container ${Math.round(cont)}px): ${off.slice(0, 8).join(', ')}`);
    }
    // 6 empty bands inside main
    const cover = [];
    for (const l of leaves) { const b = l.el.getBoundingClientRect(); cover.push([b.top + scrollY, b.bottom + scrollY]); }
    for (const e of main.querySelectorAll('img,canvas,video,[data-art],button,a')) { if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.height >= 24) cover.push([b.top + scrollY, b.bottom + scrollY]); }
    for (const e of main.querySelectorAll('svg[data-decor]')) { if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.width * b.height >= 60 * 60) cover.push([b.top + scrollY, b.bottom + scrollY]); }
    cover.sort((a, b) => a[0] - b[0]);
    const mb = main.getBoundingClientRect(); let y = mb.top + scrollY, worst = [0, 0];
    for (const [a, z] of cover) { if (a - y > worst[1] - worst[0]) worst = [y, a]; y = Math.max(y, z); }
    if (mb.bottom + scrollY - y > worst[1] - worst[0]) worst = [y, mb.bottom + scrollY];
    const maxGap = w >= 1024 ? 200 : 160;
    if (worst[1] - worst[0] > maxGap) F(`empty band ${Math.round(worst[1] - worst[0])}px at y ${Math.round(worst[0])}–${Math.round(worst[1])} (max ${maxGap})`);
    // 7 index rhythm
    for (const ix of main.querySelectorAll('[data-index]')) {
      const items = [...ix.querySelectorAll('[data-art]')].filter(vis); if (items.length < 2) continue;
      const byRatio = {}; for (const it of items) { const b = it.getBoundingClientRect(); const k = (b.width / b.height).toFixed(1); (byRatio[k] ||= []).push(b); }
      for (const [k, arr] of Object.entries(byRatio)) { const ws = arr.map(b => b.width); const mean = ws.reduce((s, x) => s + x, 0) / ws.length; if (ws.some(x => Math.abs(x - mean) > mean * 0.02 + 1)) F(`index ${ix.getAttribute('aria-label') || ''}: art widths differ for ratio ${k} (${ws.map(Math.round).join('/')})`); }
      const rows = {}; for (const it of items) { const b = it.getBoundingClientRect(); (rows[Math.round(b.top / 8)] ||= []).push(b); }
      for (const row of Object.values(rows)) { if (row.length < 3) continue; row.sort((a, b) => a.left - b.left); const gaps = row.slice(1).map((b, i) => b.left - row[i].right); if (Math.max(...gaps) - Math.min(...gaps) > 3) F(`index ${ix.getAttribute('aria-label') || ''}: uneven gaps ${gaps.map(Math.round).join('/')}`); }
      const ts = new Set([...ix.querySelectorAll('[data-work-title]')].filter(vis).map(t => getComputedStyle(t).fontSize)); if (ts.size > 1) F(`index ${ix.getAttribute('aria-label') || ''}: title sizes differ (${[...ts].join(', ')})`);
    }
    // 8 clipping
    const clipped = [];
    for (const l of leaves) { const e = l.el; const s = getComputedStyle(e); if ((s.overflow + s.overflowX).match(/hidden|clip/) && e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== 'ellipsis') clipped.push(e.textContent.trim().slice(0, 14)); }
    if (clipped.length) F('clipped text: ' + [...new Set(clipped)].slice(0, 6).map(t => `「${t}」`).join(' '));
    // 9 footer
    const ft = document.querySelector('footer'); if (ft) { const fh = ft.getBoundingClientRect().height; const max = w >= 1024 ? 260 : 320; if (fh > max) F(`footer ${Math.round(fh)}px tall (max ${max})`); }
    out.note.push(`page ${document.documentElement.scrollHeight}px`);
    return out;
  }, {SCALE, GRID, w, h});
  for (const m of r.fail) fails.push(`[${w}] ${m}`);
  notes.push(`[${w}] ${r.note.join('; ')}`);
  await ctx.close();
}
await b.close();
const tag = `${design}/${page}`;
if (fails.length) { console.log(`FAIL ${tag}\n` + fails.join('\n') + '\n' + notes.join('\n')); process.exit(1); }
console.log(`PASS ${tag}  ${notes.join(' | ')}`);
