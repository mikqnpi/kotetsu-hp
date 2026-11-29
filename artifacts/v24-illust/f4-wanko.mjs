// F4 わんこのおみせ（リンクの合図・改行・間引き）。F3 の完成 HTML を受け取り、↗ をやめて「おでかけシール」に替え、文を文節で折り、場面ごとの飾りを間引く。
// 世界観・店先の配置・ロゴ・タッチの規則（F）・余白の段とカードの文法（F2）・副ラベルなし（F3）は変えない。F3 の出力は変えない（CSS はすべて .f4 から始める）。
// 場面ごとの役目・順路・間引いたものは tools/ux-f4.md、参考にしたサイトは tools/references-f4.md。
//
// リンクの文法「おでかけシール」
//   印     … 外へ出るリンク（target="_blank"）には、丸いシールを 1 つ。中の絵が行き先：▶ YouTube（動画）／肉球（X・リンク集など、そのほかのサイト。おでかけの足あと）。
//            X の字形は丸の中だと「閉じる」の × に、ドアの絵は小さいと人の形に見えたので使わない。X へのリンクは、文言に「X」が入っている。
//            中で動くリンク（目次・絞り込み・拡大の ＋・「活動・案件実績を見る」）には付けない。
//   場所   … 文字のあるリンクは文字の頭。題と説明だけの動画の行は、サムネイルの右下。
//   強さ   … 強＝塗りのボタンの中（白いシール）／中＝文字リンクとカード（紙色のシール＋下線）／弱＝アーカイブの行（サムネイルの上の小さなシールだけ）。
//   字     … 札の字（おでかけ など）は足さない。字はリンクの文言だけ（F3 の副ラベルなし）。
//   手触り … 近づく・フォーカスでシールの色が反転して少し起きる。押すと沈む。影と位置だけで、拡大はしない（F2 の影の段）。色だけに頼らない：形＋下線＋動き。
//   読み上げ … 名前の末尾に「（新しいタブで開く）」。シールの絵は aria-hidden。
//
// 改行
//   全体に line-break:strict／word-break:keep-all／overflow-wrap:anywhere。文節の切れ目に <wbr> を入れる（下の phrase）。
//   keep-all と <wbr> は Safari・Firefox にもある指定なので、word-break:auto-phrase（Chrome だけ）には頼らない。ただし実機で確かめたのは Chrome だけ。text-wrap:balance／pretty は仕上げ（効かなくても崩れない）。
//   意味のまとまり（読点までの句）は .cl（inline-block）で 1 行に保つ。入らない幅では、句の中の文節で折れる。
//   確認 … tools/f4-linebreak.mjs。
//   注意 … 画面の字を選んでコピーすると、U+2060 と NBSP が入る（見た目は変わらない）。検索は data-q（属性）を見るので影響しない。

function swapN(html, re, to, n, what) {
  let k = 0;
  const out = html.replace(re, (...a) => { k++; return typeof to === 'function' ? to(...a) : to; });
  if (k !== n) throw new Error(`f4 ${what}: ${n} か所のはずが ${k} か所`);
  return out;
}

// ------------------------------------------------------------ シール（絵は currentColor。丸・ふち・影は CSS）
const GLYPH = {
  yt: '<path d="M9.4 6.9C9.4 5.5 10.9 4.7 12.1 5.4L21.6 11.4C22.7 12.1 22.7 13.8 21.6 14.5L12.1 20.6C10.9 21.3 9.4 20.5 9.4 19.1Z" fill="currentColor"/>',
  paw: '<g transform="translate(13 14.4) scale(.6)" fill="currentColor"><path d="M0 -1C-7 -1 -12 5 -11 10C-10 15 -5 14 0 13C5 14 10 15 11 10C12 5 7 -1 0 -1Z"/><ellipse cx="-12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(-24 -12.5 -5)"/><ellipse cx="-4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(-8 -4.8 -12.5)"/><ellipse cx="4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(8 4.8 -12.5)"/><ellipse cx="12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(24 12.5 -5)"/></g>',
};
const seal = (k) => `<i class="go go-${k}" aria-hidden="true"><svg viewBox="0 0 26 26" focusable="false">${GLYPH[k]}</svg></i>`;
const NT = '<i class="nt">（新しいタブで開く）</i>';
const kindOf = (href) => (/youtube\.com|youtu\.be/.test(href) ? 'yt' : 'paw');

