// Find protected Japanese words that are split across lines, on the index.html of every v21 / v22 design (--root=artifacts/v22), at several widths.
// Usage: node tools/check-linebreaks.mjs [design ...]     (default: every design in artifacts/v21)
// Prints "design page width: 「word」 split as 「…/…」" and exits 1 when any split is found.
// Fix splits with <span class="nw">word</span> (white-space:nowrap) or by widening the box.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const ROOT = (process.argv.find(a => a.startsWith('--root=')) || '--root=artifacts/v21').slice(7);
const WORDS = ['いらっしゃいませ', '子犬系VTuber', '仔犬系VTuber', 'わんこVTuber', 'こてつぼいす', '「こてうた」', 'こてうた', 'シチュエーションボイス', 'ショート', 'アニソン', 'ボカロ', 'アレンジ', '犬小屋ゲーム部屋', '寄り添う', 'おはよ！おきおき！', 'ゆるふぁい', 'ルイボス豆乳ラテ', 'シナモン茶', 'ファンアート', 'ハッシュタグ', 'ポストの前', '甘えん坊', '飼い主さん', 'こてつ健康部', 'ボイスドラマ', 'わんとも'];
const WIDTHS = [1440, 1024, 390, 320];
const named = process.argv.slice(2).filter(a => !a.startsWith('--'));
const designs = named.length ? named : fs.readdirSync(ROOT).filter(d => fs.existsSync(`${ROOT}/${d}/index.html`));
const b = await chromium.launch({channel: 'chrome'});
let bad = 0;
// index.html only: the published page of a design (v22 holds the song / voice / drama sections inside it; stale song.html etc. in artifacts/ are not checked)
for (const d of designs) for (const f of ['index.html']) for (const w of WIDTHS) {
  const p = await b.newPage({viewport: {width: w, height: 900}});
  await p.goto(pathToFileURL(path.resolve(`${ROOT}/${d}/${f}`)).href); await p.evaluate(() => document.fonts.ready);
  const splits = await p.evaluate(WORDS => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    // group consecutive text by block element so words spanning inline spans are still found
    const blocks = new Map();
    while (walker.nextNode()) {
      const t = walker.currentNode; const el = t.parentElement; if (!el || !t.textContent.trim()) continue;
      if (el.closest('[aria-hidden="true"],#menu-overlay,svg,script,style')) continue;
      const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') continue;
      let blk = el; while (blk && getComputedStyle(blk).display.startsWith('inline')) blk = blk.parentElement;
      if (!blocks.has(blk)) blocks.set(blk, []); blocks.get(blk).push(t);
    }
    for (const nodes of blocks.values()) {
      // character -> line top
      const chars = [];
      for (const t of nodes) for (let i = 0; i < t.length; i++) { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const rc = r.getClientRects()[0]; if (rc) chars.push({c: t.textContent[i], top: Math.round(rc.top)}); }
      const text = chars.map(x => x.c).join('');
      for (const wd of WORDS) { let k = text.indexOf(wd); while (k >= 0) { const tops = chars.slice(k, k + wd.length).map(x => x.top); if (Math.max(...tops) - Math.min(...tops) > 6) { let cut = k; while (cut < k + wd.length - 1 && Math.abs(chars[cut + 1].top - chars[k].top) <= 6) cut++; out.push(`「${wd}」→「${text.slice(k, cut + 1)}/${text.slice(cut + 1, k + wd.length)}」`); } k = text.indexOf(wd, k + 1); } }
    }
    return [...new Set(out)];
  }, WORDS);
  for (const s of splits) { console.log(`${d} ${f} ${w}: ${s}`); bad++; }
  await p.close();
}
await b.close();
console.log(bad ? `${bad} split(s)` : 'no protected word is split');
process.exit(bad ? 1 : 0);
