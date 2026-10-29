// css-3: #activity / #profile / #works
export const css3 = String.raw`
#activity,#profile,#works{position:relative;padding:88px 24px 80px}
#activity>*:not(.bgl),#works>*:not(.bgl),#profile>*:not(.wain){position:relative;z-index:1}
#activity>.d,#profile>.d{position:absolute}
.bgl,.wain{position:absolute;left:0;width:100%;display:block;pointer-events:none;z-index:0}
.bgl{top:0;height:100%}
.hd{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 auto 40px;font:500 clamp(28px,3.2vw,38px)/1.3 var(--f-head);text-align:center;color:var(--cocoa)}
.hd .d{position:static;flex:none;width:34px;height:34px}

/* menu book */
.bookwrap{position:relative;max-width:1180px;margin:0 auto;padding:0 64px}
.book{position:relative;width:100%;max-width:1040px;margin:0 auto;filter:drop-shadow(0 10px 0 rgba(90,58,44,.14))}
.book-bg{left:0;top:0;width:100%;height:100%}
.cor{width:64px;height:auto}
.bw-fork{left:6px;top:90px;width:34px;height:auto}
.bw-spoon{right:6px;top:140px;width:34px;height:auto}
.pages{position:relative;display:grid;grid-template-columns:1fr 1fr;column-gap:104px;padding:64px 80px 58px}
.page{display:flex;flex-direction:column;justify-content:center;gap:30px;min-width:0}
.dish{position:relative;display:flex;gap:20px}
.dish.big{flex-direction:column;align-items:flex-start;gap:20px}
.dish.side{align-items:flex-start}
.pr .dish+.dish{border-top:2px dashed rgba(90,58,44,.4);padding-top:30px}
.dish-txt{flex:1;min-width:0}
.dn{font:500 32px/1.3 var(--f-head);color:var(--cocoa)}
.dd{margin-top:6px;font:500 17px/1.85 var(--f-body)}
.dt{margin-top:8px;font:500 16px/1.5 var(--f-body);color:var(--cocoa)}
.plate-wrap{position:relative;flex:none;width:148px;height:148px;margin:6px 12px 14px 0}
.big .plate-wrap{width:204px;height:204px;align-self:center}
.plate{width:100%;height:100%;border-radius:50%;background:var(--milk);border:var(--line);overflow:hidden;box-shadow:0 0 0 6px var(--cream),0 0 0 8.5px var(--latte),4px 9px 0 6px rgba(90,58,44,.15)}
.plate .kv-slot{width:100%;height:100%}
.stamp{position:absolute;right:-18px;bottom:-14px;width:84px;height:84px;display:grid;place-items:center;transform:rotate(-8deg)}
.st-bg{left:0;top:0;width:100%;height:100%}
.stamp b{position:relative;z-index:1;margin-top:24px;font:700 16px/1 var(--f-body);color:var(--cocoa)}
.munch{position:relative;max-width:1040px;height:100px;margin:14px auto 0}

/* profile */
#profile{padding-bottom:150px}
.wain{bottom:0;height:104px}
.pf-lamp{top:0;width:50px;height:auto}
.pf-lamp.l1{left:7%}.pf-lamp.l2{right:7%}
.pf-shelf,.pf-plant{display:none}
.wall{display:grid;grid-template-columns:minmax(0,360px) minmax(0,440px);gap:56px;justify-content:center;align-items:start;max-width:960px;margin:0 auto}
.frame{--u:calc(100cqw/360);position:relative;container-type:inline-size;width:100%;aspect-ratio:360/460;filter:drop-shadow(0 8px 0 rgba(90,58,44,.12))}
.fr-bg{left:0;top:0;width:100%;height:100%}
.fr-slot{position:absolute;left:calc(44*var(--u));top:calc(74*var(--u));width:calc(272*var(--u));height:calc(342*var(--u))}
.fr-slot .kv-slot{width:100%;height:100%}
.brass{--u:calc(100cqw/260);position:relative;container-type:inline-size;display:grid;place-items:center;width:min(260px,80%);aspect-ratio:260/64;margin:12px auto 0}
.br-bg{left:0;top:0;width:100%;height:100%}
.brass span{position:relative;font:500 clamp(18px,calc(22*var(--u)),22px)/1 var(--f-head);color:var(--cocoa);letter-spacing:.06em}
.card{--u:calc(100cqw/440);position:relative;container-type:inline-size;width:100%;max-width:440px;aspect-ratio:440/560;margin-top:20px}
.cd-bg{left:0;top:0;width:100%;height:100%}
.cd-washi{left:calc(-20*var(--u));top:calc(-12*var(--u));width:calc(124*var(--u));height:auto}
.cd-ring{right:calc(14*var(--u));bottom:calc(8*var(--u));width:calc(104*var(--u));height:auto}
.cd-in{position:absolute;inset:0;padding:0 calc(30*var(--u));color:var(--cocoa)}
.cd-t{height:calc(80*var(--u));display:grid;place-items:center;font:500 clamp(20px,calc(26*var(--u)),26px)/1 var(--f-head);letter-spacing:.08em}
.cd-rows{margin:calc(80*var(--u)) 0 0}
.cd-r{display:grid;grid-template-columns:calc(120*var(--u)) 1fr;column-gap:10px;align-items:center;min-height:calc(70*var(--u));padding-bottom:calc(6*var(--u))}
.cd-r dt{font:500 16px/1.35 var(--f-body);color:var(--cocoa)}
.cd-r dd{margin:0;font:500 clamp(16px,calc(17*var(--u)),17px)/1.5 var(--f-body)}
.lk{display:inline-flex;align-items:center;min-height:44px;color:var(--cocoa);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2.5px;text-underline-offset:4px}
.cd-note{position:absolute;left:calc(30*var(--u));right:calc(120*var(--u));top:calc(452*var(--u));font:500 16px/1.7 var(--f-body)}
.prow{display:flex;justify-content:center;align-items:center;gap:30px;margin-top:44px;padding-bottom:6px}
.prow .d{position:static;width:46px;height:auto}
.prow .d:nth-child(2){width:72px}

/* works */
#works{padding:80px 24px 104px}
.resv{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:36px;max-width:920px;margin:0 auto}
.ticket{position:relative;width:min(560px,100%);filter:drop-shadow(0 8px 0 rgba(90,58,44,.14));transform:rotate(-1deg)}
.tk-bg{left:0;top:0;width:100%;height:100%}
.tk-in{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:20px;min-height:250px;padding:34px 30px 34px calc(24% + 22px)}
.tk-p{font:500 17px/1.85 var(--f-body)}
.btn-dm{display:inline-flex;align-items:center;min-height:52px;padding:0 26px;border:var(--line);border-radius:999px;background:var(--strawberry);color:#fff;font:700 19px/1.2 var(--f-body);text-decoration:none;box-shadow:0 4px 0 var(--cocoa);transition:transform 160ms var(--ease)}
.btn-dm:hover{transform:translateY(-2px)}
.btn-dm:active{transform:translateY(2px);box-shadow:0 1px 0 var(--cocoa)}
.bellbox{position:relative;width:210px;height:190px}
.bl-bell{left:40px;top:26px;width:124px;height:auto}
.bl-paw{left:2px;top:0;width:36px;height:auto}
.bl-bone{right:0;top:8px;width:72px;height:auto}
.bl-st{left:6px;bottom:0;width:42px;height:auto}
.bl-co{right:6px;bottom:2px;width:62px;height:auto}

/* footer */
footer{position:relative;background:var(--cocoa);color:var(--cream);padding:0 0 30px}
.fband{display:block;width:100%;height:30px}
.ft-in{position:relative;display:flex;justify-content:center;padding:64px 24px 60px}
.receipt{position:relative;width:min(420px,100%);min-height:540px}
.rc-bg{left:0;top:0;width:100%;height:100%;filter:drop-shadow(0 8px 0 rgba(0,0,0,.22))}
.rc-in{position:relative;padding:58px 34px 62px;text-align:center;color:var(--cocoa)}
.rc-thanks{font:500 22px/1.5 var(--f-head)}
.rc-shop{margin-top:2px;font:500 20px/1.5 var(--f-head);letter-spacing:.06em}
.rc-links{list-style:none;margin:20px 0 14px;padding:14px 0;border-top:2.5px dashed rgba(90,58,44,.55);border-bottom:2.5px dashed rgba(90,58,44,.55)}
.rc-links a{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:48px;padding:0 4px;text-decoration:none;color:var(--cocoa);font:500 17px/1.4 var(--f-body)}
.rc-links a:hover .rv{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2.5px;text-underline-offset:4px}
.rk{font-weight:700}.rv{text-align:right;min-width:0;overflow-wrap:anywhere}
.rc-stamp{display:flex;justify-content:center;padding-top:6px}
.rc-paw{position:static;width:96px;height:auto}
.fp{display:none}
.note{max-width:760px;margin:0 auto;padding:0 24px;text-align:center;font:500 13px/1.7 var(--f-body);color:var(--cream)}
`;
