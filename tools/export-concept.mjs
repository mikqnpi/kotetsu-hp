// renders/concept-sheet.html -> renders/concept-sheet.jpg
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 2400, height: 1400 } });
  await page.goto(pathToFileURL(path.resolve('renders/concept-sheet.html')).href, { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'renders/concept-sheet.jpg', type: 'jpeg', quality: 90, fullPage: true });
  console.log('PASS', await page.evaluate(() => document.documentElement.scrollHeight));
} finally { await browser.close(); }
