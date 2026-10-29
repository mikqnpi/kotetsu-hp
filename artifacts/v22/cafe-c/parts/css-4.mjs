// css-4: メニュー・動き・レスポンシブ・静止版
export const css4 = String.raw`
/* menu: the menu book opens from its spine (left edge) */
#menu-overlay{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;perspective:1600px}
#menu-overlay[hidden]{display:none}
.menu-backdrop{position:absolute;inset:0;background:rgba(90,58,44,.52)}
#menu-dialog{position:relative;width:min(520px,100%);max-height:100%;overflow:auto;padding:20px 26px 56px 46px;background:var(--cream);border:var(--line);border-radius:6px 22px 22px 6px;box-shadow:8px 10px 0 rgba(90,58,44,.28);transform-origin:left center}
#menu-dialog::before{content:"";position:absolute;left:0;top:0;bottom:0;width:30px;background:linear-gradient(90deg,rgba(90,58,44,.22),rgba(90,58,44,0));pointer-events:none}
.mb-head{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-bottom:8px}
.menu-close{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 16px 0 10px;border:var(--line);border-radius:999px;background:var(--milk);color:var(--cocoa);font:700 17px/1 var(--f-body);cursor:pointer}
.menu-close .d{position:static;width:30px;height:30px}
#menu-dialog nav{display:grid}
.m-item{display:flex;flex-direction:column;justify-content:center;min-height:70px;padding:8px 14px;color:var(--cocoa);text-decoration:none;border-bottom:2.5px dotted rgba(90,58,44,.45);transition:transform 160ms var(--ease)}
.m-item:hover{transform:translateX(5px)}
.mi-l{font:500 26px/1.3 var(--f-head)}
.mb-paw{right:16px;bottom:10px;width:40px;height:auto}

/* motion (finite, once) */
@keyframes sway{0%{transform:rotate(0)}18%{transform:rotate(6deg)}38%{transform:rotate(-4deg)}58%{transform:rotate(2.4deg)}78%{transform:rotate(-1.2deg)}100%{transform:rotate(0)}}
@keyframes rise{0%{stroke-dashoffset:1;opacity:.9}65%{stroke-dashoffset:0;opacity:.9}100%{stroke-dashoffset:0;opacity:0}}
@keyframes book-open{from{transform:rotateY(-90deg);opacity:.3}to{transform:rotateY(0);opacity:1}}
@media (prefers-reduced-motion:no-preference){
  .sign[data-sway]{animation:sway 2400ms ease-out 500ms 1 both}
  .steam path{stroke-dasharray:1;animation:rise 1200ms ease-out 600ms 1 both}
  #menu-dialog{animation:book-open 450ms var(--ease) 1 both}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}}

/* wide: extra props on the margins */
@media (min-width:1240px){
  .pf-shelf{display:block;left:2%;bottom:120px;width:190px;height:auto}
  .pf-plant{display:block;right:3%;bottom:96px;width:108px;height:auto}
  .fp{display:block;height:auto}
  .fp1{left:calc(50% - 400px);top:110px;width:96px}
  .fp2{left:calc(50% - 330px);top:230px;width:46px}
  .fp3{right:calc(50% - 360px);top:96px;width:36px}
  .fp4{right:calc(50% - 400px);top:180px;width:54px}
  .fp5{right:calc(50% - 330px);top:290px;width:28px}
}

/* stacked: tablet and phone (SP order: awning, sign, h1, window, catch, action, board) */
@media (max-width:999px){
  #top{padding-top:100px}
  .stage{display:flex;flex-direction:column;align-items:center;max-width:640px;padding:0 16px}
  .colL,.colM,.colR{display:contents}
  .sign{order:1;width:140px;margin:-58px auto 6px}
  .sign-art{width:140px}
  .sp-only{display:block;height:auto}
  .sp-only.s1{left:-44px;top:104px;width:32px}
  .sp-only.s2{right:-52px;top:84px;width:46px}
  .sp-only.s3{right:-30px;top:140px;width:22px}
  .nook{order:7;width:min(340px,100%);margin:6px auto 0;transform:none}
  .pl-plant{left:calc(100% + 12px);width:84px}
  .h1wrap{order:2;max-width:420px}
  .win{order:3;margin-top:8px}
  .pots{order:4;align-self:flex-start;margin:-4px 0 6px 7%}
  .catch{order:5;max-width:480px;margin:14px 8px 16px}
  .ribbon{order:6;margin-bottom:6px}
  .props{order:7;width:100%;max-width:420px;margin-top:6px}
  .board{order:8;max-width:480px;margin-top:20px}
  .wall{grid-template-columns:minmax(0,360px);gap:36px}
  .card{margin-top:0}
  .pf-lamp{width:38px}
  .pages{grid-template-columns:1fr;column-gap:0;row-gap:34px;padding:60px 48px 52px}
  .page+.page{border-top:2px dashed rgba(90,58,44,.4);padding-top:34px}
  .bookwrap{padding:0 8px}
  .bw-fork,.bw-spoon{display:none}
  .tk-in{min-height:230px}
}
@media (max-width:640px){
  body{font-size:16px}
  #site-header{padding:6px 14px}
  .logo{font-size:18px}
  #activity,#profile,#works{padding:64px 14px 56px}
  #profile{padding-bottom:140px}
  .pages{padding:52px 22px 46px}
  .dish.side,.dish{flex-direction:column;align-items:center;gap:14px}
  .dish-txt{width:100%}
  .dd{font-size:16px}
  .plate-wrap,.big .plate-wrap{width:150px;height:150px;align-self:center;margin:6px 10px 14px 0}
  .cor{width:48px}
  .tk-in{padding:30px 20px 30px calc(21% + 14px)}
  .tk-p{font-size:16px}
  .resv{gap:20px}
  .cd-r dd{font-size:16px}
  .cd-note{right:calc(100*var(--u))}
  .floor-in{justify-content:center}
  .rc-in{padding:56px 24px 60px}
  .munch{height:96px}
}
@media (max-width:359px){
  .stage{padding:0 10px}
  .hd{font-size:26px}
  .ribbon span{padding:0 20px}
  .pages{padding:48px 16px 44px}
}
`;
