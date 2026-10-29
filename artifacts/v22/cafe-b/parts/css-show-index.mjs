// 黒板のお品書き（B）：残りの作品 = YouTube へのリンク行（最大 2 本）。shared/player.mjs の moreRows の見た目。
//   行 = 小さなサムネイル（切り取らない・96／128・チョークの白い縁）+ 作品名(18) + クレジット(16) + 右端に矢印だけ。行全体がリンク。
//   行ごとのサムネイルの色（--tone-l）は、行の左の短いチョークの線と矢印に使う。区切りは点線のチョーク。
export const cssShowIndex = String.raw`
.sh-rows .yl{min-width:0}
.show .yl-list{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s2) var(--gut);margin:0;padding:var(--s3) 0 0;list-style:none;border-top:2px dashed rgba(244,241,234,.5)}
@media (min-width:1024px){.sh-item[data-ratio="16x9"] .yl-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
.yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";align-items:center;column-gap:var(--s2);min-height:72px;height:100%;box-sizing:border-box;padding:var(--s1) var(--s2) var(--s1) var(--s2);
  color:var(--chalk-white);text-decoration:none;border-left:4px solid var(--tone-l);border-radius:2px;transition:background-color 160ms var(--ease)}
.yl-row:hover{background:rgba(244,241,234,.08)}
.yl-row:focus-visible{outline:3px solid var(--chalk-white);outline-offset:3px}
.yl-th{grid-area:th;box-shadow:0 0 0 3px var(--chalk-white)}
.yl-ti{grid-area:ti;font:700 var(--t-item)/1.5 var(--f-body);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yl-by{grid-area:by;font:500 16px/1.5 var(--f-body);color:#dedbd2}
.yl-go{grid-area:go;display:inline-flex;color:var(--tone-l)}
.yl-more{margin:var(--s2) 0 0}
/* 狭い幅：サムネイルの下に作品名を全幅で（長い作品名も 2 行に収める） */
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";row-gap:var(--s1);justify-items:start;padding:var(--s1)}.yl-go{justify-self:end}.yl-th{margin-left:3px}}
@media (max-width:360px){.yl-ti{font-size:17px}}
`;
