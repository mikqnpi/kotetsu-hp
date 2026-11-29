// F10 案 6「カウンター席」（counter）。設計は tools/ux-10.md。
// 物語：カウンター席に座り、左から右へ、出てくる皿を順に受け取る。
// 最初の画面の構図：画面の下 1/3 に横一直線の木の天板。その上に左から 店員のこてつ・立て札（ロゴとひとこと・ボタン）・コースターとカップが「立って」並ぶ。右端に次の皿が見切れる。壁には腰壁・棚・吊りランプ。
// 場面の進み方：横に進む。こてつについては皿（カード）の列を左右のボタンで送る。お仕事のご依頼は最後の 1 皿（伝票）。
import { phrase } from '../f4-wanko.mjs';

const bar = (inner = '') => `<div class="counter-bar">${inner}</div>`;
// 壁の飾り（腰壁・棚・吊りランプ）。オープニングと店先で同じ物を同じ位置に置く
const decor = '<span class="counter-decor" aria-hidden="true"><i class="counter-wain"></i><span class="counter-shelf"><i class="counter-jar"></i><i class="counter-mug"></i><i class="counter-pot"></i></span><i class="counter-lamp counter-lampa"></i><i class="counter-lamp counter-lampb"></i></span>';
// コースター（台に立てかけた）とカップ。オープニングの最後と店先で同じ位置・同じ見た目。湯気だけオープニングにある
const set = (D, steam) => `<span class="counter-set" aria-hidden="true">${D.deco('counter-coa', 'counter-coa', '(max-width:699px) 114px, 160px')}<i class="counter-cup"></i>${steam ? '<i class="counter-steam"><b></b><b></b></i>' : ''}</span>`;
const steamP = '<i class="counter-steam" aria-hidden="true"><b></b><b></b></i>';

