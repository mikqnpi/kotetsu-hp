// sx-more-css: 残りの作品 = 罫の表（shared/player.mjs の moreRows）。1 行（各節 最大 2 本・行全体がリンク）= 小さなサムネイル（切り取らない・96／128）+ 作品名(18) + クレジット(16) + 右端に矢印だけ。行の間は細い罫。
//   ≥1024 の 16:9：作品名とクレジットを 1 行に並べた表／それ以外：作品名の下にクレジット。色は行ごとのサムネイルの色（--tone-a は矢印とホバーだけ）。
export const sxMoreCSS = String.raw`
.sx-rows .yl{min-width:0}
.sx .yl-list{display:block;margin:0;border-top:1px solid var(--rule)}
.sx .yl-list>li{border-bottom:1px solid var(--rule)}
.yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";align-items:center;column-gap:var(--s2);min-height:80px;box-sizing:border-box;padding:var(--s2) var(--s1);
  color:var(--cocoa);text-decoration:none;transition:background-color 160ms var(--ease)}
.yl-row:hover{background:var(--tone-t)}
.yl-row:focus-visible{outline:3px solid var(--tone-a);outline-offset:-3px}
.yl-th{grid-area:th;box-shadow:0 0 0 3px #fff,0 0 0 4px rgba(90,58,44,.45)}
.yl-ti{grid-area:ti;font:700 var(--t-item)/1.5 var(--f-body);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yl-by{grid-area:by;font:500 16px/1.5 var(--f-body)}
.yl-go{grid-area:go;display:inline-flex;color:var(--tone-a)}
.yl-more{margin:var(--s2) 0 0}
@media (min-width:1024px){.sx-item[data-ratio="16x9"] .yl-row{grid-template-columns:auto minmax(0,1fr) minmax(0,260px) auto;grid-template-areas:"th ti by go"}}
/* 狭い幅：サムネイルの下に作品名を全幅で（長い作品名も 2 行に収める） */
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";row-gap:var(--s1);justify-items:start}.yl-go{justify-self:end}.yl-th{margin-left:4px}}
`;
