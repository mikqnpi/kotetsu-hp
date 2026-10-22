// Decor contract check for docs/brief-v9-decor.md §2.
// Usage: node tools/check-decor.mjs [pattern-folder ...]   (default: all in patterns/)
// For each pattern x device (PC 1440 / SP 390), with ?intro=0:
//   - every content section (<section id>, <footer>) has >= MIN props/peeks and the page has seams between sections
//   - decor is aria-hidden and pointer-events:none (unless data-decor-interactive)
//   - visible decor does not cover text (p,h1-h4,li,a,button,label,input,textarea,dt,dd,td,th) by > 12% of the text box
//     (exempt with data-decor-overlap="ok", e.g. tape on a photo corner)
//   - no horizontal overflow
// Exit 0 only when everything passes. Prints a per-section table.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html')))
  .map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
const devices = [
  { key: 'pc', width: 1440, height: 900, minProps: 2 },
  { key: 'sp', width: 390, height: 844, minProps: 1 },
];

function audit({ minProps }) {
  const vis = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  };
  const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); return o; };
  const sy = window.scrollY;
  const abs = (r) => ({ l: r.left, t: r.top + sy, r: r.right, b: r.bottom + sy, w: r.width, h: r.height });

  const decor = [...document.querySelectorAll('[data-decor]')].filter((d) => !d.closest('#intro'));
  const issues = [];
  for (const d of decor) {
    const ah = d.closest('[aria-hidden="true"]');
    if (!ah) issues.push(`not aria-hidden: ${d.dataset.decor} ${d.className?.baseVal ?? d.className}`);
    if (!d.hasAttribute('data-decor-interactive') && getComputedStyle(d).pointerEvents !== 'none')
      issues.push(`pointer-events not none: ${d.dataset.decor} ${d.className?.baseVal ?? d.className}`);
  }

  const sections = [...document.querySelectorAll('main section[id], body > section[id], footer')].filter((s) => !s.closest('#intro') && vis(s));
  const rows = [];
  for (const s of sections) {
    const sid = s.id || 'footer';
    const own = decor.filter((d) => (s.contains(d) || d.dataset.decorFor === sid) && vis(d) && opacity(d) > 0.05);
    const props = own.filter((d) => /^(prop|peek)$/.test(d.dataset.decor)).length;
    const seams = own.filter((d) => d.dataset.decor === 'seam').length;
    const fx = own.filter((d) => d.dataset.decor === 'fx').length;
    const bg = own.filter((d) => d.dataset.decor === 'bg').length;
    rows.push({ sid, props, seams, bg, fx, ok: props >= minProps });
  }
  const totalSeams = decor.filter((d) => d.dataset.decor === 'seam' && vis(d)).length;

  // overlap
  const texts = [...document.querySelectorAll('p,h1,h2,h3,h4,li,a,button,label,input,textarea,dt,dd,td,th')]
    .filter((t) => !t.closest('#intro') && !t.closest('[data-decor]') && vis(t) && (t.innerText || t.value || t.placeholder || '').trim().length);
  const textBoxes = texts.map((t) => ({ t, r: abs(t.getBoundingClientRect()) })).filter((x) => x.r.w * x.r.h > 0);
  const overlaps = [];
  for (const d of decor) {
    if (!/^(prop|peek)$/.test(d.dataset.decor) || d.dataset.decorOverlap === 'ok' || !vis(d) || opacity(d) < 0.3) continue;
    const r = abs(d.getBoundingClientRect());
    for (const { t, r: q } of textBoxes) {
      if (d.contains(t) || t.contains(d)) continue;
      const iw = Math.min(r.r, q.r) - Math.max(r.l, q.l), ih = Math.min(r.b, q.b) - Math.max(r.t, q.t);
      if (iw <= 0 || ih <= 0) continue;
      const frac = (iw * ih) / (q.w * q.h);
      if (frac > 0.12) {
        // confirm the decor is actually painted on top at the overlap centre
        const cx = Math.max(r.l, q.l) + iw / 2, cy = Math.max(r.t, q.t) + ih / 2 - sy;
        if (cy < 0 || cy > innerHeight) { overlaps.push({ decor: (d.className?.baseVal ?? d.className) + '', text: (t.innerText || '').slice(0, 24), frac: +frac.toFixed(2), unverified: true }); continue; }
        const top = document.elementsFromPoint(cx, cy);
        const di = top.findIndex((e) => e === d || d.contains(e)), ti = top.findIndex((e) => e === t || t.contains(e));
        if (di !== -1 && (ti === -1 || di < ti)) overlaps.push({ decor: (d.className?.baseVal ?? d.className) + '', text: (t.innerText || '').slice(0, 24), frac: +frac.toFixed(2) });
      }
    }
  }
  const overflowX = document.documentElement.scrollWidth - innerWidth;
  // density: every window of height gapH must contain at least one visible prop/peek/seam
  const gapH = innerWidth > 700 ? 900 : 1100;
  const docH = document.documentElement.scrollHeight;
  const dr = decor.filter((d) => /^(prop|peek|seam)$/.test(d.dataset.decor) && vis(d) && opacity(d) > 0.25)
    .map((d) => abs(d.getBoundingClientRect())).filter((r) => r.r > 0 && r.l < innerWidth);
  const gaps = [];
  for (let y = 0; y + gapH <= docH; y += gapH / 3) {
    if (!dr.some((r) => r.b > y && r.t < y + gapH)) gaps.push(Math.round(y));
  }
  return { rows, totalSeams, gaps, issues: [...new Set(issues)].slice(0, 20), overlaps: overlaps.slice(0, 30), overflowX, decorCount: decor.length };
}

