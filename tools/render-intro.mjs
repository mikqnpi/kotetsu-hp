// Capture the opening animation of a pattern as a filmstrip: renders/<name>-intro.jpg
// Contract (see docs/brief-v5.md): the page must contain #intro driven by CSS animations;
// with ?intro=hold it stays in the DOM and never self-removes, so we can scrub it deterministically.
// Usage: node tools/render-intro.mjs <pattern-folder> [duration-ms=2400] [frames=8]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const name = process.argv[2];
if (!name) { console.error('usage: node tools/render-intro.mjs <pattern-folder> [duration-ms] [frames]'); process.exit(2); }
const duration = Number(process.argv[3] || 2400);
const frames = Number(process.argv[4] || 8);
fs.mkdirSync('renders', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.5 });
  await page.goto(pathToFileURL(path.resolve('patterns', name, 'index.html')).href + '?intro=hold', { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  const hasIntro = await page.evaluate(() => !!document.getElementById('intro'));
  if (!hasIntro) throw new Error(`${name}: #intro not found (needed for ?intro=hold)`);
  await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const shots = [];
  for (let i = 0; i < frames; i++) {
    const t = Math.round((duration * i) / (frames - 1));
    await page.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t; }), t);
    await page.waitForTimeout(80);
    shots.push({ t, b64: (await page.screenshot()).toString('base64') });
  }
  const sheet = await browser.newPage({ viewport: { width: 1320, height: 10 }, deviceScaleFactor: 1 });
  const cells = shots.map((s) => `<figure><img src="data:image/png;base64,${s.b64}"><figcaption>${(s.t / 1000).toFixed(2)}s</figcaption></figure>`).join('');
  await sheet.setContent(`<style>body{margin:0;background:#2b2326;font:12px system-ui;color:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px}figure{margin:0}img{width:100%;display:block;border-radius:4px}figcaption{padding:3px 0}</style>${cells}`);
  await sheet.screenshot({ path: `renders/${name}-intro.jpg`, type: 'jpeg', quality: 85, fullPage: true });
  const n = await page.evaluate(() => document.getAnimations().length);
  console.log(`PASS renders/${name}-intro.jpg (${frames} frames over ${duration}ms, ${n} animations scrubbed)`);
} finally {
  await browser.close();
}
