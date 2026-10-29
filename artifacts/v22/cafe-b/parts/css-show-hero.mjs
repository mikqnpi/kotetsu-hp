// 緑の黒板（B）：トップの「本日のメニュー」と同じ、木の枠 + 緑の黒板 + 白いチョーク。節の名前をチョークで書き、代表の 1 本をそのまま黒板に載せる。
//   色：地はトップの緑（--chalk）、文字はチョークの白。サムネイルの色（toneVars の --tone-l）だけを、再生ボタン・リンク・矢印・短い罫のチョークの色に使う。
//   ≥1024（12 列）：
//     9:16（歌）  文字は 1–7 列の上、残りのリンク行（最大 2）は同じ列の下（絵の下端に揃える）｜サムネイルは右の 9–12 列（360×640）
//     16:9        サムネイルは右の 6–12 列（690×388）｜作品名・クレジット・リンクは左の 1–5 列（絵の高さの中央）／リンク行は下に全幅（2 列）
//   ≤1023：1 列。ラベル → 作品名 → クレジット → リンク → サムネイル（縦長は中央 260〜320）→ 再生ボタン（絵の外）→ リンク行 → 戻る。
//   黒板は本文の列より外へ --bleed だけ出る（サムネイルの端が列の線に乗る）。サムネイルにはチョークの白い縁以外、何も重ねない。
export const cssShowHero = String.raw`
.sh-board{--bp:12px;margin-inline:calc(var(--bleed) * -1);padding:var(--bp);background:var(--latte);border:var(--line);border-radius:16px;box-shadow:0 9px 0 rgba(90,58,44,.15)}
.sh-face{--fp:calc(var(--bleed) - var(--bp) - 5px);position:relative;isolation:isolate;padding:var(--fp);background:var(--chalk);border:var(--line);border-radius:8px;color:var(--chalk-white);
  box-shadow:inset 0 0 0 7px var(--chalk),inset 0 0 0 9px rgba(244,241,234,.5)}
/* チョークの粉（うっすら）：文字の下。地の色は変えない */
.sh-face::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:5px;pointer-events:none;background:radial-gradient(ellipse at 18% 8%,rgba(244,241,234,.07),transparent 55%),radial-gradient(ellipse at 90% 100%,rgba(244,241,234,.05),transparent 50%)}
.show .tx{filter:url(#caf-chalk)}
.sh-label .tx{display:inline-block}
.sh-label{font:400 var(--t-label)/1.3 var(--f-chalk);letter-spacing:.12em;color:var(--chalk-white);padding-bottom:var(--s1);margin-bottom:var(--s3);border-bottom:2px dashed rgba(244,241,234,.5)}

.sh-item{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut);row-gap:var(--s4);
  --yt-bg:var(--tone-l);--yt-fg:#1d2620;--yt-ring:var(--chalk-white);--yt-gap:var(--s3);--yt-fb-bg:#26302b;--yt-fb-fg:var(--chalk-white);--yt-fb-line:rgba(244,241,234,.5);--yl-th-bg:#26302b;--yl-th-fg:var(--chalk-white)}
.sh-info{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--s2)}
.sh-info::before{content:"";width:48px;height:4px;border-radius:2px;background:var(--tone-l)}
.sh-title{font:400 var(--t-title)/1.5 var(--f-chalk);color:var(--chalk-white);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.sh-by{font:500 var(--t-cr)/1.6 var(--f-body);color:#dedbd2}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ） */
.sh-link,.show .yl-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--tone-l);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sh-link:hover,.show .yl-chan:hover,.sh-back:hover{text-decoration-thickness:4px}
.sh-link:focus-visible,.show .yl-chan:focus-visible,.sh-back:focus-visible{outline:3px solid var(--chalk-white);outline-offset:4px;border-radius:4px}
.sh-media{min-width:0}
/* 実サムネイルは黒板にとめた写真：チョークの白い縁（外側に出すので画像の大きさは変わらない） */
.sh-media .yt-art{box-shadow:0 0 0 6px var(--chalk-white)}
.sh-rows{min-width:0}
.sh-end{margin-top:var(--s4);text-align:right}
.sh-back{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--chalk-white);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sh-back::before{content:"←";display:inline-block}

@media (min-width:1024px){
  .sh-item[data-ratio="9x16"]{grid-template-rows:auto 1fr}
  .sh-item[data-ratio="9x16"] .sh-info{grid-column:1/8;grid-row:1}
  .sh-item[data-ratio="9x16"] .sh-rows{grid-column:1/8;grid-row:2;align-self:end}
  .sh-item[data-ratio="9x16"] .sh-media{grid-column:9/13;grid-row:1/3}
  .sh-item[data-ratio="9x16"] .sh-media .yt{width:min(360px,100%)}
  .sh-item[data-ratio="16x9"] .sh-info{grid-column:1/6;grid-row:1;align-self:center}
  .sh-item[data-ratio="16x9"] .sh-media{grid-column:6/13;grid-row:1}
  .sh-item[data-ratio="16x9"] .sh-rows{grid-column:1/-1;grid-row:2}
}
@media (max-width:1023px){
  .sh-board{--bp:5px}
  .sh-item{display:flex;flex-direction:column;gap:var(--s3)}
  .sh-item[data-ratio="9x16"] .sh-media .yt{width:min(320px,100%);margin-inline:auto}
  .sh-label{margin-bottom:var(--s2)}
}
@media (max-width:767px){
  .sh-item[data-ratio="9x16"] .sh-media .yt{width:min(260px,100%)}
  .sh-label,.sh-info,.sh-rows,.sh-end{padding-inline:var(--s1)}
  .sh-media .yt-art{box-shadow:0 0 0 4px var(--chalk-white)}
}
@media (min-width:768px) and (max-width:1023px){.sh-board{--bp:12px}}
`;
