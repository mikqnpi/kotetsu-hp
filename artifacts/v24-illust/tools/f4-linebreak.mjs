// 改行の検査。node artifacts/v24-illust/tools/f4-linebreak.mjs [dir] [幅…] [--plain だけ | --rich だけ] [--list]
//   画面に見えている文章を、ブロックごとに 1 字ずつ Range で測って行に分け、次を数える。
//     last  … 最後の行が 1〜2 字だけ（句読点を除く）
//     head  … 行の頭が 句読点・閉じかっこ・長音・助詞（は が を に で と も の … や 1〜2 字のひらがなの付属語）
//     mid   … 語の途中で折れている（Intl.Segmenter の語の切れ目でない所、漢字の続き、促音の後）
//     nw    … 折らないまとまり（.nw・.kw で white-space:nowrap のもの）が 2 行に割れている
//     over  … 字が、はみ出しを隠す箱（overflow:hidden）や画面の外に出ている（横に送る列は除く）
//   幅：320・360・375・390・768・1024・1280・1440。状態：5 つの面・絞り込み・検索中・0 件・メニュー・拡大表示。
//   2 回測る。rich＝そのまま（Chrome。text-wrap:balance／pretty が効く）。plain＝text-wrap:balance／pretty を切った状態
//   （これが効かないブラウザーの代わり。keep-all・<wbr>・line-break:strict は Safari・Firefox にもある指定なので切らない。実際に測っているのは Chrome だけ。F4 は auto-phrase を使っていない）。
//   行数を切って … にしている題（line-clamp）の、見えていない行は数えない。
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = args.find((a) => !/^\d+$/.test(a) && !a.startsWith('--')) || 'f4-wanko';
const Ws = args.filter((a) => /^\d+$/.test(a)).map(Number);
const modes = args.includes('--plain') ? ['plain'] : args.includes('--rich') ? ['rich'] : ['rich', 'plain'];
// 見逃してよいもの（理由つき）。[種類, 文字列の一部, 理由]
const ALLOW = [
  ['head', '⏎ にっこにこ', '「にっこにこ」は 1 語（擬態語）。頭の「に」は助詞ではない'],
  ['mid', '⏎ にっこにこ', '同上。Segmenter が「にっこ／にこ」と分けるが、折れているのは語の前'],
  ['mid', '絶望 ⏎ ぶっ壊し', '「絶望／ぶっ壊しに」は名詞と動詞の切れ目。「ぶっ」は送り仮名ではなく動詞の頭'],
];

const collect = () => {
  const seg = new Intl.Segmenter('ja', { granularity: 'word' });
  const HEADBAD = /^[、。，．！？!?…‥・：:；;）)」』】〕］\]〉》”’ー～〜♡♪％%]/;
  const PART = new Set(['は', 'が', 'を', 'に', 'で', 'と', 'も', 'へ', 'の', 'や', 'か', 'て', 'ば', 'ね', 'よ', 'な', 'た', 'だ', 'し', 'れ', 'さ', 'せ', 'ず', 'ん', 'う', 'い', 'っ', 'り', 'る', 'く', 'き', 'み', 'から', 'まで', 'より', 'って', 'ない', 'です', 'ます', 'ました', 'ません', 'でした', 'した', 'して', 'する', 'れる', 'ので', 'のに', 'には', 'では', 'とは', 'にも', 'でも', 'ても', 'たい', 'たく', 'てい', 'ている', 'なっ', 'なった', 'ちゃう', 'すぎ', 'よう', 'ように', 'だけ', 'など', 'ほど']);
  const OKHIRA = new Set(['その', 'この', 'あの', 'どの', 'お', 'ご', 'もう', 'まだ', 'また', 'いま', 'ぜひ', 'ずっ']);
  const STOP = /[、。，．！？!?…‥♡♪・―—–─を\s]$/; // 「を」の後は必ず文節の切れ目
  const isK = (c) => /[㐀-鿿々〆ヶ]/.test(c || '');
  const hidden = (el) => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.hidden || e.getAttribute('aria-hidden') === 'true' || e.inert) return true; if (e.matches('.sr-only,.sr,.nt,#intro,script,style,svg,[data-live]')) return true; } return false; };
  const blockOf = (n) => { let e = n.parentElement; while (e && getComputedStyle(e).display === 'inline') e = e.parentElement; return e; };
  const name = (el) => { const sec = el.closest('section[id],header,footer,dialog,#menu-dialog,#menu-book'); return (sec ? (sec.id || sec.tagName.toLowerCase()) : '-') + ' ' + el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''); };
  const blocks = new Map();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { if (!n.textContent.trim() || hidden(n.parentElement)) continue; const b = blockOf(n); if (!b) continue; if (!blocks.has(b)) blocks.set(b, []); blocks.get(b).push(n); }
  const out = [], vw = document.documentElement.clientWidth;
  const r = document.createRange();
  for (const [b, nodes] of blocks) {
    const br = b.getBoundingClientRect();
    if (br.width < 2 || br.height < 2) continue;
    // はみ出しを隠す先祖と、横に送る先祖
    let clip = null, scroller = false;
    for (let e = b; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX)) { scroller = true; break; } if (!clip && /hidden|clip/.test(s.overflowX)) clip = e.getBoundingClientRect(); }
    const clamp = /hidden|clip/.test(getComputedStyle(b).overflowY) ? br.bottom + 1 : Infinity;
    // 1 字ずつの位置
    const chars = [];
    for (const n of nodes) { const t = n.textContent; for (let i = 0; i < t.length; i++) { if (t[i] === '⁠') continue; if (/\s/.test(t[i]) && t[i] !== ' ') { chars.push({ c: ' ', sp: true }); continue; } r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (!q || q.width === 0) continue; chars.push({ c: t[i], l: q.left, t: q.top, b: q.bottom, r: q.right, n }); } }
    const lines = []; let cur = null, prev = null, full = '';
    for (const ch of chars) {
      if (ch.sp) { if (cur && !full.endsWith(' ')) { cur.s += ' '; full += ' '; } continue; }
      if (ch.t >= clamp - 2) break; // 行数を切った先
      const cy = (ch.t + ch.b) / 2;
      if (!prev || (ch.l < prev.l - 1 && cy > prev.b - 2) || cy > prev.b + 2) { cur = { s: '', off: full.length }; lines.push(cur); }
      cur.s += ch.c; full += ch.c; prev = ch;
      if (!scroller && ((clip && ch.r > clip.right + 1.5) || ch.r > vw + 1.5)) out.push(['over', name(b), cur.s]);
    }
    for (const l of lines) l.s = l.s.trim();
    const live = lines.filter((l) => l.s);
    if (live.length < 2) continue;
    const text = full;
    const segs = [...seg.segment(text)], starts = new Map(segs.map((s, i) => [s.index, i]));
    const core = (s) => s.replace(/[\s、。，．！？!?…‥・）)」』】”’♡♪]/g, '').length;
    if (core(live[live.length - 1].s) <= 2) out.push(['last', name(b), live.slice(-2).map((l) => l.s).join(' ⏎ ')]);
    for (let i = 0; i < live.length; i++) {
      const s = live[i].s, off = live[i].off;
      if (i > 0) {
        const show = live[i - 1].s.slice(-8) + ' ⏎ ' + s.slice(0, 8), pc = text[off - 1], c = s[0];
        if (HEADBAD.test(s)) out.push(['head', name(b), show]);
        else if (!starts.has(off)) out.push(['mid', name(b), show]);
        else {
          const sg = segs[starts.get(off)].segment, hira = /^[ぁ-ゟ]+$/.test(sg);
          if (isK(pc) && (isK(c) || (hira && sg.length <= 3))) out.push(['mid', name(b), show]); // 漢字の続き・送り仮名（4 字以上のひらがなは別の語）
          else if (/[っゃゅょ]/.test(pc)) out.push(['mid', name(b), show]);
          else if (hira && !STOP.test(text.slice(0, off)) && !OKHIRA.has(sg) && (PART.has(sg) || sg.length <= 2)) out.push(['head', name(b), show]);
        }
      }
    }
  }
  // 折らないまとまり
  for (const el of document.querySelectorAll('.nw,.kw')) { if (hidden(el) || getComputedStyle(el).whiteSpace !== 'nowrap') continue; const rs = [...el.getClientRects()].filter((q) => q.width > 1); if (new Set(rs.map((q) => Math.round(q.top))).size > 1 && rs[rs.length - 1].top > rs[0].bottom - 2) out.push(['nw', name(el), el.textContent.trim().slice(0, 20)]); }
  return out;
};

