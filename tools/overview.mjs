// Build renders/overview.png (current comparison page) and renders/comparison.jpg (hero grid, 1800px wide).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const names = fs.readdirSync('patterns', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const labels = { '01-paint-art':'01 / パール・デスクトップ', '02-kennel-room':'02 / ワイン・ナイトプレイヤー', '03-walk-stamp':'03 / キャンディ・シェル', '04-ohayo-oyasumi':'04 / ホロ・ディスク', '05-wantomo-zine':'05 / クローム・ビルボード' };
for (const n of names) if (!fs.existsSync(`renders/${n}-hero.png`)) throw Error(`missing renders/${n}-hero.png 窶・run render-roughs first`);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(pathToFileURL(path.resolve('side-by-side.html')).href, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
  if (broken.length) throw Error(`side-by-side.html broken images: ${broken.join(', ')}`);
  await page.screenshot({ path: 'renders/overview.png', fullPage: true });

  const sheet = await browser.newPage({ viewport: { width: 1800, height: 100 } });
  const cells = names.map((n) => `<figure><figcaption>${labels[n] || n}</figcaption><img src="data:image/png;base64,${fs.readFileSync(`renders/${n}-hero.png`).toString('base64')}"></figure>`).join('');
  await sheet.setContent(`<style>body{margin:0;background:#EFE6E0;font:13px system-ui;color:#4B3036;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:18px}figure{margin:0}figcaption{margin:0 0 6px}img{width:100%;display:block;border-radius:6px}</style>${cells}`);
  await sheet.screenshot({ path: 'renders/comparison.jpg', type: 'jpeg', quality: 85, fullPage: true });
  console.log('PASS renders/overview.png, renders/comparison.jpg');
} finally {
  await browser.close();
}

