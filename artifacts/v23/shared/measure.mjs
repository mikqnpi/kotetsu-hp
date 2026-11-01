import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
const [pat, w, hash, sel] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: +w, height: 900 } });
await p.goto(pathToFileURL(path.resolve(`artifacts/v23/${pat}/index.html`)).href + '?intro=0' + (hash||''));
await p.waitForTimeout(500);
const r = await p.evaluate((sel) => [...document.querySelectorAll(sel)].slice(0,30).map(e => { const r = e.getBoundingClientRect(); const cs=getComputedStyle(e); return `${e.tagName}.${e.className.baseVal??e.className} y=${Math.round(r.top+scrollY)} h=${Math.round(r.height)} w=${Math.round(r.width)} mt=${cs.marginTop} mb=${cs.marginBottom}`; }), sel);
console.log(r.join('\n')); await b.close();

