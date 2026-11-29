// F10 案 2「壁の一枚絵」（ichimai）。設計は tools/ux-10.md、実装ブリーフは tools/brief-10/ichimai.md。
// 物語：店の壁にかかった 1 枚の絵の前に立ち、絵の中のこてつに招かれて、絵のすみずみまで見る。
// 最初の画面の構図：画面の端から端まで全面の一枚絵。ロゴは絵の上に直接、行き先は絵の中の吹き出し。
// 場面の進み方：同じ 1 枚の絵に「寄る」。場面ごとに絵の別の部分（顔 → 手）の寄りが額縁つきの帯で出て、その下に作品票。

// 行き先のうち、吹き出しにして絵の中へ置く 3 つ（残りは絵の下の帯）
const BUBBLE = ['music', 'illust', 'profile'];

// 額縁つきの帯（絵の寄り）。飾りなので D.deco
const band = (D, cls, key) => `<div class="ichimai-band ${cls}">${D.deco('ichimai-bandimg', key, '(max-width:1247px) 100vw, 1200px')}</div>`;

const scenes = {
  // オープニング：絵にかかった布が、上の 2 か所の留めを外して下へ落ちる。布の上の札は布と一緒に落ちる。落ちきったら店先と同じ
  intro: () => `<div class="ichimai-op"><div class="ichimai-op-cloth"><p class="ichimai-op-tag">わんこカフェ</p></div><i class="ichimai-op-pin ichimai-op-pl"></i><i class="ichimai-op-pin ichimai-op-pr"></i></div>`,

  // 店先：全面の一枚絵 → ロゴ・ひとこと・Xでフォローする（絵の下の辺のぼかしの上）→ 絵の中の吹き出しと、絵の下の帯
  top: (D) => {
    const T = D.top;
    return `
<figure class="ichimai-art">${D.img('ichimai-hero', { sizes: '(max-width:699px) 222vw, 100vw', alt: 'カフェの制服で迎えるこてつ', eager: true })}</figure>
<div class="ichimai-cap"><div class="ichimai-capin">${T.h1}${T.catchP}${T.ribbon}</div></div>
<nav class="ichimai-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="ichimai-go${BUBBLE.includes(r.entry) ? ' ichimai-bub ichimai-b-' + r.entry : ''}" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>
`;
  },

  // こてつについて：顔の寄り → 作品票（人物紹介）→ これまでのあゆみ → ハッシュタグ → 目標と SNS のリンク
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は F5 と同じ（2024年1月＝いまのモデルだけ裏づけあり。ほかの 2 つは時期を主張しない絵）
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('ichimai: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="ichimai-in ichimai-col">
${band(D, 'ichimai-bandface', 'ichimai-face')}
<div class="ichimai-tag"><dl class="ichimai-rows">${P.rows.map((r) => `<div class="ichimai-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl></div>
<ol class="ichimai-rail" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="ichimai-ev"><span class="ichimai-mini" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 72px, 104px' })}</span><p class="ichimai-cp">${c.html}</p></li>`).join('')}</ol>
<ul class="ichimai-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="ichimai-fan"><p>${P.fan}</p></li></ul>
<div class="ichimai-route"><div class="ichimai-goal"><p class="ichimai-gt">${P.goalT}</p><p class="ichimai-gn">${P.goalN}</p></div>
<ul class="ichimai-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>`;
  },

  // お仕事のご依頼：差し出した手の寄り → 作品票（頼めること・連絡のしかた・ボタン）
  contact: (D) => {
    const C = D.contact;
    return `
${C.h2}
<div class="ichimai-in ichimai-col">
${band(D, 'ichimai-bandhand', 'ichimai-hand')}
<div class="ichimai-tag ichimai-order">${D.deco('ichimai-sd', 'p-sign', '(max-width:699px) 80px, 112px')}
${D.phrase(`<ul class="ichimai-items">${C.items.map((t) => `<li><i class="ichimai-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="ichimai-how">${C.how}</p>`)}
<p class="ichimai-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="ichimai-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>`;
  },
};

const css = `
/* ===== オープニング：絵にかかった布が、2 か所の留めを外して下へ落ちる（2.3 秒）。幕に載る物は幕と一緒に去り、最後のコマは店先と同じ ===== */
.p-ichimai #intro{background:none;animation:ichimai-out 60ms linear 2.3s both}
.p-ichimai .ichimai-op{position:absolute;inset:0;overflow:hidden}
.p-ichimai .ichimai-op-cloth{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(150,120,80,.1) 0 2px,transparent 2px 56px),linear-gradient(#efe4cf,#e6d8bd);box-shadow:inset 0 22px 0 #e0d1b4,inset 0 25px 0 rgba(90,58,44,.18);will-change:translate;animation:ichimai-drop 1000ms cubic-bezier(.55,.05,.85,.45) 1.1s both}
.p-ichimai .ichimai-op-cloth::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:#d9c8a6}
.p-ichimai .ichimai-op-tag{position:absolute;left:50%;top:50%;margin:-40px 0 0 -130px;width:260px;box-sizing:border-box;padding:var(--sp-16) 0;border:3px solid var(--cocoa);border-radius:var(--r-s);background:#fffdf8;box-shadow:4px 6px 0 rgba(90,58,44,.25);text-align:center;font:400 34px/48px var(--f-pop);letter-spacing:.08em;color:var(--cocoa);animation:ichimai-sway 700ms var(--spring) 60ms both}
.p-ichimai .ichimai-op-pin{position:absolute;top:6px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--strawberry) 14%);border:3px solid var(--cocoa);box-sizing:border-box;animation:ichimai-pin 420ms ease-in 0.7s both}
.p-ichimai .ichimai-op-pl{left:12%}
.p-ichimai .ichimai-op-pr{right:12%}
@keyframes ichimai-sway{from{rotate:-4deg}to{rotate:0deg}}
@keyframes ichimai-pin{from{translate:0 0;opacity:1}30%{translate:0 -10px;opacity:1}to{translate:0 120px;opacity:0}}
@keyframes ichimai-drop{from{translate:0 0}to{translate:0 104%}}
@keyframes ichimai-out{from{opacity:1}to{opacity:0}}

/* ===== 店先：全面の一枚絵。壁は無地 ===== */
.p-ichimai #top{position:relative;padding:0;background:var(--cream);isolation:isolate}
.p-ichimai .ichimai-art{position:relative;z-index:0;margin:0;height:min(72vh,640px);overflow:hidden;background:#3a2a22}
.p-ichimai .ichimai-art img{display:block;width:100%;height:100%;object-fit:cover;object-position:56% 6%}
/* 絵の下の辺は、下から上へクリーム色にぼける。その上にロゴ・ひとこと・ボタン（字の地は不透明なクリーム） */
.p-ichimai .ichimai-cap{position:relative;z-index:1;margin-top:-260px;padding:64px var(--gut) var(--sp-16);background:linear-gradient(rgba(255,243,226,0),var(--cream) 150px)}
.p-ichimai .ichimai-capin{box-sizing:border-box;max-width:var(--ax);margin:0 auto;display:flex;flex-direction:column;align-items:flex-start}
.p-ichimai .ichimai-capin .h1wrap{max-width:none;width:min(100%,360px);padding:0}
.p-ichimai .ichimai-capin .h1-logo img{width:100%}
.p-ichimai .ichimai-capin .catch{max-width:440px;margin:var(--sp-8) 0 var(--sp-16);text-align:left}
.p-ichimai .ichimai-capin .ribbon{margin:0}
/* 行き先：吹き出し 3 つは絵の中、残りは絵の下の帯 */
.p-ichimai .ichimai-nav{z-index:2;box-sizing:border-box;margin:0 max(var(--gut),calc((100% - var(--ax)) / 2));padding:var(--sp-8) 0 var(--sp-24);display:flex;flex-wrap:wrap;gap:var(--sp-4) var(--sp-8)}
.p-ichimai .ichimai-go{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:44px;box-sizing:border-box;padding:0 var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fffdf8;color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);transition:background-color .2s var(--out)}
.p-ichimai .ichimai-go::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--strawberry)}
.p-ichimai .ichimai-go:is(:hover,:focus-visible){background-color:#ffe3e6}
.p-ichimai .ichimai-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}

