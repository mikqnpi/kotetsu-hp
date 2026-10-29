// css-bar-3: the counter (bottles for 9:16 works, glasses for 16:9 works) and the way back (ribbon).
export const cssBar3 = String.raw`
.counter{--px:clamp(16px,4vw,56px);position:relative;display:grid;gap:34px;padding:clamp(30px,3.4vw,50px) var(--px) 12px;background:linear-gradient(rgba(0,0,0,.4),transparent 60px),var(--bg);transition:background-color 400ms var(--ease)}
.gh{margin:0 0 16px;font:400 clamp(22px,1.9vw,26px)/1.3 var(--f-chalk);color:var(--chalk-white);letter-spacing:.12em}
.gh{filter:url(#caf-chalk)}
.grp{position:relative}
.shelf{list-style:none;margin:0 0 -4px;padding:0;display:flex;flex-wrap:wrap;gap:22px 26px;align-items:flex-end;position:relative;z-index:1}
.grp::after{content:"";display:block;height:22px;margin:0 calc(-1*var(--px));background:linear-gradient(#7a5238 0 3px,#6b4630 3px,#4a2f20);box-shadow:0 8px 0 rgba(0,0,0,.4);border-radius:0 0 4px 4px}

.pick{--l1:#ffb3c6;--l2:#d8445b;--lc:rgba(255,160,190,.8);position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;text-decoration:none;color:var(--cocoa);transition:transform 240ms var(--ease),filter 240ms var(--ease)}
.pick[data-mood="cool"]{--l1:#8cc8ff;--l2:#2459d6;--lc:rgba(100,170,255,.9)}
.pick[data-mood="dark"]{--l1:#d23a55;--l2:#4a0f1c;--lc:rgba(255,70,100,.8)}
.pick::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,255,255,.3) 0 9%,transparent 9%),linear-gradient(var(--l1),var(--l2))}
.pick[data-shape="bottle"]{width:min(180px,100%);height:214px;padding-top:36%}
.pick[data-shape="bottle"]::before{clip-path:polygon(37% 0,63% 0,63% 20%,100% 36%,100% 100%,0 100%,0 36%,37% 20%);border-radius:0 0 8px 8px}
.pick[data-shape="bottle"]::after{content:"";position:absolute;left:37%;width:26%;top:-3px;height:15px;background:var(--gold);border:2.5px solid var(--cocoa);border-radius:4px}
.pick[data-shape="glass"]{width:min(196px,100%);height:156px;padding-top:7%}
.pick[data-shape="glass"]::before{clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);background:linear-gradient(rgba(255,255,255,.5) 0 7%,transparent 7%),linear-gradient(90deg,rgba(255,255,255,.3) 0 9%,transparent 9%),linear-gradient(var(--l1),var(--l2))}
/* label = short word(s) in phrases: .ph never breaks inside, so a label wraps only between phrases (2 lines at most) */
.lbl{position:relative;z-index:1;display:block;width:calc(100% - 8px);padding:5px 4px;background:var(--cream);border:2.5px solid var(--cocoa);border-radius:5px;font:700 16px/1.35 var(--f-body);text-align:center;line-break:strict}
.lbl .ph{display:inline-block;white-space:nowrap}
.pick[data-shape="glass"] .lbl{width:calc(100% - 30px)}
.pick:hover{transform:translateY(-5px)}
.pick[aria-current="true"]{transform:translateY(-12px);filter:drop-shadow(0 0 16px var(--lc))}
.pick[aria-current="true"] .lbl{background:#fff;border-color:var(--strawberry)}
html:not(.js) .pick:focus{transform:translateY(-8px)}

/* the way back */
.exit{display:flex;justify-content:center;padding:40px 16px 56px;background:linear-gradient(rgba(0,0,0,.4),transparent 80px),var(--bg);transition:background-color 400ms var(--ease)}
.exit .ribbon{max-width:320px}

@media (max-width:640px){
  .shelf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px;justify-items:center}
  .bar-top{height:84px}
  .nightboard{top:16px}
  .nightboard h1{font-size:24px}
  .chalk{padding:5px 16px 4px 20px;border-width:4px}
}
@media (max-width:359px){
  .shelf{grid-template-columns:minmax(0,1fr);gap:22px}
}
`;
