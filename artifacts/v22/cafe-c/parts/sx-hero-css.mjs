// C「罫線の紙面」：クリームの紙に赤い罫。枠も箱も使わず、罫（線）だけで区切る。
//   上から：太い赤の罫 + 節の名前（ラベル）→ 細い罫 → 作品名（明朝）→ 罫 → サムネイルとクレジット → 罫の表（残りのリンク行）→ 戻る。
//   色：紙はクリーム（トップと同じ）、罫と文字はココア。赤はサムネイルの色（toneVars の --tone-a）だけ：ラベルの罫・再生ボタン・リンク・矢印。
//   ≥1024（12 列）：
//     16:9        作品名 1–12 列／サムネイル 1–7 列（690×388）｜クレジット・リンクは 9–12 列（縦の細い罫つき）／リンク行は全幅の表
//     9:16（歌）  作品名 1–12 列／サムネイル 1–4 列（360×640）｜クレジット・リンクは 6–12 列の上、リンク行は同じ列の下（絵の下端に揃える）
//   ≤1023：1 列。ラベル → 作品名 → クレジット + リンク → サムネイル（縦長は中央 260〜320）→ 再生ボタン（絵の外）→ リンク行 → 戻る。サムネイルには細い縁以外、何も重ねない。
export const sxHeroCSS = String.raw`
.sx{position:relative;isolation:isolate;background:#fffaf0;color:var(--cocoa);font:500 17px/1.7 var(--f-body);padding-block:var(--s3) var(--s6);border-block:1px solid rgba(90,58,44,.35);overflow-x:clip;
  --rule:rgba(90,58,44,.35)}
@media (max-width:1023px){.sx{padding-bottom:var(--s5)}}
/* 罫線の紙：うっすらした赤い横罫（文字の下） */
.sx::before{content:"";position:absolute;z-index:-1;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 39px,rgba(216,68,91,.09) 39px 40px)}

.sx-label{display:block;padding:var(--s1) 0;margin-bottom:var(--s3);border-top:4px solid var(--tone-a);border-bottom:1px solid var(--rule);
  font:700 var(--t-label)/1.3 var(--f-mincho);letter-spacing:.2em;color:var(--tone-a)}

.sx-item{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gutter);row-gap:var(--s3);
  --yt-bg:var(--tone-a);--yt-fg:#fff;--yt-ring:var(--tone-a);--yt-radius:4px;--yt-shadow:0 3px 0 rgba(90,58,44,.28);--yt-gap:var(--s3);
  --yt-fb-bg:#f3e3d2;--yt-fb-fg:var(--cocoa);--yt-fb-line:var(--rule);--yl-th-bg:#f3e3d2;--yl-th-fg:var(--cocoa)}
.sx-title{grid-column:1/-1;padding-bottom:var(--s2);border-bottom:1px solid var(--rule);font:700 var(--t-title)/1.5 var(--f-mincho);color:var(--cocoa)}
.sx-meta{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:var(--s2)}
.sx-by{font:500 var(--t-credit)/1.6 var(--f-body)}
/* 外部リンクは文字のリンク（塗りの操作は再生ボタンの 1 つだけ） */
.sx-link,.sx .yl-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--tone-a);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sx-link:hover,.sx .yl-chan:hover,.sx-back:hover{text-decoration-thickness:4px}
.sx-link:focus-visible,.sx .yl-chan:focus-visible,.sx-back:focus-visible{outline:3px solid var(--tone-a);outline-offset:4px;border-radius:2px}
.sx-media{min-width:0}
/* 実サムネイルは紙に貼った写真：白い縁 + 細い罫（外側に出すので画像の大きさは変わらない） */
.sx-media .yt-art{box-shadow:0 0 0 6px #fff,0 0 0 7px rgba(90,58,44,.45)}
.sx-rows{min-width:0}
.sx-end{margin-top:var(--s4)}
.sx-back{display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;color:var(--cocoa);font:700 var(--t-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sx-back::before{content:"←";display:inline-block}

@media (min-width:1024px){
  .sx-item[data-ratio="16x9"] .sx-media{grid-column:1/8;grid-row:2}
  .sx-item[data-ratio="16x9"] .sx-meta{grid-column:9/13;grid-row:2;align-self:start;padding-left:var(--s3);border-left:1px solid var(--rule)}
  .sx-item[data-ratio="16x9"] .sx-rows{grid-column:1/-1;grid-row:3;margin-top:var(--s3)}
  .sx-item[data-ratio="9x16"]{grid-template-rows:auto auto 1fr}
  .sx-item[data-ratio="9x16"] .sx-media{grid-column:1/5;grid-row:2/4}
  .sx-item[data-ratio="9x16"] .sx-media .yt{width:min(360px,100%)}
  .sx-item[data-ratio="9x16"] .sx-meta{grid-column:6/13;grid-row:2}
  .sx-item[data-ratio="9x16"] .sx-rows{grid-column:6/13;grid-row:3;align-self:end}
}
@media (max-width:1023px){
  .sx-item{display:flex;flex-direction:column;gap:var(--s3)}
  .sx-item[data-ratio="9x16"] .sx-media .yt{width:min(320px,100%);margin-inline:auto}
}
@media (max-width:767px){
  .sx-item{gap:var(--s2)}
  .sx-item[data-ratio="9x16"] .sx-media .yt{width:min(260px,100%)}
}
`;
