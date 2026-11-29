// F10 案 1「窓ぎわの一日」（madobe）。設計は tools/ux-10.md。
// 物語：窓ぎわの同じ席から、おはようからおやすみまで、わんこカフェの 1 日をながめる。
// 最初の画面の構図：中身の幅いっぱいの大きな窓が 1 つ。窓の中の左にこてつ、右のガラスにロゴとひとこと。窓の下の窓台に行き先。
// 場面の進み方：同じ構図（左にこてつ・右に紙）の窓がくり返し出て、窓の外の空だけが 朝 → 昼 → 午後 → 夕方 → 夜 と進む（定点カメラ）。
import { phrase } from '../f4-wanko.mjs';

const sky = (D, key, eager) => `<span class="madobe-sky" aria-hidden="true">${D.img(key, { sizes: '(max-width:1247px) 100vw, 1200px' })}</span>`;
const hr = (t) => `<i class="madobe-hr" aria-hidden="true">${t}</i>`;

const scenes = {
  // オープニング：ギンガムのカーテンが閉まっている → 札「おはよう」→ カーテンが左右に開く → 朝の窓（本物の店先）
  intro: () => `<div class="madobe-op"><i class="madobe-op-c madobe-op-l"></i><i class="madobe-op-c madobe-op-r"></i><i class="madobe-op-rail"></i><p class="madobe-op-tag"><small>わんこカフェ</small><b>おはよう</b></p></div>`,

  // 店先（朝）：大きな窓 1 つ。目の順路は こてつ → ロゴとひとこと → Xでフォローする → 窓台の行き先
  top: (D) => {
    const T = D.top;
    return `
<div class="madobe-in">
<div class="madobe-win madobe-am" data-madobe-now>
<div class="madobe-pane">${sky(D, 'madobe-sky-am')}${hr('あさ')}
<div class="madobe-who"><figure class="madobe-fig">${D.img('hero5', { sizes: '(max-width:699px) 64vw, 440px', alt: T.winAlt, eager: true })}</figure>${D.faceBtn(['hero5-wink', 'madobe-noho'])}</div>
<div class="madobe-paper madobe-hello">${T.h1}${T.catchP}${T.ribbon}</div>
</div>
</div>
<nav class="madobe-sill" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="madobe-go" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}${D.deco('madobe-cup', 'madobe-cup', '96px')}</nav>
</div>
`;
  },

  // こてつについて（昼 → 午後 → 夕方）：人物紹介 → これまでのあゆみ → ハッシュタグ → SNS のリンク
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は F5 と同じ（2024年1月＝いまのモデルだけ裏づけあり。ほかの 2 つは時期を主張しないスタンプの絵）
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('madobe: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="madobe-in madobe-col">
<div class="madobe-win madobe-noon">${D.anim('madobe-nap', 'a-lie', '128px')}
<div class="madobe-pane">${sky(D, 'madobe-sky-am')}${hr('ひる')}
<div class="madobe-who"><figure class="madobe-fig">${D.img('hero5-doya', { sizes: '(max-width:699px) 52vw, 330px', alt: P.frameAlt })}</figure>${D.faceBtn(['hero5-wink', 'madobe-noho'])}</div>
<div class="madobe-paper"><dl class="madobe-rows">${P.rows.map((r) => `<div class="madobe-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl></div>
</div>
</div>
<div class="madobe-win madobe-pm">
<div class="madobe-pane">${hr('ごご')}<svg class="madobe-arc" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 38Q50 -18 98 38" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
<ol class="madobe-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="madobe-ev"><span class="madobe-ph" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 72px, 104px' })}</span><p class="madobe-cap">${c.html}</p></li>`).join('')}</ol>
</div>
</div>
<div class="madobe-set"><div class="madobe-win madobe-eve">
<div class="madobe-pane">${sky(D, 'madobe-sky-eve')}${hr('ゆうがた')}
<ul class="madobe-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="madobe-fan"><p>${P.fan}</p></li></ul>
</div>${D.deco('madobe-rest', 'madobe-rest', '(max-width:699px) 80px, 120px')}
</div>
<div class="madobe-ledge"><div class="madobe-goal"><p class="madobe-gt">${P.goalT}</p><p class="madobe-gn">${P.goalN}</p></div>
<ul class="madobe-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div></div>
</div>`;
  },

  // お仕事のご依頼（夜）：同じ構図の夜の窓。フードをかぶったこてつ → 頼めること → 連絡のしかた → XのDMで連絡する → 実績へ
  contact: (D) => {
    const C = D.contact;
    return `
  ${C.h2}
<div class="madobe-in">
<div class="madobe-win madobe-night">
<div class="madobe-pane">${sky(D, 'madobe-sky-night')}${hr('よる')}
<div class="madobe-who"><figure class="madobe-fig">${D.img('madobe-hood', { sizes: '(max-width:699px) 44vw, 300px', alt: '' })}</figure></div>
<div class="madobe-paper madobe-order">
${phrase(`<ul class="madobe-items">${C.items.map((t) => `<li><i class="madobe-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="madobe-how">${C.how}</p>`)}
<p class="madobe-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="madobe-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>
</div>
</div>`;
  },
};

const css = `
/* ===== オープニング：カーテン（ギンガム）が左右に開く。幕に載る物は幕と一緒に去り、最後のコマは店先と同じ ===== */
.p-madobe #intro{background:none;animation:madobe-out 60ms linear 2.3s both}
.p-madobe .madobe-op{position:absolute;inset:0;overflow:hidden}
.p-madobe .madobe-op-c{position:absolute;top:0;bottom:0;width:50.5%;background:repeating-linear-gradient(90deg,#f9d3d8 0 34px,#fdeaec 34px 68px),#fdeaec;box-shadow:inset 0 -18px 0 #f3b9c1;will-change:translate}
.p-madobe .madobe-op-c::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(180deg,rgba(226,86,108,.16) 0 34px,transparent 34px 68px)}
.p-madobe .madobe-op-l{left:0;border-right:3px solid var(--cocoa);animation:madobe-l 820ms cubic-bezier(.6,.02,.2,1) 1.42s both}
.p-madobe .madobe-op-r{right:0;border-left:3px solid var(--cocoa);animation:madobe-r 820ms cubic-bezier(.6,.02,.2,1) 1.42s both}
.p-madobe .madobe-op-rail{position:absolute;left:0;right:0;top:0;height:22px;background:linear-gradient(var(--wood-a),var(--wood-b));border-bottom:3px solid var(--cocoa);animation:madobe-fade 240ms linear 2s both}
.p-madobe .madobe-op-tag{position:absolute;left:50%;top:50%;display:grid;justify-items:center;row-gap:4px;width:248px;margin:-84px 0 0 -124px;padding:28px 0 32px;box-sizing:border-box;border:3px solid var(--wood-l);border-radius:20px;background:linear-gradient(var(--wood-a),var(--wood-b));color:var(--cocoa);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28);transform-origin:50% -40px;animation:madobe-sway 800ms var(--spring) 80ms both,madobe-fade 260ms linear 1.2s both}
.p-madobe .madobe-op-tag small{font:500 15px/20px var(--f-body);letter-spacing:.22em}
.p-madobe .madobe-op-tag b{font:400 44px/56px var(--f-pop);letter-spacing:.06em}
@keyframes madobe-sway{from{rotate:-6deg}to{rotate:0deg}}
@keyframes madobe-fade{from{opacity:1}to{opacity:0}}
@keyframes madobe-l{from{translate:0 0}to{translate:-102% 0}}
@keyframes madobe-r{from{translate:0 0}to{translate:102% 0}}
@keyframes madobe-out{from{opacity:1}to{opacity:0}}

/* ===== 窓（どの場面も同じ部品・同じ構図。変わるのは外の空だけ） ===== */
.p-madobe .madobe-in{box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-madobe .madobe-col{display:flex;flex-direction:column;row-gap:var(--sp-24)}
.p-madobe .madobe-win{position:relative;box-sizing:border-box;padding:var(--sp-12);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-madobe .madobe-pane{position:relative;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);column-gap:var(--sp-32);align-items:end;box-sizing:border-box;overflow:hidden;padding:var(--sp-32) var(--sp-48) 0;border:2px solid var(--cocoa);border-radius:var(--r-m);background:linear-gradient(#bfeaf0,#eaf7f1 70%,#fff6e9);isolation:isolate}
.p-madobe .madobe-sky{position:absolute;inset:0;z-index:-1}
.p-madobe .madobe-sky img{display:block;width:100%;height:100%;object-fit:cover}
.p-madobe .madobe-hr{position:absolute;left:var(--sp-16);top:0;z-index:2;padding:var(--sp-4) var(--sp-12) var(--sp-8);border:2px solid var(--cocoa);border-top:0;border-radius:0 0 12px 12px;background:#fffdf8;color:var(--cocoa);font:400 15px/20px var(--f-pop);font-style:normal;letter-spacing:.12em}
.p-madobe .madobe-who{position:relative;align-self:end;justify-self:center;width:min(100%,440px)}
.p-madobe .madobe-fig{margin:0}
/* 表情を替えても高さが 1px も動かないよう、縦横比を決め打ちにする（差分の絵は幅が違い、丸めで 1px ずれる） */
.p-madobe .madobe-fig img{display:block;width:100%;height:auto;aspect-ratio:600/644;object-fit:cover;object-position:50% 0;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 -3px 0 #fff)}
.p-madobe .madobe-paper{align-self:center;box-sizing:border-box;margin-bottom:var(--sp-32);padding:var(--sp-24) var(--sp-32);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}

/* ===== 店先（朝） ===== */
.p-madobe #top{padding:var(--sp-32) var(--gut) var(--sp-48);background:linear-gradient(#fff3e2,#ffe9e4)}
.p-madobe .madobe-am .madobe-pane{min-height:clamp(440px,58vh,540px)}
.p-madobe .madobe-hello{display:flex;flex-direction:column;align-items:center;text-align:center;padding-block:var(--sp-32)}
.p-madobe .madobe-hello .h1wrap{max-width:none;width:min(100%,360px);padding:0}
.p-madobe .madobe-hello .h1-logo img{width:100%}
.p-madobe .madobe-hello .catch{max-width:none;margin:var(--sp-16) var(--sp-4) var(--sp-24)}
.p-madobe .madobe-hello .ribbon{margin:0 auto}
.p-madobe .madobe-sill{position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:var(--sp-8);box-sizing:border-box;margin:0 var(--sp-24);padding:var(--sp-8) var(--sp-96) var(--sp-12) var(--sp-24);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-top:0;border-radius:0 0 var(--r-m) var(--r-m);box-shadow:inset 0 -6px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-madobe .madobe-go{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:44px;box-sizing:border-box;padding:0 var(--sp-12);border-radius:999px;color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);transition:background-color .2s var(--out)}
.p-madobe .madobe-go::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--strawberry)}
.p-madobe .madobe-go:is(:hover,:focus-visible){background-color:#fffdf8}
.p-madobe .madobe-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}
.p-madobe .madobe-cup{position:absolute;right:var(--sp-16);bottom:calc(100% - 26px);display:block;width:88px;pointer-events:none}
.p-madobe .madobe-cup img,.p-madobe .madobe-rest img{display:block;width:100%;height:auto}

/* ===== こてつについて（昼 → 午後 → 夕方）。壁の色も、昼の明るさから夕方へ ===== */
.p-madobe #profile{padding-inline:var(--gut);background:linear-gradient(#ffe9e4,#fde3c4 55%,#f3c9a8)}
.p-madobe #profile .hd{margin-bottom:var(--sp-32)}
.p-madobe .madobe-noon .madobe-pane{grid-template-columns:minmax(0,290px) minmax(0,1fr);column-gap:var(--sp-48);padding-top:var(--sp-24)}
.p-madobe .madobe-noon .madobe-paper{margin-bottom:var(--sp-24);padding-block:var(--sp-8)}
.p-madobe .madobe-nap{position:absolute;right:var(--sp-48);bottom:calc(100% - 16px);z-index:2;display:block;width:128px;pointer-events:none}
.p-madobe .madobe-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-madobe .madobe-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-madobe .madobe-r:last-child{border-bottom:0}
.p-madobe .madobe-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-madobe .madobe-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-madobe .madobe-r .lk{min-height:44px}
/* 午後：あゆみは、窓の外をお日さまが通った跡（点線の弧）に沿って 3 つ */
.p-madobe .madobe-pm .madobe-pane{display:block;padding:var(--sp-32) var(--sp-48) var(--sp-16);background:linear-gradient(#ffe7a8,#ffd9a0 60%,#ffcfa6)}
.p-madobe .madobe-arc{position:absolute;left:8%;top:var(--sp-16);z-index:-1;display:block;width:84%;height:104px}
.p-madobe .madobe-tl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-32);align-items:start}
.p-madobe .madobe-ev{display:flex;flex-direction:column;align-items:center;row-gap:var(--sp-8);text-align:center}
.p-madobe .madobe-ev:nth-child(1),.p-madobe .madobe-ev:nth-child(3){padding-top:var(--sp-32)}
.p-madobe .madobe-ph{display:block;width:96px;height:96px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;box-shadow:0 0 0 4px #fff,3px 5px 0 4px rgba(90,58,44,.25)}
.p-madobe .madobe-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-madobe .madobe-ev:nth-child(1) .madobe-ph img{object-position:50% 80%}
.p-madobe .madobe-cap{margin:0;padding:var(--sp-4) var(--sp-16);border-radius:var(--r-m);background:#fffdf8}
.p-madobe .madobe-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-madobe .madobe-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* 夕方：ハッシュタグは、窓ガラスに貼ったシール */
.p-madobe .madobe-eve .madobe-pane{display:block;padding:var(--sp-48) var(--sp-48) var(--sp-24);background:linear-gradient(#f6b36b,#e98a5b)}
.p-madobe .madobe-tags{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-16)}
.p-madobe .madobe-tags li{box-sizing:border-box;padding:var(--sp-8) var(--sp-16);background:#fffdf8;border:2px solid var(--cocoa);border-radius:var(--r-m);box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.p-madobe .madobe-tags li:nth-child(odd){rotate:-1deg}
.p-madobe .madobe-tags li:nth-child(even){rotate:1deg}
.p-madobe .madobe-tags b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-madobe .madobe-tags b span{font:inherit;color:inherit}
.p-madobe .madobe-tags li>span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-madobe .madobe-tags .madobe-fan{display:flex;align-items:center;background:var(--chalk);rotate:0deg}
.p-madobe .madobe-fan p{margin:0;font:400 17px/24px var(--f-chalk);color:#ffc2cc}
.p-madobe .madobe-rest{position:absolute;right:var(--sp-32);bottom:-88px;z-index:2;display:block;width:80px;pointer-events:none}
/* 窓台：目標と SNS のリンク（リンクの一覧はページの中でここだけ） */
.p-madobe .madobe-ledge{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;box-sizing:border-box;margin:0 var(--sp-24) var(--sp-32);padding:var(--sp-16) var(--sp-96) var(--sp-16) var(--sp-32);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-top:0;border-radius:0 0 var(--r-m) var(--r-m);box-shadow:inset 0 -6px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-madobe .madobe-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-madobe .madobe-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-madobe .madobe-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}

/* ===== お仕事のご依頼（夜） ===== */
.p-madobe #contact{background:linear-gradient(#f3c9a8,#6b4a5a 22%,#3b3350)}
.p-madobe .madobe-night .madobe-pane{grid-template-columns:minmax(0,300px) minmax(0,1fr);column-gap:var(--sp-48);background:linear-gradient(#1c1a3a,#2f3a6e)}
.p-madobe .madobe-order{text-align:center}
.p-madobe .madobe-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-32);border-block:2px dashed rgba(90,58,44,.4)}
.p-madobe .madobe-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-madobe .madobe-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-madobe .madobe-ok svg{display:block;width:100%;height:100%}
.p-madobe .madobe-how{margin:var(--sp-24) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-madobe .madobe-act,.p-madobe .madobe-sub{margin:0}
.p-madobe .madobe-sub{margin-top:var(--sp-4)}

/* ===== 遊び：窓の外の空が、スクロールに合わせてゆっくり流れる（対応していないブラウザーと reduced-motion では止まったまま） ===== */
@supports (animation-timeline:view()){
@media (prefers-reduced-motion:no-preference){
.p-madobe .madobe-sky img{scale:1.12;animation:madobe-drift linear both;animation-timeline:view();animation-range:entry 0% exit 100%}
}
}
@keyframes madobe-drift{from{translate:-3% 3%}to{translate:3% -3%}}

@media (max-width:1099px){
.p-madobe .madobe-pane{padding-inline:var(--sp-24);column-gap:var(--sp-24)}
.p-madobe .madobe-noon .madobe-pane{grid-template-columns:minmax(0,240px) minmax(0,1fr);column-gap:var(--sp-24)}
.p-madobe .madobe-r{grid-template-columns:7em minmax(0,1fr)}
.p-madobe .madobe-ledge{padding-right:var(--sp-32)}
.p-madobe .madobe-rest{bottom:-14px;right:var(--sp-12);width:88px}
.p-madobe .madobe-eve .madobe-pane{padding-bottom:var(--sp-64)}
.p-madobe .madobe-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-madobe .madobe-night .madobe-pane{grid-template-columns:minmax(0,240px) minmax(0,1fr);column-gap:var(--sp-24)}
.p-madobe .madobe-ledge{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);text-align:center}
}
@media (max-width:699px){
.p-madobe #top{padding:var(--sp-16) var(--gut) var(--sp-32)}
.p-madobe .madobe-win{padding:var(--sp-8)}
.p-madobe .madobe-pane,.p-madobe .madobe-noon .madobe-pane,.p-madobe .madobe-night .madobe-pane{grid-template-columns:minmax(0,1fr);row-gap:0;padding:var(--sp-32) var(--sp-12) 0}
.p-madobe .madobe-am .madobe-pane{min-height:0}
.p-madobe .madobe-who{width:min(64vw,260px)}
.p-madobe .madobe-noon .madobe-who{width:min(52vw,210px)}
.p-madobe .madobe-night .madobe-who{width:min(44vw,180px)}
.p-madobe .madobe-paper{margin-bottom:var(--sp-12);padding:var(--sp-16)}
.p-madobe .madobe-hello{padding-block:var(--sp-16)}
.p-madobe .madobe-hello .h1wrap{width:min(100%,264px)}
.p-madobe .madobe-hello .catch{margin:var(--sp-8) var(--sp-4) var(--sp-12)}
.p-madobe .madobe-sill{margin:0 var(--sp-8);padding:var(--sp-8) var(--sp-8) var(--sp-12);display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.p-madobe .madobe-go{font-size:16px;padding:0 var(--sp-8)}
.p-madobe .madobe-cup{display:none}
.p-madobe #profile .hd{margin-bottom:var(--sp-32)}
.p-madobe .madobe-col{row-gap:var(--sp-24)}
.p-madobe .madobe-nap{right:var(--sp-8);bottom:calc(100% - 26px);width:80px}
.p-madobe .madobe-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px;padding:var(--sp-4) 0}
.p-madobe .madobe-r dt{font-size:15px}
.p-madobe .madobe-r dd{font-size:16px;line-height:24px}
.p-madobe .madobe-pm .madobe-pane{padding:var(--sp-48) var(--sp-12) var(--sp-16)}
.p-madobe .madobe-arc{display:none}
.p-madobe .madobe-tl{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.p-madobe .madobe-ev{flex-direction:row;column-gap:var(--sp-12);text-align:left}
.p-madobe .madobe-ev:nth-child(1),.p-madobe .madobe-ev:nth-child(3){padding-top:0}
.p-madobe .madobe-ph{flex:none;width:72px;height:72px}
.p-madobe .madobe-cap{flex:1;padding:var(--sp-4) var(--sp-12)}
.p-madobe .madobe-cap b{font-size:20px;line-height:28px}
.p-madobe .madobe-eve .madobe-pane{padding:var(--sp-48) var(--sp-12) var(--sp-64)}
.p-madobe .madobe-tags{grid-template-columns:minmax(0,1fr);gap:var(--sp-8)}
.p-madobe .madobe-tags li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) var(--sp-12);rotate:0deg}
.p-madobe .madobe-tags b{font-size:17px}
.p-madobe .madobe-tags li>span{flex:none;font-size:14px}
.p-madobe .madobe-rest{right:var(--sp-12);bottom:-12px;width:72px}
.p-madobe .madobe-ledge{margin:0 var(--sp-8) var(--sp-32);padding:var(--sp-16) var(--sp-12) var(--sp-16)}
.p-madobe .madobe-gt{font-size:20px}
.p-madobe .madobe-items li{font-size:17px}
.p-madobe .madobe-how{margin:var(--sp-16) 0 var(--sp-12);font-size:16px}
}
/* 320：紙の中の幅が足りず、ボタンの字が 2 行に割れたので、窓枠と紙の余白を詰める。プロフィールは見出しを上・中身を下に */
@media (max-width:359px){
.p-madobe .madobe-tags b{font-size:15px}
.p-madobe .madobe-tags li>span{font-size:13px}
.p-madobe .madobe-win{padding:var(--sp-4)}
.p-madobe .madobe-pane,.p-madobe .madobe-noon .madobe-pane,.p-madobe .madobe-night .madobe-pane{padding-inline:var(--sp-4)}
.p-madobe .madobe-paper{padding-inline:var(--sp-8)}
.p-madobe .madobe-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-madobe .madobe-r dt{font-size:14px}
}
@media (prefers-reduced-motion:reduce){.p-madobe .madobe-op-c,.p-madobe .madobe-op-tag,.p-madobe .madobe-op-rail{animation:none}.p-madobe .madobe-go{transition:none}}
`;

export const plan = { id: 'madobe', name: '窓ぎわの一日', scenes, css };
