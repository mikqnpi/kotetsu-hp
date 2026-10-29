// css-bar-2: the cinema piece — full-width 16:9 frame (the star), mood lights, title card. One .piece per work.
// Moods are attributes on .piece: [data-mood="sweet|cool|dark"]. Type: sweet = Kiwi Maru, cool/dark = Shippori Mincho B1.
export const cssBar2 = String.raw`
.bar{--f-mincho:'Shippori Mincho B1','Zen Kaku Gothic New',serif}
.reel{position:relative;display:block}
.piece{display:none;position:relative;scroll-margin-top:60px;--fbg:#ffb8c8;--acc:#ffc58a;--btn:#c23550;--glow:rgba(255,200,140,.5)}
.piece[data-mood="cool"]{--fbg:#0c1424;--acc:#8fcaff;--btn:#1f56d6;--glow:rgba(80,160,255,.6)}
.piece[data-mood="dark"]{--fbg:#16070b;--acc:#ff7a8f;--btn:#a3162f;--glow:rgba(255,50,80,.5)}
.piece.on{display:block;animation:melt 450ms var(--ease) both}
html:not(.js) .piece:first-child{display:block}
html:not(.js) .reel:has(.piece:target) .piece:first-child:not(:target){display:none}
html:not(.js) .piece:target{display:block}
@keyframes melt{from{opacity:0}to{opacity:1}}

/* frame */
.cine{position:relative;margin:0;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--fbg)}
.piece[data-mood="sweet"] .cine{background:radial-gradient(60% 80% at 30% 20%,#ffe4c8,transparent 70%),linear-gradient(#ffcfa8,#ff9fb7)}
.piece[data-mood="cool"] .cine{background:radial-gradient(70% 90% at 80% 100%,#16336e,transparent 70%),linear-gradient(#0c1424,#101c36)}
.piece[data-mood="dark"] .cine{background:radial-gradient(60% 90% at 70% 0%,#4a0f1c,transparent 70%),linear-gradient(#16070b,#0b0407)}
.cine .art-kv,.cine .art-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.portrait{position:absolute;top:0;bottom:0;left:12%;aspect-ratio:9/16;overflow:hidden;box-shadow:0 0 70px 6px var(--glow)}
.piece[data-side="r"] .portrait{left:auto;right:12%}

/* rim light: a ring in the mood colour just outside the hairline / shoulders (position comes from the crop: --hx --hy --rx --ry) */
.rim{display:block;position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;--rimc:rgba(255,226,170,.55);
  background:radial-gradient(ellipse var(--rx) var(--ry) at var(--hx) var(--hy),transparent 60%,var(--rimc) 77%,transparent 96%)}
.piece[data-mood="cool"] .rim{--rimc:rgba(120,190,255,.8)}
.piece[data-mood="dark"] .rim{--rimc:rgba(255,80,110,.85)}

/* lights: warm bulbs / blue neon / red spot */
.lt,.vg{display:block;position:absolute;inset:0;pointer-events:none}
.lt{mix-blend-mode:screen}
.piece[data-mood="sweet"] .lt{background:
  radial-gradient(circle at 20px 14px,#fff2c2 0 4px,rgba(255,214,140,.55) 5px 13px,transparent 14px) 0 0/72px 40px repeat-x,
  radial-gradient(50% 60% at 18% -5%,rgba(255,222,160,.6),transparent 70%),radial-gradient(40% 40% at 88% 100%,rgba(255,150,190,.4),transparent 70%)}
.piece[data-mood="cool"] .lt{background:
  linear-gradient(90deg,transparent 5.4%,rgba(170,215,255,.95) 5.5% 5.8%,transparent 5.9%) 0 16%/100% 48% no-repeat,
  linear-gradient(90deg,transparent 4%,rgba(60,130,255,.28) 5.65%,transparent 7.3%) 0 16%/100% 48% no-repeat,
  radial-gradient(60% 80% at 100% 100%,rgba(40,120,255,.5),transparent 70%),radial-gradient(40% 50% at 0% 0%,rgba(60,140,255,.25),transparent 70%)}
.piece[data-mood="dark"] .lt{background:radial-gradient(34% 74% at 70% -6%,rgba(255,40,70,.55),transparent 72%),radial-gradient(30% 40% at 12% 100%,rgba(190,20,50,.3),transparent 70%);animation:flick 11s ease-in-out infinite}
@keyframes flick{0%,100%{opacity:1}22%{opacity:.82}41%{opacity:1}63%{opacity:.88}80%{opacity:.96}}
/* vignette + scrim under the title card (wine shadow in dark) */
.vg{background:linear-gradient(to top,rgba(8,4,6,.74),transparent 46%),radial-gradient(ellipse at 50% 42%,transparent 45%,rgba(8,4,6,.4))}
.piece[data-mood="sweet"] .vg{background:linear-gradient(to top,rgba(96,30,52,.72),transparent 46%),radial-gradient(ellipse at 50% 42%,transparent 55%,rgba(120,40,60,.28))}
.piece[data-mood="cool"] .vg{background:linear-gradient(to top,rgba(3,8,24,.8),transparent 48%),radial-gradient(ellipse at 50% 42%,transparent 38%,rgba(2,6,20,.66))}
.piece[data-mood="dark"] .vg{background:linear-gradient(to top,rgba(10,0,4,.9),transparent 52%),radial-gradient(ellipse at 50% 40%,transparent 28%,rgba(8,0,3,.9)),linear-gradient(rgba(110,10,40,.38),rgba(30,0,12,.42))}

/* title card */
.cap{position:absolute;bottom:clamp(20px,4.2vw,66px);right:5%;width:44%;color:#fff6ea}
.piece[data-side="r"] .cap{right:auto;left:5%}
.ttl{margin:0;font:500 clamp(30px,4.4vw,66px)/1.22 var(--f-head);color:#fff6ea;text-wrap:balance;text-shadow:0 2px 16px rgba(0,0,0,.5)}
.piece[data-mood="cool"] .ttl,.piece[data-mood="dark"] .ttl{font-family:var(--f-mincho);font-weight:700;letter-spacing:.04em}
.piece[data-mood="cool"] .ttl{text-shadow:0 0 22px rgba(80,160,255,.55),0 2px 10px rgba(0,0,0,.6)}
.piece[data-mood="dark"] .ttl{text-shadow:0 0 26px rgba(255,40,70,.5),0 2px 10px rgba(0,0,0,.7)}
.ttl.long{font-size:clamp(24px,2.7vw,40px);line-height:1.4}
.by{margin:6px 0 0;font:500 clamp(17px,1.5vw,21px)/1.6 var(--f-body);color:var(--acc);letter-spacing:.06em}
.act{display:inline-flex;align-items:center;gap:12px;min-height:54px;margin-top:18px;padding:0 28px 0 22px;border:2.5px solid rgba(255,246,234,.85);border-radius:999px;background:var(--btn);color:#fff;text-decoration:none;font:700 18px/1 var(--f-body);letter-spacing:.04em;box-shadow:0 0 24px var(--glow);transition:transform 160ms var(--ease)}
.act::before{content:"";flex:none;width:0;height:0;border-style:solid;border-width:7px 0 7px 12px;border-color:transparent transparent transparent #fff}
.act:hover{transform:translateY(-2px)}.act:active{transform:scale(.97)}

@media (max-width:899px){
  .cap{position:static;width:auto;padding:20px 20px 10px;background:var(--bg);transition:background-color 400ms var(--ease)}
  .piece[data-side="r"] .cap{left:auto}
  .ttl{font-size:clamp(28px,7.4vw,42px)}
  .ttl.long{font-size:clamp(22px,5.6vw,30px)}
  .piece[data-ratio="tall"] .cine{aspect-ratio:9/16}
  .piece[data-ratio="tall"] .portrait,.piece[data-side="r"][data-ratio="tall"] .portrait{left:0;right:0;width:100%;aspect-ratio:auto;box-shadow:none}
  .piece[data-ratio="tall"] .vg{background:linear-gradient(to top,rgba(8,4,6,.5),transparent 28%),radial-gradient(ellipse at 50% 42%,transparent 50%,rgba(8,4,6,.4))}
}
`;
