// C「ショーウィンドウ」：配信欄と同じギンガムの地に、赤白の日除け + 木枠の窓を 1 つ。窓の中に 歌・ボイス・朗読 の 3 枚のカードが横一列に並ぶ（スクロールスナップ）。
//   色：ギンガム・クリーム・ココア・いちご・ラテ（サムネイルの色は使わない）。再生ボタンはいちご色（絵の外）。
//   窓の上段：前へ ‹ ／ 番号 1 2 3（#song #voice #drama へのアンカー）／ 次へ ›。その下が 3 枚のカードの列（.cw-track）：中央の 1 枚が大きく、両隣は端だけ見える。
//   カードの中身（上から）：ジャンル札 → 作品名 → クレジット + YouTube への直接リンク → 横長 16:9 の動画 → 再生ボタン（絵の外）→ もっと見る → メニューに戻る。
//   JS なし：横スクロール（スナップ）と番号アンカーだけで動き、矢印は出ない。JS あり：中央以外のカードは少し控えめにして触れない（押すとそのカードへ移る）。
//   日除けと窓シルの飾りは窓の外側と木枠の上だけ（ガラスの中の文字やサムネイルには重ならない）。サムネイルにはガラスの細い縁以外、何も重ねない。
//   幅：--peek = 隣のカードの見える幅、--gap = カードの間。カード幅 = min(880, 列の幅 - 2 × (peek + gap))。≤599 は窓を画面いっぱいにして動画を 340px 以上に保つ。
export const sxHeroCSS = String.raw`
.sx{--wb:24px;--peek:64px;--gap:24px;--cw-max:880px;position:relative;isolation:isolate;color:var(--cocoa);font:500 17px/1.7 var(--f-body);padding-block:var(--s4) var(--s4);overflow-x:clip}
@media (max-width:1023px){.sx{--wb:12px;--peek:36px;--gap:16px;padding-block:var(--s3) var(--s3)}}
@media (max-width:599px){.sx{--wb:6px;--peek:10px;--gap:8px}}
.sx-bg{position:absolute;z-index:-1;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
.sx-sheet{position:relative;width:min(1320px,calc(100% - 32px));margin-inline:auto}
@media (max-width:1023px){.sx-sheet{width:calc(100% - 20px)}}
@media (max-width:599px){.sx-sheet{width:100%}}

/* ---- 赤白の日除け（窓より左右に少し出る。下の縁が木枠にかかる） ---- */
.sx-awn{position:relative;z-index:2;display:block;max-width:none;width:calc(100% + 28px);margin:0 -14px -18px;pointer-events:none;filter:drop-shadow(0 5px 0 rgba(90,58,44,.15))}

/* ---- 木枠の窓とガラス ---- */
.sx-window{position:relative;padding:var(--wb);background:repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 3px,transparent 3px 14px),linear-gradient(#b98a5b,#a87a4c);border:var(--line);border-radius:10px;box-shadow:inset 0 0 0 3px #d7b27d,0 9px 0 rgba(90,58,44,.18)}
.sx-glass{position:relative;isolation:isolate;padding:var(--s4) 0 var(--s5);background:#fffaf0;border:var(--line);border-radius:4px;box-shadow:inset 0 0 0 5px rgba(255,255,255,.7)}
/* ガラスの照り返し（文字やサムネイルの裏） */
.sx-glass::before{content:"";position:absolute;z-index:-1;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 0 58%,rgba(255,255,255,.65) 58% 66%,transparent 66% 72%,rgba(255,255,255,.5) 72% 76%,transparent 76%),linear-gradient(#fffdf6,#fff2dc)}
@media (max-width:1023px){.sx-glass{padding-top:var(--s3);padding-bottom:var(--s3)}}
@media (max-width:599px){.sx-window{border-inline:0;border-radius:0}.sx-glass{border-inline:0;border-radius:0}}

/* ---- 上段：前へ / 番号 / 次へ（48px 以上。矢印は JS があるときだけ） ---- */
.cw-bar{display:flex;align-items:center;justify-content:center;gap:var(--s2);padding:0 var(--s2) var(--s2)}
@media (max-width:599px){.cw-bar{gap:var(--s1);padding-inline:var(--s1)}}
.cw-nums{display:flex;gap:var(--s1)}
.cw-num,.cw-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-width:48px;min-height:48px;padding:0;border:var(--line);border-radius:999px;background:#fff;color:var(--cocoa);font:700 var(--t-btn)/1 var(--f-body);text-decoration:none;box-shadow:0 3px 0 rgba(90,58,44,.2);cursor:pointer;transition:transform 160ms var(--ease)}
.cw-num{padding-inline:12px}
.cw-num:hover,.cw-btn:hover{transform:translateY(-2px)}
.cw-num[aria-current]{background:var(--cocoa);color:var(--cream)}
.cw-num:focus-visible,.cw-btn:focus-visible,.cw-track:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.cw-track:focus-visible{outline-offset:-3px}
.cw-btn{display:none;width:48px}
.js .cw-btn{display:inline-flex}
.cw-btn svg{width:20px;height:20px;flex:none}
.cw-btn[aria-disabled="true"]{border-style:dashed;color:rgba(90,58,44,.45);box-shadow:none;cursor:default;transform:none}
/* ジャンル名は ≥600 だけ見せる（狭い画面は番号だけ。名前は aria-label「1 歌」に残る） */
.cw-nm{display:none}
@media (min-width:600px){.cw-nm{display:inline}.cw-num{padding-inline:18px}}

/* ---- 3 枚のカードの列（横スクロール + スナップ）：中央の 1 枚が大きく、隣は端だけ見える ---- */
.cw-track{--w:min(var(--cw-max),calc(100% - 2 * (var(--peek) + var(--gap))));position:relative;display:flex;align-items:stretch;gap:var(--gap);padding-block:14px 12px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:thin;scrollbar-color:#a87a4c transparent}
.cw-track>.ws{display:flex;flex:0 0 var(--w);min-width:0;scroll-snap-align:center;scroll-snap-stop:always;scroll-margin-top:260px}
@media (max-width:1023px){.cw-track>.ws{scroll-margin-top:210px}}
.cw-track>.ws:first-child{margin-left:calc((100% - var(--w)) / 2)}
.cw-track>.ws:last-child{margin-right:calc((100% - var(--w)) / 2)}
.cw-in{display:flex;flex:1;flex-direction:column;gap:var(--s3);min-width:0;transform-origin:center;transition:transform 240ms var(--ease),filter 240ms var(--ease)}
/* JS あり：中央以外のカードは少し控えめに（透明にはしない）。押すとそのカードへ移る */
.js .cw-track>.ws:not(.is-cur){cursor:pointer}
.js .cw-track>.ws:not(.is-cur) .cw-in{filter:saturate(.7) brightness(.96)}
@media (min-width:768px){.js .cw-track>.ws:not(.is-cur) .cw-in{transform:scale(.94)}}
/* 手描きのガラス文字（ジャンルの札） */
.sx-label{align-self:flex-start;margin:0;padding-bottom:var(--s1);border-bottom:3px double var(--strawberry);font:500 var(--t-label)/1.3 var(--f-head);letter-spacing:.2em;color:var(--cocoa)}

.sx-item{display:flex;flex:1;flex-direction:column;gap:var(--s3);min-width:0;
  --yt-gap:calc(var(--s3) + 6px);--yt-ring:var(--strawberry);--yt-fb-bg:#f3e3d2;--yt-fb-fg:var(--cocoa);--yt-fb-line:rgba(90,58,44,.45)}
.sx-media{min-width:0}
/* 実サムネイルはガラスにとめた写真：白い縁 + 細い罫（外側に出すので画像の大きさは変わらない） */
.sx-media .yt-art{box-shadow:0 0 0 6px #fff,0 0 0 8px var(--cocoa)}
.sx-info{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--s2)}
.sx-info::before{content:"";width:48px;height:4px;border-radius:2px;background:var(--strawberry)}
.sx-title{font:500 var(--t-title)/1.5 var(--f-head);color:var(--cocoa)}
.sx-meta{display:flex;flex-wrap:wrap;align-items:center;column-gap:var(--s3);row-gap:0}
.sx-by{font:500 var(--t-credit)/1.6 var(--f-body)}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ）。「もっと見る」は同じ形で控えめに */
.sx-link,.sx .yt-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--cocoa);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:3px;text-underline-offset:5px}
.sx .yt-more{align-self:stretch;margin-top:auto;padding-top:var(--s1);border-top:2px dashed rgba(90,58,44,.45)}
.sx .yt-chan{font-weight:500;font-size:16px;text-decoration-thickness:2px}
.sx-link:hover,.sx .yt-chan:hover,.sx-back:hover{text-decoration-thickness:5px}
.sx-link:focus-visible,.sx .yt-chan:focus-visible,.sx-back:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px;border-radius:4px}
.sx-end{text-align:right}
.sx-back{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--cocoa);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sx-back::before{content:"←";display:inline-block}

/* ---- 窓シル（木の張り出し）と置き物 ---- */
.sx-ledge{position:relative;z-index:1;height:18px;margin-inline:-12px;background:linear-gradient(#c79a67,#a87a4c);border:var(--line);border-radius:4px;box-shadow:0 6px 0 rgba(90,58,44,.18)}
@media (max-width:599px){.sx-ledge{margin-inline:0;border-radius:0;border-inline:0}}
.sx-it{bottom:100%;height:auto;width:84px}
.sx-it.l1{left:calc(var(--wb) + 24px)}
.sx-it.r1{right:calc(var(--wb) + 24px)}
.sx-it.r2{right:calc(var(--wb) + 124px);width:44px}
@media (max-width:1023px){.sx-it{display:none}}

/* ≥768：カードは紙の札（中央ぞろえ）。<768 は紙なしで動画を列いっぱいに（左ぞろえ） */
@media (min-width:768px){
  .cw-in{padding:var(--s3) var(--s4) var(--s2);background:#fffdf7;border:var(--line);border-radius:14px;box-shadow:0 6px 0 rgba(90,58,44,.15)}
  .sx-label{align-self:center}
  .sx-item{align-items:center;text-align:center}
  .sx-info{align-self:stretch;align-items:stretch}
  .sx-info::before{align-self:center}
  .sx-meta{justify-content:center}
  .sx-media{width:100%}
  .sx .yt-more{text-align:center}
}
@media (max-width:767px){.sx-media .yt-art{box-shadow:0 0 0 4px #fff,0 0 0 6px var(--cocoa)}}
@media (prefers-reduced-motion:reduce){.cw-num,.cw-btn,.cw-in{transition:none}}

/* ---- PC（≥1024）：カードは動画が左・説明が右（作品名 → クレジットとリンク → もっと見る）。窓の余白を詰めて高さを削る。DOM の順（説明 → 動画 → もっと見る）は変えず grid で並べる。
   隣のカードの端（--peek）・矢印・スワイプ・番号のアンカーは今のまま。 ---- */
@media (min-width:1024px){
  .sx{--cw-max:1120px;--peek:48px;padding-block:var(--s3)}
  .sx-glass{padding:var(--s3) 0}
  .cw-bar{padding-bottom:var(--s1)}
  .cw-track>#song,.cw-track>#voice,.cw-track>#drama{scroll-margin-top:198px}
  /* カード = 2 列の格子：動画（左・全高）｜ジャンル札 → 説明 → もっと見る → 戻る（右）。動画は 1440 で 730px（隣のカードは .94 倍でも check の 680px 以上）を守る。隣の端は 48px 見える */
  .cw-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,270px);grid-template-rows:auto 1fr auto auto;column-gap:var(--s4);row-gap:0;padding:var(--s3) var(--s4) var(--s2);text-align:left}
  .sx-item{display:contents}
  .sx-media{grid-column:1;grid-row:1/5}
  .sx-label{grid-column:2;grid-row:1;align-self:start;margin-bottom:var(--s2)}
  .sx-info{grid-column:2;grid-row:2;align-self:center;align-items:flex-start}
  .sx-info::before{align-self:flex-start}
  .sx-meta{justify-content:flex-start}
  .sx .yt-more{grid-column:2;grid-row:3;align-self:end;margin-top:0;text-align:left}
  .sx-end{grid-column:2;grid-row:4;align-self:end}
}
`;
