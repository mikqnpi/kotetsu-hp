// Renders keyvisual-preview.html and screenshots it to keyvisual-preview.jpg.   node artifacts/v22/shared/keyvisual-preview.mjs
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {chromium} from 'playwright';
import {keyVisual, keyVisualCSS, fontsQuery} from './keyvisual.mjs';
import {kvScript, fontsLink} from './kit.mjs';
import {songs, utawaku, voices, readings} from './works.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const all = [...songs, ...utawaku, ...voices];
const pick = (arr, t) => arr.find(w => w.title.startsWith(t));
const heroes = {sweet: pick(songs, '恋愛サーキュ'), cool: pick(songs, 'おじゃま虫'), dark: pick(voices, '大好きな配信者')};
// 2x3 grid per mood: 6 different works of that mood (topped up with works of other moods rendered in this mood when fewer exist)
const poolFor = mood => {
  const same = all.filter(w => w.mood === mood && w !== heroes[mood]);
  const rest = all.filter(w => w.mood !== mood);
  return [...same, ...rest].slice(0, 6);
};
const CELLS = [['16:9', 400], ['16:9', 400], ['16:9', 400], ['9:16', 240], ['4:5', 340], ['9:16', 240]];
const row = mood => { const w = heroes[mood];
  return `<section class="row"><h2>${mood} — ${w.title}</h2>
<div class="heros"><div style="width:912px">${keyVisual({work: w, ratio: '16:9', size: 'hero'})}</div><div style="width:360px">${keyVisual({work: w, ratio: '9:16', size: 'hero'})}</div></div>
<div class="grid" data-mood="${mood}">${poolFor(mood).map((x, i) => `<div style="width:${CELLS[i][1]}px">${keyVisual({work: x, ratio: CELLS[i][0], size: 'thumb', mood})}</div>`).join('')}</div></section>`; };

