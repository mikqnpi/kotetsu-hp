// F10 案 10「店内さんぽ」（sanpo）。設計は tools/ux-10.md、ブリーフは tools/brief-10/sanpo.md。
// 物語：ドアを開けて店に入り、入口 → カウンター → 壁 → レジと、奥へ歩いていく。
// 最初の画面の構図：正面から見た左右対称のドア（アーチ）。ガラスの向こうに立つこてつ（全身）。
// 場面の進み方：どの場面も下に床（台形の市松）を持ち、壁の色が少しずつ濃くなる。場面に入ると左右ののれんが開く。
import { phrase } from '../f4-wanko.mjs';

const floor = (D, n) => `<div class="sanpo-floor" aria-hidden="true"><span class="sanpo-paws">${Array.from({ length: n }, () => `<i>${D.pawGlyph}</i>`).join('')}</span></div>`;

const scenes = {
  // オープニング：ベルが 1 回ゆれて、両開きのドアが外へ開く
  intro: () => `<div class="sanpo-op"><i class="sanpo-op-d sanpo-op-l"><b></b><u></u></i><i class="sanpo-op-d sanpo-op-r"><b></b><u></u></i><i class="sanpo-op-bell"></i></div>`,

  top: (D) => {
    const T = D.top;
    return `
<div class="sanpo-in sanpo-stage">
<div class="sanpo-hang">${T.h1}</div>
<div class="sanpo-porch">
<div class="sanpo-side sanpo-sl"><div class="sanpo-aframe">${T.catchP}</div></div>
<div class="sanpo-door">
<div class="sanpo-glass">
${D.deco('sanpo-roombg', 'sanpo-room', '(max-width:699px) 300px, 410px')}
<i class="sanpo-leaf sanpo-lf-l" aria-hidden="true"><b></b></i><i class="sanpo-leaf sanpo-lf-r" aria-hidden="true"><b></b></i>
<figure class="sanpo-stand">${D.img('sanpo-stand', { sizes: '(max-width:699px) 220px, 348px', alt: '入口で迎えるこてつ', eager: true })}</figure>
<i class="sanpo-kick" aria-hidden="true"></i>
</div>
</div>
<div class="sanpo-side sanpo-sr"><div class="sanpo-aframe">${T.ribbon}</div></div>
</div>
<div class="sanpo-ground"><i class="sanpo-gfloor" aria-hidden="true"></i>
<nav class="sanpo-mat" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="sanpo-go" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav></div>
</div>
`;
  },

  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('sanpo: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="sanpo-band sanpo-w1"><div class="sanpo-in sanpo-counter">
<div class="sanpo-who"><figure class="sanpo-fig">${D.img('hero5-doya', { sizes: '(max-width:699px) 52vw, 300px', alt: P.frameAlt })}</figure>${D.faceBtn(['hero5', 'hero5-wink'])}</div>
<div class="sanpo-sign"><dl class="sanpo-rows">${P.rows.map((r) => `<div class="sanpo-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl></div>
<i class="sanpo-bar" aria-hidden="true"></i>
</div>${floor(D, 1)}</div>
<div class="sanpo-band sanpo-w2"><div class="sanpo-in">
<ol class="sanpo-frames" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="sanpo-fr"><span class="sanpo-ph" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 80vw, 300px' })}</span><p class="sanpo-cap">${c.html}</p></li>`).join('')}</ol>
</div>${floor(D, 2)}</div>
<div class="sanpo-band sanpo-w3"><div class="sanpo-in sanpo-bd">
<ul class="sanpo-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="sanpo-fan"><p>${P.fan}</p></li></ul>
${D.deco('sanpo-staffimg', 'sanpo-staff', '(max-width:699px) 72px, 110px')}
</div>${floor(D, 3)}</div>
<div class="sanpo-band sanpo-w4"><div class="sanpo-in sanpo-cardwrap">
<div class="sanpo-card"><div class="sanpo-goal"><p class="sanpo-gt">${P.goalT}</p><p class="sanpo-gn">${P.goalN}</p></div>
<ul class="sanpo-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>${floor(D, 4)}</div>`;
  },

  contact: (D) => {
    const C = D.contact;
    return `
  ${C.h2}
<div class="sanpo-band sanpo-w5"><div class="sanpo-in sanpo-reg">
<i class="sanpo-bell" aria-hidden="true"></i>
<div class="sanpo-slip">
${phrase(`<ul class="sanpo-items">${C.items.map((t) => `<li><i class="sanpo-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="sanpo-how">${C.how}</p>`)}
<p class="sanpo-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="sanpo-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
${D.deco('sanpo-waveimg', 'sanpo-wave', '(max-width:699px) 88px, 150px')}
<i class="sanpo-counterbar" aria-hidden="true"></i>
</div>${floor(D, 5)}</div>`;
  },
};

const css = `
/* ===== オープニング：ベルが 1 回ゆれ、両開きのドアが外へ開く。最後のコマは店先と同じ ===== */
.p-sanpo #intro{background:none;animation:sanpo-out 60ms linear 1.7s both}
.p-sanpo .sanpo-op{position:absolute;inset:0;overflow:hidden;perspective:1400px}
.p-sanpo .sanpo-op-d{position:absolute;top:0;bottom:0;width:50.2%;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border:10px solid var(--wood-l);box-shadow:inset 0 0 0 3px var(--cocoa),inset 0 -12px 0 var(--wood-s);will-change:transform,opacity}
.p-sanpo .sanpo-op-d b{position:absolute;left:14%;right:14%;top:12%;aspect-ratio:1;max-height:40%;margin:0 auto;border-radius:50%;background:linear-gradient(#fff3e2,#ffe9e4);border:8px solid var(--wood-l);box-shadow:0 0 0 3px var(--cocoa),inset 0 0 0 3px var(--cocoa)}
.p-sanpo .sanpo-op-d u{position:absolute;top:56%;width:14px;height:88px;border-radius:7px;background:linear-gradient(90deg,#f5d9a0,#c79a4b);border:2px solid var(--cocoa)}
.p-sanpo .sanpo-op-l{left:0;transform-origin:0 50%;animation:sanpo-dl 800ms cubic-bezier(.5,.05,.25,1) .7s both,sanpo-fade 200ms linear 1.4s both}
.p-sanpo .sanpo-op-r{right:0;transform-origin:100% 50%;animation:sanpo-dr 800ms cubic-bezier(.5,.05,.25,1) .7s both,sanpo-fade 200ms linear 1.4s both}
.p-sanpo .sanpo-op-l u{right:16px}
.p-sanpo .sanpo-op-r u{left:16px}
.p-sanpo .sanpo-op-bell{position:absolute;left:50%;top:0;z-index:2;width:56px;height:62px;margin-left:-28px;transform-origin:50% 0;background:radial-gradient(circle at 50% 100%,#f7dc8a 0 26px,transparent 27px) 0 100%/56px 40px no-repeat,linear-gradient(var(--cocoa),var(--cocoa)) 50% 0/4px 24px no-repeat;animation:sanpo-sway 400ms var(--spring) .15s both,sanpo-fade 200ms linear 1.3s both}
@keyframes sanpo-sway{0%{rotate:0deg}30%{rotate:-22deg}65%{rotate:16deg}100%{rotate:0deg}}
@keyframes sanpo-dl{from{transform:rotateY(0)}to{transform:rotateY(-86deg)}}
@keyframes sanpo-dr{from{transform:rotateY(0)}to{transform:rotateY(86deg)}}
@keyframes sanpo-fade{from{opacity:1}to{opacity:0}}
@keyframes sanpo-out{from{opacity:1}to{opacity:0}}

/* ===== 共通：中身の幅・床（台形の市松）・足あと ===== */
.p-sanpo .sanpo-in{position:relative;box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-sanpo .sanpo-floor{position:relative;height:72px;margin-top:var(--sp-16);overflow:hidden;background:#e6cfae}
.p-sanpo .sanpo-floor::before,.p-sanpo .sanpo-gfloor::before{content:"";position:absolute;left:-60%;right:-60%;top:-40%;height:260%;background:repeating-conic-gradient(var(--cream) 0 25%,#ead2ad 0 50%) 50% 0/72px 72px;transform:perspective(260px) rotateX(58deg);transform-origin:50% 0}
.p-sanpo .sanpo-floor::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.35),transparent 70%)}
.p-sanpo .sanpo-paws{position:absolute;left:50%;top:0;bottom:0;z-index:1;display:flex;align-items:center;gap:var(--sp-32);translate:-50% 0;color:var(--strawberry);opacity:.7}
.p-sanpo .sanpo-paws i{display:block;width:26px;height:26px}
.p-sanpo .sanpo-paws i svg{display:block;width:100%;height:100%}
.p-sanpo .sanpo-paws i:nth-child(odd){rotate:-14deg;translate:0 -6px}
.p-sanpo .sanpo-paws i:nth-child(even){rotate:10deg;translate:0 8px}
.p-sanpo .sanpo-band{position:relative;overflow-x:clip;padding-top:var(--sp-24);padding-inline:var(--gut);box-sizing:border-box}
.p-sanpo .sanpo-w1{background:#fbe6cf}
.p-sanpo .sanpo-w2{background:#f4d6b6}
.p-sanpo .sanpo-w3{background:#ecc79f}
.p-sanpo .sanpo-w4{background:#e4ba8e}
.p-sanpo .sanpo-w5{background:#dcae80}
.p-sanpo .sanpo-band .sanpo-floor{margin-inline:calc(var(--gut) * -1)}
/* のれん：場面に入ると左右に開く（効かないブラウザーと reduced-motion では最初から開いている） */
.p-sanpo .sanpo-band::before,.p-sanpo .sanpo-band::after{content:"";position:absolute;top:0;height:62%;z-index:3;width:max(12px,calc(var(--gut) - 4px));pointer-events:none;background:repeating-linear-gradient(90deg,var(--strawberry) 0 8px,var(--cream) 8px 16px);border-bottom:3px solid var(--cocoa);box-shadow:inset 0 -8px 0 rgba(90,58,44,.18)}
.p-sanpo .sanpo-band::before{left:0;translate:-110% 0}
.p-sanpo .sanpo-band::after{right:0;translate:110% 0}
@supports (animation-timeline:view()){
@media (prefers-reduced-motion:no-preference){
.p-sanpo .sanpo-band::before{translate:0 0;animation:sanpo-nl linear both;animation-timeline:view();animation-range:entry 0% cover 40%}
.p-sanpo .sanpo-band::after{translate:0 0;animation:sanpo-nr linear both;animation-timeline:view();animation-range:entry 0% cover 40%}
}
}
@keyframes sanpo-nl{from{translate:0 0}to{translate:-110% 0}}
@keyframes sanpo-nr{from{translate:0 0}to{translate:110% 0}}

/* ===== 店先：ドア枠（アーチ）＋玄関マット ===== */
.p-sanpo #top{padding:var(--sp-16) var(--gut) 0;overflow-x:clip;background:linear-gradient(#fff3e2,#fbe6cf)}
.p-sanpo .sanpo-hang{position:relative;z-index:2;display:flex;justify-content:center;margin-bottom:var(--sp-24)}
.p-sanpo .sanpo-hang::before,.p-sanpo .sanpo-hang::after{content:"";position:absolute;top:100%;width:4px;height:var(--sp-24);background:var(--cocoa)}
.p-sanpo .sanpo-hang::before{left:calc(50% - 150px)}
.p-sanpo .sanpo-hang::after{left:calc(50% + 146px)}
.p-sanpo .sanpo-hang .h1wrap{box-sizing:border-box;width:min(100%,420px);max-width:none;margin:0;padding:var(--sp-8) var(--sp-32);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:inset 0 0 0 3px var(--wood-l),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-hang .h1-logo img{display:block;width:100%;height:auto}
.p-sanpo .sanpo-porch{display:grid;grid-template-columns:minmax(0,1fr) 440px minmax(0,1fr);column-gap:var(--sp-32);align-items:end;position:relative;z-index:1}
.p-sanpo .sanpo-door{box-sizing:border-box;height:520px;padding:var(--sp-12);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:220px 220px var(--r-s) var(--r-s)/200px 200px var(--r-s) var(--r-s);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-glass{position:relative;box-sizing:border-box;height:100%;overflow:hidden;border:3px solid var(--cocoa);border-radius:204px 204px 0 0/188px 188px 0 0;background:#8a4a2a;isolation:isolate}
.p-sanpo .sanpo-roombg{position:absolute;inset:0;z-index:-3;display:block;pointer-events:none}
.p-sanpo .sanpo-roombg img{display:block;width:100%;height:100%;object-fit:cover;object-position:62% 0}
.p-sanpo .sanpo-glass::after{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;background:radial-gradient(ellipse 70% 45% at 50% 22%,rgba(255,224,150,.5),transparent 70%),linear-gradient(transparent 55%,rgba(255,196,120,.3))}
.p-sanpo .sanpo-leaf{position:absolute;top:0;bottom:36px;z-index:-1;width:17%;background:linear-gradient(var(--wood-a),var(--wood-b));box-shadow:inset 0 0 0 3px var(--cocoa);pointer-events:none}
.p-sanpo .sanpo-lf-l{left:0;clip-path:polygon(0 0,100% 12%,100% 88%,0 100%)}
.p-sanpo .sanpo-lf-r{right:0;clip-path:polygon(0 12%,100% 0,100% 100%,0 88%)}
.p-sanpo .sanpo-leaf b{position:absolute;left:22%;right:22%;top:34%;aspect-ratio:1;border-radius:50%;background:linear-gradient(#ffe9c2,#f4cf8e);box-shadow:0 0 0 3px var(--cocoa)}
.p-sanpo .sanpo-stand{position:absolute;left:50%;bottom:-390px;z-index:1;margin:0;translate:-50% 0}
.p-sanpo .sanpo-stand img{display:block;height:820px;width:auto;aspect-ratio:260/613;filter:drop-shadow(0 4px 0 rgba(90,58,44,.2))}
.p-sanpo .sanpo-kick{position:absolute;left:0;right:0;bottom:0;z-index:2;height:36px;background:linear-gradient(var(--wood-l) 0 8px,var(--wood-b) 8px);border-top:3px solid var(--cocoa)}
.p-sanpo .sanpo-side{display:flex;justify-content:center;align-items:flex-end}
.p-sanpo .sanpo-aframe{position:relative;box-sizing:border-box;width:min(100%,320px);min-height:144px;justify-content:center;margin-bottom:var(--sp-24);padding:var(--sp-16) var(--sp-16);display:flex;flex-direction:column;align-items:center;text-align:center;background-color:#fffdf8;background-image:var(--fib);border:5px solid var(--wood-l);outline:3px solid var(--cocoa);outline-offset:0;box-shadow:inset 0 0 0 3px var(--cocoa),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-aframe::before,.p-sanpo .sanpo-aframe::after{content:"";position:absolute;top:100%;width:10px;height:var(--sp-24);background:var(--wood-b);border:3px solid var(--cocoa);border-top:0}
.p-sanpo .sanpo-aframe::before{left:var(--sp-24)}
.p-sanpo .sanpo-aframe::after{right:var(--sp-24)}
.p-sanpo .sanpo-aframe .catch{max-width:none;margin:0}
.p-sanpo .sanpo-aframe .ribbon{margin:0 auto}
.p-sanpo .sanpo-ground{position:relative;margin-top:0;padding:var(--sp-8) 0}
.p-sanpo .sanpo-gfloor{position:absolute;z-index:0;top:0;bottom:0;left:-100vw;right:-100vw;overflow:hidden;background:#e6cfae;border-top:3px solid var(--cocoa)}
.p-sanpo .sanpo-mat{position:relative;z-index:1;transform:translateZ(0);display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-8) var(--sp-8);box-sizing:border-box;margin:0 auto;max-width:calc(var(--ax) - var(--sp-96));padding:var(--sp-12) var(--sp-24);border:3px solid var(--cocoa);border-radius:var(--r-m);background:repeating-linear-gradient(90deg,#c9a06b 0 6px,#bb9159 6px 12px);box-shadow:inset 0 0 0 4px rgba(255,255,255,.35),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-go{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:44px;box-sizing:border-box;padding:0 var(--sp-16);border-radius:999px;background:#fffdf8;border:2px solid var(--cocoa);color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);transition:background-color .2s var(--out)}
.p-sanpo .sanpo-go::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--strawberry)}
.p-sanpo .sanpo-go:is(:hover,:focus-visible){background-color:#ffe9e4}
.p-sanpo .sanpo-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}

/* ===== こてつについて：カウンター → 壁の写真 → 黒板 → ショップカード ===== */
.p-sanpo #profile{padding:0;background:#fff3e2}
.p-sanpo #profile .hd{margin-bottom:var(--sp-24);padding-inline:var(--gut)}
.p-sanpo .sanpo-counter{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);column-gap:var(--sp-48);align-items:end}
.p-sanpo .sanpo-who{position:relative;grid-row:1;grid-column:1;z-index:1}
.p-sanpo .sanpo-fig{margin:0}
.p-sanpo .sanpo-fig img{display:block;width:100%;height:auto;aspect-ratio:600/560;object-fit:cover;object-position:50% 0;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 -3px 0 #fff)}
.p-sanpo .sanpo-sign{grid-row:1;grid-column:2;box-sizing:border-box;padding:var(--sp-4) var(--sp-32);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-m) var(--r-m) 0 0;box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-bar{grid-row:2;grid-column:1/-1;position:relative;z-index:2;display:block;height:48px;margin-inline:calc(var(--sp-24) * -1);border:3px solid var(--cocoa);border-radius:var(--r-s);background:linear-gradient(var(--wood-l) 0 14px,var(--wood-b) 14px);box-shadow:inset 0 -6px 0 var(--wood-s)}
.p-sanpo .sanpo-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-sanpo .sanpo-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:48px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-sanpo .sanpo-r:last-child{border-bottom:0}
.p-sanpo .sanpo-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-sanpo .sanpo-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-sanpo .sanpo-r .lk{min-height:44px}
/* 壁の写真 */
.p-sanpo .sanpo-frames{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-32);align-items:start}
.p-sanpo .sanpo-fr{display:flex;flex-direction:column;align-items:stretch;row-gap:var(--sp-8)}
.p-sanpo .sanpo-ph{display:block;box-sizing:border-box;aspect-ratio:3/2;overflow:hidden;padding:0;background:#ffe9e4;border:10px solid var(--wood-l);outline:3px solid var(--cocoa);outline-offset:0;box-shadow:inset 0 0 0 3px var(--cocoa),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-sanpo .sanpo-fr:nth-child(1) .sanpo-ph img,.p-sanpo .sanpo-fr:nth-child(3) .sanpo-ph img{object-fit:contain;object-position:50% 50%}
.p-sanpo .sanpo-cap{margin:0;padding:var(--sp-4) var(--sp-16);text-align:center;border:2px solid var(--cocoa);border-radius:var(--r-s);background:#fffdf8}
.p-sanpo .sanpo-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-sanpo .sanpo-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* 黒板 */
.p-sanpo .sanpo-bd{padding-bottom:var(--sp-4)}
.p-sanpo .sanpo-tags{list-style:none;margin:0;padding:var(--sp-24) var(--sp-32);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-12) var(--sp-24);background:var(--chalk);border:10px solid var(--wood-l);outline:3px solid var(--cocoa);box-shadow:inset 0 0 0 3px var(--cocoa),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-tags li{box-sizing:border-box;padding:var(--sp-4) var(--sp-8);border-bottom:2px dashed rgba(255,255,255,.4)}
.p-sanpo .sanpo-tags b{display:block;font:400 19px/28px var(--f-chalk);color:var(--chalk-white);white-space:nowrap}
.p-sanpo .sanpo-tags b span{font:inherit;color:inherit}
.p-sanpo .sanpo-tags li>span{display:block;font:500 15px/24px var(--f-body);color:#e9e5d8}
.p-sanpo .sanpo-tags .sanpo-fan{display:flex;align-items:center;border-bottom:0}
.p-sanpo .sanpo-fan p{margin:0;font:400 17px/24px var(--f-chalk);color:#ffc2cc}
.p-sanpo .sanpo-staffimg{right:var(--sp-8);bottom:-96px;z-index:4;display:block;width:84px;pointer-events:none}
.p-sanpo .sanpo-staffimg img,.p-sanpo .sanpo-waveimg img{display:block;width:100%;height:auto}
/* ショップカード（SNS のリンクはページの中でここだけ） */
.p-sanpo .sanpo-cardwrap{display:flex;justify-content:center}
.p-sanpo .sanpo-card{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;box-sizing:border-box;width:100%;padding:var(--sp-16) var(--sp-32);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:0 10px 0 -2px var(--wood-b),0 10px 0 1px var(--cocoa),var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-sanpo .sanpo-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-sanpo .sanpo-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}

/* ===== お仕事のご依頼：レジ ===== */
.p-sanpo #contact{padding:0;background:#fff3e2}
.p-sanpo #contact .hd{margin-bottom:var(--sp-24);padding-inline:var(--gut)}
.p-sanpo .sanpo-reg{display:grid;grid-template-columns:96px minmax(0,1fr) 150px;column-gap:var(--sp-24);align-items:end}
.p-sanpo .sanpo-bell{grid-column:1;grid-row:1;justify-self:center;position:relative;z-index:3;display:block;width:72px;height:36px;border-radius:72px 72px 0 0;background:radial-gradient(circle at 35% 30%,#fff7d6,#f1c75a 55%,#c79a4b);border:3px solid var(--cocoa);border-bottom-width:4px}
.p-sanpo .sanpo-bell::before{content:"";position:absolute;left:50%;top:-12px;width:14px;height:10px;margin-left:-7px;border-radius:7px 7px 0 0;background:var(--cocoa)}
.p-sanpo .sanpo-slip{grid-column:2;grid-row:1;box-sizing:border-box;position:relative;z-index:1;text-align:center;padding:var(--sp-16) var(--sp-32) var(--sp-24);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-m) var(--r-m) 0 0;box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-sanpo .sanpo-waveimg{right:var(--sp-8);bottom:32px;z-index:1;display:block;width:150px;pointer-events:none}
.p-sanpo .sanpo-counterbar{grid-column:1/-1;grid-row:2;position:relative;z-index:2;display:block;height:56px;margin-inline:calc(var(--sp-24) * -1);border:3px solid var(--cocoa);border-radius:var(--r-s);background:linear-gradient(var(--wood-l) 0 14px,var(--wood-b) 14px);box-shadow:inset 0 -6px 0 var(--wood-s)}
.p-sanpo .sanpo-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-32);border-block:2px dashed rgba(90,58,44,.4)}
.p-sanpo .sanpo-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-sanpo .sanpo-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-sanpo .sanpo-ok svg{display:block;width:100%;height:100%}
.p-sanpo .sanpo-how{margin:var(--sp-16) 0 var(--sp-12);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-sanpo .sanpo-act,.p-sanpo .sanpo-sub{margin:0}
.p-sanpo .sanpo-sub{margin-top:var(--sp-4)}

@media (max-width:1099px){
.p-sanpo .sanpo-porch{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:var(--sp-16)}
.p-sanpo .sanpo-door{grid-column:1/-1;grid-row:1;justify-self:center;width:440px}
.p-sanpo .sanpo-side{align-items:flex-start;margin-top:var(--sp-24)}
.p-sanpo .sanpo-aframe{margin-bottom:var(--sp-32)}
.p-sanpo .sanpo-counter{grid-template-columns:minmax(0,240px) minmax(0,1fr);column-gap:var(--sp-24)}
.p-sanpo .sanpo-r{grid-template-columns:7em minmax(0,1fr)}
.p-sanpo .sanpo-frames{column-gap:var(--sp-16)}
.p-sanpo .sanpo-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-sanpo .sanpo-staffimg{bottom:-96px;width:84px}
.p-sanpo .sanpo-card{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);text-align:center}
.p-sanpo .sanpo-reg{grid-template-columns:72px minmax(0,1fr) 96px;column-gap:var(--sp-12)}
.p-sanpo .sanpo-waveimg{width:96px;bottom:32px}
}
@media (max-width:899px){
.p-sanpo .sanpo-door{width:min(100%,340px);height:480px;padding:var(--sp-8);border-radius:160px 160px var(--r-s) var(--r-s)/150px 150px var(--r-s) var(--r-s)}
.p-sanpo .sanpo-glass{border-radius:150px 150px 0 0/140px 140px 0 0}
.p-sanpo .sanpo-stand{bottom:-266px}
.p-sanpo .sanpo-stand img{height:680px}
.p-sanpo .sanpo-hang::before{left:calc(50% - 120px)}
.p-sanpo .sanpo-hang::after{left:calc(50% + 116px)}
.p-sanpo .sanpo-hang .h1wrap{width:min(100%,300px);padding:var(--sp-8) var(--sp-16)}
}
@media (max-width:699px){
.p-sanpo .sanpo-door{height:440px}
.p-sanpo .sanpo-stand{bottom:-298px}
.p-sanpo .sanpo-aframe{width:100%;min-height:0}
.p-sanpo .sanpo-porch{grid-template-columns:minmax(0,1fr)}
.p-sanpo .sanpo-sl{grid-row:2}
.p-sanpo .sanpo-sr{grid-row:3}
.p-sanpo #top{padding:var(--sp-8) var(--gut) 0}
.p-sanpo .sanpo-aframe{margin-bottom:0;padding:var(--sp-8) var(--sp-12)}
.p-sanpo .sanpo-aframe::before,.p-sanpo .sanpo-aframe::after{display:none}
.p-sanpo .sanpo-side{margin-top:var(--sp-8)}
.p-sanpo .sanpo-ground{margin-top:var(--sp-8)}
.p-sanpo .sanpo-mat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:var(--sp-8)}
.p-sanpo .sanpo-go{font-size:16px;padding:0 var(--sp-8)}
.p-sanpo .sanpo-floor{height:56px}
.p-sanpo .sanpo-paws{gap:var(--sp-16)}
.p-sanpo .sanpo-paws i{width:22px;height:22px}
.p-sanpo .sanpo-counter{grid-template-columns:minmax(0,1fr);row-gap:0;justify-items:center}
.p-sanpo .sanpo-who{width:min(52vw,210px);grid-column:1;grid-row:1}
.p-sanpo .sanpo-bar{grid-row:2;width:calc(100% + var(--sp-24))}
.p-sanpo .sanpo-sign{grid-row:3;grid-column:1;width:100%;margin-top:var(--sp-16);padding:var(--sp-4) var(--sp-16);border-radius:var(--r-m)}
.p-sanpo .sanpo-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-sanpo .sanpo-r dt{font-size:15px}
.p-sanpo .sanpo-r dd{font-size:16px;line-height:24px}
.p-sanpo .sanpo-frames{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16)}
.p-sanpo .sanpo-fr{flex-direction:row;align-items:center;column-gap:var(--sp-12)}
.p-sanpo .sanpo-ph{flex:none;width:112px;aspect-ratio:1;border-width:6px}
.p-sanpo .sanpo-cap{flex:1}
.p-sanpo .sanpo-cap b{font-size:19px;line-height:28px}
.p-sanpo .sanpo-tags{grid-template-columns:minmax(0,1fr);gap:var(--sp-4);padding:var(--sp-16) var(--sp-12);border-width:6px}
.p-sanpo .sanpo-tags li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8)}
.p-sanpo .sanpo-tags b{font-size:17px}
.p-sanpo .sanpo-tags li>span{flex:none;font-size:14px}
.p-sanpo .sanpo-staffimg{width:64px;bottom:-76px}
.p-sanpo .sanpo-card{padding:var(--sp-16) var(--sp-12)}
.p-sanpo .sanpo-gt{font-size:20px}
.p-sanpo .sanpo-reg{grid-template-columns:minmax(0,1fr);justify-items:center}
.p-sanpo .sanpo-bell{display:none}
.p-sanpo .sanpo-slip{grid-column:1;width:100%;padding:var(--sp-16) var(--sp-12) var(--sp-24)}
.p-sanpo .sanpo-waveimg{display:none}
.p-sanpo .sanpo-counterbar{grid-column:1;height:44px;width:calc(100% + var(--sp-24))}
.p-sanpo .sanpo-items li{font-size:17px}
.p-sanpo .sanpo-how{font-size:16px}
}
@media (max-width:359px){
.p-sanpo .sanpo-door{padding:var(--sp-4)}
.p-sanpo .sanpo-tags b{font-size:15px}
.p-sanpo .sanpo-tags li>span{font-size:13px}
.p-sanpo .sanpo-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-sanpo .sanpo-slip{padding-inline:var(--sp-8)}
.p-sanpo .sanpo-ph{width:88px}
}
@media (prefers-reduced-motion:reduce){.p-sanpo .sanpo-op-d,.p-sanpo .sanpo-op-bell{animation:none}.p-sanpo .sanpo-go{transition:none}}
`;

export const plan = { id: 'sanpo', name: '店内さんぽ', scenes, css };
