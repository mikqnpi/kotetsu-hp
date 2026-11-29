// F10 案 8「スタンプカード」（card）。設計は tools/ux-10.md・tools/brief-10/card.md。
// 物語：はじめての来店でスタンプカードをもらい、読むたびにスタンプが 1 個ずつ増え、最後のマスで注文する。
// 4 マス＝店先／こてつについて／SNS のリンクの段／お仕事のご依頼。マスのくり返しは飾り（aria-hidden）で、文字は載せない（番号 1〜4 は飾り）。
// 案の核＝押された判子。いちご色のインクの輪（card-ink。ふちはフィルターでかすれる）＋顔の絵＋少しの傾き。
import { phrase } from '../f4-wanko.mjs';

const FACES = ['card-f1', 'card-f2', 'card-f3', 'card-f4'];

/** スタンプ欄 4 マス。n 個目まで押してある。newAt（1〜4）のマスだけ「画面に入ると押される」。判子＝輪（card-ink）＋顔の絵 */
const row = (D, n, cls = '', newAt = 0, size = '112px') => `<div class="card-row ${cls}" aria-hidden="true">${FACES.map((k, i) => i < n
  ? `<span class="card-slot card-st" data-n="${i + 1}"${i + 1 === newAt ? ' data-new' : ''}><span class="card-ink"></span>${D.img(k, { sizes: size, alt: '' })}</span>`
  : `<span class="card-slot" data-n="${i + 1}"></span>`).join('')}</div>`;

/** カードの上の帯（いちご色。下にミシン目） */
const band = '<div class="card-band" aria-hidden="true"></div>';

/** 判子の輪のかすれ（インクのむら）。画面には出ない */
const inkFilter = '<svg class="card-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="card-ink" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3 2.95" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';

