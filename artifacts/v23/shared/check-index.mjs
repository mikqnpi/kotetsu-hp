import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.goto(pathToFileURL(path.resolve('artifacts/v23/index.html')).href); await p.waitForTimeout(500);
console.log('imgs', await p.$$eval('img', is => is.map(i => i.naturalWidth).join(',')));
for (const k of ['menu-a','case-b','order-c']) {
  await p.click(`.go a[data-view="${k}"][data-hash]`); await p.waitForTimeout(1500);
  const f = await (await p.$('#vframe')).contentFrame();
  const r = await f.evaluate(() => ({ items: document.querySelectorAll('[data-item]').length, open: [...document.querySelectorAll('[data-panel]')].filter(e=>!e.hidden).map(e=>e.id).join(), groups:[...document.querySelectorAll('#stream [data-group]')].filter(e=>!e.hidden).length, thumbs: [...document.querySelectorAll('#pick img')].filter(i=>i.naturalWidth>0).length }));
  console.log(k, JSON.stringify(r), await f.evaluate(()=>document.documentElement.outerHTML.length+' '+document.documentElement.outerHTML.slice(0,200)));
  await p.click('#vback'); await p.waitForTimeout(200);
}
console.log('errors', errs.join(' | ') || 'none'); await b.close();
