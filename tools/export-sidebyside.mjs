// Side-by-side sheets: tall full-page images of all patterns in one row, with title bar per column.
// Usage: node tools/export-sidebyside.mjs   (needs renders/long/* and renders/wire/*)
import { chromium } from 'playwright';
import fs from 'node:fs';

const titles = { '01-paint-art': ['01', 'Paint Art', '絵がサイトになる'], '02-kennel-room': ['02', 'Kennel Room', '犬小屋ゲーム部屋'], '03-walk-stamp': ['03', 'Walk Stamp', 'お散歩スタンプラリー'], '04-ohayo-oyasumi': ['04', 'Ohayo-Oyasumi', 'こてつの1日'], '05-wantomo-zine': ['05', 'Wantomo Zine', 'わんとも通信'] };
const names = Object.keys(titles);
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
const jobs = [
  ['pc', 'long', 'pc-half', 720, 'renders/side-pc.jpg', 'PC (1440px) 全ページ'],
  ['sp', 'long', 'sp', 390, 'renders/side-sp.jpg', 'SP (390px) 全ページ'],
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const [, dir, suf, w, out, label] of jobs) {
    const cols = names.map((n) => `<div class="col" style="width:${w}px"><div class="hd"><b>${titles[n][0]}</b> ${titles[n][1]}<small>${titles[n][2]}</small></div><img src="${b64(`renders/${dir}/${n}-${suf}.jpg`)}" style="width:${w}px"></div>`).join('');
    const page = await browser.newPage({ viewport: { width: 3 * w + 4 * 40, height: 800 } });
    await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;900&display=block" rel="stylesheet"><style>
body{margin:0;padding:40px;background:#FFF8EE;font-family:'Zen Maru Gothic',sans-serif;color:#2E2528}
h1{margin:0 0 24px;font-size:30px;border-bottom:4px solid #E8667F;padding-bottom:10px}
.row{display:flex;gap:40px;align-items:flex-start}.col{flex:none}
.hd{background:#E8667F;color:#fff;padding:10px 16px;font-size:24px;border-radius:10px 10px 0 0;position:sticky;top:0}
.hd b{background:#fff;color:#C4344F;border-radius:99px;padding:0 12px;margin-right:8px}.hd small{margin-left:12px;font-size:16px;opacity:.9}
img{display:block;border:3px solid #E8667F;border-top:0}</style><h1>こてつ HP 叩き台 — ${label}</h1><div class="row">${cols}</div>`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out, type: 'jpeg', quality: 85, fullPage: true });
    console.log('PASS', out, await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight].join('x')));
    await page.close();
  }
} finally { await browser.close(); }
