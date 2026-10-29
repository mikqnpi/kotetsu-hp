// css-bar-1: the room (.bar) — mood variables, the window onto the night, the folded awning, the chalkboard 「夜の部」.
// mo(mood, tail) writes a selector for "when this mood is on": JS sets .bar[data-mood]; without JS the :target piece decides.
export const mo = (mood, tail = '') => [`.bar[data-mood="${mood}"]`, `html:not(.js) .bar:has(.piece[data-mood="${mood}"]:target)`].map((s) => s + (tail ? ' ' + tail : '')).join(',');

const rainTile = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><g stroke="#cfe0f2" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".5"><path d="M10 2L7 30M34 40L31 62M58 8L54 40M80 50L77 86M20 60L18 78M70 90L69 96M46 70L44 88"/></g></svg>`);

export const cssBar1 = String.raw`
/* room: light colour temperature per mood (400ms melt) */
.bar{--bg:#2b1a16;--acc:#ffc58a;--acc2:#ff9fb7;--edge:#4a2c35;position:relative;background:var(--bg);color:#fbeee6;transition:background-color 400ms var(--ease);overflow:hidden}
${mo('sweet')}{--bg:#2b1a16;--acc:#ffc58a;--acc2:#ff9fb7;--edge:#5a3a2c}
${mo('cool')}{--bg:#0b1220;--acc:#7cc0ff;--acc2:#3a7bff;--edge:#1f3358}
${mo('dark')}{--bg:#13060a;--acc:#ff5a73;--acc2:#b3243d;--edge:#4a1420}

/* the window onto the night */
.bar-top{position:relative;height:104px;border-bottom:3px solid var(--edge);transition:border-color 400ms var(--ease)}
.outside{position:absolute;inset:0;overflow:hidden}
.v{display:block;position:absolute;inset:0;opacity:0;transition:opacity 400ms var(--ease)}
.v-sweet{background:
  radial-gradient(circle at 10% 62%,rgba(255,238,176,.95) 0 3px,rgba(255,206,130,.4) 4px 11px,transparent 12px) 0 0/260px 100%,
  radial-gradient(circle at 56% 36%,rgba(255,238,176,.9) 0 2px,rgba(255,206,130,.35) 3px 9px,transparent 10px) 0 0/260px 100%,
  radial-gradient(circle at 84% 70%,rgba(255,210,226,.9) 0 3px,rgba(255,170,200,.35) 4px 12px,transparent 13px) 0 0/260px 100%,
  linear-gradient(#f4a574,#ef8aa3 56%,#8a5fa3)}
.v-cool{background:
  radial-gradient(circle at 78% 36%,rgba(140,200,255,.95) 0 3px,rgba(70,140,255,.35) 4px 20px,transparent 21px),
  radial-gradient(circle at 24% 52%,rgba(255,110,170,.8) 0 2px,rgba(255,80,150,.28) 3px 14px,transparent 15px),
  linear-gradient(#060b18,#060b18) 2% 100%/60px 46% no-repeat,linear-gradient(#060b18,#060b18) 10% 100%/48px 70% no-repeat,
  linear-gradient(#060b18,#060b18) 17% 100%/80px 55% no-repeat,linear-gradient(#060b18,#060b18) 28% 100%/40px 80% no-repeat,
  linear-gradient(#060b18,#060b18) 36% 100%/90px 50% no-repeat,linear-gradient(#060b18,#060b18) 47% 100%/56px 72% no-repeat,
  linear-gradient(#060b18,#060b18) 57% 100%/70px 44% no-repeat,linear-gradient(#060b18,#060b18) 66% 100%/50px 78% no-repeat,
  linear-gradient(#060b18,#060b18) 75% 100%/84px 58% no-repeat,linear-gradient(#060b18,#060b18) 86% 100%/46px 68% no-repeat,
  linear-gradient(#060b18,#060b18) 96% 100%/60px 50% no-repeat,
  linear-gradient(#0c1a3a,#1b3668 72%,#2a4a86)}
.v-dark{background:radial-gradient(circle at 22% 38%,rgba(255,120,110,.5),transparent 38%),linear-gradient(#090d16,#1a2331)}
.rain{display:block;position:absolute;inset:-96px 0 0;background:url("data:image/svg+xml,${rainTile}") 0 0/96px 96px;animation:rain 9s linear infinite}
@keyframes rain{to{background-position:-18px 96px}}
${mo('sweet', '.v-sweet')}{opacity:1}
${mo('cool', '.v-cool')}{opacity:1}
${mo('dark', '.v-dark')}{opacity:1}
.panes{display:block;position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(90deg,transparent calc(25% - 5px),#4b2f22 calc(25% - 5px) calc(25% + 5px),transparent calc(25% + 5px) calc(50% - 5px),#4b2f22 calc(50% - 5px) calc(50% + 5px),transparent calc(50% + 5px) calc(75% - 5px),#4b2f22 calc(75% - 5px) calc(75% + 5px),transparent calc(75% + 5px)),
  linear-gradient(115deg,rgba(255,255,255,.08) 0 12%,transparent 12%);
  box-shadow:inset 0 -9px 0 #4b2f22,inset 0 0 0 0 #4b2f22}
.awn-roll{display:block;position:absolute;left:0;right:0;top:0;height:18px;border-bottom:2.5px solid #5a3a2c;border-radius:0 0 9px 9px;
  background:linear-gradient(rgba(255,255,255,.3),transparent 45%,rgba(60,20,20,.28)),repeating-linear-gradient(90deg,#d8445b 0 24px,#fff6ea 24px 48px);box-shadow:0 5px 0 rgba(0,0,0,.35)}

/* chalkboard 「夜の部」 hangs inside the window */
.nightboard{position:absolute;z-index:3;left:clamp(16px,3.4vw,52px);top:20px}
.nightboard::before,.nightboard::after{content:"";position:absolute;top:-8px;width:2.5px;height:12px;background:var(--gold)}
.nightboard::before{left:22%}.nightboard::after{right:22%}
.nightboard h1{margin:0;font:400 30px/1.2 var(--f-chalk);color:var(--chalk-white);letter-spacing:.16em}
.chalk{display:block;padding:7px 22px 6px 26px;background:#2f3a33;border:5px solid #8a5a3c;border-radius:8px;box-shadow:0 5px 0 rgba(0,0,0,.35)}
.tx{display:inline-block;filter:url(#caf-chalk)}
`;