const b = await chromium.launch({ channel: 'chrome' });
const found = new Map(); let allowed = 0;
for (const mode of modes) for (const W of Ws.length ? Ws : [320, 360, 375, 390, 768, 1024, 1280, 1440]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto(pathToFileURL(path.resolve('artifacts/v24-illust', dir, 'index.html')).href + '?intro=0', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (mode === 'plain') await p.addStyleTag({ content: '*{text-wrap-style:auto!important}' });
  const go = (h) => async () => { await p.evaluate((v) => { location.hash = v; }, h); await p.waitForTimeout(350); };
  const states = [['音楽・音声', go('#music')], ['配信', go('#stream')], ['動画', go('#video')], ['イラスト', go('#illust')], ['実績', go('#career')],
    ['絞り込み', async () => { await p.evaluate(() => window.arcGo && window.arcGo('music-situation')); await p.waitForTimeout(300); }],
    ['検索', async () => { await p.evaluate(() => { location.hash = '#music'; }); await p.fill('#oc-q', 'pr'); await p.waitForTimeout(350); }],
    ['0件', async () => { await p.fill('#oc-q', 'zzzz'); await p.waitForTimeout(350); }],
    ['メニュー', async () => { await p.fill('#oc-q', ''); await p.waitForTimeout(300); await p.click('#menu-trigger'); await p.waitForTimeout(450); }],
    ['拡大表示', async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = '#illust'; }); await p.waitForTimeout(350); await p.evaluate(() => document.querySelector('#illust .gw-b').click()); await p.waitForTimeout(500); }]];
  for (const [st, act] of states) {
    await act();
    for (const [kind, where, s] of await p.evaluate(collect)) {
      if (ALLOW.some(([k, t]) => k === kind && s.includes(t))) { allowed++; continue; }
      const key = `${kind}\t${where}\t${s}`;
      if (!found.has(key)) found.set(key, new Set());
      found.get(key).add(`${mode}${W}${st === '音楽・音声' ? '' : '/' + st}`);
    }
  }
  await p.close();
}
await b.close();
const by = {}; for (const k of found.keys()) { const kind = k.split('\t')[0]; by[kind] = (by[kind] || 0) + 1; }
if (args.includes('--list') || found.size <= 60) for (const [k, v] of [...found].sort()) console.log(k + '\t@' + [...v].slice(0, 6).join(',') + (v.size > 6 ? ` ほか${v.size - 6}` : ''));
console.log(`${dir}：${found.size ? 'NG ' : ''}改行の指摘 ${found.size} 件（${Object.entries(by).map(([k, n]) => `${k} ${n}`).join('、') || 'なし'}）／見逃してよいとしたもの ${allowed} 回（理由は ALLOW）／測った状態 ${modes.join('＋')}`);
process.exit(found.size ? 1 : 0);
