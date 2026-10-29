// sx-more-css: 残りの作品 = メニューの行（shared/player.mjs の moreRows）。1 行（各節 最大 2 本・行全体がリンク）= 紙の短冊（mood の紙・箔の罫）+ 写真のような実サムネイル + 作品名 + クレジット + 丸い ↗。
//   ≥1024：2 列（6 列ずつ、列間 24、行間 16）／≤1023：1 列。色は sx-mood の変数（行の data-mood）。
export const sxMoreCSS = String.raw`
.ix-sec{padding-block:var(--sec) 0}
.ix-sec .yl{grid-column:1/-1;min-width:0}
.yl-grp+.yl-grp{margin-top:var(--s5)}
.sx .yl-gh{margin:0 0 var(--s3);font:700 var(--t-h2)/1.4 var(--f-body);letter-spacing:.04em}
.yl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s2) var(--gutter);margin:0;padding:0;list-style:none}
.yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";align-items:center;column-gap:var(--s2);min-height:80px;height:100%;box-sizing:border-box;padding:var(--s1) var(--s2) var(--s1) var(--s3);
  background:var(--paper);color:var(--ink);text-decoration:none;border-top:3px solid var(--rule);box-shadow:0 6px 0 rgba(90,58,44,.16);position:relative;transition:transform 200ms var(--ease),box-shadow 200ms var(--ease)}
.yl-row::after{content:"";position:absolute;left:8px;bottom:8px;width:12px;height:12px;border:solid var(--rule);border-width:0 0 3px 3px;pointer-events:none}
.yl-row:hover{transform:translateY(-3px);box-shadow:0 9px 0 rgba(90,58,44,.16)}
.yl-row:active{transform:scale(.98)}
.yl-row:focus-visible,.yl-chan:focus-visible{outline:3px solid #d8445b;outline-offset:3px}
.yl-th{grid-area:th;margin-left:3px;--yl-th-bg:var(--paper);--yl-th-fg:var(--ink);box-shadow:0 0 0 3px #fffaf0,0 0 0 5px var(--rule)} /* 紙に貼った小さな写真：実サムネイル（mqdefault 16:9）を切り取らず 96（SP）/ 128（768 以上） */
.yl-ti{grid-area:ti;font:700 var(--t-item)/1.5 var(--f-body);letter-spacing:.02em}
.yl-by{grid-area:by;font:500 var(--t-credit)/1.5 var(--f-body);color:var(--tag)}
.yl-go{grid-area:go;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:var(--go);color:var(--go-ink)}
.yl-more{margin:var(--s5) 0 0}
.yl-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:56px;padding:0 var(--s3);border-radius:4px;background:#a3202f;color:#fff;text-decoration:none;
  font:700 var(--t-cta)/1 var(--f-body);letter-spacing:.06em;box-shadow:0 5px 0 rgba(0,0,0,.28);transition:transform 160ms var(--ease),box-shadow 160ms var(--ease)}
.yl-chan:hover{transform:translateY(-3px);box-shadow:0 8px 0 rgba(0,0,0,.28)}
.yl-chan:active{transform:scale(.98)}
@media (max-width:1023px){.yl-list{grid-template-columns:minmax(0,1fr)}}
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";justify-items:start}.yl-go{justify-self:end}}
@media (max-width:640px){.yl-row{padding-left:var(--s2);column-gap:12px}.yl-row::after{display:none}.yl-go{width:32px;height:32px}.yl-ti{font-size:18px;line-height:1.4}.yl-chan{width:100%;justify-content:center;box-sizing:border-box;text-align:center}}
`;