export const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>keyvisual preview</title>${fontsLink(fontsQuery)}
<style>body{margin:0;padding:24px;width:1552px;background:#f6f1ea;font:16px/1.5 "Zen Kaku Gothic New",sans-serif;color:#333}
h2{font-size:16px;margin:0 0 8px}.row{margin-bottom:32px}.heros{display:flex;gap:24px;align-items:flex-start;margin-bottom:16px}
.grid{display:grid;grid-template-columns:repeat(3,max-content);column-gap:24px;row-gap:16px;align-items:start}
${keyVisualCSS}</style></head><body>${Object.keys(heroes).map(row).join('')}<script>${kvScript}</script></body></html>`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(dir, 'keyvisual-preview.html'), html);
  const browser = await chromium.launch({channel: 'chrome'});
  const page = await browser.newPage({viewport: {width: 1600, height: 900}});
  await page.setContent(html, {waitUntil: 'networkidle'}).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelectorAll('.kv canvas.kv-ready').length === document.querySelectorAll('.kv canvas').length, null, {timeout: 15000});
  await page.waitForTimeout(300);
  await page.screenshot({path: join(dir, 'keyvisual-preview.jpg'), type: 'jpeg', quality: 70, fullPage: true});
  const res = await page.evaluate(() => {
    const out = {covers: [], thumbs: []};
    for (const art of document.querySelectorAll('.kv--hero')) {
      const ar = art.getBoundingClientRect(), t = art.querySelector('[data-kv-title]'), tr = t.getBoundingClientRect();
      const v = art.classList.contains('kv--9x16');
      // lettering box: 16:9 = 2.5%..50% of the width; 9:16 = 6%..92% of the height (86%); cap/stack limits per spec
      const boxLen = v ? 0.86 * ar.height : 0.475 * ar.width;
      const cap = v ? 0.22 * ar.width : 0.20 * ar.height, stackMax = v ? 0.34 * ar.width : 0.72 * ar.height;
      const scaled = (v ? tr.width : tr.height) >= stackMax - 1; // stack hit its limit: all lines were scaled down by one factor
      const lines = [...t.querySelectorAll('.kv-line')].map(s => {
        const rs = document.createRange(); rs.selectNodeContents(s);
        const rects = [...rs.getClientRects()].filter(r => r.width > 0 && r.height > 0);
        const a0 = Math.min(...rects.map(r => v ? r.top : r.left)), a1 = Math.max(...rects.map(r => v ? r.bottom : r.right));
        const c0 = Math.min(...rects.map(r => v ? r.left : r.top)), c1 = Math.max(...rects.map(r => v ? r.right : r.bottom));
        const fpx = parseFloat(getComputedStyle(s).fontSize), len = a1 - a0;
        return {text: s.textContent, font: +(fpx / (v ? ar.width : ar.height) * 100).toFixed(2), capped: fpx >= cap - 0.6,
          wPx: +len.toFixed(1), wPctBox: +(len / boxLen * 100).toFixed(1), wPctArt: +(len / (v ? ar.height : ar.width) * 100).toFixed(1),
          hPx: +(c1 - c0).toFixed(1), hPctArt: +((c1 - c0) / (v ? ar.width : ar.height) * 100).toFixed(1), boxes: new Set(rects.map(r => Math.round(v ? r.left : r.top))).size,
          okWidth: len <= boxLen + 0.5 && (len / boxLen >= 0.92 || fpx >= cap - 0.6 || scaled)};
      });
      const stack = v ? tr.width : tr.height;
      out.covers.push({art: art.className.replace(/kv--hero|kv /g, '').trim(), lines,
        stackPctArt: +(stack / (v ? ar.width : ar.height) * 100).toFixed(1), stackLimit: v ? 34 : 72,
        left: +((tr.left - ar.left) / ar.width * 100).toFixed(1), right: +((tr.right - ar.left) / ar.width * 100).toFixed(1),
        top: +((tr.top - ar.top) / ar.height * 100).toFixed(1), bottom: +((tr.bottom - ar.top) / ar.height * 100).toFixed(1),
        insideArt: tr.left >= ar.left - 0.5 && tr.right <= ar.right + 0.5 && tr.top >= ar.top - 0.5 && tr.bottom <= ar.bottom + 0.5,
        stackOk: stack <= stackMax + 0.5 });
    }
    for (const art of document.querySelectorAll('.kv--thumb')) {
      const ar = art.getBoundingClientRect(), s = art.querySelector('.kv-fig-slot').getBoundingClientRect();
      const h = Math.min(s.bottom, ar.bottom) - Math.max(s.top, ar.top);
      // visible figure pixels (alpha > 40) of the canvas, clipped to the thumb
      const c = art.querySelector('canvas'), cw = c.width, ch = c.height, d = c.getContext('2d').getImageData(0, 0, cw, ch).data;
      let y0 = ch, y1 = -1;
      for (let y = 0; y < ch; y++) for (let i = 0; i < cw; i++) if (d[(y * cw + i) * 4 + 3] > 40) { if (y < y0) y0 = y; y1 = y; }
      const k = c.getBoundingClientRect().height / ch, ct = c.getBoundingClientRect().top;
      const px = (Math.min(ct + (y1 + 1) * k, ar.bottom) - Math.max(ct + y0 * k, ar.top)) / ar.height;
      // lettering: one line box per line, inside the art, within the spec box (16:9 -> left 48% of the width, others -> bottom 30%), font cap
      const t = art.querySelector('[data-kv-title]'), tr = t.getBoundingClientRect(), r16 = art.classList.contains('kv--16x9');
      const lines = [...t.querySelectorAll('.kv-line')].map(sp => {
        const rs = document.createRange(); rs.selectNodeContents(sp);
        const rects = [...rs.getClientRects()].filter(r => r.width > 0 && r.height > 0);
        return {boxes: new Set(rects.map(r => Math.round(r.top))).size, fontPct: +(parseFloat(getComputedStyle(sp).fontSize) / ar.height * 100).toFixed(2),
          overflow: sp.scrollWidth > sp.clientWidth + 1};
      });
      const cap = r16 ? 16 : 12;
      const letter = {text: t.textContent, lines: lines.map(l => l.boxes).join(''), maxFontPct: Math.max(...lines.map(l => l.fontPct)),
        capOk: lines.every(l => l.fontPct <= cap + 0.05), oneBox: lines.every(l => l.boxes === 1),
        inside: tr.left >= ar.left - 0.5 && tr.right <= ar.right + 0.5 && tr.top >= ar.top - 0.5 && tr.bottom <= ar.bottom + 0.5,
        zone: r16 ? `x ${((tr.left - ar.left) / ar.width * 100).toFixed(1)}-${((tr.right - ar.left) / ar.width * 100).toFixed(1)}% (<=48)` : `y ${((tr.top - ar.top) / ar.height * 100).toFixed(1)}-${((tr.bottom - ar.top) / ar.height * 100).toFixed(1)}% (>=70)`,
        zoneOk: r16 ? tr.right - ar.left <= 0.48 * ar.width + 0.5 : tr.top - ar.top >= 0.70 * ar.height - 0.5};
      const cs = getComputedStyle(art), kvc = art.className.split(/\s+/);
      const face = (() => { // widest visible row in the top 45% of the canvas (face size indicator)
        let best = 0; for (let y = 0; y < Math.floor(ch * 0.3); y++) { let a = cw, b = -1; for (let i = 0; i < cw; i++) if (d[(y * cw + i) * 4 + 3] > 40) { if (i < a) a = i; b = i; } best = Math.max(best, b - a + 1); }
        return +(best * c.getBoundingClientRect().width / cw / ar.width).toFixed(3); })();
      out.thumbs.push({mood: art.parentElement.parentElement.dataset.mood, ratio: kvc.find(x => /^kv--\d+x\d+$/.test(x)), bg1: cs.getPropertyValue('--kv-bg1').trim(),
        variant: kvc.filter(x => /^kv--(g\d|m\d|mir|bust)$/.test(x)).join(' '), mirrored: getComputedStyle(art.querySelector('.kv-fig-slot')).transform !== 'none',
        slotRatio: +(h / ar.height).toFixed(3), figurePixelRatio: +px.toFixed(3), centreX: +(((s.left + s.right) / 2 - ar.left) / ar.width).toFixed(3), faceW: face, letter});
    }
    return out;
  });
  for (const c of res.covers) {
    console.log(`${c.art}  stack ${c.stackPctArt}% (<= ${c.stackLimit}) inside:${c.insideArt} box x ${c.left}-${c.right}% y ${c.top}-${c.bottom}%`);
    for (const l of c.lines) console.log(`   ${l.text}  font ${l.font}  w ${l.wPx}px = ${l.wPctBox}% box (${l.wPctArt}% art)  h ${l.hPx}px (${l.hPctArt}% art)${l.capped ? ' CAPPED' : ''}${c.stackPctArt >= c.stackLimit - 1 ? ' (stack-scaled)' : ''}${l.okWidth ? '' : ' !!WIDTH'}${l.boxes > 1 ? ' !!WRAP' : ''}`);
  }
  for (const m of ['sweet', 'cool', 'dark']) {
    const ts = res.thumbs.filter(t => t.mood === m);
    const keys = new Set(ts.map(t => `${t.bg1}|${t.variant.replace(/ ?kv--(mir|bust)/g, '')}`));
    console.log(`${m}: ${ts.length} thumbs, ${new Set(ts.map(t => t.bg1)).size} grounds, ${new Set(ts.map(t => t.variant.match(/kv--m\d/)[0])).size} motifs, ${new Set(ts.map(t => t.mirrored)).size} mirror states, ${new Set(ts.map(t => /bust/.test(t.variant))).size} crops, ${keys.size} distinct ground+motif combos`);
    for (const t of ts) console.log(`   ${t.ratio} ${t.bg1} [${t.variant}] mirrored:${t.mirrored} faceW ${t.faceW} fig ${t.figurePixelRatio} | ${t.letter.text} lines:${t.letter.lines} maxFont ${t.letter.maxFontPct}% ${t.letter.zone} oneBox:${t.letter.oneBox} inside:${t.letter.inside} capOk:${t.letter.capOk} zoneOk:${t.letter.zoneOk}`);
  }
  // ---- all works: thumbnail lettering stays inside the art (Range rects), at 9:16 / 4:5 / 16:9 and in every mood ----
  const moods = ['sweet', 'cool', 'dark'], ratios = [['9:16', 220], ['4:5', 300], ['16:9', 400]];
  const cases = all.flatMap(w => ratios.flatMap(([r, wd]) => moods.map(m => ({w, r, wd, m, own: m === w.mood}))));
  const tpage = await browser.newPage({viewport: {width: 1000, height: 900}});
  await tpage.setContent(`<!doctype html><meta charset="utf-8">${fontsLink(fontsQuery)}<style>body{margin:0}${keyVisualCSS}</style><body>${cases.map((c, i) => `<div data-i="${i}" style="width:${c.wd}px">${keyVisual({work: c.w, ratio: c.r, size: 'thumb', mood: c.m})}</div>`).join('')}`, {waitUntil: 'networkidle'}).catch(() => {});
  await tpage.evaluate(() => document.fonts.ready); await tpage.waitForTimeout(300);
  const tres = await tpage.evaluate(() => [...document.querySelectorAll('[data-i]')].map(d => {
    const art = d.querySelector('.kv'), ar = art.getBoundingClientRect();
    return {i: +d.dataset.i, lines: [...art.querySelectorAll('.kv-line')].map(sp => {
      const rs = document.createRange(); rs.selectNodeContents(sp);
      const rects = [...rs.getClientRects()].filter(r => r.width > 0 && r.height > 0);
      return {text: sp.textContent, boxes: new Set(rects.map(r => Math.round(r.top))).size,
        l: Math.min(...rects.map(r => r.left)) - ar.left, r: ar.right - Math.max(...rects.map(r => r.right)), t: Math.min(...rects.map(r => r.top)) - ar.top, b: ar.bottom - Math.max(...rects.map(r => r.bottom)),
        w: ar.width, h: ar.height};
    })};
  }));
  let nLines = 0, bad = [], minMargin = {};
  for (const t of tres) for (const l of t.lines) {
    const c = cases[t.i], key = c.r; nLines++;
    const side = Math.min(l.l, l.r) / l.w * 100;
    minMargin[key] = Math.min(minMargin[key] ?? 99, +side.toFixed(1));
    const six = c.r !== '16:9' ? side >= 6 - 0.2 : l.l >= 0 && l.r >= 0; // 9:16 / 4:5 keep the 6% inner margin
    if (!(six && l.t >= 0 && l.b >= 0) || l.boxes !== 1) bad.push(`${c.r} ${c.m}${c.own ? '*' : ''} ${l.text} L${(l.l / l.w * 100).toFixed(1)} R${(l.r / l.w * 100).toFixed(1)} T${l.t.toFixed(1)} B${l.b.toFixed(1)} boxes${l.boxes}`);
  }
  console.log(`thumb lettering: ${all.length} works x 3 ratios x 3 moods, ${nLines} lines, outside/margin violations: ${bad.length}; min side margin % by ratio ${JSON.stringify(minMargin)}`);
  for (const b of bad) console.log('   !!', b);
  const hw = tres.map(t => ({t, c: cases[t.i]})).filter(x => x.t.lines.some(l => l.text === 'HoneyWorks'));
  for (const x of hw) { const l = x.t.lines.find(l => l.text === 'HoneyWorks'); console.log(`   HoneyWorks ${x.c.r} ${x.c.m}: left ${(l.l / l.w * 100).toFixed(1)}% right ${(l.r / l.w * 100).toFixed(1)}%`); }

  // ---- page title at 390 / 320 / 1280: nowrap lines, longest line fits the content width (viewport - 40px) ----
  const tm = await import('./keyvisual.mjs');
  const pool = [...all, ...readings];
  for (const [vw, content] of [[390, 350], [320, 280], [1280, 1200]]) {
    const pg = await browser.newPage({viewport: {width: vw, height: 800}});
    await pg.setContent(`<!doctype html><meta charset="utf-8">${fontsLink(fontsQuery)}<style>body{margin:0;padding:0 20px;font-family:"Zen Kaku Gothic New",sans-serif}${tm.titleStepCSS}</style><body>${pool.map(w => tm.titleHTML(w, {as: 'h2'})).join('')}`, {waitUntil: 'networkidle'}).catch(() => {});
    await pg.evaluate(() => document.fonts.ready);
    const r = await pg.evaluate(content => [...document.querySelectorAll('[data-work-title]')].map(h => {
      const spans = [...h.children].map(s => { const rs = document.createRange(); rs.selectNodeContents(s); const rects = [...rs.getClientRects()].filter(q => q.width > 0);
        return {text: s.textContent, boxes: new Set(rects.map(q => Math.round(q.top))).size, w: Math.max(...rects.map(q => q.right)) - Math.min(...rects.map(q => q.left))}; });
      const fs = parseFloat(getComputedStyle(h).fontSize), W = Math.max(...spans.map(s => s.w));
      return {cls: h.className, title: h.dataset.workTitle.slice(0, 12), fs, W: +W.toFixed(1), wrapped: spans.some(s => s.boxes > 1), fits: W <= content + 0.5};
    }), content);
    const badT = r.filter(x => x.wrapped || !x.fits);
    console.log(`title @${vw}px (content ${content}): ${r.length} titles, wrapped/overflow: ${badT.length}; sizes ${[...new Set(r.map(x => x.fs))].join('/')}`);
    for (const x of badT) console.log('   !!', JSON.stringify(x));
    if (vw === 390) for (const x of r.filter(x => /もう戻れ|スケジュ|JraY|大好き/.test(x.title) || x.W > 300)) console.log(`   ${x.cls} ${x.title} fs ${x.fs} longest ${x.W}px`);
    await pg.close();
  }
  await browser.close();
  console.log('wrote keyvisual-preview.jpg');
}
