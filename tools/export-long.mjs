// One tall image per pattern per device: renders/long/<pattern>-pc.jpg (1440w), -pc-half.jpg (720w preview), -sp.jpg (390w)
// Usage: node tools/export-long.mjs [pattern-folder ...]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html'))).map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
fs.mkdirSync('renders/long', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const name of selected) {
    for (const [suffix, width, scale] of [['pc', 1440, 1], ['pc-half', 1440, 0.5], ['sp', 390, 1]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
      await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle', timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;scroll-behavior:auto!important}' });
      await page.waitForTimeout(300);
      const out = `renders/long/${name}-${suffix}.jpg`;
      await page.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true });
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      console.log(`PASS ${out} ${Math.round(width * scale)}x${Math.round(h * scale)} ${(fs.statSync(out).size / 1048576).toFixed(1)}MB`);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
