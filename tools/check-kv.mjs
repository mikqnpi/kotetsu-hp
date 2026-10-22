// Check that the standing-figure slot ([data-slot="kv"]) meets docs/brief-v8-framing.md §1,§4 (data-crop aware; also [data-slot="profile-bust"]).
// Usage: node tools/check-kv.mjs [pattern-folder ...]   (default: all in patterns/)
// Exit 0 only when every pattern x device passes. Also saves renders/kv/<folder>-pc|sp.png (?intro=0&slots=1).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html')))
  .map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
fs.mkdirSync('renders/kv', { recursive: true });

const FRAC = { full: 1.0, knee: 0.75, waist: 0.5, bust: 0.36 };
const ZONE = { full: 0.22, knee: 0.29, waist: 0.44, bust: 0.60 };
const MINHEAD = {
  pc: { full: 110, knee: 130, waist: 170, bust: 220 },
  sp: { full: 75, knee: 85, waist: 110, bust: 140 },
};
const devices = [
  { key: 'pc', width: 1440, height: 900 },
  { key: 'sp', width: 390, height: 844 },
];

// Runs in the page. Returns raw measurements for the first visible slot matching selector.
function measure({ selector, defCrop, zone, checkZone }) {
  const slots = [...document.querySelectorAll(selector)];
  if (!slots.length) return { error: `no ${selector}` };
  const isHidden = (slot) => {
    const cs = getComputedStyle(slot);
    let hidden = cs.display === 'none' || cs.visibility === 'hidden';
    for (let e = slot.parentElement; e && !hidden; e = e.parentElement) if (getComputedStyle(e).display === 'none') hidden = true;
    const r = slot.getBoundingClientRect();
    return hidden || (r.width === 0 && r.height === 0);
  };
  const slot = slots.find((s) => !isHidden(s));
  if (!slot) return { hidden: true };
  const r = slot.getBoundingClientRect();
  const crop = slot.getAttribute('data-crop') || defCrop;
  const vw = innerWidth, vh = innerHeight;
  const out = { w: Math.round(r.width), h: Math.round(r.height), crop };
  if (!checkZone) return out;

  let headerBottom = 0;
  for (const el of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    if ((s.position !== 'fixed' && s.position !== 'sticky') || s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
    if (el.contains(slot)) continue;
    const b = el.getBoundingClientRect();
    if (b.width < vw * 0.3 || b.height <= 0 || b.height > vh * 0.5) continue;
    if (b.top <= 1 && b.bottom > 0) headerBottom = Math.max(headerBottom, b.bottom);
  }
  const zf = zone[crop] ?? zone.full;
  const headTop = r.top, headBottom = r.top + r.height * zf;
  let covered = 0, total = 0; const coverers = new Set();
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
    const x = r.left + r.width * (i + 0.5) / 5, y = headTop + (headBottom - headTop) * (j + 0.5) / 3;
    total++;
    const el = document.elementFromPoint(x, y);
    if (el && el !== slot && !slot.contains(el)) {
      covered++;
      coverers.add(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''));
    }
  }
  return {
    ...out, headerBottom: Math.round(headerBottom), headTop: Math.round(headTop), headBottom: Math.round(headBottom),
    headIn: headTop >= headerBottom - 0.5 && headBottom <= vh + 0.5 && r.left >= -0.5 && r.right <= vw + 0.5,
    covered, total, coverers: [...coverers].slice(0, 4),
  };
}

function sizeCheck(m, d, reasons) {
  if (!FRAC[m.crop]) { reasons.push(`unknown data-crop "${m.crop}"`); return NaN; }
  const head = Math.round((m.h / FRAC[m.crop]) * 0.16);
  const min = MINHEAD[d.key][m.crop];
  if (head < min) reasons.push(`head ${head}px < ${min}px (${m.crop})`);
  return head;
}
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = false;
try {
  for (const name of selected) {
    const url = pathToFileURL(path.resolve('patterns', name, 'index.html')).href;
    for (const d of devices) {
      const page = await browser.newPage({ viewport: { width: d.width, height: d.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const reasons = [];
      let line; const profileLines = [];
      try {
        await page.goto(url + '?intro=0', { waitUntil: 'networkidle', timeout: 60000 });
        await page.evaluate(() => document.fonts.ready);
        await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;scroll-behavior:auto!important}' });
        await page.waitForTimeout(300);
        const m = await page.evaluate(measure, { selector: '[data-slot="kv"]', defCrop: 'full', zone: ZONE, checkZone: true });
        if (m.error) reasons.push(m.error);
        else if (m.hidden) reasons.push('kv is display:none / hidden');
        if (m.error || m.hidden) {
          line = `${name} ${d.key} kv  -  `;
        } else {
          const head = sizeCheck(m, d, reasons);
          if (!m.headIn) reasons.push(`head zone ${m.headTop}-${m.headBottom} outside view (${m.headerBottom}-${d.height})`);
          if (m.covered > 0) reasons.push(`${m.covered}/${m.total} head points covered by ${m.coverers.join(',')}`);
          line = `${name} ${d.key} kv  ${m.w}x${m.h}  crop ${m.crop}  head ${head}px  zone ${m.headIn ? 'IN' : 'OUT'}  covered ${m.covered}/${m.total}  `;
        }
        const pm = await page.evaluate(measure, { selector: '[data-slot="profile-bust"]', defCrop: 'bust', zone: ZONE, checkZone: false });
        const preasons = [];
        let pline;
        if (pm.error) { preasons.push(pm.error); pline = `${name} ${d.key} profile-bust  -  `; }
        else if (pm.hidden) { preasons.push('profile-bust hidden'); pline = `${name} ${d.key} profile-bust  -  `; }
        else {
          const ph = sizeCheck(pm, d, preasons);
          pline = `${name} ${d.key} profile-bust  ${pm.w}x${pm.h}  crop ${pm.crop}  head ${ph}px  `;
        }
        profileLines.push(`${pline}${preasons.length ? 'FAIL :: ' + preasons.join(' | ') : 'PASS'}`);
        if (preasons.length) failed = true;
        // review screenshot with slot labels
        await page.goto(url + '?intro=0&slots=1', { waitUntil: 'networkidle', timeout: 60000 });
        await page.evaluate(() => document.fonts.ready);
        await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;scroll-behavior:auto!important}' });
        await page.waitForTimeout(300);
        await page.screenshot({ path: `renders/kv/${name}-${d.key}.png` });
      } catch (e) {
        reasons.push('error: ' + e.message.split('\n')[0]);
        line = line || `${name} ${d.key}  -  `;
      }
      console.log(`${line}${reasons.length ? 'FAIL :: ' + reasons.join(' | ') : 'PASS'}`);
      for (const pl of profileLines) console.log(pl);
      if (reasons.length) failed = true;
      await page.close();
    }
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);

