// css-stream: 配信ページ（入口・黒板・メニューブック）
export const cssStream = String.raw`
/* entrance */
.door-row{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:34px 44px}
.door-wrap{position:relative;width:min(560px,100%);padding:0 56px 0}
@media (max-width:520px){.door-wrap{padding:0 34px}.dr-lamp{width:32px}.door{padding:40px 10px 28px}}
@media (max-width:420px){.door-wrap{padding:0 22px}.g-q{font-size:22px;letter-spacing:0}}
.dr-lamp{top:-8px;width:46px;height:auto}
.dr-lamp.l1{left:0}.dr-lamp.l2{right:0}
.door{position:relative;padding:44px 24px 34px;text-align:center;background:var(--cream);border:var(--line);border-bottom:0;border-radius:170px 170px 0 0;box-shadow:inset 0 0 0 10px var(--latte),inset 0 0 0 12.5px var(--cocoa),0 8px 0 rgba(90,58,44,.15)}
.g-q{font:500 clamp(26px,5.5vw,40px)/1.4 var(--f-head);letter-spacing:.02em;color:var(--cocoa);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:3px;text-underline-offset:10px;padding:24px 0 0}
.g-n{margin-top:18px;font:500 17px/1.8 var(--f-body)}
.dr-mat{position:static;display:block;width:min(300px,86%);height:auto;margin:6px auto 0;transform:rotate(-1.5deg)}
.door-row .plate-wrap.big{margin:0 0 20px}

/* chalkboard (本日のメニュー) */
.cboard{max-width:900px;margin:0 auto;padding:14px;background:var(--latte);border:var(--line);border-radius:16px;box-shadow:0 9px 0 rgba(90,58,44,.15)}
.cb-face{position:relative;padding:26px 30px 34px;background:var(--chalk);border:var(--line);border-radius:8px;color:var(--chalk-white);box-shadow:inset 0 0 0 7px var(--chalk),inset 0 0 0 9px rgba(244,241,234,.5)}
.cb-t{margin:0;text-align:center;font:400 clamp(28px,4vw,38px)/1.3 var(--f-chalk);letter-spacing:.08em;color:var(--chalk-white);filter:url(#caf-chalk)}
.cb-ul{position:static;display:block;width:200px;height:auto;margin:0 auto 18px}
.cb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 34px}
.cb-item{display:flex;gap:16px;align-items:flex-start;padding:14px 4px 18px;border-bottom:3px dotted rgba(244,241,234,.5)}
.cb-ic{position:static;flex:none;width:48px;height:auto;margin-top:2px}
.cb-tx{min-width:0}
.cb-item h3{margin:0;font:400 28px/1.3 var(--f-chalk);color:var(--chalk-white);filter:url(#caf-chalk)}
.cb-tag{font:400 18px/1.5 var(--f-chalk);color:var(--chalk-white);opacity:.95}
.cb-tx p:last-child{margin-top:4px;font:500 17px/1.85 var(--f-body);color:var(--chalk-white)}
@media (max-width:760px){.cb-grid{grid-template-columns:1fr}.cb-face{padding:22px 18px 26px}}

/* menu book (games) */
.mbk{max-width:860px;padding-bottom:60px}
.chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:12px}
.chips li{padding:6px 18px;background:var(--cream);border:var(--line);border-radius:999px;font:700 17px/1.6 var(--f-body)}
.mb-b1{right:70px;bottom:10px;width:30px;height:auto}.mb-b2{right:38px;bottom:20px;width:24px;height:auto}.mb-m{right:100px;bottom:8px;width:34px;height:auto}
`;
