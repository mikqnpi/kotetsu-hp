// F10 案 5「スクラップ帳」（scrap）。設計は tools/ux-10.md、ブリーフは tools/brief-10/scrap.md。
// 物語：こてつのスクラップ帳をめくり、テープで貼った写真とシールだらけのページを見せてもらう。
// 最初の画面の構図：クラフト紙の 1 ページ。中央やや左に斜めのポラロイド 1 枚（主役）、右にラベルの紙（ロゴ）、余白の端にシール。
// 場面の進み方：貼り方が変わる。ポラロイド（店先）→ 迷子札 → 半券 3 枚 → シール台紙 → ふせん（こてつについて）→ 封筒（ご依頼）。左端にリングの穴。
import { phrase } from '../f4-wanko.mjs';

const tape = (c) => `<i class="scrap-tape scrap-tape-${c}" aria-hidden="true"></i>`;

// ポラロイド（オープニングと店先で同じ物を使い、同じ位置・同じ大きさにする）。ひとことは同じ文字列を渡す
const polaroid = (D, { eager, catchHtml, alt }) => `<figure class="scrap-pol">${tape('a')}${tape('b')}<div class="scrap-photo">${D.img('scrap-photo', { sizes: '(max-width:699px) 76vw, 408px', alt, eager })}</div>${catchHtml}</figure>`;

