// css-2: 窓・植木鉢・黒板・足元
export const css2 = String.raw`
/* window (base 588 x 466) */
.win{--u:calc(100cqw/588);position:relative;container-type:inline-size;width:100%;max-width:588px;aspect-ratio:588/466}
.win-bg{left:0;top:0;width:100%;height:100%}
.wp,.tp{left:calc(var(--x)*var(--u));top:calc(var(--y)*var(--u));width:calc(var(--w)*var(--u));height:auto}
.fig{position:absolute;height:calc(var(--h)*var(--u))}
.fig .kv-slot{width:100%;height:100%;overflow:visible}
.lamp{transform-origin:50% 0}
.sp-only{display:none}
.greet{position:absolute;left:calc(34*var(--u));top:calc(25*var(--u));width:calc(520*var(--u));text-align:center;color:#fff;font:500 max(20px,calc(33*var(--u)))/1 var(--f-head);letter-spacing:.04em;white-space:nowrap;text-shadow:0 2px 0 rgba(90,58,44,.28)}
.pots{width:min(300px,56%);margin:-4px 0 0 7%}
.flow{position:static;width:100%;height:auto}

/* chalkboard (base 420 x 560) */
.board{--u:calc(100cqw/420);position:relative;container-type:inline-size;width:100%;max-width:420px;aspect-ratio:420/560;margin:0 auto}
@media (min-width:1000px){.board{max-width:380px}}
.bd-bg{left:0;top:0;width:100%;height:100%}
.face{position:absolute;left:calc(40*var(--u));top:calc(40*var(--u));width:calc(340*var(--u));height:calc(400*var(--u));display:flex;flex-direction:column;color:var(--chalk-white)}
.bt{height:max(36px,calc(46*var(--u)));text-align:center;color:var(--chalk-white);font:400 clamp(22px,calc(33*var(--u)),36px)/1.25 var(--f-chalk);letter-spacing:.06em;filter:url(#caf-chalk)}
.rows{display:flex;flex-direction:column;flex:1}
.row{position:relative;display:flex;align-items:center;gap:calc(10*var(--u));flex:1;min-height:max(48px,calc(64*var(--u)));padding:0 calc(6*var(--u));text-decoration:none;color:var(--chalk-white);font-family:var(--f-chalk);cursor:pointer}
.ri{position:static;flex:none;width:max(32px,calc(44*var(--u)));height:auto;transform:rotate(-4deg)}
.row:nth-child(even) .ri{transform:rotate(5deg)}
.rt{position:relative;display:flex;flex-direction:column;min-width:0}
.lab{color:var(--chalk-white);font:400 clamp(20px,calc(27*var(--u)),30px)/1.2 var(--f-chalk);filter:url(#caf-chalk)}
.sub{color:var(--chalk-white);font:400 16px/1.3 var(--f-chalk);opacity:.94}
.ru{left:calc(58*var(--u));top:calc(50*var(--u));width:calc(150*var(--u));height:auto;clip-path:inset(0 100% 0 0);transition:clip-path 260ms var(--ease)}
.row:hover .ru,.row:focus-visible .ru{clip-path:inset(0 0 0 0)}
.rd{left:0;bottom:-3px;width:100%;height:auto}

/* foot of the shop */
.floor{position:relative;z-index:2;margin-top:6px}
.floor-bg{position:absolute;left:0;bottom:0;width:100%;height:100px;display:block}
.garland{position:relative;display:block;width:100%;height:max(44px,2.85vw)}
.floor-in{position:relative;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-evenly;gap:12px 18px;max-width:1400px;margin:0 auto;padding:14px 28px 20px}
.fl{position:static;height:auto}
.pots{position:relative}
.pl-plant{left:calc(100% + 18px);bottom:0;top:auto;width:clamp(78px,34%,112px);height:auto}
.nook{position:relative;display:flex;align-items:flex-end;justify-content:center;width:clamp(260px,112%,380px);margin:0 0 0 50%;transform:translateX(-50%)}
.nook .tbl{flex:none;width:77%}
.nk-chair{position:static;flex:none;width:21%;height:auto;margin:0 0 0 2%;transform:rotate(2deg)}
.f-mat{width:clamp(180px,22vw,320px);transform:rotate(-1.5deg)}
.f-bowl{width:clamp(90px,10.4vw,150px);transform:rotate(-3deg)}
.tbl{--u:calc(100cqw/580);position:relative;container-type:inline-size;width:100%;aspect-ratio:580/296}
.tbl-top{position:absolute;left:0;top:calc(206*var(--u));display:block;width:100%;height:calc(24*var(--u));background:var(--latte);border:var(--line);border-radius:8px;box-shadow:inset 0 -5px 0 rgba(90,58,44,.15)}
.tbl::before,.tbl::after{content:"";position:absolute;top:calc(230*var(--u));bottom:0;width:calc(16*var(--u));background:var(--latte);border:var(--line);border-top:0}
.tbl::before{left:8%}.tbl::after{right:8%}
.steam path{stroke-dasharray:none}
`;