/* ===== 帯（絵の寄り）と作品票。額縁＝木、作品票＝白い紙に細い枠 ===== */
.p-ichimai #profile,.p-ichimai #contact{padding-inline:var(--gut);background:#f7efe3}
.p-ichimai #profile .hd,.p-ichimai #contact .hd{margin-bottom:var(--sp-24)}
.p-ichimai .ichimai-in{box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-ichimai .ichimai-col{display:flex;flex-direction:column;row-gap:var(--sp-16)}
.p-ichimai .ichimai-band{position:relative;box-sizing:border-box;padding:var(--sp-12);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-s);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -6px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-ichimai .ichimai-bandimg{position:relative;z-index:auto;display:block;height:140px;overflow:hidden;border:2px solid var(--cocoa);background:#3a2a22;pointer-events:none}
.p-ichimai .ichimai-bandimg img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 36%}
.p-ichimai .ichimai-bandhand .ichimai-bandimg img{object-position:50% 58%}
.p-ichimai .ichimai-tag{position:relative;box-sizing:border-box;padding:var(--sp-16) var(--sp-24);background-color:#fffdf8;background-image:var(--fib);border:1.5px solid var(--cocoa);box-shadow:inset 0 0 0 5px #fffdf8,inset 0 0 0 6px rgba(90,58,44,.35),var(--shs-rest) rgba(90,58,44,.25)}

/* こてつについて：作品票（プロフィール 5 行） */
.p-ichimai .ichimai-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-ichimai .ichimai-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:44px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:1px solid rgba(90,58,44,.3)}
.p-ichimai .ichimai-r:last-child{border-bottom:0}
.p-ichimai .ichimai-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-ichimai .ichimai-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-ichimai .ichimai-r .lk{min-height:44px}
/* あゆみ：1 本の木のレールに小さな額 3 枚と、下にキャプション */
.p-ichimai .ichimai-rail{position:relative;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-32)}
.p-ichimai .ichimai-rail::before{content:"";position:absolute;left:0;right:0;top:50px;height:12px;background:linear-gradient(var(--wood-a),var(--wood-b));border:2px solid var(--cocoa);border-radius:6px;box-shadow:inset 0 -3px 0 var(--wood-s)}
.p-ichimai .ichimai-ev{position:relative;display:flex;flex-direction:column;align-items:center;row-gap:var(--sp-8);text-align:center}
.p-ichimai .ichimai-mini{display:block;width:100px;height:100px;box-sizing:border-box;overflow:hidden;padding:var(--sp-4);background:#fffdf8;border:4px solid var(--wood-l);outline:2px solid var(--cocoa);box-shadow:3px 5px 0 rgba(90,58,44,.25)}
.p-ichimai .ichimai-mini img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-ichimai .ichimai-ev:nth-child(1) .ichimai-mini img{object-position:50% 80%}
.p-ichimai .ichimai-cp{margin:0;padding:var(--sp-4) var(--sp-16);background:#fffdf8;border:1.5px solid var(--cocoa)}
.p-ichimai .ichimai-cp b{display:block;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-ichimai .ichimai-cp span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* ハッシュタグ：キャプション札の一覧 */
.p-ichimai .ichimai-tags{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-12)}
.p-ichimai .ichimai-tags li{box-sizing:border-box;padding:var(--sp-8) var(--sp-16);background:#fffdf8;border:1.5px solid var(--cocoa);box-shadow:inset 0 0 0 4px #fffdf8,inset 0 0 0 5px rgba(90,58,44,.3)}
.p-ichimai .ichimai-tags b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-ichimai .ichimai-tags b span{font:inherit;color:inherit}
.p-ichimai .ichimai-tags li>span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-ichimai .ichimai-tags .ichimai-fan{display:flex;align-items:center;background:var(--chalk)}
.p-ichimai .ichimai-fan p{margin:0;font:400 17px/24px var(--f-chalk);color:#ffc2cc}
/* 目標と SNS のリンク：「順路」の札（矢印の形の 1 枚） */
.p-ichimai .ichimai-route{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;box-sizing:border-box;padding:var(--sp-16) var(--sp-32);background:#fffdf8;border:1.5px solid var(--cocoa);border-left:10px solid var(--strawberry);border-radius:0 999px 999px 0;box-shadow:var(--shs-rest) rgba(90,58,44,.25)}
.p-ichimai .ichimai-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-ichimai .ichimai-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-ichimai .ichimai-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}

/* お仕事のご依頼：作品票（頼めること・連絡のしかた・ボタン） */
.p-ichimai .ichimai-order{text-align:center;padding-block:var(--sp-24)}
.p-ichimai .ichimai-sd{position:absolute;right:var(--sp-16);bottom:calc(100% - 20px);z-index:2;display:block;width:112px;pointer-events:none}
.p-ichimai .ichimai-sd img{display:block;width:100%;height:auto}
.p-ichimai .ichimai-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-32);border-block:1px solid rgba(90,58,44,.4)}
.p-ichimai .ichimai-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-ichimai .ichimai-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-ichimai .ichimai-ok svg{display:block;width:100%;height:100%}
.p-ichimai .ichimai-how{margin:var(--sp-16) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-ichimai .ichimai-act,.p-ichimai .ichimai-sub{margin:0}
.p-ichimai .ichimai-sub{margin-top:var(--sp-4)}

/* ===== 遊び：帯の絵が、画面を通る間に少しだけ寄る（対応していないブラウザーと reduced-motion では止まったまま） ===== */
@supports (animation-timeline:view()){
@media (prefers-reduced-motion:no-preference){
.p-ichimai .ichimai-bandimg img{animation:ichimai-zoom linear both;animation-timeline:view();animation-range:entry 0% exit 100%}
}
}
@keyframes ichimai-zoom{from{scale:1}to{scale:1.06}}

/* 1024 以上：吹き出し 3 つを絵の中へ（顔と手には重ねない。左の空いた壁と、右の黒板のあたり） */
@media (min-width:1024px){
.p-ichimai .ichimai-bub{position:absolute;min-height:48px;padding:0 var(--sp-24);font-size:19px;box-shadow:var(--shs-rest) rgba(90,58,44,.35)}
.p-ichimai .ichimai-bub::after{content:"";position:absolute;top:100%;width:14px;height:14px;margin-top:-8px;box-sizing:border-box;background:inherit;border-right:2px solid var(--cocoa);border-bottom:2px solid var(--cocoa);rotate:45deg}
.p-ichimai .ichimai-b-music{left:var(--gut);top:96px}
.p-ichimai .ichimai-b-music::after{right:28px}
.p-ichimai .ichimai-b-illust{left:calc(var(--gut) + 56px);top:196px}
.p-ichimai .ichimai-b-illust::after{right:28px}
.p-ichimai .ichimai-b-profile{right:var(--gut);top:260px}
.p-ichimai .ichimai-b-profile::after{left:28px}
.p-ichimai .ichimai-nav{padding-top:var(--sp-12);padding-bottom:var(--sp-16)}
}
@media (min-width:700px){
/* 絵は下の辺まで見せる（差し出した手を隠さない）。ロゴ・ひとこと・ボタンは絵の左下に重ね、その後ろだけをクリーム色にぼかす */
.p-ichimai #top{display:grid;grid-template-columns:minmax(0,1fr)}
.p-ichimai .ichimai-art{grid-area:1/1;height:min(80vh,720px)}
.p-ichimai .ichimai-art img{object-position:50% 8%}
.p-ichimai .ichimai-cap{grid-area:1/1;display:flex;flex-direction:column;justify-content:flex-end;margin-top:0;padding:var(--sp-48) var(--gut) var(--sp-24);background:radial-gradient(ellipse 600px 560px at max(var(--gut),calc((100% - var(--ax)) / 2 + 170px)) 100%,var(--cream) 0 60%,rgba(255,243,226,0) 100%);pointer-events:none}
.p-ichimai .ichimai-capin{width:100%}
.p-ichimai .ichimai-capin>*{pointer-events:auto}
}
@media (max-width:1199px){
.p-ichimai .ichimai-route{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);border-radius:0 var(--r-l) var(--r-l) 0;text-align:center}
}
@media (max-width:1023px){
.p-ichimai .ichimai-art{height:min(78vh,560px)}
.p-ichimai .ichimai-r{grid-template-columns:7em minmax(0,1fr)}
.p-ichimai .ichimai-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-ichimai .ichimai-route{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);border-radius:0 var(--r-l) var(--r-l) 0;text-align:center}
}
@media (max-width:699px){
.p-ichimai .ichimai-art{height:auto;aspect-ratio:4/5}
.p-ichimai .ichimai-art img{object-position:60% 0}
.p-ichimai .ichimai-cap{margin-top:0;padding:var(--sp-16) var(--gut) var(--sp-8);background:var(--cream)}
.p-ichimai .ichimai-capin .h1wrap{width:min(100%,264px)}
.p-ichimai .ichimai-capin .catch{margin:var(--sp-8) 0 var(--sp-12)}
.p-ichimai .ichimai-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-inline:var(--gut);padding-bottom:var(--sp-24)}
.p-ichimai .ichimai-go{font-size:16px;padding:0 var(--sp-12)}
.p-ichimai .ichimai-band{padding:var(--sp-8)}
.p-ichimai .ichimai-bandimg{height:120px}
.p-ichimai .ichimai-tag{padding:var(--sp-12) var(--sp-16)}
.p-ichimai .ichimai-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-ichimai .ichimai-r dt{font-size:15px}
.p-ichimai .ichimai-r dd{font-size:16px;line-height:24px}
.p-ichimai .ichimai-rail{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.p-ichimai .ichimai-rail::before{left:42px;right:auto;top:0;bottom:0;width:12px;height:auto}
.p-ichimai .ichimai-ev{flex-direction:row;column-gap:var(--sp-12);text-align:left}
.p-ichimai .ichimai-mini{flex:none;width:72px;height:72px;border-width:3px}
.p-ichimai .ichimai-cp{flex:1;padding:var(--sp-4) var(--sp-12)}
.p-ichimai .ichimai-cp b{font-size:18px;line-height:28px}
.p-ichimai .ichimai-tags{grid-template-columns:minmax(0,1fr);gap:var(--sp-8)}
.p-ichimai .ichimai-tags li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) var(--sp-12)}
.p-ichimai .ichimai-tags b{font-size:17px}
.p-ichimai .ichimai-tags li>span{flex:none;font-size:14px}
.p-ichimai .ichimai-route{padding:var(--sp-16) var(--sp-12) var(--sp-16) var(--sp-16)}
.p-ichimai .ichimai-gt{font-size:20px}
.p-ichimai .ichimai-sd{right:var(--sp-8);bottom:calc(100% - 14px);width:80px}
.p-ichimai .ichimai-items li{font-size:17px}
.p-ichimai .ichimai-how{margin:var(--sp-12) 0;font-size:16px}
}
/* 320：紙の中の幅が足りず、リボンとボタンの字が 2 行に割れないよう、余白を詰める */
@media (max-width:359px){
.p-ichimai .ichimai-tags b{font-size:15px}
.p-ichimai .ichimai-tags li>span{font-size:13px}
.p-ichimai .ichimai-tag{padding-inline:var(--sp-8)}
.p-ichimai .ichimai-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-ichimai .ichimai-r dt{font-size:14px}
.p-ichimai .ichimai-go{padding:0 var(--sp-8)}
}
@media (prefers-reduced-motion:reduce){.p-ichimai .ichimai-op-cloth,.p-ichimai .ichimai-op-tag,.p-ichimai .ichimai-op-pin{animation:none}.p-ichimai .ichimai-go{transition:none}}
`;

export const plan = { id: 'ichimai', name: '壁の一枚絵', scenes, css };