const scenes = {
  // オープニング：白いポラロイドが上から置かれ → 絵が白から浮かび上がり → テープが 2 本貼られる。そのまま店先になる
  intro: (D) => `<div class="scrap-op"></div><div class="scrap-grid scrap-op-in">${polaroid(D, { eager: false, alt: '', catchHtml: D.top.catchP.replace('class="catch"', 'class="catch scrap-ghost"') })}</div>`,

  // 店先：ポラロイド（主役）→ ラベルの紙（ロゴ・Xでフォローする）→ インデックスシール（行き先）
  top: (D) => {
    const T = D.top;
    return `
<div class="scrap-in">
<div class="scrap-grid">
${polaroid(D, { eager: true, alt: 'カフェの制服で迎えるこてつ', catchHtml: T.catchP })}
<div class="scrap-side">
<div class="scrap-label">${tape('c')}${tape('d')}${T.h1}${T.ribbon}</div>
<nav class="scrap-idx" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="scrap-go" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>
</div>
</div>
${D.deco('scrap-s1', 'scrap-irasshai', '112px')}${D.deco('scrap-s2', 'st-okaeri', '96px')}${D.deco('scrap-s3', 'o-bone', '80px')}
</div>
`;
  },

  // こてつについて：迷子札（人物紹介）→ 半券 3 枚（あゆみ）→ シール台紙（ハッシュタグ）→ ふせん（SNS のリンク）
  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('scrap: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="scrap-in scrap-col">
<div class="scrap-tag"><span class="scrap-hole" aria-hidden="true"></span>
<div class="scrap-cut"><figure class="scrap-face">${D.img('profile5', { sizes: '(max-width:699px) 160px, 220px', alt: P.frameAlt })}</figure>${D.faceBtn(['profile5-wink', 'profile5-kira'])}</div>
<dl class="scrap-rows">${P.rows.map((r) => `<div class="scrap-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
</div>
<ol class="scrap-stubs" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="scrap-stub"><b class="scrap-when">${c.when}</b><p class="scrap-what"><span>${c.what}</span><span class="scrap-ph" aria-hidden="true">${D.img(pics[i], { sizes: '56px' })}</span></p></li>`).join('')}</ol>
<div class="scrap-sheetwrap"><ul class="scrap-sheet" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="scrap-fan"><p>${P.fan}</p></li></ul>${D.anim('scrap-pen', 'scrap-pen', '96px')}</div>
<div class="scrap-note">${tape('e')}<div class="scrap-goal"><p class="scrap-gt">${P.goalT}</p><p class="scrap-gn">${P.goalN}</p></div>
<ul class="scrap-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>`;
  },

  // お仕事のご依頼：封筒（ふたが開いている）から便せんが半分出ている。便せんに 頼めること → 連絡のしかた → XのDMで連絡する → 実績へ
  contact: (D) => {
    const C = D.contact;
    return `
${C.h2}
<div class="scrap-in">
<div class="scrap-env">
<div class="scrap-letter">${phrase(`<ul class="scrap-items">${C.items.map((t) => `<li><i class="scrap-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="scrap-how">${C.how}</p>`)}
<p class="scrap-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="scrap-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
<div class="scrap-front" aria-hidden="true">${D.deco('scrap-stamp', 'scrap-tasukaru', '88px')}</div>
</div>
</div>`;
  },
};

const css = `
/* ===== 台紙：クラフト紙（--latte＋--fib）。左の端にリングの穴がずっと続く ===== */
.p-scrap #top,.p-scrap #profile,.p-scrap #contact,.p-scrap .scrap-op{position:relative;background-color:var(--latte);background-image:var(--fib)}
.p-scrap #top::before,.p-scrap #profile::before,.p-scrap #contact::before,.p-scrap .scrap-op::before{content:"";position:absolute;left:var(--sp-16);top:0;bottom:0;width:24px;pointer-events:none;background:radial-gradient(circle at 50% 50%,#4a3226 0 6px,rgba(90,58,44,.35) 7px 8px,rgba(255,255,255,.55) 9px 10px,transparent 11px) 0 0/24px 64px repeat-y}
.p-scrap .scrap-in{position:relative;box-sizing:border-box;max-width:var(--ax);margin:0 auto}

/* ===== 小物：マスキングテープ（半透明の帯。少し斜め）、白い紙、シール ===== */
.p-scrap .scrap-tape{position:absolute;z-index:3;display:block;width:88px;height:28px;pointer-events:none;clip-path:polygon(0 0,4% 20%,0 40%,4% 60%,0 80%,0 100%,100% 100%,96% 80%,100% 60%,96% 40%,100% 20%,100% 0)}
.p-scrap .scrap-tape-a,.p-scrap .scrap-tape-c,.p-scrap .scrap-tape-e{background:rgba(216,68,91,.5)}
.p-scrap .scrap-tape-b,.p-scrap .scrap-tape-d{background:rgba(255,238,184,.8)}
.p-scrap .scrap-tape-a{left:-24px;top:-8px;rotate:-38deg}
.p-scrap .scrap-tape-b{right:-24px;top:-8px;rotate:38deg}
.p-scrap .scrap-tape-c{left:-20px;top:-6px;rotate:-36deg}
.p-scrap .scrap-tape-d{right:-20px;top:-6px;rotate:36deg}
.p-scrap .scrap-tape-e{left:50%;top:-14px;margin-left:-44px;rotate:-3deg}
.p-scrap :is(.scrap-s1,.scrap-s2,.scrap-s3,.scrap-pen,.scrap-stamp) img{display:block;width:100%;height:auto;filter:drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(2px 4px 3px rgba(90,58,44,.35))}
.p-scrap .scrap-s1,.p-scrap .scrap-s2,.p-scrap .scrap-s3,.p-scrap .scrap-pen,.p-scrap .scrap-stamp{position:absolute;display:block;pointer-events:none}

/* ===== オープニング：ポラロイドが置かれ（0.4 秒）→ 絵が浮かび（0.8 秒）→ テープが 2 本（各 0.2 秒）。店先と同じ位置・同じ大きさ ===== */
.p-scrap #intro{background:none;animation:scrap-out 60ms linear 2.3s both}
.p-scrap .scrap-op{position:absolute;inset:0;overflow:hidden;animation:scrap-cover 400ms linear 1700ms both}
.p-scrap .scrap-op-in{position:absolute;left:var(--gut);right:var(--gut);top:0;box-sizing:border-box;max-width:var(--ax);margin:0 auto;padding-top:calc(var(--hd) + var(--sp-48));animation:scrap-copy 150ms linear 2100ms both}
.p-scrap .scrap-op-in .scrap-pol{animation:scrap-drop 400ms var(--out) both}
.p-scrap .scrap-op-in .scrap-photo img{animation:scrap-rise 800ms linear 400ms both}
.p-scrap .scrap-op-in .scrap-tape-a{animation:scrap-tape 200ms var(--out) 1200ms both}
.p-scrap .scrap-op-in .scrap-tape-b{animation:scrap-tape 200ms var(--out) 1400ms both}
.p-scrap .scrap-op-in .scrap-ghost{animation:scrap-rise 800ms linear 400ms both}
@keyframes scrap-drop{from{translate:0 -90vh}to{translate:0 0}}
@keyframes scrap-cover{from{opacity:1}to{opacity:0}}
@keyframes scrap-copy{from{opacity:1}to{opacity:0}}
@keyframes scrap-rise{from{opacity:0}to{opacity:1}}
@keyframes scrap-tape{from{opacity:0;scale:1.5}to{opacity:1;scale:1}}
@keyframes scrap-out{from{opacity:1}to{opacity:0}}

/* ===== 店先：斜めのポラロイド（主役）。右にラベルの紙とインデックスシール ===== */
.p-scrap #top{padding:var(--sp-48) var(--gut) var(--sp-64)}
.p-scrap .scrap-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);column-gap:var(--sp-48);align-items:start}
.p-scrap .scrap-pol{position:relative;box-sizing:border-box;width:min(100%,440px);margin:var(--sp-24) 0 0;justify-self:center;padding:var(--sp-16) var(--sp-16) 0;background:#fff;border-radius:4px;box-shadow:var(--sh-rest) rgba(90,58,44,.3);rotate:-3deg}
.p-scrap .scrap-photo{background:#fff}
.p-scrap .scrap-photo img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;object-position:50% 12%}
.p-scrap .scrap-pol .scrap-ghost{word-break:keep-all}
.p-scrap .scrap-pol .catch{max-width:none;margin:0;padding:var(--sp-16) var(--sp-8) var(--sp-24);text-align:center}
.p-scrap .scrap-side{display:flex;flex-direction:column;row-gap:var(--sp-32);padding-top:var(--sp-24);padding-bottom:var(--sp-48)}
.p-scrap .scrap-label{position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;padding:var(--sp-32) var(--sp-32) var(--sp-24);background-color:#fffdf8;background-image:var(--fib);border-radius:4px;box-shadow:var(--sh-rest) rgba(90,58,44,.3);rotate:1deg}
.p-scrap .scrap-label .h1wrap{max-width:none;width:min(100%,360px);padding:0;margin:0 auto var(--sp-16)}
.p-scrap .scrap-label .h1-logo img{width:100%}
.p-scrap .scrap-label .ribbon{margin:0 auto}
.p-scrap .scrap-idx{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-12)}
.p-scrap .scrap-go{display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:48px;padding:0 var(--sp-16);border-radius:var(--r-m);color:var(--cocoa);text-decoration:none;font:500 17px/24px var(--f-head);background:#ffd6dc;box-shadow:2px 3px 0 rgba(90,58,44,.25);transition:rotate .2s var(--out),translate .2s var(--out),box-shadow .2s var(--out)}
.p-scrap .scrap-go:nth-child(5n+2){background:#d9f0e6}
.p-scrap .scrap-go:nth-child(5n+3){background:#fff0b8}
.p-scrap .scrap-go:nth-child(5n+4){background:#d6e8fa}
.p-scrap .scrap-go:nth-child(5n){background:#e8dcf7}
.p-scrap .scrap-go:nth-child(odd){rotate:-1deg}
.p-scrap .scrap-go:nth-child(even){rotate:1deg}
.p-scrap .scrap-go:is(:hover,:focus-visible){rotate:3deg;translate:2px -3px;box-shadow:4px 7px 0 rgba(90,58,44,.2)}
.p-scrap .scrap-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.p-scrap .scrap-s1{right:var(--sp-8);bottom:-56px;width:104px;rotate:8deg}
.p-scrap .scrap-s2{left:max(-72px,calc(var(--sp-48) - var(--gut)));top:-36px;width:88px;rotate:-10deg}
.p-scrap .scrap-s3{left:var(--sp-8);bottom:-52px;width:72px;rotate:14deg}

/* ===== こてつについて：迷子札 → 半券 → シール台紙 → ふせん ===== */
.p-scrap #profile{padding-inline:var(--gut)}
.p-scrap #profile .hd{margin-bottom:var(--sp-32)}
.p-scrap .scrap-col{display:flex;flex-direction:column;row-gap:var(--sp-32)}
.p-scrap .scrap-tag{position:relative;box-sizing:border-box;display:grid;grid-template-columns:220px minmax(0,1fr);column-gap:var(--sp-48);align-items:center;padding:var(--sp-24) var(--sp-32) var(--sp-24) var(--sp-96);background-color:#fffdf8;background-image:var(--fib);border-radius:56px 12px 12px 56px;box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-scrap .scrap-hole{position:absolute;left:var(--sp-32);top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:var(--latte);box-shadow:inset 2px 2px 3px rgba(90,58,44,.45)}
.p-scrap .scrap-hole::before{content:"";position:absolute;right:12px;top:10px;width:56px;height:4px;border-radius:2px;background:#c08a5a;rotate:-10deg;transform-origin:100% 50%}
.p-scrap .scrap-cut{position:relative;box-sizing:border-box;width:220px;height:220px;overflow:hidden;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 2px var(--cocoa),3px 5px 0 2px rgba(90,58,44,.25)}
.p-scrap .scrap-face{margin:0}
.p-scrap .scrap-face img{display:block;width:100%;height:auto;aspect-ratio:600/755;object-fit:cover;object-position:50% 0}
.p-scrap .scrap-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-scrap .scrap-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-scrap .scrap-r:last-child{border-bottom:0}
.p-scrap .scrap-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-scrap .scrap-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-scrap .scrap-r .lk{min-height:44px}
/* 半券：ミシン目の左に年月、右に出来事と小さな絵 */
.p-scrap .scrap-stubs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-24)}
.p-scrap .scrap-stub{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:stretch;box-sizing:border-box;background:#fffdf8;border-radius:8px;box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.p-scrap .scrap-stub:nth-child(1){rotate:-1deg}
.p-scrap .scrap-stub:nth-child(2){rotate:.8deg}
.p-scrap .scrap-stub:nth-child(3){rotate:-.6deg}
.p-scrap .scrap-when{display:flex;align-items:center;padding:var(--sp-16);font:400 20px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-scrap .scrap-what{display:flex;align-items:center;justify-content:space-between;column-gap:var(--sp-8);margin:0;padding:var(--sp-8) var(--sp-12) var(--sp-8) var(--sp-16);border-left:2px dashed rgba(90,58,44,.55);font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-scrap .scrap-ph{flex:none;display:block;width:56px;height:56px;overflow:hidden;border-radius:50%;border:2px solid var(--cocoa);background:#fff}
.p-scrap .scrap-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 14%}
.p-scrap .scrap-stub:nth-child(1) .scrap-ph img{object-position:50% 80%}
/* シール台紙：光沢のある白い台紙に、ハッシュタグのシール。1 枚だけ角がめくれかけ。右下にペンライト */
.p-scrap .scrap-sheetwrap{position:relative}
.p-scrap .scrap-sheet{list-style:none;margin:0;padding:var(--sp-24);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-16);box-sizing:border-box;border-radius:var(--r-l);background:linear-gradient(115deg,#fff 0,#f3eee6 38%,#fff 52%,#f6f1e9 100%);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-scrap .scrap-sheet li{position:relative;box-sizing:border-box;padding:var(--sp-8) var(--sp-16);border-radius:var(--r-m);background:#ffd6dc;box-shadow:inset 0 0 0 3px #fff,1px 2px 2px rgba(90,58,44,.3)}
.p-scrap .scrap-sheet li:nth-child(5n+2){background:#d9f0e6}
.p-scrap .scrap-sheet li:nth-child(5n+3){background:#fff0b8}
.p-scrap .scrap-sheet li:nth-child(5n+4){background:#d6e8fa}
.p-scrap .scrap-sheet li:nth-child(5n){background:#e8dcf7}
.p-scrap .scrap-sheet b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-scrap .scrap-sheet b span{font:inherit;color:inherit}
.p-scrap .scrap-sheet li>span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-scrap .scrap-sheet li.scrap-fan{display:flex;align-items:center;background:var(--chalk);box-shadow:inset 0 0 0 3px #fff,1px 2px 2px rgba(90,58,44,.3)}
.p-scrap .scrap-fan p{margin:0;font:400 17px/24px var(--f-chalk);color:#ffc2cc}
.p-scrap .scrap-sheet li:nth-child(3){padding-right:var(--sp-32)}
.p-scrap .scrap-sheet li:nth-child(3)::after{content:"";position:absolute;right:0;top:0;width:22px;height:22px;border-radius:0 var(--r-m) 0 8px;background:linear-gradient(225deg,#f3eee6 50%,#fff 50%);box-shadow:-2px 2px 3px rgba(90,58,44,.3)}
.p-scrap .scrap-pen{right:-48px;bottom:-24px;width:80px}
/* ふせん：目標と SNS のリンク（リンクの一覧はページの中でここだけ） */
.p-scrap .scrap-note{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;box-sizing:border-box;padding:var(--sp-24) var(--sp-32);background:#fff3a6;border-radius:4px;box-shadow:var(--sh-rest) rgba(90,58,44,.3);rotate:-.6deg}
.p-scrap .scrap-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-scrap .scrap-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-scrap .scrap-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}
.p-scrap .scrap-links li{transition:rotate .2s var(--out),translate .2s var(--out)}
.p-scrap .scrap-links li:is(:hover,:focus-within){rotate:3deg;translate:2px -3px}

/* ===== お仕事のご依頼：封筒（ふたが開いている）から便せんが半分出ている。表に切手の代わりのシール ===== */
.p-scrap #contact{padding-bottom:var(--sp-64)}
.p-scrap .scrap-env{position:relative;box-sizing:border-box;margin-top:var(--sp-64);padding:var(--sp-24) var(--sp-24) 0;background:#fbf0dc;border-radius:0 0 var(--r-m) var(--r-m);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-scrap .scrap-env::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:64px;background:#e6cf9f;clip-path:polygon(0 100%,50% 0,100% 100%)}
.p-scrap .scrap-letter{position:relative;z-index:1;box-sizing:border-box;padding:var(--sp-24) var(--sp-32) var(--sp-64);background-color:#fff;background-image:var(--fib);border-radius:4px;box-shadow:0 2px 6px rgba(90,58,44,.25);text-align:center}
.p-scrap .scrap-front{position:relative;z-index:2;height:112px;margin:-48px calc(var(--sp-24) * -1) 0;border-top:2px solid rgba(90,58,44,.35);border-radius:0 0 var(--r-m) var(--r-m);background:linear-gradient(to top left,transparent calc(50% - 1px),rgba(90,58,44,.28) 50%,transparent calc(50% + 1px)) 0 0/50% 100% no-repeat,linear-gradient(to top right,transparent calc(50% - 1px),rgba(90,58,44,.28) 50%,transparent calc(50% + 1px)) 100% 0/50% 100% no-repeat,#fff8ea}
.p-scrap .scrap-front::before{content:"";position:absolute;left:var(--sp-32);top:var(--sp-32);width:min(40%,260px);height:48px;background:repeating-linear-gradient(180deg,rgba(90,58,44,.35) 0 2px,transparent 2px 16px)}
.p-scrap .scrap-stamp{right:var(--sp-32);top:var(--sp-16);width:80px;rotate:6deg}
.p-scrap .scrap-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-32);border-block:2px dashed rgba(90,58,44,.4)}
.p-scrap .scrap-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-scrap .scrap-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-scrap .scrap-ok svg{display:block;width:100%;height:100%}
.p-scrap .scrap-how{margin:var(--sp-16) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-scrap .scrap-act,.p-scrap .scrap-sub{margin:0}
.p-scrap .scrap-sub{margin-top:var(--sp-4)}

@media (max-width:1099px){
.p-scrap .scrap-tag{grid-template-columns:180px minmax(0,1fr);column-gap:var(--sp-24);padding-left:var(--sp-96)}
.p-scrap .scrap-cut{width:180px;height:180px}
.p-scrap .scrap-r{grid-template-columns:7em minmax(0,1fr)}
.p-scrap .scrap-stubs{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16)}
.p-scrap .scrap-sheet{grid-template-columns:repeat(2,minmax(0,1fr));padding-bottom:var(--sp-48)}
.p-scrap .scrap-pen{right:var(--sp-16);bottom:-20px;width:72px}
.p-scrap .scrap-note{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);text-align:center}
}
@media (max-width:1023px){
.p-scrap #top::before,.p-scrap #profile::before,.p-scrap #contact::before,.p-scrap .scrap-op::before{display:none}
}
@media (max-width:699px){
.p-scrap #top::before,.p-scrap #profile::before,.p-scrap #contact::before,.p-scrap .scrap-op::before{display:none}
.p-scrap #top{padding:var(--sp-24) var(--gut) var(--sp-96)}
.p-scrap .scrap-op-in{padding-top:calc(var(--hd) + var(--sp-24))}
.p-scrap .scrap-grid{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-24)}
.p-scrap .scrap-pol{width:min(100%,300px);margin-top:0}
.p-scrap .scrap-side{padding:0;row-gap:var(--sp-24)}
.p-scrap .scrap-label{padding:var(--sp-24) var(--sp-16) var(--sp-16)}
.p-scrap .scrap-label .h1wrap{width:min(100%,264px)}
.p-scrap .scrap-go{font-size:16px;padding:0 var(--sp-8)}
.p-scrap .scrap-s1{right:var(--sp-4);bottom:-80px;width:80px}
.p-scrap .scrap-s2{left:var(--sp-4);top:-16px;width:64px}
.p-scrap .scrap-s3{display:none}
.p-scrap .scrap-tag{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);justify-items:center;padding:var(--sp-48) var(--sp-16) var(--sp-16);border-radius:40px 40px 12px 12px}
.p-scrap .scrap-hole{left:50%;top:var(--sp-16);margin:0 0 0 -12px}
.p-scrap .scrap-hole::before{display:none}
.p-scrap .scrap-cut{width:160px;height:160px}
.p-scrap .scrap-rows{width:100%}
.p-scrap .scrap-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-scrap .scrap-r dt{font-size:15px}
.p-scrap .scrap-r dd{font-size:16px;line-height:24px}
.p-scrap .scrap-when{padding:var(--sp-12);font-size:18px}
.p-scrap .scrap-sheet{grid-template-columns:minmax(0,1fr);gap:var(--sp-8);padding:var(--sp-16) var(--sp-16) var(--sp-48)}
.p-scrap .scrap-sheet li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) var(--sp-16)}
.p-scrap .scrap-sheet b{font-size:17px}
.p-scrap .scrap-sheet li>span{flex:none;font-size:14px}
.p-scrap .scrap-pen{right:var(--sp-8);bottom:-20px;width:72px}
.p-scrap .scrap-note{padding:var(--sp-24) var(--sp-16)}
.p-scrap .scrap-gt{font-size:20px}
.p-scrap .scrap-env{padding:var(--sp-16) var(--sp-8) 0;margin-top:var(--sp-48)}
.p-scrap .scrap-env::before{height:44px}
.p-scrap .scrap-letter{padding:var(--sp-16) var(--sp-12) var(--sp-64)}
.p-scrap .scrap-front{margin-inline:calc(var(--sp-8) * -1);height:96px}
.p-scrap .scrap-stamp{width:64px;right:var(--sp-16)}
.p-scrap .scrap-items li{font-size:17px}
.p-scrap .scrap-how{margin:var(--sp-16) 0 var(--sp-12);font-size:16px}
}
@media (max-width:359px){
.p-scrap .scrap-sheet b{font-size:15px}
.p-scrap .scrap-sheet li>span{font-size:13px}
.p-scrap .scrap-ph{display:none}
.p-scrap .scrap-when{padding:var(--sp-12) var(--sp-8);font-size:16px}
.p-scrap .scrap-what{padding-left:var(--sp-8)}
.p-scrap .scrap-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-scrap .scrap-r dt{font-size:14px}
.p-scrap .scrap-label{padding-inline:var(--sp-8)}
.p-scrap .scrap-letter{padding-inline:var(--sp-8)}
.p-scrap .scrap-tag{padding-inline:var(--sp-8)}
}
@media (prefers-reduced-motion:reduce){.p-scrap .scrap-op,.p-scrap .scrap-op-in,.p-scrap .scrap-op-in *,.p-scrap .scrap-go,.p-scrap .scrap-links li{animation:none;transition:none}.p-scrap .scrap-go:is(:hover,:focus-visible),.p-scrap .scrap-links li:is(:hover,:focus-within){rotate:0deg;translate:none}}
`;

export const plan = { id: 'scrap', name: 'スクラップ帳', scenes, css };
