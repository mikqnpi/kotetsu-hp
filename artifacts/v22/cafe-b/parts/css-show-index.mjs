// Bar menu of the showcase sections (B): the YouTube link rows of the other works on cols 1–12 (shared/player.mjs moreRows), the chalk back plate.
// A row (at most 2 per section, the whole row is the link) = a mini screen (the real thumbnail, mood glow) + title + dotted leader + credit + a round ↗. The panel is the bar menu board.
export const cssShowIndex = String.raw`
.sh-counter{background:radial-gradient(ellipse 60% 50% at 20% 0%,rgba(255,170,90,.1),transparent 70%),linear-gradient(180deg,#160f14,#120c10)}
.sh-board{grid-column:1/-1;position:relative;isolation:isolate;min-width:0}
.sh-board::before{content:"";position:absolute;z-index:-1;inset:calc(var(--s4)*-1) calc(var(--s3)*-1);border-radius:10px;
  background:linear-gradient(180deg,#221820,#1b1318);border:2px solid #4a2c35;box-shadow:inset 0 0 0 6px #1b1318,inset 0 0 0 7px rgba(231,197,138,.35),0 24px 48px rgba(0,0,0,.4)}
.yl-grp+.yl-grp{margin-top:var(--s4)}
.show .yl-gh{margin:0 0 var(--s3);font:700 var(--t-h)/1.4 var(--f-body);color:var(--gold)}
.yl-list{list-style:none;margin:0;padding:0}
.yl-row{position:relative;display:flex;align-items:center;gap:var(--s2);min-height:72px;padding:var(--s1) var(--s2);text-decoration:none;color:var(--ink);
  border-bottom:1px solid rgba(251,238,230,.1);transition:background 200ms var(--ease)}
.yl-list li:first-child .yl-row{border-top:1px solid rgba(251,238,230,.1)}
.yl-row:hover{background:rgba(255,255,255,.06)}
.yl-row:focus-visible,.yl-chan:focus-visible{outline:3px solid var(--mc);outline-offset:-3px}
.yl-th{order:1;--yl-th-bg:#1b1318;--yl-th-fg:var(--mc);border-radius:4px;box-shadow:0 0 0 2px var(--mc),0 0 18px -2px color-mix(in srgb,var(--mc) 55%,transparent)} /* 実サムネイル（mqdefault 16:9）を切り取らず、ミニ画面として 96（SP）/ 128（768 以上） */
.yl-ti{order:2;flex:0 1 auto;min-width:0;font:700 var(--t-li)/1.3 var(--f-mincho);word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.yl-row::after{content:"";order:3;flex:1 1 24px;min-width:16px;height:0;border-bottom:2px dotted rgba(251,238,230,.32);align-self:center;margin-top:12px}
.yl-by{order:4;flex:none;font:500 var(--t-cr)/1.4 var(--f-body);color:var(--ink-2)}
.yl-go{order:5;flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;border:2px solid var(--mc);color:var(--ink)}
.yl-row:hover .yl-go{background:var(--mc);color:#1b1318}
.yl-more{margin:var(--s5) 0 0}
.yl-chan{display:inline-flex;align-items:center;gap:var(--s1);min-height:56px;padding:0 var(--s3);border-radius:999px;background:#fff6ea;color:#2a1a1f;text-decoration:none;
  font:700 var(--t-btn)/1.2 var(--f-body);box-shadow:0 0 0 3px var(--mc),0 10px 28px rgba(0,0,0,.45);transition:transform 160ms var(--ease)}
.yl-chan:hover{transform:translateY(-2px)}
.yl-chan:active{transform:scale(.97)}
/* back plate */
.sh-back{padding-top:0}
.sh-chalk{grid-column:1/-1;justify-self:start;display:inline-flex;align-items:center;min-height:56px;padding:0 var(--s4);border-radius:6px;text-decoration:none;
  font:400 var(--t-btn)/1.2 var(--f-chalk);color:var(--chalk-white);background:#26302b;border:2px dashed rgba(244,241,234,.7);box-shadow:0 0 0 4px #26302b,0 10px 24px rgba(0,0,0,.4);transition:transform 160ms var(--ease)}
.sh-chalk:hover{transform:translateY(-2px) rotate(-.6deg)}
.sh-chalk:active{transform:scale(.97)}
@media (max-width:1279px){
  .yl-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"th ti go" "th by go";column-gap:var(--s2);row-gap:var(--s1);padding-block:var(--s2)}
  .yl-th{grid-area:th;align-self:center}
  .yl-row::after{display:none}
  .yl-ti{grid-area:ti}
  .yl-by{grid-area:by;align-self:center}
  .yl-go{grid-area:go;justify-self:end}
}
@media (max-width:767px){
  .sh-board::before{inset:calc(var(--s3)*-1) calc(var(--s2)*-1)}
  .yl-row{column-gap:var(--s1);padding:var(--s1)}
  .yl-by{min-width:0}
}
@media (max-width:480px){.yl-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"th go" "ti ti" "by by";justify-items:start}.yl-go{justify-self:end}}
`;
