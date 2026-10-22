// Wireframe-style renders: injects tools/wire.css into each pattern (originals untouched).
// Output: renders/wire/<pattern>-pc.jpg (1440w full), -sp.jpg (390w full), -top.png (PC first view)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const all = fs.readdirSync('patterns', { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join('patterns', d.name, 'index.html'))).map((d) => d.name).sort();
const selected = process.argv.slice(2).length ? process.argv.slice(2) : all;
const css = fs.readFileSync('tools/wire.css', 'utf8');
fs.mkdirSync('renders/wire', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const name of selected) {
    for (const [suffix, width] of [['pc', 1440], ['sp', 390]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle', timeout: 60000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => document.getElementById('intro')?.remove());
      await page.addStyleTag({ content: css });
      await page.waitForTimeout(300);
      if (suffix === 'pc') await page.screenshot({ path: `renders/wire/${name}-top.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
      await page.screenshot({ path: `renders/wire/${name}-${suffix}.jpg`, type: 'jpeg', quality: 88, fullPage: true });
      const ov = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      console.log(`${ov ? 'OVERFLOW' : 'PASS'} ${name}-${suffix}`);
      await page.close();
    }
  }
} finally { await browser.close(); }
