// List every human-readable string of a v21 page with where it sits, for copy review (docs/v21-copy.md).
// Usage: node tools/copy-inventory.mjs <design> [--out file]
// Prints lines like:  [#stream] h3.card-title | 朝活   — including <details> content, the menu, the OP
// overlay, aria-label / alt / title attributes. Hidden-by-CSS text is included and marked (hidden).
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const pos = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && all[i - 1] !== '--out');
const d = pos[0]; if (!d) { console.error('usage: copy-inventory.mjs <design> [page] [--root=artifacts/v22] [--out file]'); process.exit(2); }
const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v21').slice(7), PAGE = pos[1] || 'index';
const outArg = process.argv.indexOf('--out');
const b = await chromium.launch({channel: 'chrome'});
const p = await b.newPage({viewport: {width: 1440, height: 900}});
await p.goto(pathToFileURL(path.resolve(`${ROOT}/${d}/${PAGE}.html`)).href + '?intro=0');
const rows = await p.evaluate(() => {
  const out = [];
  const where = el => { const s = el.closest('section[id],article[id],footer,header,#menu-overlay,#intro,#intro-skip'); return s ? (s.id ? '#' + s.id : s.tagName.toLowerCase()) : 'other'; };
  const tag = el => el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode, el = t.parentElement; const s = t.textContent.replace(/\s+/g, ' ').trim();
    if (!s || !el || el.closest('script,style,template')) continue;
    const hid = !el.offsetParent && getComputedStyle(el).position !== 'fixed' && !el.closest('details:not([open])');
    out.push(`[${where(el)}] ${tag(el)}${el.closest('[aria-hidden="true"]') ? ' (aria-hidden)' : ''}${hid ? ' (hidden)' : ''} | ${s}`);
  }
  for (const el of document.querySelectorAll('[aria-label],[alt],[title]')) for (const a of ['aria-label', 'alt', 'title']) { const v = el.getAttribute(a); if (v) out.push(`[${where(el)}] ${tag(el)} @${a} | ${v}`); }
  out.push(`[document] title | ${document.title}`);
  return out;
});
await b.close();
const text = rows.join('\n');
if (outArg > 0) fs.writeFileSync(process.argv[outArg + 1], text); else console.log(text);
console.error(`${rows.length} strings`);
