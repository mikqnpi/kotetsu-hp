// C「ショーウィンドウ」：配信欄と同じギンガムの地に、赤白の日除け + 木枠の窓を 3 つ（歌・ボイス・朗読）。窓の中に代表の 1 本を飾る。
//   色：ギンガム・クリーム・ココア・いちご・ラテ（サムネイルの色は使わない）。再生ボタンはいちご色（絵の外）。
//   ≥1024：正面から展示する構図。ガラスの左に縦書きのジャンル札、その右に 1 本の縦の流れ（中央ぞろえ）：作品名 → クレジット + YouTube への直接リンク → 横長 16:9 の動画（12 列の 3–11 列。左端は列の線）→ 再生ボタン（絵の外）→ もっと見る。
//   ≤1023：1 列。横書きのジャンル札 → 作品名・クレジット・リンク（左ぞろえ）→ 動画 → 再生ボタン（絵の外）→ もっと見る。
//   日除けと窓シルの飾りは窓の外側と木枠の上だけ（ガラスの中の文字やサムネイルには重ならない）。サムネイルにはガラスの細い縁以外、何も重ねない。
export const sxHeroCSS = String.raw`
.sx{--wb:24px;--bleed:56px;--ov:12px;position:relative;isolation:isolate;color:var(--cocoa);font:500 17px/1.7 var(--f-body);padding-block:var(--s4) var(--s4);overflow-x:clip}
@media (max-width:1023px){.sx{--wb:10px;--bleed:14px;--ov:0px;padding-block:var(--s3) var(--s3)}}
.sx-bg{position:absolute;z-index:-1;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
.sx-sheet{position:relative}

/* ---- 赤白の日除け（窓より左右に少し出る。下の縁が木枠にかかる） ---- */
.sx-awn{position:relative;z-index:2;display:block;max-width:none;width:calc(100% + 2 * var(--bleed) + 28px);margin:0 calc(-14px - var(--bleed)) -18px;pointer-events:none;filter:drop-shadow(0 5px 0 rgba(90,58,44,.15))}

/* ---- 木枠の窓 ---- */
.sx-window{position:relative;margin-inline:calc(var(--bleed) * -1);padding:var(--wb);background:repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0 3px,transparent 3px 14px),linear-gradient(#b98a5b,#a87a4c);border:var(--line);border-radius:10px;box-shadow:inset 0 0 0 3px #d7b27d,0 9px 0 rgba(90,58,44,.18)}
.sx-glass{position:relative;isolation:isolate;padding:var(--s4) calc(var(--bleed) - var(--wb) - 5px) var(--s5);background:#fffaf0;border:var(--line);border-radius:4px;box-shadow:inset 0 0 0 5px rgba(255,255,255,.7)}
/* ガラスの照り返し（文字やサムネイルの裏） */
.sx-glass::before{content:"";position:absolute;z-index:-1;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 0 58%,rgba(255,255,255,.65) 58% 66%,transparent 66% 72%,rgba(255,255,255,.5) 72% 76%,transparent 76%),linear-gradient(#fffdf6,#fff2dc)}
@media (max-width:1023px){.sx-glass{padding-top:var(--s3);padding-bottom:var(--s4)}}
/* 手描きのガラス文字（節の名前） */
.sx-label{display:inline-block;margin:0 0 var(--s3);padding-bottom:var(--s1);border-bottom:3px double var(--strawberry);font:500 var(--t-label)/1.3 var(--f-head);letter-spacing:.2em;color:var(--cocoa)}

.sx-item{display:flex;flex-direction:column;gap:var(--s3);min-width:0;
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
.sx .yt-more{align-self:stretch;margin-top:var(--s1);padding-top:var(--s1);border-top:2px dashed rgba(90,58,44,.45)}
.sx .yt-chan{font-weight:500;font-size:16px;text-decoration-thickness:2px}
.sx-link:hover,.sx .yt-chan:hover,.sx-back:hover{text-decoration-thickness:5px}
.sx-link:focus-visible,.sx .yt-chan:focus-visible,.sx-back:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px;border-radius:4px}

/* ---- 窓シル（木の張り出し）と置き物 ---- */
.sx-ledge{position:relative;z-index:1;height:18px;margin-inline:calc(var(--bleed) * -1 - var(--ov));background:linear-gradient(#c79a67,#a87a4c);border:var(--line);border-radius:4px;box-shadow:0 6px 0 rgba(90,58,44,.18)}
.sx-it{bottom:100%;height:auto}
.sx-it.l1{left:calc(var(--bleed) + 24px);width:84px}
.sx-it.r1{right:calc(var(--bleed) + 24px);width:84px}
.sx-it[data-name^="sill-paw"]{width:44px}
@media (max-width:1023px){.sx-it{display:none}}
.sx-end{margin-top:var(--s4);text-align:right}
.sx-back{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--cocoa);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sx-back::before{content:"←";display:inline-block}

@media (min-width:1024px){
  /* 左：縦書きのジャンル札（木札）／右：中央ぞろえの 1 本の流れ */
  .sx-glass{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gutter);align-items:start}
  .sx-label{grid-column:1/3;justify-self:start;margin:0;writing-mode:vertical-rl;padding:var(--s3) var(--s2);letter-spacing:.3em;line-height:1.4;border:3px double var(--strawberry);border-radius:8px;background:#fff;box-shadow:0 5px 0 rgba(90,58,44,.15)}
  .sx-item{grid-column:3/12;align-items:center;text-align:center}
  .sx-info{align-self:stretch;align-items:stretch}
  .sx-info::before{align-self:center}
  .sx-meta{justify-content:center}
  .sx-media{width:100%}
  .sx .yt-more{align-self:stretch;text-align:center}
}
@media (max-width:767px){.sx-media .yt-art{box-shadow:0 0 0 4px #fff,0 0 0 6px var(--cocoa)}}
`;
