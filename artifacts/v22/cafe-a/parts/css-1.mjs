// css-1: トークン・土台・ヘッダー・主役の骨組み
export const css1 = String.raw`
:root{
  --cream:#fff6ea;--latte:#ecd6b8;--cocoa:#5a3a2c;--strawberry:#d8445b;--milk:#ffffff;
  --chalk:#2f3a33;--chalk-white:#f4f1ea;--pistachio:#b9d39a;--gold:#c9a15a;
  --f-head:'Kiwi Maru',serif;--f-chalk:'Yomogi',cursive;--f-body:'Zen Kaku Gothic New',sans-serif;
  --ease:cubic-bezier(.22,1,.36,1);--line:2.5px solid var(--cocoa);
}
*,*::before,*::after{box-sizing:border-box}
html,body{overflow-x:clip}
html{scroll-behavior:auto;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--cream);color:var(--cocoa);font:500 17px/1.8 var(--f-body);line-break:strict;overflow-wrap:break-word}
img,svg,canvas{max-width:100%}
a{color:inherit}
.nw,.kw{white-space:nowrap}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.js-only{display:none}.js .js-only{display:inline-flex}
:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px;border-radius:6px}
.d{display:block;position:absolute;pointer-events:none;overflow:visible;max-width:none}
.onsvg{background-image:linear-gradient(transparent,transparent)}
h1,h2,h3,p{margin:0}
.kv-slot{position:relative;margin:0;overflow:hidden}.kv-slot canvas{position:absolute;inset:0;width:100%;height:100%;display:block}

/* header */
#site-header{position:relative;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;padding:6px 20px;background:var(--cream);border-bottom:var(--line)}
.logo{display:flex;align-items:center;gap:10px;min-height:48px;text-decoration:none;font:500 20px/1.2 var(--f-head);color:var(--cocoa)}
.logo .lg-paw{position:static;width:30px;height:30px;flex:none}
.logo small{font:500 16px/1 var(--f-body);color:var(--cocoa);opacity:.9}
.menu-trigger{align-items:center;gap:8px;min-height:48px;padding:0 16px 0 10px;border:var(--line);border-radius:999px;background:var(--milk);color:var(--cocoa);font:700 17px/1 var(--f-body);cursor:pointer;transition:transform 160ms var(--ease)}
.menu-trigger:hover{transform:translateY(-1px)}
.menu-trigger:active{transform:scale(.97)}
.menu-trigger .d{position:static;width:34px;height:34px;flex:none}

/* hero skeleton */
#top{position:relative;padding-top:104px;background:var(--cream);isolation:isolate}
.rail,.awning{position:absolute;left:0;width:100%;display:block;pointer-events:none}
.rail{top:0;z-index:4}
.awning{top:14px;z-index:3;filter:drop-shadow(0 5px 0 rgba(90,58,44,.15))}
.stage{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,588fr) minmax(232px,330fr) minmax(0,420fr);gap:0 20px;align-items:start;max-width:1480px;margin:0 auto;padding:0 28px}
.colL{margin-top:14px}
.colL,.colM,.colR{min-width:0}
.colM{position:relative;text-align:center}
.sign{width:204px;margin:-60px auto 12px;transform-origin:50% -40%;position:relative}
.sign-art{position:static;width:204px;height:auto;aspect-ratio:204/254;filter:drop-shadow(0 6px 0 rgba(90,58,44,.12))}
.catch{font:500 clamp(17px,1.5vw,20px)/1.7 var(--f-body);margin:6px 4px 16px}
.catch>.nw:first-child{font:500 clamp(19px,1.7vw,22px)/1.5 var(--f-head);color:var(--cocoa)}
.catch2{display:inline-block;margin-top:2px}
.ribbon{position:relative;display:flex;align-items:center;justify-content:center;width:100%;max-width:300px;min-height:56px;margin:0 auto;aspect-ratio:300/72;text-decoration:none;color:var(--milk);font:700 clamp(17px,1.4vw,20px)/1.2 var(--f-body);letter-spacing:.04em;transition:transform 160ms var(--ease)}
.ribbon .rb-bg{inset:0;width:100%;height:100%}
.ribbon span{position:relative;z-index:1;padding:0 26px}
.ribbon:hover{transform:translateY(-2px) rotate(-1deg)}
.ribbon:active{transform:scale(.96)}
.props{position:relative;height:96px;margin-top:14px}
.h1wrap{position:relative;container-type:inline-size;width:100%;padding:10px 0 8px}
h1{position:relative;z-index:1;font:500 min(112px,30cqw)/1.1 var(--f-head);color:var(--cocoa);letter-spacing:.02em;white-space:nowrap;text-align:center}
.scrib{left:50%;top:50%;width:min(390px,112cqw);height:auto;transform:translate(-50%,-50%)}
`;