const scenes = {
  // オープニング：画面いっぱいの店の壁と木の天板 → 左からコースターが転がって滑り、台に立って止まる → カップが置かれて湯気が 1 回 → 幕全体が薄れて店先が現れる
  intro: (D) => `<div class="counter-op"><div class="counter-op-room">${decor}${bar()}${set(D, true)}</div><i class="counter-op-under"></i></div>`,

  top: (D) => {
    const T = D.top;
    return `${decor}
<div class="counter-in counter-stagewrap"><div class="counter-stage">
<figure class="counter-staff">${D.img('counter-staff', { sizes: '(max-width:699px) 150px, 212px', alt: 'コーヒーポットを持つ店員のこてつ', eager: true })}</figure>
<div class="counter-sign">${T.h1}${T.catchP}${T.ribbon}</div>
</div></div>
${set(D, false)}<span class="counter-next" aria-hidden="true"></span>
${bar(`<nav class="counter-fronts" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="counter-go" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>`)}
`;
  },

  // こてつについて：皿の列。人物 → あゆみ → ハッシュタグ → 目標と SNS のリンク
  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('counter: あゆみの数と絵の数が合わない');
    const plate = (label, cls, inner) => `<div class="counter-plate ${cls}" role="group" aria-label="${label}">${steamP}${inner}</div>`;
    return `<div class="counter-in">${P.h2}</div>
<div class="counter-view"><div class="counter-rail" tabindex="0" role="group" aria-label="こてつについて（横に送れます）">
${plate('人物', 'counter-p1', `<div class="counter-who"><figure class="counter-fig">${D.img('profile5', { sizes: '(max-width:699px) 40vw, 240px', alt: P.frameAlt })}</figure>${D.faceBtn(['profile5-wink', 'profile5-kira'])}</div>
<dl class="counter-rows">${P.rows.map((r) => `<div class="counter-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>`)}
${plate('これまでのあゆみ', 'counter-p2', `<ol class="counter-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="counter-ev"><span class="counter-ph" aria-hidden="true">${D.img(pics[i], { sizes: '72px' })}</span><p class="counter-cap">${c.html}</p></li>`).join('')}</ol>${D.deco('counter-toast', 'counter-toast', '(max-width:699px) 96px, 160px')}`)}
${plate('ハッシュタグ', 'counter-p3', `<ul class="counter-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="counter-fan"><p>${P.fan}</p></li></ul>`)}
${plate('目標とSNSのリンク', 'counter-p4', `<div class="counter-goal"><p class="counter-gt">${P.goalT}</p><p class="counter-gn">${P.goalN}</p>
<ul class="counter-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>${D.deco('counter-choco', 'counter-choco', '(max-width:699px) 96px, 160px')}`)}
</div></div>
${bar('<div class="counter-ctl"><button type="button" class="counter-prev" aria-label="前の皿" disabled><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="counter-dots" aria-hidden="true"><i class="counter-dot"></i><i class="counter-dot"></i><i class="counter-dot"></i><i class="counter-dot"></i></span><button type="button" class="counter-nextbtn" aria-label="次の皿"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>')}`;
  },

  // お仕事のご依頼：最後の 1 皿＝伝票ばさみ。頼めること → 連絡のしかた → XのDMで連絡する → 実績へ
  contact: (D) => {
    const C = D.contact;
    return `<div class="counter-in">${C.h2}
<div class="counter-order">
<div class="counter-board"><i class="counter-clip" aria-hidden="true"></i>
<div class="counter-slip">
${phrase(`<ul class="counter-items">${C.items.map((t) => `<li><i class="counter-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>`)}
<div class="counter-go2">${phrase(`<p class="counter-how">${C.how}</p>`)}<p class="counter-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="counter-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p></div>
</div></div>
<div class="counter-aside">${D.deco('counter-signp', 'p-sign', '112px')}${D.deco('counter-cobp', 'counter-cob', '96px')}</div>
</div></div>
${bar()}`;
  },
};

const css = `
/* 共通：壁＝クリーム。天板＝木の帯（上の面と手前の面）。どの場面にも同じ高さで 1 本通る。物は天板の上の面に足をつけて立つ */
.p-counter #intro,.p-counter #top,.p-counter #profile,.p-counter #contact{--counter-bar:96px;--counter-surf:40px;--counter-h:clamp(560px,78vh,680px);--counter-wain:150px;--cs:clamp(140px,14.7vw,212px);--cx:clamp(170px,16.5vw,240px);--counter-foot:calc(var(--counter-bar) - var(--counter-surf) / 2);--counter-edge:max(var(--gut),calc((100% - var(--ax)) / 2))}
.p-counter .counter-in{box-sizing:border-box;max-width:calc(var(--ax) + var(--gut) * 2);margin:0 auto;padding-inline:var(--gut)}
.p-counter .counter-bar{position:relative;box-sizing:border-box;width:100%;height:var(--counter-bar);background:linear-gradient(var(--wood-a),var(--wood-b) var(--counter-surf),var(--cocoa) var(--counter-surf) calc(var(--counter-surf) + 3px),var(--wood-l) calc(var(--counter-surf) + 3px));border-top:3px solid var(--cocoa);box-shadow:inset 0 -6px 0 var(--wood-s)}
/* 壁の飾り：腰壁・棚（瓶とマグと鉢）・吊りランプ 2 つ */
.p-counter .counter-decor{position:absolute;inset:0;pointer-events:none}
.p-counter .counter-wain{position:absolute;left:0;right:0;bottom:var(--counter-bar);height:var(--counter-wain);box-sizing:border-box;border-top:3px solid var(--cocoa);background:linear-gradient(90deg,rgba(90,58,44,.14) 2px,transparent 2px) 0 0/120px 100%,linear-gradient(var(--latte),#e2c59c);box-shadow:inset 0 8px 0 rgba(255,255,255,.4)}
.p-counter .counter-shelf{position:absolute;left:var(--counter-edge);bottom:calc(var(--counter-bar) + var(--cs) * 1.405 + 24px);width:calc(var(--cs) + 28px);height:60px;display:flex;align-items:flex-end;column-gap:var(--sp-12);padding:0 var(--sp-12);box-sizing:border-box}
.p-counter .counter-shelf::after{content:"";position:absolute;left:0;right:0;bottom:-12px;height:12px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:3px;background:linear-gradient(var(--wood-b),var(--wood-s))}
.p-counter .counter-jar,.p-counter .counter-mug,.p-counter .counter-pot{position:relative;display:block;box-sizing:border-box;border:3px solid var(--cocoa)}
.p-counter .counter-jar{width:34px;height:46px;border-radius:6px 6px 10px 10px;background:linear-gradient(#fffdf8 0 28%,#e9c79a 28%)}
.p-counter .counter-jar::before{content:"";position:absolute;left:-3px;right:-3px;top:-11px;height:9px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:3px;background:var(--strawberry)}
.p-counter .counter-mug{width:34px;height:28px;border-radius:3px 3px 12px 12px;background:#fff;box-shadow:inset 0 5px 0 #8a5a3a}
.p-counter .counter-mug::after{content:"";position:absolute;right:-12px;top:4px;width:11px;height:12px;box-sizing:border-box;border:3px solid var(--cocoa);border-left:0;border-radius:0 8px 8px 0}
.p-counter .counter-pot{width:30px;height:24px;border-radius:2px 2px 9px 9px;background:var(--strawberry)}
.p-counter .counter-pot::before{content:"";position:absolute;left:2px;bottom:100%;width:20px;height:22px;border-radius:60% 60% 40% 40%;background:#8fb87a;border:3px solid var(--cocoa);box-sizing:content-box;margin-bottom:-1px}
.p-counter .counter-lamp{position:absolute;top:var(--lt);width:var(--lw);height:calc(var(--lw) * .5);box-sizing:border-box;border:3px solid var(--cocoa);border-radius:999px 999px 8px 8px;background:var(--strawberry)}
.p-counter .counter-lamp::before{content:"";position:absolute;left:calc(50% - 1.5px);bottom:100%;width:3px;height:calc(var(--lt) + 70px);margin-bottom:3px;background:var(--cocoa)}
.p-counter .counter-lamp::after{content:"";position:absolute;left:50%;top:100%;width:calc(var(--lw) * 2.2);height:calc(var(--lw) * 1.7);translate:-50% -3px;background:radial-gradient(ellipse at 50% 0,rgba(255,226,140,.7),rgba(255,226,140,0) 68%)}
.p-counter .counter-lampa{--lt:92px;--lw:84px;right:calc(var(--counter-edge) + var(--cx) * .5 - 42px)}
.p-counter .counter-lampb{--lt:96px;--lw:58px;left:calc(var(--counter-edge) + (var(--cs) + 28px) / 2 - 29px)}
/* コースター（台に立てかけた）とカップ */
.p-counter .counter-set{position:absolute;z-index:3;right:var(--counter-edge);bottom:var(--counter-foot);width:var(--cx);height:calc(var(--cx) * .78);pointer-events:none}
.p-counter .counter-set::before{content:"";position:absolute;left:4%;bottom:0;width:58%;height:16px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:4px 4px 10px 10px;background:linear-gradient(var(--wood-b),var(--wood-s));box-shadow:0 6px 0 rgba(90,58,44,.18)}
.p-counter .counter-coa{position:absolute;left:0;bottom:10px;display:block;width:66%}
.p-counter .counter-coa img{display:block;width:100%;height:auto}
.p-counter .counter-cup{position:absolute;right:8%;bottom:0;box-sizing:border-box;width:26%;aspect-ratio:36/28;border:3px solid var(--cocoa);border-radius:4px 4px 40% 40%/4px 4px 50% 50%;background:#fff;box-shadow:inset 0 6px 0 #8a5a3a}
.p-counter .counter-cup::after{content:"";position:absolute;left:100%;top:14%;width:34%;height:46%;box-sizing:border-box;border:3px solid var(--cocoa);border-left:0;border-radius:0 9px 9px 0}
/* 湯気（2 本線。1 回だけ） */
.p-counter .counter-steam{position:absolute;display:flex;column-gap:var(--sp-8);pointer-events:none;opacity:0}
.p-counter .counter-steam b{display:block;width:4px;height:22px;border-radius:4px;background:rgba(90,58,44,.35)}
.p-counter .counter-steam b+b{margin-top:var(--sp-8)}
.p-counter .counter-set .counter-steam{right:calc(8% + 6px);bottom:calc(26% * .78 + 6px)}
@keyframes counter-wisp{0%{opacity:0;translate:0 8px}30%{opacity:1}100%{opacity:0;translate:0 -10px}}

/* ===== オープニング：画面いっぱいの壁と天板。コースターが転がって台に立ち、カップが置かれ、幕全体が薄れて店先へ（2.3 秒で #intro が去る） ===== */
.p-counter #intro{background:none;animation:counter-out 60ms linear 2.3s both}
.p-counter .counter-op{position:absolute;inset:0;overflow:hidden;background:var(--cream);animation:counter-out 500ms linear 1.75s both}
.p-counter .counter-op-room{position:absolute;left:0;right:0;top:var(--hd);height:var(--counter-h);display:flex;flex-direction:column;justify-content:flex-end}
.p-counter .counter-op-under{position:absolute;left:0;right:0;top:calc(var(--hd) + var(--counter-h));bottom:0;background:var(--wood-l)}
.p-counter .counter-op .counter-set{animation:counter-slide 800ms var(--out) 300ms both}
.p-counter .counter-op .counter-coa img{animation:counter-roll 800ms var(--out) 300ms both}
.p-counter .counter-op .counter-cup{animation:counter-drop 300ms var(--out) 1.15s both}
.p-counter .counter-op .counter-steam{animation:counter-wisp 800ms ease-out 1.0s 1 both}
@keyframes counter-slide{from{translate:-110vw 0}to{translate:0 0}}
@keyframes counter-roll{from{rotate:-540deg}to{rotate:0deg}}
@keyframes counter-drop{from{opacity:0;translate:0 -24px}to{opacity:1;translate:0 0}}
@keyframes counter-out{from{opacity:1}to{opacity:0}}

/* ===== 店先：左から 店員・立て札・コースターとカップ。右端に次の皿 ===== */
.p-counter #top{position:relative;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;min-height:var(--counter-h);padding:0;overflow-x:clip;background:var(--cream)}
.p-counter #top .counter-stagewrap{position:relative;z-index:3;width:100%;top:calc(var(--counter-surf) / 2)}
.p-counter .counter-stage{display:grid;grid-template-columns:var(--cs) minmax(0,1fr) var(--cx);column-gap:var(--sp-24);align-items:end;padding-top:var(--sp-32)}
.p-counter .counter-staff{position:relative;margin:0;width:var(--cs)}
.p-counter .counter-staff::before{content:"";position:absolute;left:12%;right:12%;bottom:-3px;height:12px;border-radius:50%;background:rgba(90,58,44,.22)}
.p-counter .counter-staff img{position:relative;display:block;width:100%;height:auto}
.p-counter .counter-sign{position:relative;box-sizing:border-box;justify-self:center;width:min(calc(100% - 26px),540px);margin-bottom:30px;padding:var(--sp-48) var(--sp-32) var(--sp-32);display:flex;flex-direction:column;align-items:center;text-align:center;background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:96px 96px 6px 6px;box-shadow:0 0 0 10px var(--wood-b),0 0 0 13px var(--cocoa)}
.p-counter .counter-sign::after{content:"";position:absolute;left:12%;right:12%;top:calc(100% + 10px);height:20px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:4px 4px 10px 10px;background:linear-gradient(var(--wood-b),var(--wood-s));box-shadow:0 6px 0 rgba(90,58,44,.18)}
.p-counter .counter-sign .h1wrap{max-width:none;width:min(100%,420px);padding:0}
.p-counter .counter-sign .h1-logo img{width:100%}
.p-counter .counter-sign .catch{max-width:none;margin:var(--sp-12) var(--sp-4) var(--sp-16)}
.p-counter .counter-sign .ribbon{margin:0 auto}
.p-counter .counter-next{position:absolute;right:-120px;bottom:calc(var(--counter-foot) - 6px);z-index:3;box-sizing:border-box;width:200px;height:200px;border:3px solid var(--cocoa);border-radius:50%;background:#fff;box-shadow:inset 0 0 0 12px #fffdf8,inset 0 0 0 15px rgba(90,58,44,.25),var(--shs-rest) rgba(90,58,44,.3)}
.p-counter .counter-fronts{box-sizing:border-box;max-width:calc(var(--ax) + var(--gut) * 2);margin:0 auto;padding:calc(var(--counter-surf) + 7px) var(--gut) 0;display:flex;flex-wrap:wrap;column-gap:var(--sp-8);align-items:center}
.p-counter .counter-go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-12);border:2px solid var(--cocoa);border-radius:var(--r-s);background:#fffdf8;color:var(--cocoa);text-decoration:none;font:500 16px/24px var(--f-head);white-space:nowrap;box-shadow:var(--shs-rest) rgba(90,58,44,.3);transition:background-color .2s var(--out)}
.p-counter .counter-go:is(:hover,:focus-visible){background-color:var(--milk)}
.p-counter .counter-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}

/* ===== こてつについて：皿の列 ===== */
.p-counter #profile{padding:var(--sp-48) 0 0;background:var(--cream)}
.p-counter #profile .hd{margin-bottom:var(--sp-24)}
.p-counter #profile .counter-view{position:relative;z-index:3;top:var(--sp-24);box-sizing:border-box;max-width:calc(var(--ax) + var(--gut) * 2);padding-inline:var(--gut);min-width:0;margin:0 auto;container-type:inline-size}
.p-counter .counter-rail{display:flex;column-gap:var(--sp-16);box-sizing:border-box;width:100%;min-width:0;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;padding:var(--sp-32) 0 var(--sp-8)}
.p-counter .counter-rail::before,.p-counter .counter-rail::after{content:"";flex:none;width:max(0px,calc((100cqw - min(80cqw,720px)) / 2 - var(--sp-16)))}
.p-counter .counter-rail::-webkit-scrollbar{display:none}
.p-counter .counter-rail:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}
.p-counter .counter-plate{position:relative;flex:none;box-sizing:border-box;width:min(80cqw,720px);scroll-snap-align:center;display:flex;align-items:center;column-gap:var(--sp-24);padding:var(--sp-32);background:#fff;border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:inset 0 0 0 6px #fffdf8,var(--sh-rest) rgba(90,58,44,.25)}
.p-counter .counter-plate .counter-steam{left:calc(50% - 8px);top:-28px}
.p-counter .counter-plate.is-now .counter-steam{animation:counter-wisp 1.6s ease-in-out 1 both}
.p-counter .counter-who{position:relative;flex:none;width:240px}
.p-counter .counter-fig{margin:0}
.p-counter .counter-fig img{display:block;width:100%;height:auto;aspect-ratio:600/755;object-fit:cover}
.p-counter .counter-rows{flex:1;min-width:0;margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-counter .counter-r{display:grid;grid-template-columns:7em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-counter .counter-r:last-child{border-bottom:0}
.p-counter .counter-r dt{font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-counter .counter-r dd{margin:0;font:700 17px/28px var(--f-body);color:var(--cocoa)}
.p-counter .counter-r .lk{min-height:44px}
.p-counter .counter-tl{flex:1;min-width:0;list-style:none;margin:0;padding:0;display:grid;row-gap:var(--sp-12)}
.p-counter .counter-ev{display:flex;align-items:center;column-gap:var(--sp-16)}
.p-counter .counter-ph{flex:none;display:block;width:72px;height:72px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8}
.p-counter .counter-ph img{display:block;width:100%;height:100%;object-fit:cover}
.p-counter .counter-ev:nth-child(1) .counter-ph img{object-position:50% 80%}
.p-counter .counter-cap{flex:1;min-width:0;margin:0;padding:var(--sp-4) var(--sp-12);border-radius:var(--r-m);background:var(--cream)}
.p-counter .counter-cap b{display:block;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-counter .counter-cap span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-counter .counter-toast,.p-counter .counter-choco{position:relative;flex:none;display:block;width:160px;pointer-events:none}
.p-counter .counter-toast img,.p-counter .counter-choco img{display:block;width:100%;height:auto}
.p-counter .counter-tags{flex:1;min-width:0;list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--sp-12)}
.p-counter .counter-tags li{box-sizing:border-box;padding:var(--sp-8) var(--sp-16);background:var(--cream);border:2px solid var(--cocoa);border-radius:var(--r-m)}
.p-counter .counter-tags b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-counter .counter-tags b span{font:inherit;color:inherit}
.p-counter .counter-tags li>span{display:block;font:500 14px/24px var(--f-body);color:var(--cocoa)}
.p-counter .counter-tags .counter-fan{flex:1 1 100%;background:none;border:0;padding-inline:0}
.p-counter .counter-fan p{margin:0;font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-counter .counter-goal{flex:1;min-width:0}
.p-counter .counter-gt{margin:0;font:400 24px/32px var(--f-pop);color:var(--cocoa)}
.p-counter .counter-gn{margin:var(--sp-4) 0 var(--sp-16);font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-counter .counter-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--sp-12) var(--sp-16)}
/* 送りのボタンと点（天板の手前の面に置く） */
.p-counter .counter-ctl{display:flex;align-items:center;justify-content:center;column-gap:var(--sp-24);padding-top:var(--sp-48)}
.p-counter .counter-prev,.p-counter .counter-nextbtn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:2px solid var(--cocoa);border-radius:50%;background:#fffdf8;color:var(--cocoa);cursor:pointer;box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.p-counter .counter-prev:disabled,.p-counter .counter-nextbtn:disabled{opacity:.45;cursor:default}
.p-counter .counter-prev:focus-visible,.p-counter .counter-nextbtn:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}
.p-counter .counter-dots{display:flex;column-gap:var(--sp-8)}
.p-counter .counter-dot{display:block;width:12px;height:12px;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:50%;background:#fffdf8}
.p-counter .counter-dot.is-now{background:var(--strawberry)}

/* ===== お仕事のご依頼：伝票（最後の 1 皿） ===== */
.p-counter #contact{padding:var(--sp-48) 0 0;background:var(--cream)}
.p-counter #contact .hd{margin-bottom:var(--sp-24)}
.p-counter #contact .counter-order{position:relative;z-index:3;top:var(--sp-24);display:flex;align-items:flex-end;column-gap:var(--sp-32)}
.p-counter .counter-board{position:relative;flex:1;min-width:0;box-sizing:border-box;padding:var(--sp-24) var(--sp-16) var(--sp-16);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:inset 0 -6px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-counter .counter-clip{position:absolute;left:calc(50% - 48px);top:calc(var(--sp-12) * -1 + 4px);width:96px;height:28px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:8px;background:linear-gradient(#e6e6e6,#a9a9a9)}
.p-counter .counter-slip{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,auto);column-gap:var(--sp-32);align-items:center;box-sizing:border-box;padding:var(--sp-24) var(--sp-32);background-color:#fffdf8;background-image:var(--fib);border:2px solid var(--cocoa);border-radius:var(--r-s)}
.p-counter .counter-items{list-style:none;margin:0;padding:0;display:grid;row-gap:var(--sp-4)}
.p-counter .counter-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa);border-bottom:2px dashed rgba(90,58,44,.3)}
.p-counter .counter-ok{flex:none;display:block;width:20px;height:20px;color:var(--strawberry)}
.p-counter .counter-ok svg{display:block;width:100%;height:100%}
.p-counter .counter-how{margin:0;font:500 16px/28px var(--f-body);color:var(--cocoa)}
.p-counter .counter-go2{display:flex;flex-direction:column;align-items:center;text-align:center;row-gap:var(--sp-12)}
.p-counter .counter-act,.p-counter .counter-sub{margin:0}
.p-counter .counter-aside{flex:none;display:flex;align-items:flex-end;column-gap:var(--sp-8);padding-bottom:var(--sp-24)}
.p-counter .counter-signp,.p-counter .counter-cobp{position:relative;display:block;pointer-events:none}
.p-counter .counter-signp{width:112px}
.p-counter .counter-cobp{width:96px}
.p-counter .counter-signp img,.p-counter .counter-cobp img{display:block;width:100%;height:auto}

/* ===== 狭い画面 ===== */
@media (max-width:1023px){
.p-counter #profile .counter-view{padding-inline:0}
.p-counter #contact .counter-order{flex-direction:column;align-items:stretch}
.p-counter .counter-aside{order:-1;justify-content:flex-end;padding-bottom:0}
.p-counter .counter-slip{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:899px){
.p-counter .counter-set{right:calc(var(--counter-edge) + 36px)}
.p-counter .counter-next{right:-150px}
}
@media (max-width:699px){
.p-counter #intro,.p-counter #top,.p-counter #profile,.p-counter #contact{--counter-bar:144px;--counter-surf:32px;--counter-h:780px;--counter-wain:96px;--cs:150px;--cx:160px}
.p-counter .counter-stage{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);padding-top:0}
.p-counter .counter-sign{order:-1;margin-bottom:0;padding:var(--sp-16);border-radius:var(--r-s)}
.p-counter .counter-sign::before{content:"";position:absolute;left:18%;right:18%;bottom:calc(100% + 13px);height:300px;z-index:-1;background:linear-gradient(90deg,var(--cocoa) 0 3px,transparent 3px calc(100% - 3px),var(--cocoa) calc(100% - 3px))}
.p-counter .counter-sign::after{display:none}
.p-counter .counter-sign .h1wrap{width:min(100%,264px)}
.p-counter .counter-sign .catch{margin:var(--sp-8) var(--sp-4) var(--sp-12)}
.p-counter .counter-shelf{left:auto;right:var(--counter-edge);bottom:calc(var(--counter-bar) + var(--counter-wain) + 36px);width:150px}
.p-counter .counter-lamp{display:none}
.p-counter .counter-op .counter-lamp{display:block}
.p-counter .counter-next{width:130px;height:130px;right:-86px}
.p-counter .counter-fronts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-4) var(--sp-8)}
.p-counter .counter-go{padding:0 var(--sp-4);font-size:14px}
.p-counter .counter-rail{column-gap:var(--sp-12)}
.p-counter .counter-rail::before,.p-counter .counter-rail::after{width:max(0px,calc(11cqw - var(--sp-12)))}
.p-counter .counter-plate{width:78cqw;flex-direction:column;align-items:stretch;row-gap:var(--sp-16);padding:var(--sp-24) var(--sp-16)}
.p-counter .counter-who{width:min(100%,200px);align-self:center}
.p-counter .counter-r{grid-template-columns:6em minmax(0,1fr)}
.p-counter .counter-toast,.p-counter .counter-choco{align-self:center;width:96px}
.p-counter #contact .counter-order{flex-direction:column;align-items:stretch;row-gap:0}
.p-counter .counter-aside{order:-1;justify-content:flex-end;padding-bottom:0;position:relative;top:var(--sp-8);z-index:4}
.p-counter .counter-signp{width:80px}
.p-counter .counter-cobp{width:72px}
.p-counter .counter-slip{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);padding:var(--sp-16)}
.p-counter .counter-items li{font-size:17px}
}
@media (max-width:359px){
.p-counter .counter-plate{padding-inline:var(--sp-8)}
.p-counter .counter-board{padding-inline:var(--sp-4)}
.p-counter .counter-slip{padding-inline:var(--sp-8)}
.p-counter .counter-go{font-size:13px;line-height:20px;white-space:normal}
}
@media (prefers-reduced-motion:reduce){.p-counter .counter-op .counter-set,.p-counter .counter-op .counter-coa img,.p-counter .counter-op .counter-cup,.p-counter .counter-op .counter-steam,.p-counter .counter-plate .counter-steam{animation:none}.p-counter .counter-go{transition:none}}
`;

const js = `(function(){
var rail=document.querySelector('.counter-rail');if(!rail)return;
var plates=[].slice.call(rail.querySelectorAll('.counter-plate')),dots=[].slice.call(document.querySelectorAll('.counter-dot'));
var prev=document.querySelector('.counter-prev'),next=document.querySelector('.counter-nextbtn');
var calm=matchMedia('(prefers-reduced-motion:reduce)');
function mid(el){var r=el.getBoundingClientRect();return r.left+r.width/2}
function cur(){var c=mid(rail),b=0,d=1e9;plates.forEach(function(p,i){var m=Math.abs(mid(p)-c);if(m<d){d=m;b=i}});return b}
function sync(){var i=cur();plates.forEach(function(p,k){p.classList.toggle('is-now',k===i)});dots.forEach(function(p,k){p.classList.toggle('is-now',k===i)});prev.disabled=i===0;next.disabled=i===plates.length-1}
function go(d){var i=Math.max(0,Math.min(plates.length-1,cur()+d));rail.scrollBy({left:mid(plates[i])-mid(rail),behavior:calm.matches?'auto':'smooth'})}
prev.addEventListener('click',function(){go(-1)});next.addEventListener('click',function(){go(1)});
rail.addEventListener('scroll',function(){requestAnimationFrame(sync)},{passive:true});
rail.addEventListener('keydown',function(e){if(e.target!==rail)return;if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(1)}});
addEventListener('resize',sync);sync();
})();`;

export const plan = { id: 'counter', name: 'カウンター席', scenes, css, js };
