// F10 案 7「卓上のトレー」（tray）。設計は tools/ux-10.md・tools/brief-10/tray.md。
// 物語：注文したセットが届き、真上から見たテーブルに、頼んだ物が 1 つずつ置かれていく。
// 最初の画面の構図：淡いギンガムのクロス一面に、大きな丸いトレーが 1 つ。トレーの中にコースター（ロゴ）・丸い皿（こてつ）・カップが三角に並ぶ。
// 場面の進み方：丸い器が増える（トレー → 仕切り皿 → コースター 3 枚 → 角砂糖の包み → 伝票ばさみ → 呼び鈴）。四角い紙は伝票とマットだけ。
import { phrase } from '../f4-wanko.mjs';

const scenes = {
  // オープニング：クロスの上に銀のふた。ふたが持ち上がって消えると、下からトレーが見える。クロスごと薄れて、本物の店先へ
  intro: () => `<div class="tray-op"><div class="tray-stage"><div class="tray-tray"></div></div><i class="tray-op-lid"></i></div>`,

  // 店先：丸いトレー（絵・ロゴ・カップ）→ 手前のランチョンマット（ひとこと・ボタン・行き先）
  top: (D) => {
    const T = D.top;
    return `
<div class="tray-in">
<div class="tray-stage"><div class="tray-tray">
<div class="tray-dish tray-spin">${D.img('tray-tea', { sizes: '(max-width:699px) 45vw, 296px', alt: '紅茶の卓につくこてつ', eager: true })}</div>
<div class="tray-coaster tray-spin">${T.h1}</div>
<div class="tray-saucer tray-spin">${D.deco('tray-cup', 'tray-cup', '(max-width:699px) 30vw, 150px')}</div>
</div></div>
<div class="tray-mat">
<div class="tray-say">${T.catchP}${T.ribbon}</div>
<nav class="tray-sugar" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="tray-pk" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>
</div>
</div>
`;
  },

  // こてつについて：仕切り皿（人物紹介）→ コースター 3 枚（あゆみ）→ 角砂糖の包み（ハッシュタグ）→ 伝票ばさみ（SNS のリンク）
  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('tray: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="tray-in tray-col">
<div class="tray-split">
<div class="tray-well"><span class="tray-wellpic">${D.img('profile5', { sizes: '(max-width:699px) 60vw, 300px', alt: P.frameAlt })}</span>${D.faceBtn(['profile5-wink', 'profile5-kira'])}</div>
<dl class="tray-rows">${P.rows.map((r) => `<div class="tray-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
</div>
<div class="tray-board"><ol class="tray-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="tray-ev"><span class="tray-ph tray-spin" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 96px, 136px' })}</span><p class="tray-cap">${c.html}</p></li>`).join('')}</ol></div>
<div class="tray-packs"><ul class="tray-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li><div class="tray-st"><div class="tray-sti">${t.html}</div></div></li>`).join('')}<li class="tray-fan"><div class="tray-st"><div class="tray-sti"><p>${P.fan}</p></div></div></li></ul>${D.deco('tray-cushion', 'tray-cushion', '(max-width:699px) 96px, 144px')}</div>
<div class="tray-clip"><div class="tray-slip"><div class="tray-goal"><p class="tray-gt">${P.goalT}</p><p class="tray-gn">${P.goalN}</p></div>
<ul class="tray-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div></div>
</div>`;
  },

  // お仕事のご依頼：注文のメモ（頼めること・連絡のしかた）／呼び鈴（その下に XのDMで連絡する）／実績へ
  contact: (D) => {
    const C = D.contact;
    return `
  ${C.h2}
<div class="tray-in tray-order">
<div class="tray-memo">
<i class="tray-pencil" aria-hidden="true"></i>${phrase(`<ul class="tray-items">${C.items.map((t) => `<li><i class="tray-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="tray-how">${C.how}</p>`)}
${D.deco('tray-cup2', 'tray-cup', '(max-width:699px) 96px, 160px')}
</div>
<div class="tray-bellbox">
<div class="tray-bell tray-spin" aria-hidden="true"><i></i></div>${D.deco('tray-sign', 'p-sign', '112px')}
<p class="tray-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="tray-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>`;
  },
};

const zig = (h, n, d) => {
  const st = h / n, r = [], l = [];
  for (let i = 0; i < n; i++) {
    r.push(`100% ${(i + .5) * st}px`, `calc(100% - ${d}px) ${(i + 1) * st}px`);
    l.push(`0 ${(n - i - .5) * st}px`, `${d}px ${(n - i - 1) * st}px`);
  }
  return `polygon(${d}px 0,calc(100% - ${d}px) 0,${r.join(',')},${l.join(',')})`;
};
const css = `
/* ===== 卓（ギンガムのクロス）はどの場面も同じ。器は白い丸、トレーは木の丸、影は右下 ===== */
.p-tray #top,.p-tray #profile,.p-tray #contact,.p-tray .tray-op{--d:min(560px,86vw);background-color:#fff8ef;background-image:linear-gradient(90deg,color-mix(in srgb,var(--strawberry) 8%,transparent) 50%,transparent 50%),linear-gradient(color-mix(in srgb,var(--strawberry) 8%,transparent) 50%,transparent 50%);background-size:48px 48px}
.p-tray .tray-in{box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-tray .tray-stage{position:relative;width:var(--d);height:calc(var(--d) - var(--sp-32));margin:0 auto}
.p-tray .tray-tray{position:absolute;left:0;top:0;width:100%;aspect-ratio:1;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:repeating-radial-gradient(circle at 50% 50%,transparent 0 9px,rgba(90,58,44,.05) 9px 18px),radial-gradient(circle at 50% 50%,var(--wood-a),var(--wood-b));box-shadow:inset 0 0 0 12px rgba(255,255,255,.3),10px 12px 0 rgba(90,58,44,.22)}
.p-tray .tray-tray::before{content:"";position:absolute;inset:5%;border:3px solid var(--wood-l);border-radius:50%;pointer-events:none}
.p-tray .tray-dish,.p-tray .tray-coaster,.p-tray .tray-saucer{position:absolute;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;box-shadow:5px 7px 0 rgba(90,58,44,.25)}
.p-tray .tray-dish::before,.p-tray .tray-coaster::before,.p-tray .tray-saucer::before{content:"";position:absolute;inset:7%;border:2px solid rgba(90,58,44,.28);border-radius:50%;pointer-events:none}
.p-tray .tray-spin{transition:rotate .35s var(--spring)}
@media (hover:hover){.p-tray .tray-spin:hover{rotate:6deg}}

/* ===== オープニング：銀のふたが上がり、トレーが見える。クロスごと薄れて、本物の店先へ（0.5 秒 → 1.2 秒 → 1.95 秒。2.3 秒で #intro が去る） ===== */
.p-tray #intro{background:none;animation:tray-out 60ms linear 2.3s both}
.p-tray .tray-op{position:absolute;inset:0;overflow:hidden;animation:tray-fade 450ms linear 1.5s both}
.p-tray .tray-op .tray-stage{position:absolute;left:50%;top:calc(63px + var(--sp-24));margin:0;translate:-50% 0}
.p-tray .tray-op-lid{position:absolute;left:50%;top:calc(63px + var(--sp-24) + var(--d) * .04);width:calc(var(--d) * .92);aspect-ratio:1;box-sizing:border-box;translate:-50% 0;border:3px solid var(--cocoa);border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0 5%,#eef1f3 16%,#c3ccd2 58%,#8f9aa3 100%);box-shadow:inset 0 0 0 10px rgba(255,255,255,.35),12px 16px 0 rgba(90,58,44,.28);animation:tray-lift 700ms cubic-bezier(.3,.1,.2,1) .5s both}
.p-tray .tray-op-lid::after{content:"";position:absolute;left:50%;top:50%;width:14%;aspect-ratio:1;translate:-50% -50%;border:3px solid var(--cocoa);border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0 12%,#cfd6db 50%,#8f9aa3 100%);box-shadow:3px 4px 0 rgba(90,58,44,.3)}
@keyframes tray-lift{from{scale:1;opacity:1}to{scale:1.25;opacity:0}}
@keyframes tray-fade{from{opacity:1}to{opacity:0}}
@keyframes tray-out{from{opacity:1}to{opacity:0}}

/* ===== 店先：丸いトレーに 3 つが三角に並び、手前にランチョンマット ===== */
.p-tray #top{padding:var(--sp-24) var(--gut) var(--sp-32)}
.p-tray .tray-dish{left:8%;top:16%;width:50%;aspect-ratio:1}
.p-tray .tray-dish img{position:absolute;left:2%;bottom:7%;z-index:1;display:block;width:96%;height:auto;pointer-events:none}
.p-tray .tray-coaster{right:3%;top:24%;width:50%;aspect-ratio:1;display:grid;place-items:center}
.p-tray .tray-coaster .h1wrap{position:relative;max-width:none;width:72%;padding:0;margin:0}
.p-tray .tray-coaster .h1-logo img{display:block;width:100%;height:auto}
.p-tray .tray-saucer{left:24%;bottom:9%;width:26%;aspect-ratio:1;display:grid;place-items:center}
.p-tray .tray-saucer .tray-cup{position:relative;z-index:1;display:block;width:76%;pointer-events:none}
.p-tray .tray-saucer .tray-cup img{display:block;width:100%;height:auto}
.p-tray .tray-mat{position:relative;z-index:2;box-sizing:border-box;padding:var(--sp-24) var(--sp-32);background:#fde7ea;border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-tray .tray-mat::before{content:"";position:absolute;inset:6px;border:2px dashed rgba(90,58,44,.3);border-radius:calc(var(--r-l) - 6px);pointer-events:none}
.p-tray .tray-say{position:relative;display:flex;align-items:center;justify-content:center;column-gap:var(--sp-32)}
.p-tray .tray-say .catch{max-width:none;margin:0;text-align:left}
.p-tray .tray-say .ribbon{flex:none;margin:0}
.p-tray .tray-sugar{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-8) var(--sp-12);margin-top:var(--sp-16);padding-top:var(--sp-16);border-top:2px dashed rgba(90,58,44,.3)}
/* 砂糖の包み：小さな角丸の札。両端に折り目 */
.p-tray .tray-pk{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-24);background:#fffdf8;border:2px solid var(--cocoa);border-radius:10px;color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);box-shadow:var(--shs-rest) rgba(90,58,44,.3);transition:background-color .2s var(--out)}
.p-tray .tray-pk::before,.p-tray .tray-pk::after{content:"";position:absolute;top:6px;bottom:6px;width:0;border-left:2px dotted rgba(90,58,44,.4)}
.p-tray .tray-pk::before{left:8px}
.p-tray .tray-pk::after{right:8px}
.p-tray .tray-pk:is(:hover,:focus-visible){background-color:#ffe9ee}
.p-tray .tray-pk:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}

/* ===== こてつについて：段ごとに主役の器が 1 つ ===== */
.p-tray #profile{padding:var(--sp-48) var(--gut) var(--sp-64)}
.p-tray #profile .hd{margin-bottom:var(--sp-32)}
.p-tray .tray-col{display:flex;flex-direction:column;row-gap:var(--sp-32)}
/* 仕切り皿：左の丸い仕切りにこてつ、右の広い面にプロフィール */
.p-tray .tray-split{display:grid;grid-template-columns:300px minmax(0,1fr);column-gap:var(--sp-48);align-items:center;box-sizing:border-box;padding:var(--sp-24) var(--sp-96) var(--sp-24) var(--sp-24);background:#fffdf8;border:3px solid var(--cocoa);border-radius:999px;box-shadow:inset 0 0 0 8px #fffdf8,inset 0 0 0 10px rgba(90,58,44,.25),8px 10px 0 rgba(90,58,44,.22)}
.p-tray .tray-well{position:relative;width:300px;aspect-ratio:1;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fde7ea;box-shadow:inset 5px 6px 0 rgba(90,58,44,.16)}
.p-tray .tray-wellpic{position:absolute;left:8%;top:8%;width:84%}
.p-tray .tray-wellpic img{display:block;width:100%;height:auto;aspect-ratio:600/755;object-fit:cover;object-position:50% 0}
.p-tray .tray-well .x5-face{border-radius:50%}
.p-tray .tray-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-tray .tray-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-tray .tray-r:last-child{border-bottom:0}
.p-tray .tray-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-tray .tray-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-tray .tray-r .lk{min-height:44px}
/* コースター 3 枚：木の盆に 1 列 */
.p-tray .tray-board{box-sizing:border-box;padding:var(--sp-24) var(--sp-48);background:repeating-linear-gradient(90deg,var(--wood-a) 0 28px,var(--wood-b) 28px 56px);border:3px solid var(--cocoa);border-radius:999px;box-shadow:inset 0 0 0 8px rgba(255,255,255,.3),8px 10px 0 rgba(90,58,44,.22)}
.p-tray .tray-tl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-32);align-items:start}
.p-tray .tray-ev{display:flex;flex-direction:column;align-items:center;row-gap:var(--sp-8);text-align:center}
.p-tray .tray-ph{position:relative;display:block;width:136px;aspect-ratio:1;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;box-shadow:5px 7px 0 rgba(90,58,44,.25)}
.p-tray .tray-ph::after{content:"";position:absolute;inset:6%;border:2px solid rgba(90,58,44,.28);border-radius:50%;pointer-events:none}
.p-tray .tray-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-tray .tray-ev:nth-child(1) .tray-ph img{object-position:50% 80%}
.p-tray .tray-cap{margin:0}
.p-tray .tray-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-tray .tray-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
/* 角砂糖の包み：ハッシュタグ。細長い包み紙。両端はギザギザ、ストライプや水玉の柄、少しずつ角度を変えて置く */
.p-tray .tray-packs{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-16);align-items:center}
.p-tray .tray-tags{--zo:${zig(72, 6, 6)};--zi:${zig(68, 6, 5)};list-style:none;margin:0;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-24) var(--sp-12)}
.p-tray .tray-tags li{flex:0 0 calc(25% - 9px);filter:drop-shadow(4px 5px 0 rgba(90,58,44,.25))}
.p-tray .tray-st{position:relative;box-sizing:border-box;height:72px;background:var(--cocoa);clip-path:var(--zo)}
.p-tray .tray-sti{position:absolute;inset:2px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 var(--sp-16);clip-path:var(--zi);background-color:var(--bg);background-image:linear-gradient(rgba(90,58,44,.3),rgba(90,58,44,.3)),linear-gradient(rgba(90,58,44,.3),rgba(90,58,44,.3)),var(--pat);background-position:11px 0,right 11px top 0,0 0;background-size:2px 100%,2px 100%,var(--sz,auto);background-repeat:no-repeat,no-repeat,repeat}
.p-tray .tray-tags li:nth-child(1){--bg:#fffdf8;--pat:repeating-linear-gradient(-45deg,#fffdf8 0 8px,#ffe0e6 8px 16px);rotate:-3deg}
.p-tray .tray-tags li:nth-child(2){--bg:#fffdf8;--pat:repeating-linear-gradient(90deg,#fffdf8 0 9px,#d9f0e4 9px 18px);rotate:2deg;translate:0 8px}
.p-tray .tray-tags li:nth-child(3){--bg:#fffdf8;--pat:radial-gradient(circle,#f4b9c4 2px,transparent 2.5px);--sz:14px 14px;rotate:-1.5deg}
.p-tray .tray-tags li:nth-child(4){--bg:#fffdf8;--pat:repeating-linear-gradient(45deg,#fffdf8 0 8px,#dcebfa 8px 16px);rotate:3deg;translate:0 6px}
.p-tray .tray-tags li:nth-child(5){--bg:#fffdf8;--pat:repeating-linear-gradient(90deg,#fffdf8 0 9px,#fff0bf 9px 18px);rotate:2.5deg;translate:0 4px}
.p-tray .tray-tags li:nth-child(6){--bg:#fffdf8;--pat:radial-gradient(circle,#9fd3b8 2px,transparent 2.5px);--sz:14px 14px;rotate:-2.5deg}
.p-tray .tray-tags li:nth-child(7){--bg:#fffdf8;--pat:repeating-linear-gradient(-45deg,#fffdf8 0 8px,#e8e0f6 8px 16px);rotate:1.5deg;translate:0 -4px}
.p-tray .tray-tags .tray-fan{--bg:var(--cocoa);--pat:linear-gradient(transparent,transparent);rotate:-2deg}
.p-tray .tray-tags b{display:block;font:400 16px/24px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-tray .tray-tags b span{font:inherit;color:inherit;white-space:nowrap}
.p-tray .tray-sti>span{display:block;font:500 15px/20px var(--f-body);color:var(--cocoa)}
.p-tray .tray-fan p{margin:0;font:400 17px/24px var(--f-pop);color:#ffd9de}
.p-tray .tray-cushion{position:relative;display:block;width:128px;pointer-events:none}
.p-tray .tray-cushion img{display:block;width:100%;height:auto}
/* 伝票ばさみ：目標と SNS のリンク（リンクの一覧はページの中でここだけ）。板は少し傾き、上に大きな銀のクリップ */
.p-tray .tray-clip{position:relative;box-sizing:border-box;margin-top:var(--sp-24);padding:var(--sp-24);rotate:-.6deg;background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:inset 0 0 0 4px rgba(255,255,255,.4),8px 10px 0 rgba(90,58,44,.22)}
.p-tray .tray-clip::before{content:"";position:absolute;left:50%;top:-52px;width:84px;height:44px;translate:-50% 0;box-sizing:border-box;border:5px solid #8f9aa3;border-bottom:0;border-radius:42px 42px 0 0;box-shadow:0 0 0 3px var(--cocoa)}
.p-tray .tray-clip::after{content:"";position:absolute;left:50%;top:-30px;width:200px;height:56px;translate:-50% 0;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:12px 12px 16px 16px;background:radial-gradient(circle at 18% 50%,var(--cocoa) 0 3px,transparent 3.5px),radial-gradient(circle at 82% 50%,var(--cocoa) 0 3px,transparent 3.5px),linear-gradient(#f4f6f7,#b7c0c6 62%,#8f9aa3);box-shadow:4px 5px 0 rgba(90,58,44,.28)}
.p-tray .tray-slip{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;box-sizing:border-box;margin-top:var(--sp-24);padding:var(--sp-32) var(--sp-32) var(--sp-24) var(--sp-64);rotate:.9deg;background-color:#fffdf8;background-image:linear-gradient(90deg,transparent 52px,rgba(226,86,108,.4) 52px 54px,transparent 54px),repeating-linear-gradient(transparent 0 31px,rgba(226,86,108,.18) 31px 32px);border:2px solid var(--cocoa);border-radius:6px;box-shadow:3px 4px 0 rgba(90,58,44,.25)}
.p-tray .tray-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-tray .tray-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-tray .tray-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}

/* ===== お仕事のご依頼：注文のメモ ＋ 呼び鈴（卓の幅いっぱいに。メモの角にカップ、上に鉛筆） ===== */
.p-tray #contact{padding:var(--sp-48) var(--gut) var(--sp-64)}
.p-tray .tray-order{display:grid;grid-template-columns:minmax(0,660px) auto;justify-content:center;column-gap:var(--sp-96);align-items:center}
.p-tray .tray-memo{position:relative;box-sizing:border-box;padding:var(--sp-32) var(--sp-48);background-color:#fffdf8;background-image:linear-gradient(90deg,transparent 44px,rgba(226,86,108,.35) 44px 46px,transparent 46px),repeating-linear-gradient(transparent 0 39px,rgba(226,86,108,.18) 39px 40px);border:2px solid var(--cocoa);border-radius:6px;box-shadow:var(--sh-rest) rgba(90,58,44,.3);rotate:-1.5deg}
.p-tray .tray-items{list-style:none;margin:0;padding:0 0 0 var(--sp-24);display:grid;row-gap:0}
.p-tray .tray-items li{display:flex;align-items:center;column-gap:var(--sp-12);min-height:60px;font:400 26px/40px var(--f-pop);color:var(--cocoa)}
.p-tray .tray-ok{flex:none;display:block;width:28px;height:28px;color:var(--strawberry);rotate:-12deg}
.p-tray .tray-ok svg{display:block;width:100%;height:100%}
.p-tray .tray-how{margin:var(--sp-16) 0 0 var(--sp-24);font:500 18px/40px var(--f-body);color:var(--cocoa)}
.p-tray .tray-pencil{position:absolute;right:36px;top:-14px;width:150px;height:16px;rotate:-8deg;box-sizing:border-box;border:2px solid var(--cocoa);border-left:0;background:linear-gradient(#f6c453 0 50%,#e0a62e 50%);clip-path:polygon(0 0,86% 0,100% 50%,86% 100%,0 100%)}
.p-tray .tray-memo .tray-cup2{position:absolute;right:-56px;bottom:-48px;display:block;width:160px;pointer-events:none}
.p-tray .tray-memo .tray-cup2 img{display:block;width:100%;height:auto}
.p-tray .tray-bellbox{display:grid;grid-template-columns:280px 150px;column-gap:var(--sp-16);justify-content:center;align-items:center;justify-items:center}
.p-tray .tray-bell{position:relative;width:280px;aspect-ratio:1;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:radial-gradient(circle,#f4f1ea 0 62%,#d9d3c6 62% 100%);box-shadow:inset 0 0 0 10px rgba(255,255,255,.5),10px 12px 0 rgba(90,58,44,.25)}
.p-tray .tray-bell::before{content:"";position:absolute;inset:18%;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0 6%,#eef1f3 18%,#c3ccd2 60%,#8f9aa3 100%)}
.p-tray .tray-bell i{position:absolute;left:50%;top:50%;width:20%;aspect-ratio:1;translate:-50% -50%;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0 14%,#cfd6db 55%,#8f9aa3 100%)}
.p-tray .tray-sign{position:relative;display:block;width:150px;pointer-events:none}
.p-tray .tray-sign img{display:block;width:100%;height:auto}
.p-tray .tray-act,.p-tray .tray-sub{grid-column:1/-1;margin:0}
.p-tray .tray-act{margin-top:var(--sp-16)}
.p-tray .tray-sub{margin-top:var(--sp-4)}

/* ===== 遊び：丸い皿とコースターは、画面に入るとき 1 回だけ少し回って止まる ===== */
@media (prefers-reduced-motion:no-preference){
.p-tray.tray-io .tray-spin:not(.tray-on){rotate:-8deg}
}

@media (max-width:1099px){
.p-tray .tray-split{grid-template-columns:240px minmax(0,1fr);column-gap:var(--sp-24);padding:var(--sp-24) var(--sp-48) var(--sp-24) var(--sp-24)}
.p-tray .tray-well{width:240px}
.p-tray .tray-r{grid-template-columns:7em minmax(0,1fr)}
.p-tray .tray-board{padding:var(--sp-24)}
.p-tray .tray-tl{column-gap:var(--sp-16)}
.p-tray .tray-ph{width:112px}
.p-tray .tray-tags li{flex-basis:calc(50% - 6px)}
.p-tray .tray-order{grid-template-columns:minmax(0,640px);row-gap:var(--sp-64);justify-items:center}
.p-tray .tray-memo{width:100%}
.p-tray .tray-slip{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.p-tray .tray-links{justify-content:flex-start}
.p-tray .tray-say{flex-direction:column;row-gap:var(--sp-16)}
.p-tray .tray-say .catch{text-align:center}
}
@media (max-width:699px){
.p-tray #top{padding:var(--sp-16) var(--gut) var(--sp-32)}
.p-tray .tray-dish{left:4%;top:12%;width:52%}
.p-tray .tray-coaster{right:2%;top:32%;width:50%}
.p-tray .tray-saucer{left:18%;bottom:11%;width:28%}
.p-tray .tray-mat{padding:var(--sp-16)}
.p-tray .tray-sugar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.p-tray .tray-pk{padding:0 var(--sp-16);font-size:16px}
.p-tray #profile,.p-tray #contact{padding-top:var(--sp-32);padding-bottom:var(--sp-48)}
.p-tray .tray-col{row-gap:var(--sp-24)}
.p-tray .tray-split{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);justify-items:center;padding:var(--sp-24) var(--sp-16);border-radius:var(--r-l)}
.p-tray .tray-well{width:min(64vw,240px)}
.p-tray .tray-rows{width:100%}
.p-tray .tray-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-tray .tray-r dt{font-size:15px}
.p-tray .tray-r dd{font-size:16px;line-height:24px}
.p-tray .tray-board{padding:var(--sp-16) var(--sp-12);border-radius:var(--r-l)}
.p-tray .tray-tl{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.p-tray .tray-ev{flex-direction:row;column-gap:var(--sp-12);text-align:left}
.p-tray .tray-ph{flex:none;width:80px}
.p-tray .tray-cap{flex:1}
.p-tray .tray-cap b{font-size:20px;line-height:28px}
.p-tray .tray-packs{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-8)}
.p-tray .tray-tags{--zo:${zig(60, 5, 5)};--zi:${zig(56, 5, 4)};gap:var(--sp-16)}
.p-tray .tray-tags li{flex-basis:100%}
.p-tray .tray-tags li:nth-child(odd){rotate:-1.2deg;translate:0 0}
.p-tray .tray-tags li:nth-child(even){rotate:1.2deg;translate:0 0}
.p-tray .tray-st{height:60px}
.p-tray .tray-sti{flex-direction:row;align-items:center;justify-content:space-between;column-gap:var(--sp-8);padding:0 var(--sp-24)}
.p-tray .tray-tags b{font-size:17px}
.p-tray .tray-sti>span{flex:none;font-size:14px}
.p-tray .tray-fan p{font-size:16px;line-height:20px}
.p-tray .tray-cushion{justify-self:end;width:96px}
.p-tray .tray-clip{margin-top:var(--sp-48);padding:var(--sp-24) var(--sp-8) var(--sp-12)}
.p-tray .tray-slip{padding:var(--sp-24) var(--sp-16) var(--sp-16) var(--sp-32);background-image:linear-gradient(90deg,transparent 22px,rgba(226,86,108,.4) 22px 24px,transparent 24px),repeating-linear-gradient(transparent 0 31px,rgba(226,86,108,.18) 31px 32px)}
.p-tray .tray-bellbox{grid-template-columns:180px 104px}
.p-tray .tray-bell{width:180px}
.p-tray .tray-sign{width:104px}
.p-tray .tray-memo .tray-cup2{left:auto;right:-8px;bottom:-62px;width:88px}
.p-tray .tray-pencil{right:16px;width:110px}
.p-tray .tray-gt{font-size:20px}
.p-tray .tray-memo{padding:var(--sp-24) var(--sp-16);background-image:linear-gradient(90deg,transparent 26px,rgba(226,86,108,.35) 26px 28px,transparent 28px),repeating-linear-gradient(transparent 0 31px,rgba(226,86,108,.18) 31px 32px)}
.p-tray .tray-items{padding-left:var(--sp-16)}
.p-tray .tray-items li{font-size:18px;line-height:28px;min-height:44px}
.p-tray .tray-ok{width:22px;height:22px}
.p-tray .tray-how{margin-left:var(--sp-16);font-size:16px;line-height:32px}
}
/* 320：紙の中の幅が足りず、字が 2 行に割れないよう、枠の余白を詰める */
@media (max-width:359px){
.p-tray .tray-tags b{font-size:15px}
.p-tray .tray-sti>span{font-size:13px}
.p-tray .tray-mat{padding:var(--sp-12) var(--sp-8)}
.p-tray .tray-memo{padding:var(--sp-12) var(--sp-8)}
.p-tray .tray-slip{padding:var(--sp-12) var(--sp-8) var(--sp-12) var(--sp-32)}
.p-tray .tray-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-tray .tray-r dt{font-size:14px}
.p-tray .tray-bellbox{grid-template-columns:160px 96px}
.p-tray .tray-bell{width:160px}
.p-tray .tray-sign{width:96px}
}
@media (prefers-reduced-motion:reduce){.p-tray .tray-op,.p-tray .tray-op-lid{animation:none}.p-tray .tray-spin,.p-tray .tray-pk{transition:none}}
`;

// 画面に入った丸い器を 1 回だけ回す（JS が動かないと、回さず止まった絵のまま）
const js = `(function(){
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('tray-on');io.unobserve(e.target);}});},{threshold:.2});
document.body.classList.add('tray-io');
[].forEach.call(document.querySelectorAll('.tray-spin'),function(el){io.observe(el);});
})();`;

export const plan = { id: 'tray', name: '卓上のトレー', scenes, css, js };
