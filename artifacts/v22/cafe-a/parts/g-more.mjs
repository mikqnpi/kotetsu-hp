// 残りの作品：カードの下（歌は右の列の下）に並ぶ、お品書きのような YouTube へのリンク行（最大 2 本）。額は掛けない（絵は代表の 1 点だけ）。
//   markup は shared/player.mjs の moreRows()。ここは見た目だけ。
//   行 = 小さなサムネイル（切り取らない・96／128）+ 作品名(18) + クレジット(16) + 右端に矢印だけ。行全体がリンク（ボタンは繰り返さない）。色は行ごとのサムネイルの色（--tone-*）。
//   ≥1024 の 16:9：2 列（列間 24）／それ以外：1 列。行のまとまりの上には点線の罫。
export const gMoreCSS = String.raw`
.gx-rows .yl{min-width:0}
.gx .yl-list{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-2) var(--gut);margin:0;padding:var(--sp-3) 0 0;list-style:none;border-top:2px dashed rgba(90,58,44,.35)}
@media (min-width:1024px){.gx-card[data-ratio="16x9"] .yl-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
.yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";align-items:center;column-gap:var(--sp-2);min-height:72px;height:100%;box-sizing:border-box;padding:var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-1);
  background:var(--tone-t);color:var(--cocoa);text-decoration:none;border:2px solid transparent;border-radius:12px;transition:border-color 160ms var(--ease)}
.yl-row:hover{border-color:var(--tone-a)}
.yl-row:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.yl-th{grid-area:th;border-radius:6px}
.yl-ti{grid-area:ti;font:700 var(--fs-item)/1.5 var(--f-body);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yl-by{grid-area:by;font:500 16px/1.5 var(--f-body)}
.yl-go{grid-area:go;display:inline-flex;color:var(--tone-a)}
.yl-more{margin:var(--sp-2) 0 0}
/* 狭い幅：サムネイルの下に作品名を全幅で（長い作品名も 2 行に収める） */
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";row-gap:var(--sp-1);justify-items:start;padding:var(--sp-1) var(--sp-2) var(--sp-2) var(--sp-1)}.yl-go{justify-self:end}}
`;