let fail = 0;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const name of selected) {
    for (const dev of devices) {
      const page = await browser.newPage({ viewport: { width: dev.width, height: dev.height }, reducedMotion: 'reduce' });
      await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=0', { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(500);
      // scroll through so lazy/in-view decor initialises, then check with each viewport position for elementsFromPoint
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      const merged = { rows: null, overlaps: [], issues: [], totalSeams: 0, overflowX: 0, decorCount: 0 };
      for (let y = 0; y < h; y += dev.height * 0.8) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(60);
        const r = await page.evaluate(audit, { minProps: dev.minProps });
        merged.gaps = r.gaps; merged.rows = r.rows; merged.totalSeams = r.totalSeams; merged.issues = r.issues; merged.decorCount = r.decorCount;
        merged.overflowX = Math.max(merged.overflowX, r.overflowX);
        for (const o of r.overlaps) if (!o.unverified && !merged.overlaps.some((m) => m.decor === o.decor && m.text === o.text)) merged.overlaps.push(o);
      }
      const minSeams = Math.max(3, Math.floor(merged.rows.length * 0.6));
      const badRows = merged.rows.filter((r) => !r.ok);
      const ok = !badRows.length && merged.totalSeams >= minSeams && !merged.issues.length && !merged.overlaps.length && merged.overflowX <= 1 && !merged.gaps.length;
      if (!ok) fail++;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${dev.key}  decor=${merged.decorCount} seams=${merged.totalSeams}/${minSeams} overflowX=${merged.overflowX}`);
      console.log('   ' + merged.rows.map((r) => `${r.ok ? '' : '!'}${r.sid}:${r.props}p/${r.seams}s`).join('  '));
      if (merged.gaps.length) console.log(`   bare stretches (no prop/peek/seam within ${dev.key === 'pc' ? 900 : 1100}px from y=): ${merged.gaps.join(', ')}`);
      for (const i of merged.issues) console.log('   issue: ' + i);
      for (const o of merged.overlaps) console.log(`   overlap: decor "${o.decor}" covers "${o.text}" (${o.frac})`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
process.exit(fail ? 1 : 0);