// ------------------------------------------------------------ 文節の切れ目に <wbr>
const seg = new Intl.Segmenter('ja', { granularity: 'word' });
const HIRA = /^[\u3041-\u309f]+$/;
const isK = (c) => /[\u3400-\u9fff々〆ヶ]/.test(c || '');
const isKata = (c) => /[\u30a1-\u30faー]/.test(c || '');
const isAN = (c) => /[A-Za-z0-9０-９]/.test(c || '');
// 前の語に付ける字（行の頭に来てはいけない）：句読点・閉じかっこ・長音・記号
const TAIL = /^[、。，．！？!?…‥・：:；;）)」』】〕］\]〉》”’ー～〜♡♪☆★×／\/%％―—–─-]/;
// 次の語に付ける字（行の終わりに来てはいけない）：開きかっこ・# @
const HEAD = /[（(「『【〔［\[〈《“‘#＃@＠×／\/]$/;
const OPEN = /^[（(「『【〔［\[〈《“‘]/;
// この字の後は、新しい文節を始めてよい（句読点・中黒・ダッシュ・閉じかっこ）
const STOP = /[、。，．！？!?…‥♡♪・―—–─）)」』】”’]$/;
// 3 字以上でも前に付けるひらがな（助動詞・補助の言い方）
const AUX = new Set(['ました', 'ません', 'でした', 'ながら', 'という', 'ください', 'ている', 'ていた', 'なった', 'だった', 'られる', 'される', 'させる', 'ように', 'ような', 'みたい', 'らしい', 'ばかり', 'くらい', 'ちゃう', 'しちゃう', 'すぎて', 'すぎた', 'けれど', 'だけど', 'なので', 'ですが', 'ますが', 'でしょう', 'ましょう', 'たちの', 'たちが', 'たちと']);
// 次の語に付ける語（その・この…、お・ご）
const DET = new Set(['その', 'この', 'あの', 'どの', 'そんな', 'こんな', 'あんな', 'どんな']);
const PRE = new Set(['お', 'ご', '第']);
// 折れる所の前後に置く「離さない」印（U+2060）。keep-all は文字どうしにしか効かず、閉じかっこや記号の後では折れてしまうため
const WJ = '⁠';
const LOOSE_END = /[」』）)】”’～〜！？!?…‥：:♡♪☆★―—–─]$/, LOOSE_HEAD = /^[～〜♡♪☆★×／\/―—–─#＃]/;
/** w の前で折ってよいか（prev は直前の語） */
function canBreak(prev, w) {
  if (!prev || /^\s/.test(w) || /\s$/.test(prev)) return false; // 空白は元から折れる
  if (TAIL.test(w) || HEAD.test(prev) || DET.has(prev) || PRE.has(prev)) return false;
  const p = prev.slice(-1), c = w[0];
  if (/[0-9０-９]/.test(p) && !OPEN.test(w)) return false; // 数字と単位（5周年・1万人・9月14日）
  if (/^[0-9０-９]/.test(c)) return false; // 題の番号（ディビジョン2・地球防衛軍5）と数（登録者1万人）は前の語に付ける
  if (prev === 'を') return true; // 「を」の後は必ず文節の切れ目（Segmenter が語に分けられない擬態語の前でも折れるように）
  if (OPEN.test(w) || DET.has(w)) return true;
  if (HIRA.test(w)) {
    if (PRE.has(w)) return !isK(p); // お・ご：次の語の頭
    if (w.length >= 2 && w.endsWith('っ')) return true; // 促音で終わる頭（ぶっ壊し）は、次の語の頭
    if (STOP.test(prev) && !/[）)」』】”’]$/.test(prev)) return true; // 句読点の後（閉じかっこの後の助詞は前に付ける）
    return w.length >= 3 && !AUX.has(w) && (!isK(p) || w.length >= 4); // 3 字以上のひらがなの語。漢字の直後の 3 字までは送り仮名（歌いたく）
  }
  if (isKata(c)) return w.length >= 2 && !isKata(p); // 1 字のカタカナは、分け損ねた語の一部（筋トレ）
  if (isK(c) || /^[\u3041-\u309f]/.test(c)) return !isK(p) && !/[っゃゅょ]/.test(p); // 漢字で始まる語。漢字の続き（犬耳少女）と促音の後（ぶっ壊し）は付ける
  if (isAN(c)) return !isAN(p);
  return false;
}
/** 1 つの文字列を文節に分ける。戻り値：文節の配列（つなげると元の文字列）、最後の語、頭で折ってよいか */
function chunks(text, prevWord) {
  const words = [...seg.segment(text)].map((x) => x.segment);
  const out = []; let cur = '', prev = prevWord;
  for (const w of words) {
    if (cur && canBreak(prev, w)) { out.push(cur); cur = ''; }
    else if (cur && !/\s$/.test(prev) && !/^\s/.test(w) && (LOOSE_END.test(prev) || LOOSE_HEAD.test(w))) cur += WJ; // 折らない所だが、記号の前後はブラウザーが折るので止める
    cur += w; prev = w;
  }
  if (cur) out.push(cur);
  // 最後の文節が 1〜2 字（句読点を除く）なら前につなぐ。最後の行が 1〜2 字になるのを防ぐ
  const core = (x) => x.replace(/[⁠\s、。，．！？!?…‥・）)」』】”’♡♪]/g, '').length;
  while (out.length > 1 && core(out[out.length - 1]) <= 2) { const t = out.pop(); out[out.length - 1] += t; }
  for (let i = out.length - 1; i > 0; i--) if (core(out[i]) <= 1) { out[i - 1] += out[i]; out.splice(i, 1); } // 1 字だけの文節（雨の｜日、）は前につなぐ
  for (let i = out.length - 1; i > 0; i--) if (core(out[i]) <= 2 && /の$/.test(out[i - 1])) { out[i - 1] += out[i]; out.splice(i, 1); } // 「の」＋ 2 字までの語（あなたの｜絶望）は 1 つにする
  return { list: out, last: prev, lead: canBreak(prevWord, words[0] || '') };
}
// 文の流れを切らないタグ：語を囲むだけの span（.kw・.nw・.cl）。ほかのタグは箱の境目として扱い、またいで <wbr> を置かない
// （flex や grid の箱の直下に <wbr> が入ると、1 つの項目として場所を取ってしまう）
const THRU = /^<span class="(kw|nw|cl)">$/;
/** HTML の一部を受け取り、文字の所にだけ <wbr> を入れる。タグ・svg・script の中は触らない */
function phrase(html) {
  const tok = html.split(/(<svg[\s\S]*?<\/svg>|<script[\s\S]*?<\/script>|<[^>]+>)/);
  const stack = []; // 開いている span：'nw'（折らない）・'thru'・'other'
  let prev = '';
  for (let i = 0; i < tok.length; i++) {
    const t = tok[i];
    if (!t) continue;
    if (t[0] === '<') {
      if ((t.match(/"/g) || []).length % 2 || /^<(textarea|!--)/i.test(t)) throw new Error('f4 phrase: 読めないタグ（属性の中の > ・コメント・textarea）' + t.slice(0, 60));
      if (/^<span\b/.test(t)) { const m = THRU.exec(t); stack.push(m ? (m[1] === 'cl' ? 'thru' : 'nw') : 'other'); if (!m) prev = ''; }
      else if (t === '</span>') { if (stack.pop() === 'other') prev = ''; }
      else prev = '';
      continue;
    }
    if (!t.trim()) continue;
    // 「#1」などの番号、和文にはさまれた数字、最後の 1〜2 字の語は、前後の語と離さない
    const text = t.replace(/ (?=#\d(?!\d))/g, ' ').replace(/(?<=[^\x00-\x7f]) (\d+) (?=[^\x00-\x7f])/g, ' $1 ').replace(/ (?=\S{1,2}\s*$)/, ' ');
    const ent = []; // 実体参照（&amp; など）は 1 字として扱う
    const plain = text.replace(/&[a-z#0-9]+;/gi, (m) => { ent.push(m); return String.fromCharCode(0xe000 + ent.length - 1); });
    const { list, last, lead } = chunks(plain, prev);
    const nowrap = stack.includes('nw');
    tok[i] = list.join(nowrap ? '' : '<wbr>').replace(/[-]/g, (c) => ent[c.charCodeAt(0) - 0xe000]);
    if (prev && !/^\s/.test(plain) && !/\s$/.test(prev)) {
      // 前の文字から続く所：新しい文節なら <wbr>、そうでなく記号の後なら「離さない」印。折らない span の中の <wbr> も Chrome では効くので、span の外（開きタグの並びの前）に置く
      let j = i, depth = stack.filter((x) => x === 'nw').length;
      while (j > 0 && (THRU.test(tok[j - 1]) || tok[j - 1] === '')) { j--; if (/"(kw|nw)"/.test(tok[j])) depth--; }
      if (lead) { if (depth === 0) tok[j] = '<wbr>' + tok[j]; } else if (LOOSE_END.test(prev) || LOOSE_HEAD.test(plain)) tok[i] = WJ + tok[i];
    }
    prev = last;
  }
  // flex や grid の箱（ボタン・丸薬・サムネイルの代わりの字）と、読み上げ用の字の中には <wbr> を残さない（箱の直下の <wbr> は 1 つの項目になる）
  const out = tok.join('').replace(/<(a|span|i) class="(?:btn-dm|oc-mc|ct-link|ribbon onsvg|ath-fb|nt)"[^>]*>[\s\S]*?<\/\1>/g, (m) => m.replace(/<wbr>/g, ''));
  return out;
}

// ------------------------------------------------------------ CSS
// シールの大きさ（28・24・22）、絵の大きさ（16・14）、サムネイルの角からの位置（4）は、間隔の段ではなく物の大きさ。
const f4CSS = `
/* ===== 改行：語の途中で折らない。折ってよい所は <wbr>（文節）だけ ===== */
/* 前の層が題に指定していた word-break:auto-phrase（Chrome だけで効く）も、ここで keep-all にそろえる */
.f4 :is(main,footer,#menu-dialog,.lb),.f4 :is(main,footer,#menu-dialog,.lb) *{line-break:strict;word-break:keep-all;overflow-wrap:anywhere}
.f4 :is(.op-t,.oc-t,.gw-t,.gl-t,.ct-p,.catch,.oc-empty p,.lk-card,.oc-gh,.hdt){text-wrap:balance}
.f4 :is(.op-lead,.oc-n,.gl-n,.pawlist li,.cd-rows dd){text-wrap:pretty}
.f4 .cl{display:inline-block}
.f4 .nt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ===== おでかけシール：外へ出るリンクの合図（▶ YouTube／肉球 そのほか）。丸・2px のふち・ずらした影は F2 の小片と同じ ===== */
.f4 .go{flex:none;display:inline-grid;place-items:center;box-sizing:border-box;width:28px;height:28px;border:2px solid var(--cocoa);border-radius:50%;background:var(--milk);color:#b8334b;box-shadow:var(--shs-rest) rgba(90,58,44,.3);rotate:-8deg;font-style:normal;transition:rotate .5s var(--spring),translate .5s var(--spring),box-shadow .2s var(--out),background-color .2s var(--out),color .2s var(--out)}
.f4 .go svg{display:block;width:16px;height:16px}
.f4 a:is(:hover,:focus-visible) .go{background:#b8334b;color:#fff;rotate:6deg;translate:-1px -2px;box-shadow:var(--shs-up) rgba(90,58,44,.3)}
.f4 a:active .go{translate:1px 2px;box-shadow:var(--shs-down) rgba(90,58,44,.3);transition-duration:.08s}
/* 強：塗りのボタンの中 */
.f4 :is(.btn-dm,.ribbon) .go{width:24px;height:24px;border-color:#fff;background:#fff;box-shadow:none}
.f4 :is(.btn-dm,.ribbon) .go svg{width:14px;height:14px}
.f4 :is(.btn-dm,.ribbon):is(:hover,:focus-visible) .go{background:#fff;color:#b8334b;box-shadow:none}
.f4 .btn-dm{gap:var(--sp-8)}
.f4 .ribbon>span{display:inline-flex;align-items:center;gap:8px}
/* 中：文字リンク。文字はいつも下線（色だけにしない） */
.f4 :is(.asm,.amore){gap:var(--sp-8)}
.f4 :is(.asm,.amore) .go-l,.f4 .rc-links .rv,.f4 .lk{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px}
.f4 a:is(.asm,.amore,.lk):is(:hover,:focus-visible) .go-l,.f4 .rc-links a:is(:hover,:focus-visible) .rv,.f4 a.lk:is(:hover,:focus-visible){text-decoration-thickness:3px}
.f4 .op-go{gap:var(--sp-8)}
.f4 .lk{display:inline-flex;align-items:center;gap:var(--sp-8);min-height:44px;color:inherit}
.f4 .lk .go{width:24px;height:24px}
.f4 .lk .go svg{width:14px;height:14px}
.f4 .rc-links .rk{display:inline-flex;align-items:center;gap:var(--sp-8);white-space:nowrap}
.f4 .rc-links .rv{text-align:right}
.f4 .rc-links a:hover .rv{text-decoration-thickness:3px}
/* 弱：動画の行。サムネイルの右下に小さな ▶。行の右端には何も置かない */
.f4 .oc-th{position:relative}
.f4 .oc-th>.go{position:absolute;right:4px;bottom:4px;z-index:2;width:24px;height:24px;rotate:none;box-shadow:none}
.f4 .oc-th>.go svg{width:14px;height:14px}
.f4 a.oc-a:is(:hover,:focus-visible) .oc-th>.go{rotate:none;translate:none;box-shadow:none}
.f4 .oc-a{padding-right:var(--sp-16)}
@media (max-width:767px){.f4 .oc-a{padding-right:var(--sp-12)}.f4 .oc-th>.go{width:22px;height:22px;right:2px;bottom:2px}}
/* 390 未満（320・360・375）：題に 11 字（いちばん長い文節）が入るよう、サムネイルを小さくして字を 15px に。レシートと歩みの札の詰めは 360 未満だけ */
@media (max-width:389px){.f4 .oc-a{grid-template-columns:80px minmax(0,1fr);gap:var(--sp-8)}.f4 .oc-t{font-size:15px}.f4 .oc-t.clamp2{-webkit-line-clamp:3}}
@media (max-width:359px){.f4 .rc-in{padding-inline:var(--sp-16)}.f4 .ph figcaption{padding-inline:var(--sp-8)}.f4 .ph figcaption span{font-size:16px}}
/* 行の左の色帯は「いま指している行」だけ */
.f4 .oc-a::before{opacity:0;transition:opacity .2s var(--out)}
.f4 a.oc-a:is(:hover,:focus-visible)::before{opacity:1}

/* PICK UP：文節で折ると行が増えるので、題は 3 行、紹介は 4 行まで見せる（途中で切らない） */
.f4 .op-t.clamp2{-webkit-line-clamp:3}
.f4 .op-lead.clamp3{-webkit-line-clamp:4}

/* ===== 間引き ===== */
/* イラスト：テープを外して絵を主役に。制作者名は題より弱く */
.f4 .gw-it::before{content:none}
.f4 .gw-it .acr{font-size:14px;line-height:20px}
/* こてつについて：カップの輪を外した分の余白を詰める */
.f4 .wall{align-items:center}
.f4 .cd-in{padding-bottom:var(--sp-32)}
.f4 .duo-goal .kraft{height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}
/* ハッシュタグ：1 行に収める。いちばん長い 1 つ（12 字）は 2 列ぶんの幅を使い、ほかは 2 列（7 つで 4 段にちょうど収まる）。字の大きさは黒板の幅から決める（1 列に 9 字＋#）。狭い黒板では 1 列 */
.f4 .cb-fold .fold-body{container:tg/inline-size}
.f4 .tg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.f4 .tg-grid .tg{grid-column:auto}
.f4 .tg-grid .tg-w{grid-column:1/-1}
.f4 .tg b{display:block;white-space:nowrap;font-size:min(26px,calc((100cqi - 32px)/19.6));line-height:32px}
@container tg (max-width:379px){.f4 .tg-grid{grid-template-columns:minmax(0,1fr)}.f4 .tg b{font-size:min(26px,calc(100cqi/12.8))}}
.f4 .tg b span{font:inherit;color:inherit}
/* 歩みの札：360 以上では 1 行のまま（札の幅が字に合う）。それより狭い画面でだけ文節で折る */
@media (min-width:360px){.f4 .ph figcaption span{white-space:nowrap}.f4 .ph figcaption wbr{display:none}}
/* レシート：上の何も書いていない余白と、肉球の判の下の余白（小さい画面で 540px の高さを保っていた分）を詰める */
.f4 .rc-in{padding-top:var(--sp-24)}
.f4 .receipt{min-height:0}
/* イラストのカード：見出しが「イラスト」なので、役割の語をくり返さない（名前だけ） */
.f4 .gw-it .acr-k{display:none}
/* 「切り抜き・ファンアート大歓迎！」：隣の目標と同じ高さの紙に 1 行だけなので、目標の題と同じ字で中央に置く */
@media (min-width:1024px){.f4 .duo-goal .pawlist{justify-content:center}.f4 .duo-goal .pawlist li{font:400 clamp(18px,1.9vw,22px)/32px var(--f-pop)}}

@media (prefers-reduced-motion:reduce){.f4 .go,.f4 .oc-a::before{transition:none}.f4 a:is(:hover,:focus-visible) .go,.f4 a:active .go{rotate:-8deg;translate:none}}
`;

export function f4Build(html, { swap, addCSS }) {
  const rm = (h, name, n = 1) => swapN(h, new RegExp(`\\s*<svg class="d[^"]*"[^>]*data-name="${name}"[\\s\\S]*?</svg>`, 'g'), '', n, name);
  const rmImg = (h, cls) => swapN(h, new RegExp(`\\s*<span class="[^"]*\\b${cls}\\b[^"]*" aria-hidden="true"><img [^>]*></span>`, 'g'), '', 1, cls);

  // ---------------------------------------------------------- 間引き（場面ごと。tools/ux-f4.md）
  // 2 店先：リボンの下の散らし 6 個（枠 .props は高さを保つので残す）と、390 で看板のまわりに散る 3 個
  html = swap(html, /(<div class="props">)[\s\S]*?(<\/div>)(?=<div class="nook">)/, (m, a, b) => a + b, 'top props');
  for (const n of ['sign-paw-1', 'sign-bone', 'sign-paw-2']) html = rm(html, n);
  // 3 PICK UP：見出しの脇のスタンプ　4 アーカイブ：右上に浮く SD
  html = rmImg(html, 'e-pick2');
  html = rmImg(html, 'e-x1');
  // 6 こてつについて：スタンプ・浮いた SD・カップの輪 2 つ・下の散らし 4 個
  for (const c of ['e-x3', 'e-x2']) html = rmImg(html, c);
  html = rm(html, 'cup-ring', 2);
  html = swap(html, /<div class="kraft has-ring">/, '<div class="kraft">', 'has-ring');
  for (const n of ['paw-a', 'strawberry-c', 'bean-d', 'paw-b']) html = rm(html, n);
  // 7 お仕事のご依頼：スタンプ・骨・肉球・苺　8 フッター：スタンプ・肉球・豆 2・苺
  for (const c of ['e-x5', 'e-x4', 'e-ft']) html = rmImg(html, c);
  for (const n of ['paw-w', 'strawberry-w', 'ft-paw', 'ft-bean-1', 'ft-strawberry', 'ft-bean-2']) html = rm(html, n);

  // ---------------------------------------------------------- リンク：↗ をやめてシールに
  const EXT = /\s*<svg class="arc-ext"[^>]*>[\s\S]*?<\/svg>/;
  const cut = (s, what) => { if (!EXT.test(s)) throw new Error('f4: ↗ が見つからない ' + what); return s.replace(EXT, ''); };
  // PICK UP（4）：下の辺を「シール＋YouTubeで見る」に
  html = swapN(html, /<span class="op-go"><span>([^<]+)<\/span>(\s*<svg class="arc-ext"[^>]*>[\s\S]*?<\/svg>)<\/span>/g, (m, t) => `<span class="op-go">${seal('yt')}<span class="go-l">${t}</span></span>`, 4, 'op-go');
  // アーカイブの行（57）：右端の ↗ を外し、サムネイルの右下に ▶
  html = swapN(html, /<a class="oc-a"[\s\S]*?<\/a>/g, (a) => {
    if (!/<span class="oc-th">/.test(a)) throw new Error('f4: 行のサムネイル');
    return cut(a, 'oc-a').replace('<span class="oc-th">', `<span class="oc-th">${seal('yt')}`);
  }, 57, 'oc-a');
  // 「YouTubeですべて見る」（14）と 0 件のときの「YouTubeのチャンネル内でさがす」（1）：YouTube の印＋↗ を、シール 1 つに
  html = swapN(html, /(<a class="asm"[^>]*>)<svg class="arc-ic"[^>]*>[\s\S]*?<\/svg><span>([\s\S]*?)<\/span>\s*<svg class="arc-ext"[^>]*>[\s\S]*?<\/svg><\/a>/g, (m, a, t) => `${a}${seal('yt')}<span class="go-l">${t}</span></a>`, 15, 'asm');
  html = swapN(html, /(<a class="amore"[^>]*>)<span>([\s\S]*?)<\/span>\s*<svg class="arc-ext"[^>]*>[\s\S]*?<\/svg><\/a>/g, (m, a, t) => `${a}${seal('yt')}<span class="go-l">${t}</span></a>`, 4, 'amore');
  if (/arc-ext|M7 4h9v9M16 4 5 15|↗/.test(html.replace(/<style[\s\S]*?<\/style>/g, ''))) throw new Error('f4: ↗ が残っている');
  // リボン・ボタン（強）
  html = swap(html, /(<a class="ribbon onsvg"[^>]*>[\s\S]*?<span data-overlap-ok>)(Xでフォローする<\/span>)/, (m, a, b) => `${a}${seal('paw')}${b}`, 'ribbon');
  html = swapN(html, /(<a class="btn-dm" href="([^"]+)"[^>]*>)/g, (m, a, href) => a + seal(kindOf(href)), 2, 'btn-dm');
  // プロフィールの「イラル様」、リンクのカード（行き先と関係のない小物をシールに）、レシート
  html = swap(html, /(<a class="lk" href="([^"]+)"[^>]*>)/, (m, a, href) => a + seal(kindOf(href)), 'lk');
  html = swapN(html, /(<a class="lk-card" href="([^"]+)"[^>]*>)\s*<svg class="d lc-d"[^>]*data-name="link-art-\d"[\s\S]*?<\/svg>/g, (m, a, href) => a + seal(kindOf(href)), 4, 'lk-card');
  html = swapN(html, /(<li><a href="([^"]+)" target="_blank"[^>]*><span class="rk">)/g, (m, a, href) => a + seal(kindOf(href)), 4, 'receipt');
  // 読み上げ：外へ出るリンクすべてに「新しいタブで開く」。aria-label がある所はその中に、ない所は見えない字で
  const ext = (html.match(/<a\b[^>]*target="_blank"/g) || []).length;
  html = swapN(html, /(<a\b[^>]*target="_blank"[^>]*>)([\s\S]*?)<\/a>/g, (m, open, inner) => {
    if (!/class="go /.test(inner)) throw new Error('f4: シールのない外へのリンク ' + open.slice(0, 80));
    if (/aria-label="/.test(open)) return open.replace(/aria-label="([^"]*)）"/, 'aria-label="$1、新しいタブで開く）"') + inner + '</a>';
    return open + inner + NT + '</a>';
  }, ext, 'new tab');
  if (ext !== 92 || (html.match(/新しいタブで開く/g) || []).length !== 92) throw new Error('f4: 外へのリンクは 92 のはず（' + ext + '）');

  // ---------------------------------------------------------- 文：意味のまとまり（読点までの句）を 1 行に保つ
  html = swap(html, /<p class="ct-p">企業案件・コラボ・イベント出演のご依頼は、<span class="nw">XのDM<\/span>からお願いします。<\/p>/, '<p class="ct-p"><span class="cl">企業案件・コラボ・イベント出演のご依頼は、</span><span class="cl"><span class="nw">XのDM</span>からお願いします。</span></p>', 'ct-p');
  html = swap(html, /<p class="gl-t">登録者1万人、そしていつか100万人<\/p>/, '<p class="gl-t"><span class="cl">登録者1万人、</span><span class="cl">そしていつか100万人</span></p>', 'gl-t');
  html = swap(html, /<p class="gl-n">おばあちゃんになっても、一緒に。<\/p>/, '<p class="gl-n"><span class="cl">おばあちゃんになっても、</span><span class="cl">一緒に。</span></p>', 'gl-n');
  // 歩みの札：ここの .nw は折ってよい指定（.f .ph figcaption .nw）なので、span を外して文節で折れるようにする
  html = swapN(html, /(<figcaption><b>[^<]*<\/b><span>)<span class="nw">([^<]*)<\/span>(<\/span><\/figcaption>)/g, (m, a, t, b) => a + t + b, 3, 'figcaption');
  html = swap(html, /<li class="tg">(?=<b>#こてつのわんわんランド<\/b>)/, '<li class="tg tg-w">', 'long tag');
  // チャンネルの名前は 1 語として折らない（リンクのカードとレシート）
  html = swapN(html, /こてつちゃんねる(?=<\/span>)/g, '<span class="nw">こてつちゃんねる</span>', 2, 'channel name');
  // 「上へもどる」の丸：1440 未満では右下のリンクに重なるので、上へスクロールしている間だけ出す（下へ読み進める間は出さない）
  html = swap(html, /var on=function\(\)\{tt\.classList\.toggle\('is-on',scrollY>700\)\}/, () => "var ly=scrollY,nar=matchMedia('(max-width:1439px)'),on=function(){var y=scrollY,d=y-ly;ly=y;if(y<=700)tt.classList.remove('is-on');else if(!nar.matches||d<-4)tt.classList.add('is-on');else if(d>4)tt.classList.remove('is-on')}", 'e-top');
  // 文節の切れ目に <wbr>：main〜footer と、メニューの中
  html = swap(html, /<main[\s\S]*<\/footer>/, (m) => phrase(m), 'main');
  html = swap(html, /<div id="menu-dialog"[\s\S]*?<\/nav>/, (m) => phrase(m), 'menu');
  return addCSS(html, f4CSS);
}
export { phrase, chunks };
