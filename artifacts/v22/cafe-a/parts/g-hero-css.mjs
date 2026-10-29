// A「店内のメニューカード」：木の看板（節の名前）をひもで吊るし、その下にクリームのメニューカード（代表の 1 本）を置く。
//   色：カードの紙・文字はトップのクリームとココア。サムネイルの色（toneVars）だけを、再生ボタン・リンク・矢印・紙のごく薄い色に使う。
//   ≥1024（12 列）：
//     9:16（歌）  サムネイル 1–4 列（360×640）｜作品名・クレジット・リンクは 6–12 列の上、残りのリンク行（最大 2）は同じ列の下（絵の下端に揃える）
//     16:9        サムネイル 1–7 列（690×388）｜作品名・クレジット・リンクは 8–12 列／リンク行は下に全幅（2 列）
//   ≤1023：1 列。作品名 → クレジット → リンク → サムネイル（縦長は中央 260〜320）→ 再生ボタン（絵の外）→ リンク行。
//   カードは本文の列より外へ --bleed だけ出す（サムネイルの左端が列の線に乗る）。サムネイルには枠の線以外、何も重ねない。
export const gHeroCSS = String.raw`
.gx{padding-block:var(--sp-4) var(--sp-6);color:var(--cocoa);overflow-x:clip}
@media (max-width:1023px){.gx{padding-block:var(--sp-3) var(--sp-5)}}

/* ---- 木の看板（節の名前）：2 本のひもで吊る ---- */
.gx-sign{position:relative;isolation:isolate;display:inline-block;margin:0 0 var(--sp-3);padding:6px var(--sp-4) 8px;background:#7a4e33;color:#fff6ea;border:3px solid var(--cocoa);border-radius:10px;
  font:500 var(--fs-sign)/1.3 var(--f-head);letter-spacing:.12em;box-shadow:0 5px 0 rgba(90,58,44,.25)}
.gx-sign::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:7px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 2px,transparent 2px 10px)}
.gx-sign::after{content:"";position:absolute;left:var(--sp-3);right:var(--sp-3);top:100%;height:calc(var(--sp-3) + 3px);
  background:linear-gradient(var(--cocoa),var(--cocoa)) left/3px 100% no-repeat,linear-gradient(var(--cocoa),var(--cocoa)) right/3px 100% no-repeat}
@media (max-width:1023px){.gx-sign{margin-bottom:var(--sp-2);padding-inline:var(--sp-3)}.gx-sign::after{height:calc(var(--sp-2) + 3px)}}

/* ---- メニューカード ---- */
.gx-card{position:relative;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut);row-gap:var(--sp-4);
  margin-inline:calc(var(--bleed) * -1);padding:calc(var(--bleed) - 3px);background:var(--tone-t);border:3px solid var(--cocoa);border-radius:16px;box-shadow:0 8px 0 rgba(90,58,44,.15);
  --yt-bg:var(--tone-a);--yt-fg:#fff;--yt-ring:var(--tone-a);--yt-shadow:0 4px 0 rgba(90,58,44,.25);--yt-gap:var(--sp-3);
  --yt-fb-bg:#f3e3d2;--yt-fb-fg:var(--cocoa);--yt-fb-line:var(--cocoa);--yl-th-bg:#f3e3d2;--yl-th-fg:var(--cocoa)}
.gx-card::before{content:"";position:absolute;inset:8px;border:2px dashed rgba(90,58,44,.3);border-radius:10px;pointer-events:none}
.gx-info{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-2)}
.gx-title{margin:0;font:500 var(--fs-title)/1.5 var(--f-head);color:var(--cocoa)}
.gx-info::before{content:"";width:48px;height:4px;border-radius:2px;background:var(--tone-a)}
.gx-credit{margin:0;font:500 var(--fs-credit)/1.6 var(--f-body)}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ） */
.gx-link,.gx .yl-chan{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:48px;color:var(--tone-a);font:700 var(--fs-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.gx-link:hover,.gx .yl-chan:hover,.gx-back:hover{text-decoration-thickness:4px}
.gx-link:focus-visible,.gx .yl-chan:focus-visible,.gx-back:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px;border-radius:4px}
.gx-media{min-width:0}
/* 実サムネイルは額縁に入れた写真：白いマット + ココアの線（外側に出すので画像の大きさは変わらない） */
.gx-media .yt-art{box-shadow:0 0 0 6px #fff,0 0 0 9px var(--cocoa)}
.gx-rows{min-width:0}

@media (min-width:1024px){
  .gx-card[data-ratio="9x16"]{grid-template-rows:auto 1fr}
  .gx-card[data-ratio="9x16"] .gx-media{grid-column:1/5;grid-row:1/3}
  .gx-card[data-ratio="9x16"] .gx-media .yt{width:min(360px,100%)}
  .gx-card[data-ratio="9x16"] .gx-info{grid-column:6/13;grid-row:1}
  .gx-card[data-ratio="9x16"] .gx-rows{grid-column:6/13;grid-row:2;align-self:end}
  .gx-card[data-ratio="16x9"] .gx-media{grid-column:1/8;grid-row:1}
  .gx-card[data-ratio="16x9"] .gx-info{grid-column:8/13;grid-row:1}
  .gx-card[data-ratio="16x9"] .gx-rows{grid-column:1/-1;grid-row:2}
}
@media (max-width:1023px){
  .gx-card{display:flex;flex-direction:column;row-gap:0;gap:var(--sp-3)}
  .gx-card[data-ratio="9x16"] .gx-media .yt{width:min(320px,100%);margin-inline:auto}
}
@media (max-width:767px){
  .gx-card[data-ratio="9x16"] .gx-media .yt{width:min(260px,100%)}
}
`;
