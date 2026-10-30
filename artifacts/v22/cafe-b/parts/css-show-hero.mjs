// 緑の黒板（B）：トップの「本日のメニュー」と同じ、木の枠 + 緑の黒板 + 白いチョーク。歌・ボイス・朗読を 1 枚にまとめ、選んだ 1 本をそのまま黒板に載せる。
//   色：地はトップの緑（--chalk）、文字はチョークの白。再生ボタンはいちご色（絵の外）。サムネイルの色は使わない。
//   ≥1024（12 列）：サムネイルは右の 6–12 列（690×388）｜作品名・クレジット・リンクは左の 1–5 列（絵の高さの中央）。
//   ≤1023：1 列。作品名 → クレジット → リンク → サムネイル → 再生ボタン（絵の外）。
//   黒板は本文の列より外へ --bleed だけ出る（サムネイルの端が列の線に乗る）。サムネイルにはチョークの白い縁以外、何も重ねない。
export const cssShowHero = String.raw`
.sh-board{--bp:12px;margin-inline:calc(var(--bleed) * -1);padding:var(--bp);background:var(--latte);border:var(--line);border-radius:16px;box-shadow:0 9px 0 rgba(90,58,44,.15)}
.sh-face{--fp:calc(var(--bleed) - var(--bp) - 5px);position:relative;isolation:isolate;padding:var(--fp);background:var(--chalk);border:var(--line);border-radius:8px;color:var(--chalk-white);
  box-shadow:inset 0 0 0 7px var(--chalk),inset 0 0 0 9px rgba(244,241,234,.5)}
/* チョークの粉（うっすら）：文字の下。地の色は変えない */
.sh-face::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:5px;pointer-events:none;background:radial-gradient(ellipse at 18% 8%,rgba(244,241,234,.07),transparent 55%),radial-gradient(ellipse at 90% 100%,rgba(244,241,234,.05),transparent 50%)}
.show .tx{filter:url(#caf-chalk)}
.sh-head,.sh-label{display:block;font:400 var(--t-label)/1.3 var(--f-chalk);letter-spacing:.12em;color:var(--chalk-white);padding-bottom:var(--s1);margin-bottom:var(--s3);border-bottom:2px dashed rgba(244,241,234,.5)}
.sh-head .tx,.sh-label .tx{display:inline-block}

.sh-item{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut);row-gap:var(--s4);
  --yt-ring:var(--chalk-white);--yt-gap:var(--s3);--yt-shadow:0 4px 0 rgba(0,0,0,.35);--yt-fb-bg:#26302b;--yt-fb-fg:var(--chalk-white);--yt-fb-line:rgba(244,241,234,.5)}
.sh-info{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--s2)}
.sh-info::before{content:"";width:48px;height:4px;border-radius:2px;background:var(--chalk-white)}
.sh-title{font:400 var(--t-title)/1.5 var(--f-chalk);color:var(--chalk-white);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.sh-by{font:500 var(--t-cr)/1.6 var(--f-body);color:#dedbd2}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ）。「もっと見る」は同じ形で控えめに */
.sh-link,.show .yt-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--chalk-white);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-color:#e8788a;text-decoration-thickness:3px;text-underline-offset:5px}
.show .yt-more{align-self:stretch;margin-top:var(--s1);padding-top:var(--s1);border-top:2px dashed rgba(244,241,234,.5)}
.show .yt-chan{font-weight:500;font-size:16px;text-decoration-thickness:2px;color:#dedbd2}
.sh-link:hover,.show .yt-chan:hover,.sh-back:hover{text-decoration-thickness:5px}
.sh-link:focus-visible,.show .yt-chan:focus-visible,.sh-back:focus-visible{outline:3px solid var(--chalk-white);outline-offset:4px;border-radius:4px}
.sh-media{min-width:0}
/* 実サムネイルは黒板にとめた写真：チョークの白い縁（外側に出すので画像の大きさは変わらない） */
.sh-media .yt-art{box-shadow:0 0 0 6px var(--chalk-white)}
.sh-media .yt{--yt-gap:calc(var(--s3) + 6px)}
.sh-end{margin-top:var(--s4);text-align:right}
.sh-back{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--chalk-white);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sh-back::before{content:"←";display:inline-block}

@media (min-width:1024px){
  /* パネルを 12 列の格子にして、作品の説明（左・絵の高さの中央）｜動画（右）。「メニューに戻る」は説明の下（左列の底）に置き、1 行ぶんの高さを削る。DOM の順は変えない */
  .sh-panel{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:auto 1fr auto;column-gap:var(--gut)}
  .sh-label{grid-column:1/-1;grid-row:1}
  .sh-item{display:contents}
  .sh-item .sh-info{grid-column:1/6;grid-row:2;align-self:center}
  .sh-item .sh-media{grid-column:6/13;grid-row:2/4}
  .show .sh-end{grid-column:1/6;grid-row:3;align-self:end;margin-top:var(--s1);text-align:left}
  /* お品書きとタブは 1 行（見出しの下線は行の下に引く） */
  .sh-face{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:var(--s4);align-items:end}
  .sh-face::after{content:"";grid-column:1/-1;grid-row:1;border-bottom:2px dashed rgba(244,241,234,.5)}
  .show .sh-head{grid-column:1;grid-row:1;margin:0 0 var(--s2);padding-bottom:0;border-bottom:0}
  .js .sh-face>.sh-tabs{grid-column:2;grid-row:1;margin:0 0 var(--s2)}
  .show .sh-panel{grid-column:1/-1;margin-top:var(--s3)}
}
@media (max-width:1023px){
  .sh-board{--bp:5px}
  .sh-item{display:flex;flex-direction:column;gap:var(--s3)}
}
@media (max-width:767px){
  .sh-head,.sh-label,.sh-info,.sh-end{padding-inline:var(--s1)}
  .sh-media .yt-art{box-shadow:0 0 0 4px var(--chalk-white)}
}
@media (min-width:768px) and (max-width:1023px){.sh-board{--bp:12px}}
`;