const scenes = {
  // オープニング：大きなカードが置かれる → 1 個目の判子が大きくポンと押される → 幕ごと消えて店先（1 個目が押してある）になる
  intro: (D) => `<div class="card-op"><div class="card-op-card">${band}<span class="card-op-paw" aria-hidden="true">${D.pawGlyph}</span><div class="card-op-strip">${row(D, 1, '', 0, '112px')}</div></div></div>`,

  // 店先：横長のカード（上に色の帯。表にロゴ・ひとこと・ボタン、絵）。下の段に 4 マスの判子欄（1 個目だけ押してある）。行き先 6 つはカードの下の縁のタブ
  top: (D) => {
    const T = D.top;
    return `${inkFilter}
<div class="card-in">
<div class="card-paper card-front">
${band}
<div class="card-fl">${T.h1}${T.catchP}${T.ribbon}</div>
<figure class="card-fig">${D.img('hero5', { sizes: '(max-width:699px) 52vw, 224px', alt: T.winAlt, eager: true })}</figure>
<div class="card-strip">${row(D, 1)}</div>
</div>
<nav class="card-tabs" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="card-tab" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>
</div>
`;
  },

  // こてつについて：見出しのそばに 2 個目 → カードの裏（記入欄の形のプロフィール）→ 来店の記録（あゆみ）→ 特典の券（ハッシュタグ）→ SNS のリンク（3 個目）
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は F5 と同じ（2024年1月だけが「その時期の姿」。ほかの 2 つは時期を主張しないスタンプの絵）
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('card: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="card-in card-col">
${row(D, 2, 'card-sm card-prog', 2, '52px')}
<div class="card-paper card-back">
${band}
<figure class="card-pf">${D.img('hero5-doya', { sizes: '(max-width:699px) 52vw, 240px', alt: P.frameAlt })}</figure>
<dl class="card-rows">${P.rows.map((r) => `<div class="card-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
</div>
<ol class="card-rec" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="card-ev"><span class="card-pm" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 72px, 96px' })}</span><p class="card-cap">${c.html}</p></li>`).join('')}</ol>
<ul class="card-tix" aria-label="ハッシュタグ">${P.tags.map((t) => `<li><span class="card-tk">${t.html}</span></li>`).join('')}<li class="card-fan"><span class="card-tk"><p>${P.fan}</p></span></li></ul>
<div class="card-paper card-sns">
${band}
<div class="card-sns-l">${row(D, 3, 'card-sm', 3, '52px')}<p class="card-gt">${P.goalT}</p><p class="card-gn">${P.goalN}</p></div>
<ul class="card-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul>
<div class="card-bdgs" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map((n) => D.deco('card-bdg', 'card-b' + n, '48px')).join('')}</div>
</div>
</div>`;
  },

  // お仕事のご依頼：4 個目（最後のマス）。伝票。左の控えにコーヒーポットを持つこてつ
  contact: (D) => {
    const C = D.contact;
    return `
${C.h2}
<div class="card-in card-col">
${row(D, 4, 'card-sm card-prog', 4, '52px')}
<div class="card-paper card-slip">
${band}
<div class="card-stub">${D.deco('card-staff', 'card-staff', '(max-width:699px) 120px, 200px')}</div>
<div class="card-order">
${phrase(`<ul class="card-items">${C.items.map((t) => `<li><i class="card-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="card-how">${C.how}</p>`)}
<p class="card-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="card-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>
</div>`;
  },
};

const css = `
/* ===== オープニング：大きなカードが置かれ、1 個目の判子がポンと押される。載る物は幕と一緒に消え、最後のコマは店先と同じ ===== */
.p-card #intro{background:none;animation:card-out 60ms linear 2.3s both}
.p-card .card-op{position:absolute;inset:0;display:grid;place-items:center;background:#f6e0cf;animation:card-fade 360ms linear 1.9s both}
.p-card .card-op-card{display:flex;flex-direction:column;width:88vw;max-width:420px;aspect-ratio:3/2;animation:card-drop 520ms var(--spring) 80ms both}
.p-card .card-op-card .card-band{height:28px}
.p-card .card-op-paw{flex:1;display:grid;place-items:center;padding-top:var(--sp-24);color:rgba(226,86,108,.25)}
.p-card .card-op-paw svg{display:block;width:72px;height:72px}
.p-card .card-op-strip{position:relative;padding:var(--sp-12) var(--sp-16) var(--sp-16)}
.p-card .card-op .card-row{--sz:64px;column-gap:var(--sp-12)}
.p-card .card-op .card-st{animation:card-press 380ms var(--spring) 900ms both}
.p-card .card-op .card-ink{animation:card-bleed 640ms linear 900ms both}
@media (min-width:700px){
.p-card .card-op-card{width:60vw;max-width:720px;aspect-ratio:1.586}
.p-card .card-op-card .card-band{height:48px}
.p-card .card-op-paw{padding-top:var(--sp-48)}
.p-card .card-op-paw svg{width:136px;height:136px}
.p-card .card-op-strip{padding:var(--sp-24) var(--sp-32) var(--sp-32)}
.p-card .card-op .card-row{--sz:128px;column-gap:var(--sp-32)}
}
@keyframes card-drop{from{translate:0 -48px;rotate:-5deg;opacity:0}to{translate:0 0;rotate:0deg;opacity:1}}
@keyframes card-press{from{scale:1.7;opacity:0;rotate:calc(var(--r,-8deg) - 16deg)}45%{opacity:1}to{scale:1;opacity:1;rotate:var(--r,-8deg)}}
@keyframes card-bleed{0%,50%{box-shadow:0 0 0 0 rgba(226,86,108,.5)}100%{box-shadow:0 0 0 16px rgba(226,86,108,0)}}
@keyframes card-fade{from{opacity:1}to{opacity:0}}
@keyframes card-out{from{opacity:1}to{opacity:0}}

/* ===== 共通：カード（厚紙。上に色の帯とミシン目。紙の厚みの影）と、押された判子 ===== */
.p-card .card-defs{position:absolute;width:0;height:0}
.p-card .card-in{box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-card .card-col{display:flex;flex-direction:column;row-gap:var(--sp-32)}
.p-card .card-paper,.p-card .card-op-card{position:relative;box-sizing:border-box;overflow:hidden;background-color:#fffaf0;background-image:var(--fib);border-radius:var(--r-l);box-shadow:0 0 0 1px rgba(90,58,44,.14),0 2px 0 #ead3c2,0 4px 0 #dcbfab,0 24px 28px -14px rgba(90,58,44,.5)}
.p-card .card-paper{padding:var(--sp-32) var(--sp-24) var(--sp-24)}
.p-card .card-paper>*{position:relative}
.p-card .card-band{position:absolute;left:0;right:0;top:0;height:14px;background:var(--strawberry) repeating-linear-gradient(135deg,rgba(255,255,255,.16) 0 8px,transparent 8px 16px);border-bottom:3px dotted rgba(255,250,240,.8);pointer-events:none}
.p-card .card-paper>.card-band{position:absolute}
.p-card .card-row{display:flex;justify-content:center;column-gap:var(--sp-48);--sz:112px}
.p-card .card-slot{position:relative;display:grid;place-items:center;flex:none;box-sizing:border-box;width:var(--sz);height:var(--sz);border:3px dashed rgba(90,58,44,.34);border-radius:50%;background:rgba(255,255,255,.5)}
.p-card .card-slot::before{content:attr(data-n);font:400 calc(var(--sz)*.42)/1 var(--f-pop);color:#8a6a5c}
.p-card .card-row .card-slot:nth-child(1){--r:-8deg}
.p-card .card-row .card-slot:nth-child(2){--r:6deg}
.p-card .card-row .card-slot:nth-child(3){--r:-4deg}
.p-card .card-row .card-slot:nth-child(4){--r:9deg}
.p-card .card-st{border-color:transparent;background:none;isolation:isolate;rotate:var(--r,-8deg)}
.p-card .card-st::before{display:none}
.p-card .card-ink{position:absolute;inset:0;border-radius:50%;border:calc(var(--sz)*.085) solid #d23a58;background:radial-gradient(circle,rgba(226,86,108,.1) 45%,rgba(226,86,108,.34) 100%);filter:url(#card-ink);opacity:.96}
.p-card .card-ink::after{content:"";position:absolute;inset:calc(var(--sz)*.03);border-radius:50%;border:2px solid #d23a58}
.p-card .card-st img{position:relative;display:block;width:76%;height:auto}
/* 見出しの横の 4 マス（読める大きさ。押された個数がひと目で分かる） */
.p-card .card-sm{--sz:52px;column-gap:var(--sp-12)}
.p-card .card-prog{width:fit-content;margin:var(--sp-16) auto var(--sp-8);padding:var(--sp-8) var(--sp-24);background:#fffaf0;border:2px solid var(--strawberry);border-radius:999px;box-shadow:0 3px 0 #ead3c2}
/* 判子は、そのマスが画面に入ったときに 1 回だけ押される。JS が動かない・reduced-motion のときは、最初から押してある */
.p-card.card-js .card-st[data-new]:not(.is-on){opacity:0}
.p-card .card-st[data-new].is-on{animation:card-press 420ms var(--spring) both}
.p-card .card-st[data-new].is-on .card-ink{animation:card-bleed 640ms linear both}

/* ===== 店先（カードの表） ===== */
.p-card #top{padding:var(--sp-64) var(--gut);background:#f6e0cf}
.p-card #top .card-in{max-width:920px}
.p-card .card-front{display:grid;grid-template-columns:minmax(0,1fr) 224px;align-items:center;padding:0}
.p-card .card-front>.card-band{position:relative;grid-column:1 / -1;height:36px}
.p-card .card-fl{display:flex;flex-direction:column;align-items:center;text-align:center;padding:var(--sp-32) var(--sp-16) var(--sp-32) var(--sp-32)}
.p-card .card-fl .h1wrap{max-width:none;width:min(100%,360px);padding:0}
.p-card .card-fl .h1-logo img{width:100%}
.p-card .card-fl .catch{max-width:none;margin:var(--sp-16) var(--sp-4) var(--sp-24)}
.p-card .card-fl .ribbon{margin:0 auto}
.p-card .card-fig{margin:var(--sp-32) var(--sp-32) var(--sp-32) 0;box-sizing:border-box;padding:var(--sp-8) var(--sp-8) 0;overflow:hidden;background:#ffe3dc;border:3px solid #fffdf8;border-radius:var(--r-m);box-shadow:0 0 0 2px rgba(226,86,108,.5),0 6px 10px -4px rgba(90,58,44,.4)}
.p-card .card-fig img{display:block;width:100%;height:auto;aspect-ratio:600/644;object-fit:cover;object-position:50% 0}
.p-card .card-strip,.p-card .card-op-strip{background-color:#ffe6df;background-image:radial-gradient(rgba(226,86,108,.2) 1.5px,transparent 1.8px);background-size:14px 14px;border-top:3px dashed rgba(90,58,44,.4)}
.p-card .card-strip{grid-column:1 / -1;padding:var(--sp-24) var(--sp-32)}
.p-card .card-strip::before,.p-card .card-strip::after,.p-card .card-op-strip::before,.p-card .card-op-strip::after{content:"";position:absolute;top:-17px;width:28px;height:28px;border-radius:50%;background:#f6e0cf;box-shadow:inset 0 2px 4px rgba(90,58,44,.25);pointer-events:none}
.p-card .card-strip::before,.p-card .card-op-strip::before{left:-14px}
.p-card .card-strip::after,.p-card .card-op-strip::after{right:-14px}
.p-card .card-tabs{display:flex;flex-wrap:wrap;justify-content:center;column-gap:var(--sp-8);margin:var(--sp-8) var(--sp-16) 0}
.p-card .card-tab{display:inline-flex;align-items:center;column-gap:var(--sp-8);min-height:44px;box-sizing:border-box;padding:0 var(--sp-12);background:#fffaf0;border:2px solid var(--strawberry);border-top:0;border-radius:0 0 var(--r-m) var(--r-m);color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);transition:background-color .2s var(--out)}
.p-card .card-tab::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--strawberry)}
.p-card .card-tab:is(:hover,:focus-visible){background-color:#fff}
.p-card .card-tab:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}

/* ===== こてつについて ===== */
.p-card #profile{padding-inline:var(--gut);background:#fbe6dc}
.p-card #profile .hd,.p-card #contact .hd{margin-bottom:var(--sp-16)}
/* カードの裏：記入欄の形（項目名の横に線を引いて書き込んだ形） */
.p-card .card-back{display:grid;grid-template-columns:240px minmax(0,1fr);column-gap:var(--sp-48);align-items:center;padding:var(--sp-48) var(--sp-32) var(--sp-24)}
.p-card .card-pf{margin:0;box-sizing:border-box;padding:var(--sp-8) var(--sp-8) 0;overflow:hidden;background:#ffe3dc;border:3px solid #fffdf8;border-radius:var(--r-m);box-shadow:0 0 0 2px rgba(226,86,108,.5),0 6px 10px -4px rgba(90,58,44,.4)}
.p-card .card-pf img{display:block;width:100%;height:auto;aspect-ratio:600/644;object-fit:cover;object-position:50% 0}
.p-card .card-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-card .card-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dotted rgba(90,58,44,.45)}
.p-card .card-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-card .card-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-card .card-r .lk{min-height:44px}
/* 来店の記録：消印の丸 */
.p-card .card-rec{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-24)}
.p-card .card-ev{display:flex;align-items:center;column-gap:var(--sp-16);box-sizing:border-box;padding:var(--sp-16);background:#fffaf0;border:2px dashed rgba(90,58,44,.45);border-radius:var(--r-m)}
.p-card .card-pm{flex:none;display:block;width:96px;height:96px;box-sizing:border-box;overflow:hidden;border:3px solid rgba(90,58,44,.6);border-radius:50%;background:#fffdf8;box-shadow:0 0 0 3px #fffaf0,0 0 0 5px rgba(90,58,44,.35);rotate:-8deg}
.p-card .card-ev:nth-child(2) .card-pm{rotate:5deg}
.p-card .card-pm img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-card .card-ev:nth-child(1) .card-pm img{object-position:50% 80%}
.p-card .card-cap{margin:0}
.p-card .card-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-card .card-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* 特典の券：色つきの地、左右に半円の切り欠き、ミシン目（左の控えの切り取り線）。影は外側の li、切り欠きは中の .card-tk */
.p-card .card-tix{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-16)}
.p-card .card-tix li{filter:drop-shadow(0 3px 0 rgba(90,58,44,.18)) drop-shadow(0 6px 6px rgba(90,58,44,.18))}
.p-card .card-tix li:nth-child(odd){rotate:-.8deg}
.p-card .card-tix li:nth-child(even){rotate:.8deg}
.p-card .card-tk{position:relative;display:block;box-sizing:border-box;min-height:56px;padding:var(--sp-8) var(--sp-16) var(--sp-8) var(--sp-48);background:#ffdde4;-webkit-mask:radial-gradient(circle 10px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 10px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 10px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 10px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat}
.p-card .card-tk::before{content:"";position:absolute;left:34px;top:var(--sp-8);bottom:var(--sp-8);border-left:3px dashed rgba(90,58,44,.45)}
.p-card .card-tk::after{content:"";position:absolute;left:var(--sp-8);top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:var(--strawberry)}
.p-card .card-tix li:nth-child(4n+2) .card-tk{background:#fff0c4}
.p-card .card-tix li:nth-child(4n+3) .card-tk{background:#d6efe0}
.p-card .card-tix li:nth-child(4n) .card-tk{background:#dbe8f8}
.p-card .card-tix li:nth-child(4n+2) .card-tk::after{background:#e0a41c}
.p-card .card-tix li:nth-child(4n+3) .card-tk::after{background:#3f9a68}
.p-card .card-tix li:nth-child(4n) .card-tk::after{background:#4b82c4}
.p-card .card-tix b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-card .card-tix b span{font:inherit;color:inherit}
.p-card .card-tix .card-tk>span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-card .card-tix .card-fan .card-tk{display:flex;align-items:center;background:#ffcfd8}
.p-card .card-tix .card-fan .card-tk::after{background:var(--cocoa)}
.p-card .card-fan p{margin:0;font:700 16px/24px var(--f-body);color:var(--cocoa)}
/* SNS のリンク（リンクの一覧はページの中でここだけ）。3 個目のスタンプ */
.p-card .card-sns{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);row-gap:var(--sp-16);align-items:center;padding:var(--sp-48) var(--sp-32) var(--sp-24)}
.p-card .card-sns-l .card-row{justify-content:flex-start;margin-bottom:var(--sp-12)}
.p-card .card-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-card .card-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-card .card-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}
.p-card .card-bdgs{grid-column:1 / -1;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:var(--sp-24);row-gap:var(--sp-8);padding-top:var(--sp-16);border-top:2px dashed rgba(90,58,44,.35)}
.p-card .card-bdg{position:relative;display:block;width:48px;pointer-events:none}
.p-card .card-bdg img{display:block;width:100%;height:auto}

/* ===== お仕事のご依頼（最後のマス。伝票） ===== */
.p-card #contact{padding-inline:var(--gut);background:#f6e0cf}
.p-card .card-slip{display:grid;grid-template-columns:200px minmax(0,1fr);column-gap:var(--sp-32);align-items:center;padding:var(--sp-48) var(--sp-32) var(--sp-24)}
.p-card .card-stub{padding-right:var(--sp-32);border-right:2px dashed rgba(90,58,44,.4)}
.p-card .card-staff{position:relative;display:block;width:100%;pointer-events:none}
.p-card .card-staff img{display:block;width:100%;height:auto}
.p-card .card-order{text-align:center}
.p-card .card-items{list-style:none;margin:0 auto;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-24);border-bottom:2px dotted rgba(90,58,44,.45)}
.p-card .card-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:48px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-card .card-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-card .card-ok svg{display:block;width:100%;height:100%}
.p-card .card-how{margin:var(--sp-16) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-card .card-act,.p-card .card-sub{margin:0}
.p-card .card-sub{margin-top:var(--sp-4)}

@media (max-width:1099px){
.p-card .card-row{column-gap:var(--sp-32);--sz:104px}
.p-card .card-sm{column-gap:var(--sp-12);--sz:52px}
.p-card .card-front{grid-template-columns:minmax(0,1fr) 200px}
.p-card .card-fig{margin-right:var(--sp-24)}
.p-card .card-fl{padding-left:var(--sp-24)}
.p-card .card-back{grid-template-columns:200px minmax(0,1fr);column-gap:var(--sp-32)}
.p-card .card-r{grid-template-columns:7em minmax(0,1fr)}
.p-card .card-rec{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16)}
.p-card .card-tix{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-card .card-sns{grid-template-columns:minmax(0,1fr)}
.p-card .card-links{justify-content:flex-start}
.p-card .card-slip{grid-template-columns:160px minmax(0,1fr);column-gap:var(--sp-24)}
.p-card .card-stub{padding-right:var(--sp-24)}
}
@media (max-width:699px){
.p-card #top{padding:var(--sp-16) var(--gut) var(--sp-32)}
.p-card .card-paper{padding:var(--sp-32) var(--sp-16) var(--sp-16)}
.p-card .card-front{grid-template-columns:minmax(0,1fr);padding:0}
.p-card .card-front>.card-band{height:28px}
.p-card .card-fl{padding:var(--sp-16) var(--sp-16) 0}
.p-card .card-fl .h1wrap{width:min(100%,264px)}
.p-card .card-fl .catch{margin:var(--sp-8) var(--sp-4) var(--sp-12)}
.p-card .card-fig{width:min(52vw,200px);justify-self:center;margin:var(--sp-16) 0}
.p-card .card-fig img{height:198px;aspect-ratio:auto}
.p-card .card-strip{padding:var(--sp-16) var(--sp-16) var(--sp-24)}
.p-card .card-row{--sz:64px;column-gap:var(--sp-12)}
.p-card .card-sm{--sz:46px;column-gap:var(--sp-8)}
.p-card .card-prog{padding:var(--sp-8) var(--sp-16)}
.p-card .card-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:var(--sp-8) var(--sp-8) 0}
.p-card .card-tab{font-size:16px;padding:0 var(--sp-8)}
.p-card .card-col{row-gap:var(--sp-24)}
.p-card .card-back{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);padding:var(--sp-32) var(--sp-16) var(--sp-16)}
.p-card .card-pf{width:min(52vw,200px);justify-self:center}
.p-card .card-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-card .card-r dt{font-size:15px}
.p-card .card-r dd{font-size:16px;line-height:24px}
.p-card .card-ev{column-gap:var(--sp-12);padding:var(--sp-12)}
.p-card .card-pm{width:72px;height:72px}
.p-card .card-cap b{font-size:20px;line-height:28px}
.p-card .card-tix{grid-template-columns:minmax(0,1fr);gap:var(--sp-8)}
.p-card .card-tk{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) var(--sp-12) var(--sp-8) var(--sp-48)}
.p-card .card-tix .card-tk>span{flex:none;font-size:14px}
.p-card .card-tix .card-tk::after{top:50%}
.p-card .card-tix b{font-size:17px}
.p-card .card-sns{padding:var(--sp-32) var(--sp-16) var(--sp-16)}
.p-card .card-gt{font-size:20px}
.p-card .card-bdgs{column-gap:var(--sp-12)}
.p-card .card-bdg{width:40px}
.p-card .card-slip{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);padding:var(--sp-32) var(--sp-16) var(--sp-16)}
.p-card .card-stub{width:120px;justify-self:center;padding:0 0 var(--sp-16);border-right:0;border-bottom:2px dashed rgba(90,58,44,.4);box-sizing:content-box}
.p-card .card-items li{font-size:17px}
.p-card .card-how{font-size:16px}
}
/* 320：紙の中の幅が足りず、ボタンの字が 2 行に割れるので、紙と枠の余白を詰める */
@media (max-width:359px){
.p-card .card-paper{padding:var(--sp-32) var(--sp-8) var(--sp-8)}
.p-card .card-front{padding:0}
.p-card .card-back,.p-card .card-sns,.p-card .card-slip{padding:var(--sp-32) var(--sp-8) var(--sp-8)}
.p-card .card-row{--sz:56px;column-gap:var(--sp-8)}
.p-card .card-sm{--sz:44px;column-gap:var(--sp-4)}
.p-card .card-prog{padding:var(--sp-8)}
.p-card .card-tix b{font-size:15px}
.p-card .card-tix .card-tk>span{font-size:13px}
.p-card .card-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-card .card-r dt{font-size:14px}
}
@media (prefers-reduced-motion:reduce){.p-card .card-op,.p-card .card-op-card,.p-card .card-op .card-st,.p-card .card-op .card-ink,.p-card .card-st[data-new].is-on,.p-card .card-st[data-new].is-on .card-ink{animation:none}.p-card .card-tab{transition:none}}
`;

// 判子（.card-st[data-new]）は、画面に入ると 1 回だけ押す。JS が動かない・reduced-motion・IntersectionObserver なしでは、押してある絵のまま
const js = `(function(){
var st=document.querySelectorAll('.card-st[data-new]');
if(!st.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
document.body.classList.add('card-js');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-on');io.unobserve(e.target);}});},{threshold:.6});
st.forEach(function(s){io.observe(s);});
})();`;

export const plan = { id: 'card', name: 'スタンプカード', scenes, css, js };
