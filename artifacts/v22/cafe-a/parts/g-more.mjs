// 残りの作品（壁の続き）：真鍮の銘板の形をした YouTube へのリンク行（最大 2 本）。額は掛けない（絵は代表の 1 点だけ）。
//   markup は shared/player.mjs の moreRows()。ここは見た目だけ。
//   ≥1024：2 列（列間 24、行間 16）／≤1023：1 列。行 = 小さな額（実サムネイル）+ 作品名(18) + クレジット(16) + 右端に矢印だけ。行全体がリンク（ボタンは繰り返さない）。
export const gMoreCSS = String.raw`
.gx-ixw{position:relative;z-index:1;padding-block:var(--sp-5) 0}
.gx-ixw .yl{grid-column:1/-1;min-width:0}
.yl-grp+.yl-grp{margin-top:var(--sp-5)}
.gx .yl-gh{margin:0 0 var(--sp-3);font:700 var(--fs-head)/1.4 var(--f-body);color:var(--brass)}
.yl-list{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2) var(--gut);margin:0;padding:var(--sp-4) 0 0;list-style:none}
.yl-list::before{content:"";position:absolute;left:-24px;right:-24px;top:0;height:8px;background:linear-gradient(#ecd48f,#c9a15a 55%,#8f6d2e);border:2.5px solid #5a3a2c;border-radius:4px;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";align-items:center;column-gap:var(--sp-2);min-height:72px;height:100%;box-sizing:border-box;padding:var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-3);text-decoration:none;color:#2b1d0c;
  background-color:#c9a15a;background-image:linear-gradient(#e6cd8d,#c9a15a 55%,#a98238);border:2px solid #5a3a2c;border-radius:4px;box-shadow:0 3px 0 rgba(0,0,0,.2);transition:transform 160ms var(--ease)}
.yl-row:hover{transform:translateY(-2px)}
.yl-row:active{transform:scale(.98)}
.yl-row:focus-visible,.yl-chan:focus-visible{outline:3px solid #e8506a;outline-offset:4px}
.yl-th{grid-area:th;--yl-th-bg:#3a2a1c;--yl-th-fg:#fff6ea;box-shadow:0 0 0 2px #5a3a2c,0 0 0 4px #f4e3b0,0 0 0 6px #5a3a2c} /* 真鍮の銘板に掛けた小さな額：実サムネイル（mqdefault 16:9）を切り取らず 96（SP）/ 128（768 以上） */
.yl-ti{grid-area:ti;font:700 var(--fs-item)/1.3 var(--f-body);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yl-by{grid-area:by;font:500 var(--fs-credit)/1.5 var(--f-body);color:#3c2a10}
.yl-go{grid-area:go;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#5a3a2c;color:#fff6ea}
.yl-row:hover .yl-go{background:#e8506a}
.yl-more{margin:var(--sp-5) 0 0}
.yl-chan{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-1);min-height:52px;padding:0 var(--sp-3);border:2.5px solid #5a3a2c;border-radius:999px;background:var(--go-bg);color:var(--go-fg);text-decoration:none;font:700 var(--fs-btn)/1.2 var(--f-body);box-shadow:0 4px 0 rgba(0,0,0,.25);transition:transform 160ms var(--ease)}
.yl-chan:hover{transform:translateY(-2px)}
.yl-chan:active{transform:scale(.97)}
@media (max-width:1023px){
  .yl-list{grid-template-columns:minmax(0,1fr)}
  .yl-list::before{left:-20px;right:-20px}
  .yl-row{padding-left:var(--sp-2)}
}
@media (max-width:767px){.yl-row{column-gap:var(--sp-2);padding-right:var(--sp-1)}.yl-go{width:32px;height:32px}}
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";row-gap:var(--sp-1);justify-items:start;padding-right:var(--sp-2)}.yl-go{justify-self:end}}
`;
