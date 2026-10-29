// css-bar-4: the series index (voice.html) and the deep room (.bar.deep — drama.html, where the serious world is strongest).
// Deep overrides use :not(#_) to win over the :has() selectors of the no-JS mood switch in css-bar-1.
export const cssBar4 = String.raw`
/* quiet index: text only, no links */
.series{padding:6px var(--px,clamp(16px,4vw,56px)) 0;background:var(--bg);transition:background-color 400ms var(--ease)}
.series .gh{margin:0 0 12px;font-size:clamp(20px,1.7vw,23px);opacity:.82}
.series ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px 12px}
.series li{padding:6px 16px;border:1.5px solid var(--edge);border-radius:999px;font:500 16px/1.4 var(--f-body);letter-spacing:.06em;color:rgba(251,238,230,.78);transition:border-color 400ms var(--ease)}

/* deep room */
.bar.deep:not(#_){--bg:#0a0306;--acc:#ff4a63;--acc2:#8f1a30;--edge:#3a0f19}
.deep .v-dark{background:radial-gradient(circle at 18% 40%,rgba(255,40,70,.5),transparent 34%),radial-gradient(circle at 82% 30%,rgba(255,40,70,.22),transparent 30%),linear-gradient(#05070d,#121a26)}
.deep .rain{opacity:1;filter:brightness(1.25)}
.deep .awn-roll{filter:saturate(.25) brightness(.5)}
.deep .panes{filter:brightness(.55)}
.deep .chalk{background:#161012;border-color:#4a2c35}
.deep .tx{color:#ffd8de}
.deep .gh{color:#ffd8de}
.deep .counter{background:linear-gradient(rgba(0,0,0,.6),transparent 70px),var(--bg)}
.deep .exit{background:linear-gradient(rgba(0,0,0,.6),transparent 90px),var(--bg)}
.deep .lbl{background:#24141a;color:#ffd8de;border-color:#8a2a3c}
.deep .pick[aria-current="true"] .lbl{background:#3a1520;border-color:#ff5a73}
.deep .grp::after{background:linear-gradient(#4a1a24 0 3px,#3a1218 3px,#220a10)}
.deep .piece .cine::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.14) 0 1px,transparent 1px 4px);mix-blend-mode:multiply}
.deep .piece .cine{box-shadow:inset 0 -3px 0 rgba(255,60,90,.55)}
.deep .piece .vg{background:linear-gradient(to top,rgba(6,0,2,.94),transparent 58%),radial-gradient(ellipse at 50% 40%,transparent 22%,rgba(4,0,2,.94)),linear-gradient(rgba(110,10,40,.42),rgba(20,0,8,.5))}
.deep .ttl{letter-spacing:.1em}
.deep .cap::before{content:"";display:block;width:64px;height:2px;margin-bottom:18px;background:var(--acc);box-shadow:0 0 14px var(--glow)}
.deep .act{background:#6c0f22;border-color:rgba(255,160,175,.7)}
.deep .piece .portrait{box-shadow:0 0 90px 10px rgba(255,40,70,.35)}

/* the figure must read in the dark: the shadow layers (.vg) are cleared around head + ears + collar (--hx --hy --rx --ry from the frame), the
   midtones are lifted, and a rim in the mood colour hugs the hair / ears / collar. Rain and darkness stay everywhere else. */
.deep .piece[data-ratio="wide"] .vg{-webkit-mask-image:radial-gradient(ellipse calc(var(--rx)*1.55) calc(var(--ry)*1.9) at var(--hx) calc(var(--hy) + 8%),transparent 52%,#000 100%);mask-image:radial-gradient(ellipse calc(var(--rx)*1.55) calc(var(--ry)*1.9) at var(--hx) calc(var(--hy) + 8%),transparent 52%,#000 100%)}
.deep .piece .art-kv{filter:brightness(1.45) contrast(1.1)}
.deep .piece[data-ratio="wide"] .lt{background:radial-gradient(34% 74% at 70% -6%,rgba(255,40,70,.55),transparent 72%),radial-gradient(30% 40% at 12% 100%,rgba(190,20,50,.3),transparent 70%),radial-gradient(ellipse calc(var(--rx)*1.5) calc(var(--ry)*1.8) at var(--hx) calc(var(--hy) + 6%),rgba(255,96,124,.3),transparent 72%)}
.deep .piece .rim{--rimc:rgba(255,104,132,1);background:radial-gradient(ellipse var(--rx) var(--ry) at var(--hx) var(--hy),transparent 58%,var(--rimc) 76%,transparent 94%),radial-gradient(ellipse calc(var(--rx)*.82) calc(var(--ry)*.82) at var(--hx) var(--hy),transparent 70%,rgba(255,150,170,.5) 90%,transparent 100%)}
`;
