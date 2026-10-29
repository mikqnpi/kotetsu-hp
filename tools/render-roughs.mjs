// Render each pattern to full-page PC (1440) / SP (390) PNGs, a 1440x900 hero,
// and small JPEG review slices (renders/review/) that image viewers can open.
// Usage: node tools/render-roughs.mjs [pattern-folder ...]   (default: all in patterns/)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html')))
  .map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
fs.mkdirSync('renders/review', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = false;
try {
  for (const name of selected) {
    for (const [suffix, width] of [['pc', 1440], ['sp', 390]]) {
      const page = await browser.newPage({ viewport: { width, height: suffix === 'pc' ? 900 : 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle', timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;scroll-behavior:auto!important}' });
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        externalImages: [...document.images].map((x) => x.getAttribute('src')).filter((s) => s && !s.startsWith('data:')),
        iframes: document.querySelectorAll('iframe').length,
        missingAnchors: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((id) => id && !document.getElementById(id)),
      }));
      const problems = [];
      if (m.scrollWidth > width + 1) problems.push(`horizontal overflow ${m.scrollWidth}px`);
      if (m.externalImages.length) problems.push(`external images: ${m.externalImages.join(', ')}`);
      if (m.iframes) problems.push('iframe present');
      if (m.missingAnchors.length) problems.push(`missing anchors: ${m.missingAnchors.join(', ')}`);
      if (errors.length) problems.push(`JS errors: ${errors.join('; ')}`);

      await page.screenshot({ path: `renders/${name}-${suffix}.png`, fullPage: true });
      if (suffix === 'pc') await page.screenshot({ path: `renders/${name}-hero.png` });

      // Review slices (JPEG, <=1800px each side) so image viewers can open them.
      for (const f of fs.readdirSync('renders/review').filter((f) => f.startsWith(`${name}-${suffix}-`))) {
        const parent=path.resolve('renders/review'),target=path.resolve(parent,f);
        if(path.dirname(target)!==parent)throw Error(`Unexpected review target: ${target}`);
        fs.unlinkSync(target);
      }
      const sliceH = suffix === 'pc' ? 1200 : 1600;
      if (suffix === 'pc') {
        for (let y = 0, i = 1; y < m.height; y += sliceH, i++) {
          await page.screenshot({ path: `renders/review/${name}-pc-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82, fullPage: true, clip: { x: 0, y, width, height: Math.min(sliceH, m.height - y) } });
        }
      } else {
        // SP: up to 4 columns of 390x1600 per contact sheet.
        const shots = [];
        for (let y = 0; y < m.height; y += sliceH) {
          shots.push((await page.screenshot({ fullPage: true, clip: { x: 0, y, width, height: Math.min(sliceH, m.height - y) } })).toString('base64'));
        }
        const sheet = await browser.newPage({ viewport: { width: 1610, height: sliceH + 20 }, deviceScaleFactor: 1 });
        for (let s = 0; s * 4 < shots.length; s++) {
          const imgs = shots.slice(s * 4, s * 4 + 4).map((b) => `<img src="data:image/png;base64,${b}">`).join('');
          await sheet.setContent(`<body style="margin:0;background:#888;display:flex;gap:10px;padding:10px;align-items:flex-start">${imgs}</body>`);
          await sheet.screenshot({ path: `renders/review/${name}-sp-${String(s + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82, fullPage: true });
        }
        await sheet.close();
      }
      console.log(`${problems.length ? 'FAIL' : 'PASS'} ${name}/${suffix} ${width}x${m.height}${problems.length ? ' :: ' + problems.join(' | ') : ''}`);
      if (problems.length) failed = true;
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exit(1);

