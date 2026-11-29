// 調べる用：出力 HTML の CSS から、セレクターが正規表現に当たる規則を（@media 付きで）抜き出す。node tools/f5-cssgrep.mjs <dir> <regex> [out.txt]
import fs from 'node:fs';
const [dir, re, out] = process.argv.slice(2);
const h = fs.readFileSync(new URL(`../${dir}/index.html`, import.meta.url), 'utf8');
const css = [...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const R = new RegExp(re);
const res = [];
function walk(s, ctx) {
  let i = 0;
  while (i < s.length) {
    const o = s.indexOf('{', i); if (o < 0) break;
    let d = 1, j = o + 1; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
    const sel = s.slice(i, o).trim(), body = s.slice(o + 1, j - 1);
    if (/^@(media|container|supports)/.test(sel)) walk(body, ctx + sel + ' ');
    else if (/^@/.test(sel)) { if (R.test(sel)) res.push(ctx + sel + '{' + body.replace(/\s+/g, ' ').slice(0, 300) + '}'); }
    else if (R.test(sel)) res.push((ctx ? ctx + '» ' : '') + sel + '{' + body.trim().replace(/url\([^)]{80,}\)/g, 'url(…)') + '}');
    i = j;
  }
}
walk(css, '');
const txt = res.join('\n');
if (out) fs.writeFileSync(out, txt); else console.log(txt);
console.error(res.length, 'rules', txt.length, 'bytes');
