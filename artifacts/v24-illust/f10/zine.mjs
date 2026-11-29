// F10 案 4「折り本 ZINE」（zine）。設計は tools/ux-10.md と tools/brief-10/zine.md。
// 物語：こてつが刷った 1 枚刷りの ZINE を広げ、面の番号の順に 8 面を読む。
// 最初の画面の構図：広げた 1 枚の紙の面付け（折り線＝点線、四隅にトンボ、面の左上に面番号）。面 1 が表紙で、巨大なロゴが跳ねるこてつにかぶる。
// 場面の進み方：面 1〜3＝店先、面 4〜7＝こてつについて、面 8＝お仕事のご依頼（裏表紙の切り取り券）。同じ紙・同じ折り線・通しの面番号。
// 見た目：リソグラフ 2 色刷り（いちご色の版とココア色の版＋紙の白）。机は淡い青灰の方眼（カッティングマット風）に白い紙が浮く。
import { phrase } from '../f4-wanko.mjs';

const no = (n) => `<i class="zine-no" aria-hidden="true">${n}</i>`;
const CUP = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M10 24h38v12a16 16 0 0 1-16 16h-6a16 16 0 0 1-16-16z" fill="#d8445b"/><path d="M48 28h4a6 6 0 0 1 0 14h-6" fill="none" stroke="#5a3a2c" stroke-width="4"/><path d="M10 24h38v12a16 16 0 0 1-16 16h-6a16 16 0 0 1-16-16z" fill="none" stroke="#5a3a2c" stroke-width="4" stroke-linejoin="round"/><path d="M22 6c-4 5 4 7 0 12M34 6c-4 5 4 7 0 12" fill="none" stroke="#5a3a2c" stroke-width="3" stroke-linecap="round"/></svg>';
const SCISSORS = '<svg viewBox="0 0 32 24" aria-hidden="true" focusable="false"><g fill="none" stroke="#5a3a2c" stroke-width="2.4" stroke-linecap="round"><circle cx="6" cy="6" r="4"/><circle cx="6" cy="18" r="4"/><path d="M9.5 8L29 19M9.5 16L29 5"/></g></svg>';

const scenes = {
  // オープニング：小さな四つ折りの紙が、横に開き → 縦に開き、1 枚に広がって消える。紙には刷り物（面番号・網点・折り線）が最初から見えている
  intro: () => `<div class="zine-op"><div class="zine-op-x"><div class="zine-op-y">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<b>${n}</b>`).join('')}</div></div><i class="zine-op-cup">${CUP}</i></div>`,

  // 店先：面 1（表紙・2 列ぶん）・面 2（ごあいさつ）・面 3（もくじ）。目の順路は 面 1 → 2 → 3
  top: (D) => {
    const T = D.top;
    const idx = T.rows.map((r, i) => `<a class="zine-go" data-entry="${r.entry}" href="${r.href}"><b class="zine-big" aria-hidden="true">${String(i + 1).padStart(2, '0')}</b><span data-entry-label>${r.label}</span></a>`).join('');
    return `
<div class="zine-sheet">
<div class="zine-panel zine-p1">${no(1)}<span class="zine-vert zine-big" aria-hidden="true">ZINE</span>
<div class="zine-cover"><figure class="zine-fig">${D.img('zine-cover', { sizes: '(max-width:699px) 240px, 340px', alt: '手を上げて跳ねるこてつ', eager: true })}</figure>${T.h1}</div>
</div>
<div class="zine-panel zine-p2">${no(2)}
<div class="zine-hello">${T.catchP}${T.ribbon}</div><div class="zine-disc zine-d2">${D.deco('zine-ill zine-banzai', 'zine-banzai', '(max-width:699px) 160px, 220px')}</div>
</div>
<nav class="zine-panel zine-p3" aria-label="${T.boardLabel}">${no(3)}
<div class="zine-idx">${idx}</div><div class="zine-disc zine-d3">${D.deco('zine-ill zine-aori', 'zine-aori', '160px')}</div>
</nav>
</div>
`;
  },

  // こてつについて：面 4（人物）・面 5（あゆみ）／面 6（ハッシュタグ）・面 7（目標と SNS）。人物紹介 → あゆみ → ハッシュタグ → SNS のリンク
  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('zine: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="zine-sheet">
<div class="zine-panel zine-p4">${no(4)}
<div class="zine-who"><span class="zine-face">${D.img('profile5', { sizes: '240px', alt: P.frameAlt })}</span>
<dl class="zine-rows">${P.rows.map((r) => `<div class="zine-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl></div>
</div>
<div class="zine-panel zine-p5">${no(5)}
<ol class="zine-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="zine-ev"><span class="zine-ph" aria-hidden="true">${D.img(pics[i], { sizes: '120px' })}</span><p class="zine-cap">${c.html}</p></li>`).join('')}</ol>
</div>
<div class="zine-panel zine-p6">${no(6)}
<ul class="zine-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="zine-fan"><p>${P.fan}</p></li></ul>
<div class="zine-aside"><div class="zine-disc zine-d6">${D.deco('zine-ill zine-megane', 'zine-megane', '(max-width:1099px) 160px, 240px')}</div>${D.deco('zine-ill zine-kusa', 'zine-kusa', '120px')}</div>
</div>
<div class="zine-panel zine-p7">${no(7)}
<p class="zine-gt zine-big">${P.goalT}</p><p class="zine-gn">${P.goalN}</p>
<ul class="zine-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul>
</div>
</div>`;
  },

  // お仕事のご依頼：面 8＝裏表紙。「キリトリ」の点線で囲んだ申込み券。左に聞き返すこてつ → 頼めること → 連絡のしかた → XのDMで連絡する → 実績へ
  contact: (D) => {
    const C = D.contact;
    return `
${C.h2}
<div class="zine-sheet zine-back">
<div class="zine-panel zine-p8">${no(8)}
<div class="zine-cut"><span class="zine-cutlab" aria-hidden="true">${SCISSORS}<small>キリトリ</small></span>
<div class="zine-ticket">
<figure class="zine-ask zine-disc">${D.deco('zine-nante', 'zine-nante', '(max-width:699px) 200px, 280px')}</figure>
<div class="zine-order">
${phrase(`<ul class="zine-items">${C.items.map((t) => `<li><i class="zine-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="zine-how">${C.how}</p>`)}
<p class="zine-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="zine-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
<div class="zine-disc zine-d8">${D.deco('zine-ill zine-naki', 'zine-naki', '160px')}</div>
</div>
</div>
</div>
</div>`;
  },
};

const css = `
/* ===== 机：淡い青灰の方眼（カッティングマット風）。紙は白、刷り色はいちご色とココアの 2 色だけ ===== */
.p-zine #top,.p-zine #profile,.p-zine #contact{--zr:rgba(90,58,44,.7);--tm:14px;--dot:radial-gradient(rgba(90,58,44,.3) 1.7px,transparent 2.3px);--pink:radial-gradient(rgba(216,68,91,.2) 1.8px,transparent 2.3px);padding-inline:var(--gut);background-color:#cbd8e3;background-image:linear-gradient(rgba(44,84,124,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(44,84,124,.2) 1px,transparent 1px),linear-gradient(rgba(44,84,124,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(44,84,124,.1) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px}
.p-zine #top{padding-top:var(--sp-48);padding-bottom:var(--sp-64)}
.p-zine #profile{padding-top:var(--sp-48);padding-bottom:var(--sp-48)}
.p-zine #contact{padding-top:var(--sp-48);padding-bottom:var(--sp-64)}
.p-zine #profile .hd,.p-zine #contact .hd{margin-bottom:var(--sp-32)}

/* ===== 1 枚の紙（4 列の格子）。面の間は折り線（点線）、四隅にトンボ ===== */
.p-zine .zine-sheet{position:relative;box-sizing:border-box;max-width:var(--ax);margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background-color:#fffefb;border:3px solid var(--cocoa);box-shadow:10px 10px 0 rgba(30,62,98,.3)}
.p-zine .zine-sheet::before{content:"";position:absolute;inset:calc(var(--tm) * -1 - 3px);pointer-events:none;
background:
linear-gradient(var(--cocoa),var(--cocoa)) 0 var(--tm)/var(--tm) 2px no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) var(--tm) 0/2px var(--tm) no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) 100% var(--tm)/var(--tm) 2px no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) calc(100% - var(--tm)) 0/2px var(--tm) no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) 0 calc(100% - var(--tm))/var(--tm) 2px no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) var(--tm) 100%/2px var(--tm) no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) 100% calc(100% - var(--tm))/var(--tm) 2px no-repeat,
linear-gradient(var(--cocoa),var(--cocoa)) calc(100% - var(--tm)) 100%/2px var(--tm) no-repeat}
.p-zine .zine-panel{position:relative;box-sizing:border-box;min-width:0;padding:var(--sp-24);border-left:2px dashed var(--zr)}
.p-zine .zine-p1,.p-zine .zine-p4,.p-zine .zine-p6,.p-zine .zine-p8{border-left:0}
.p-zine .zine-p4,.p-zine .zine-p5,.p-zine .zine-p6,.p-zine .zine-p7{border-top:0}
.p-zine .zine-p6,.p-zine .zine-p7{border-top:2px dashed var(--zr)}
.p-zine .zine-p1,.p-zine .zine-p4,.p-zine .zine-p5{grid-column:span 2}
.p-zine .zine-p6{grid-column:span 3}
.p-zine .zine-p8{grid-column:1/-1}
/* 面番号（太い丸数字） */
.p-zine .zine-no{position:absolute;left:var(--sp-12);top:var(--sp-12);z-index:3;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--cocoa);color:#fffdf8;font:400 22px/1 var(--f-pop);font-style:normal;box-shadow:2px 2px 0 var(--strawberry)}
/* 版ずれ：自前の大きな字は 2px ずらした色の影、絵は色のずれた影 */
.p-zine .zine-big{text-shadow:2px 2px 0 rgba(216,68,91,.55)}
.p-zine .zine-fig img,.p-zine .zine-ill img,.p-zine .zine-ph img{filter:drop-shadow(3px 3px 0 rgba(90,58,44,.4))}
.p-zine .zine-ill,.p-zine .zine-nante{position:relative;pointer-events:none}
.p-zine .zine-ill img,.p-zine .zine-nante img{display:block;width:100%;height:auto}
/* 挿絵の下に敷く、いちご色のベタ＋ココアの網点の丸（2 版の重ね刷り） */
.p-zine .zine-disc{position:relative;box-sizing:border-box;display:grid;place-items:center;aspect-ratio:1;margin:0;border-radius:50%;border:3px solid var(--cocoa);background-color:var(--strawberry);background-image:var(--dot);background-size:9px 9px;box-shadow:4px 4px 0 var(--cocoa);overflow:hidden}
.p-zine .zine-disc .zine-ill,.p-zine .zine-disc .zine-nante{width:100%}

/* ===== 面 1 表紙：いちご色のベタ＋網点。縁に沿った大きな字。巨大なロゴが、跳ねるこてつの腰から下にかぶる ===== */
.p-zine .zine-p1{min-height:640px;overflow:hidden;padding:0;background-color:var(--strawberry);background-image:var(--dot);background-size:10px 10px}
.p-zine .zine-vert{position:absolute;z-index:1;left:var(--sp-16);top:var(--sp-64);writing-mode:vertical-rl;font:400 92px/1 var(--f-pop);color:#fffdf8;text-shadow:2px 2px 0 var(--cocoa);letter-spacing:.04em;pointer-events:none}
.p-zine .zine-cover{position:absolute;inset:0}
.p-zine .zine-fig{position:absolute;right:var(--sp-8);bottom:0;margin:0}
.p-zine .zine-fig img{display:block;height:600px;width:auto;filter:drop-shadow(4px 4px 0 rgba(90,58,44,.55))}
.p-zine .zine-cover .h1wrap{position:absolute;z-index:2;left:var(--sp-16);right:auto;bottom:var(--sp-24);top:auto;width:80%;max-width:none;margin:0;padding:0}
.p-zine .zine-cover .h1-logo img{display:block;width:100%;height:auto;filter:drop-shadow(3px 3px 0 rgba(90,58,44,.6))}
.p-zine .zine-p1 .zine-no{background:#fffdf8;color:var(--cocoa);box-shadow:2px 2px 0 var(--cocoa)}

/* ===== 面 2 ごあいさつ：ひとこと＋ボタン＋大きな挿絵（網点の丸の上）で面を使い切る ===== */
.p-zine .zine-p2{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:var(--sp-64) var(--sp-8) var(--sp-24);overflow:hidden}
.p-zine .zine-p2::before{content:"";position:absolute;left:0;right:0;bottom:0;height:56%;background-image:var(--pink);background-size:10px 10px;pointer-events:none}
.p-zine .zine-hello,.p-zine .zine-d2{position:relative}
.p-zine .zine-hello{display:flex;flex-direction:column;align-items:center;text-align:center}
.p-zine .zine-hello .catch{max-width:none;margin:0 0 var(--sp-24)}
.p-zine .zine-hello .catch>.nw:first-child{font-size:clamp(16px,1.4vw,22px)}
.p-zine .zine-hello .catch2{font-size:18px}
.p-zine .zine-hello .ribbon{margin:0 auto}
.p-zine .zine-d2{width:84%;margin-top:var(--sp-24)}
.p-zine .zine-d2 .zine-ill{width:84%}

/* ===== 面 3 もくじ：頭に大きな数字。面の高さいっぱいに並べる ===== */
.p-zine .zine-p3{display:flex;flex-direction:column;padding:var(--sp-64) var(--sp-16) var(--sp-24)}
.p-zine .zine-idx{flex:1;display:flex;flex-direction:column}
.p-zine .zine-go{flex:1;display:grid;grid-template-columns:92px minmax(0,1fr);align-items:center;column-gap:var(--sp-8);min-height:56px;box-sizing:border-box;padding:var(--sp-4) var(--sp-8);color:var(--cocoa);text-decoration:none;border-bottom:2px dotted rgba(90,58,44,.5);font:700 18px/28px var(--f-head);transition:background-color .2s var(--out)}
.p-zine .zine-go b{font:400 48px/1 var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-zine .zine-go:is(:hover,:focus-visible){background-color:rgba(216,68,91,.14)}
.p-zine .zine-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}
.p-zine .zine-d3{width:104px;margin:var(--sp-16) var(--sp-8) 0 auto}

/* ===== 面 4 人物：丸く切った顔（網点の丸の上）＋プロフィール 5 行 ===== */
.p-zine .zine-p4{padding-top:var(--sp-64)}
.p-zine .zine-who{display:grid;grid-template-columns:232px minmax(0,1fr);column-gap:var(--sp-24);align-items:center}
.p-zine .zine-face{display:block;width:232px;height:232px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background-color:var(--strawberry);background-image:var(--dot);background-size:9px 9px;box-shadow:5px 5px 0 var(--cocoa)}
.p-zine .zine-face img{display:block;width:100%;height:100%;aspect-ratio:600/755;object-fit:cover;object-position:50% 8%}
.p-zine .zine-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-zine .zine-r{display:grid;grid-template-columns:6em minmax(0,1fr);column-gap:var(--sp-8);align-items:center;min-height:64px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dotted rgba(90,58,44,.5)}
.p-zine .zine-r:last-child{border-bottom:0}
.p-zine .zine-r dt{font:700 16px/24px var(--f-body);color:var(--cocoa)}
.p-zine .zine-r dd{margin:0;font:700 17px/28px var(--f-body);color:var(--cocoa)}
.p-zine .zine-r .lk{min-height:44px}

/* ===== 面 5 あゆみ：大きな年の数字 ＋ 出来事 ===== */
.p-zine .zine-p5{padding-top:var(--sp-64);background-image:var(--pink);background-size:10px 10px}
.p-zine .zine-tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;row-gap:var(--sp-8)}
.p-zine .zine-ev{display:grid;grid-template-columns:120px minmax(0,1fr);column-gap:var(--sp-16);align-items:center;min-height:128px;padding-bottom:var(--sp-8);border-bottom:2px dotted rgba(90,58,44,.5)}
.p-zine .zine-ev:last-child{border-bottom:0;padding-bottom:0}
.p-zine .zine-ph{display:block;width:120px;height:120px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background-color:#fffefb;box-shadow:4px 4px 0 var(--strawberry)}
.p-zine .zine-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 14%;filter:none}
.p-zine .zine-ev:nth-child(1) .zine-ph img{object-position:50% 80%}
.p-zine .zine-cap{margin:0}
.p-zine .zine-cap b{display:block;font:400 44px/52px var(--f-pop);color:var(--cocoa);text-shadow:2px 2px 0 rgba(216,68,91,.55)}
.p-zine .zine-cap span{display:block;font:700 17px/28px var(--f-body);color:var(--cocoa)}

/* ===== 面 6 ハッシュタグ ＋ ファン ／ 大きな挿絵（メガネ）と欄外のスタンプ ===== */
.p-zine .zine-p6{display:grid;grid-template-columns:minmax(0,1fr) 208px;column-gap:var(--sp-32);align-items:center;padding-top:var(--sp-64);padding-bottom:var(--sp-32)}
.p-zine .zine-tags{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-12)}
.p-zine .zine-tags li{box-sizing:border-box;padding:var(--sp-12);border:2px solid var(--cocoa);border-radius:var(--r-s);background:#fffefb;box-shadow:3px 3px 0 var(--strawberry)}
.p-zine .zine-tags b{display:block;font:400 18px/28px var(--f-pop);color:var(--cocoa)}
.p-zine .zine-tags b span{font:inherit;color:inherit}
.p-zine .zine-tags li>span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-zine .zine-tags .zine-fan{grid-column:span 2;display:flex;align-items:center;background:#fffefb;border-style:dashed}
.p-zine .zine-fan p{margin:0;font:700 17px/28px var(--f-body);color:var(--cocoa)}
.p-zine .zine-aside{position:relative;display:block}
.p-zine .zine-d6{width:100%}
.p-zine .zine-kusa{position:absolute;right:-8px;bottom:-24px;display:block;width:96px;rotate:8deg}

/* ===== 面 7 目標と SNS のリンク：ココアのベタ（リンクの一覧はページの中でここだけ） ===== */
.p-zine .zine-p7{padding-top:var(--sp-64);background-color:var(--cocoa);background-image:radial-gradient(rgba(255,253,248,.12) 1.7px,transparent 2.3px);background-size:10px 10px}
.p-zine .zine-p7 .zine-no{background:#fffdf8;color:var(--cocoa);box-shadow:2px 2px 0 var(--strawberry)}
.p-zine .zine-gt{margin:0;font:400 26px/36px var(--f-pop);color:#fffdf8;text-shadow:2px 2px 0 var(--strawberry)}
.p-zine .zine-gn{margin:var(--sp-4) 0 var(--sp-16);font:700 17px/28px var(--f-body);color:#fffdf8}
.p-zine .zine-links{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:flex-start;row-gap:var(--sp-8)}

/* ===== 面 8 裏表紙：いちご色のベタに、キリトリの点線で囲んだ申込み券 ===== */
.p-zine .zine-p8{padding:var(--sp-48) var(--sp-32) var(--sp-32);background-color:var(--strawberry);background-image:var(--dot);background-size:10px 10px}
.p-zine .zine-p8 .zine-no{background:#fffdf8;color:var(--cocoa);box-shadow:2px 2px 0 var(--cocoa)}
.p-zine .zine-cut{position:relative;box-sizing:border-box;padding:var(--sp-32);border:3px dashed var(--cocoa);border-radius:var(--r-s);background:#fffefb;box-shadow:6px 6px 0 var(--cocoa)}
.p-zine .zine-cutlab{position:absolute;left:var(--sp-64);top:-16px;display:flex;align-items:center;column-gap:var(--sp-4);padding:0 var(--sp-8);background:#fffefb;color:var(--cocoa)}
.p-zine .zine-cutlab svg{display:block;width:28px;height:21px}
.p-zine .zine-cutlab small{font:700 14px/20px var(--f-body);letter-spacing:.2em}
.p-zine .zine-ticket{display:grid;grid-template-columns:200px minmax(0,1fr) 128px;column-gap:var(--sp-32);align-items:center}
.p-zine .zine-ask{width:200px}
.p-zine .zine-nante{display:block;width:100%}
.p-zine .zine-order{text-align:left}
.p-zine .zine-items{list-style:none;margin:0;padding:var(--sp-4) 0;display:flex;flex-wrap:wrap;gap:var(--sp-4) var(--sp-24);border-block:2px dotted rgba(90,58,44,.5)}
.p-zine .zine-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 22px/28px var(--f-pop);color:var(--cocoa)}
.p-zine .zine-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-zine .zine-ok svg{display:block;width:100%;height:100%}
.p-zine .zine-how{margin:var(--sp-16) 0;font:700 17px/28px var(--f-body);color:var(--cocoa)}
.p-zine .zine-act,.p-zine .zine-sub{margin:0}
.p-zine .zine-sub{margin-top:var(--sp-4)}
.p-zine .zine-d8{width:128px;justify-self:end}

/* ===== オープニング：小さな四つ折りの紙が、横に開き → 縦に開き、1 枚に広がって消える（全部で 2.3 秒）。紙には面番号・網点・折り線が最初から刷ってある ===== */
.p-zine #intro{background:none;animation:zine-out 60ms linear 2.3s both}
.p-zine .zine-op{position:absolute;inset:0;overflow:hidden;background-color:#cbd8e3;background-image:linear-gradient(rgba(44,84,124,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(44,84,124,.2) 1px,transparent 1px);background-size:24px 24px;animation:zine-fade 320ms linear 1.96s both}
.p-zine .zine-op-x{position:absolute;inset:0;animation:zine-x 500ms cubic-bezier(.6,.02,.2,1) .45s both}
.p-zine .zine-op-y{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));background-color:#fffefb;box-shadow:inset 0 0 0 3px var(--cocoa);animation:zine-y 500ms cubic-bezier(.6,.02,.2,1) .98s both}
.p-zine .zine-op-y b{display:grid;place-items:center;font:400 clamp(64px,20vmin,220px)/1 var(--f-pop);color:var(--cocoa);text-shadow:2px 2px 0 rgba(216,68,91,.7);background-image:var(--pink,radial-gradient(rgba(216,68,91,.2) 1.8px,transparent 2.3px));background-size:10px 10px}
.p-zine .zine-op-y b:nth-child(1),.p-zine .zine-op-y b:nth-child(8){background-color:var(--strawberry);background-image:radial-gradient(rgba(90,58,44,.3) 1.7px,transparent 2.3px);color:#fffdf8;text-shadow:2px 2px 0 var(--cocoa)}
.p-zine .zine-op-y::before,.p-zine .zine-op-y::after{content:"";position:absolute;inset:0;pointer-events:none}
.p-zine .zine-op-y::before{background:linear-gradient(90deg,transparent calc(25% - 1px),rgba(90,58,44,.8) calc(25% - 1px) calc(25% + 1px),transparent calc(25% + 1px) calc(50% - 1px),rgba(90,58,44,.8) calc(50% - 1px) calc(50% + 1px),transparent calc(50% + 1px) calc(75% - 1px),rgba(90,58,44,.8) calc(75% - 1px) calc(75% + 1px),transparent calc(75% + 1px));mask-image:repeating-linear-gradient(180deg,#000 0 8px,transparent 8px 14px)}
.p-zine .zine-op-y::after{background:linear-gradient(180deg,transparent calc(50% - 1px),rgba(90,58,44,.8) calc(50% - 1px) calc(50% + 1px),transparent calc(50% + 1px));mask-image:repeating-linear-gradient(90deg,#000 0 8px,transparent 8px 14px)}
.p-zine .zine-op-cup{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;animation:zine-cupfade 240ms linear .5s both}
.p-zine .zine-op-cup svg{display:block;width:100%;height:100%}
@keyframes zine-x{from{transform:scaleX(.3)}to{transform:scaleX(1)}}
@keyframes zine-y{from{transform:scaleY(.32)}to{transform:scaleY(1)}}
@keyframes zine-cupfade{from{opacity:1}to{opacity:0}}
@keyframes zine-fade{from{opacity:1}to{opacity:0}}
@keyframes zine-out{from{opacity:1}to{opacity:0}}
/* ===== 遊び：表紙の絵が、スクロールに合わせて紙の上でほんの少し動く（対応していないブラウザーと reduced-motion では止まったまま） ===== */
@supports (animation-timeline:view()){
@media (prefers-reduced-motion:no-preference){
.p-zine .zine-p1 .zine-fig img{animation:zine-lift linear both;animation-timeline:view();animation-range:exit 0% exit 100%}
}
}
@keyframes zine-lift{from{translate:0 0}to{translate:0 24px}}

@media (max-width:1439px){
.p-zine .zine-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-zine .zine-tags .zine-fan{grid-column:1/-1}
}
/* 1099 以下：2 列の紙。表紙が上の 1 段を占め、面 2・3 が並ぶ */
@media (max-width:1099px){
.p-zine .zine-sheet{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-zine .zine-p1,.p-zine .zine-p4,.p-zine .zine-p5,.p-zine .zine-p6,.p-zine .zine-p7{grid-column:1/-1}
.p-zine .zine-p2,.p-zine .zine-p3{border-top:2px dashed var(--zr)}
.p-zine .zine-p5,.p-zine .zine-p6,.p-zine .zine-p7{border-left:0;border-top:2px dashed var(--zr)}
.p-zine .zine-p1{min-height:400px}
.p-zine .zine-fig{right:var(--sp-96)}
.p-zine .zine-fig img{height:390px}
.p-zine .zine-vert{font-size:72px;left:var(--sp-16);top:var(--sp-64)}
.p-zine .zine-cover .h1wrap{left:var(--sp-96);bottom:var(--sp-16);width:min(64%,520px)}
.p-zine .zine-p2{padding-top:var(--sp-64)}
.p-zine .zine-d2{width:48%;margin-top:var(--sp-16)}
.p-zine .zine-hello .catch>.nw:first-child{font-size:22px}
.p-zine .zine-p2{padding-bottom:var(--sp-16)}
.p-zine .zine-go b{font-size:44px}
.p-zine .zine-go{grid-template-columns:64px minmax(0,1fr);font-size:17px}
.p-zine .zine-d3{width:88px}
.p-zine .zine-ev{min-height:112px}
.p-zine .zine-who{grid-template-columns:184px minmax(0,1fr)}
.p-zine .zine-face{width:184px;height:184px}
.p-zine .zine-p6{grid-template-columns:minmax(0,1fr) 200px;column-gap:var(--sp-24)}
.p-zine .zine-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-zine .zine-tags .zine-fan{grid-column:1/-1}
.p-zine .zine-kusa{width:80px}
.p-zine .zine-p7{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);column-gap:var(--sp-32);align-items:start}
.p-zine .zine-gt,.p-zine .zine-gn{grid-column:1}
.p-zine .zine-gn{margin-bottom:0}
.p-zine .zine-p7 .zine-links{grid-column:2;grid-row:1/3;flex-direction:row;flex-wrap:wrap;gap:var(--sp-8) var(--sp-16);justify-content:flex-end}
.p-zine .zine-ticket{grid-template-columns:152px minmax(0,1fr) 96px;column-gap:var(--sp-24)}
.p-zine .zine-ask{width:152px}
.p-zine .zine-d8{width:96px}
}
@media (max-width:699px){
.p-zine #top,.p-zine #profile,.p-zine #contact{--tm:8px}
.p-zine #top{padding-top:var(--sp-24);padding-bottom:var(--sp-32)}
.p-zine #profile{padding-top:var(--sp-32);padding-bottom:var(--sp-32)}
.p-zine #contact{padding-top:var(--sp-32);padding-bottom:var(--sp-32)}
.p-zine .zine-sheet{grid-template-columns:minmax(0,1fr);box-shadow:6px 6px 0 rgba(30,62,98,.3)}
.p-zine .zine-p2,.p-zine .zine-p3{grid-column:1/-1;border-left:0}
.p-zine .zine-panel{padding:var(--sp-16)}
.p-zine .zine-p1{min-height:0;height:400px;padding:0}
.p-zine .zine-fig{right:var(--sp-8)}
.p-zine .zine-fig img{height:372px}
.p-zine .zine-vert{font-size:64px;left:var(--sp-12);top:var(--sp-48)}
.p-zine .zine-cover .h1wrap{left:var(--sp-8);right:auto;bottom:var(--sp-12);width:86%}
.p-zine .zine-p2{padding:var(--sp-48) var(--sp-4) var(--sp-12)}
.p-zine .zine-d2{width:40%;margin-top:var(--sp-12)}
.p-zine .zine-hello .catch{margin-bottom:var(--sp-16)}
.p-zine .zine-p3{padding:var(--sp-48) var(--sp-16) var(--sp-16)}
.p-zine .zine-go{min-height:52px}
.p-zine .zine-go b{font-size:40px}
.p-zine .zine-d3{position:absolute;right:var(--sp-12);top:var(--sp-8);width:64px;margin:0;box-shadow:3px 3px 0 var(--cocoa)}
.p-zine .zine-p4{padding-top:var(--sp-48)}
.p-zine .zine-who{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16);justify-items:center}
.p-zine .zine-face{width:136px;height:136px}
.p-zine .zine-rows{justify-self:stretch}
.p-zine .zine-r{grid-template-columns:6em minmax(0,1fr);min-height:48px}
.p-zine .zine-p5{padding-top:var(--sp-48)}
.p-zine .zine-ev{grid-template-columns:88px minmax(0,1fr);column-gap:var(--sp-12);min-height:88px}
.p-zine .zine-ph{width:88px;height:88px}
.p-zine .zine-cap b{font-size:32px;line-height:40px}
.p-zine .zine-p6{display:block;padding-top:var(--sp-48)}
.p-zine .zine-tags{grid-template-columns:minmax(0,1fr);gap:var(--sp-8)}
.p-zine .zine-tags li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-8) var(--sp-12)}
.p-zine .zine-tags b{font-size:19px}
.p-zine .zine-tags li>span{flex:none;font-size:15px}
.p-zine .zine-tags .zine-fan{grid-column:auto}
.p-zine .zine-aside{display:flex;justify-content:flex-end;align-items:center;column-gap:var(--sp-24);margin-top:var(--sp-16)}
.p-zine .zine-d6{width:108px}
.p-zine .zine-kusa{position:static;width:64px}
.p-zine .zine-p7{padding-top:var(--sp-48)}
.p-zine .zine-p7,.p-zine .zine-p7 .zine-links{display:block}
.p-zine .zine-p7 .zine-links{display:flex;flex-direction:column;align-items:flex-start}
.p-zine .zine-gn{margin-bottom:var(--sp-16)}
.p-zine .zine-p8{padding:var(--sp-32) var(--sp-12) var(--sp-16)}
.p-zine .zine-cut{padding:var(--sp-24) var(--sp-12) var(--sp-16)}
.p-zine .zine-ticket{display:block}
.p-zine .zine-ask{width:160px;margin:0 auto var(--sp-12)}
.p-zine .zine-order{text-align:center}
.p-zine .zine-items{justify-content:center}
.p-zine .zine-items li{font-size:18px}
.p-zine .zine-how{font-size:16px;margin:var(--sp-12) 0}
.p-zine .zine-d8{position:absolute;right:var(--sp-8);top:var(--sp-8);width:56px;box-shadow:3px 3px 0 var(--cocoa)}
}
/* 320：紙の中の幅が足りず、ボタンの字が 2 行に割れないよう、面の左右の余白を詰める */
@media (max-width:359px){
.p-zine .zine-cap b{font-size:26px;line-height:36px}
.p-zine .zine-ev{grid-template-columns:72px minmax(0,1fr)}
.p-zine .zine-ph{width:72px;height:72px}
.p-zine .zine-hello .catch>.nw:first-child{font-size:18px}
.p-zine .zine-panel{padding-inline:var(--sp-8)}
.p-zine .zine-p8,.p-zine .zine-cut{padding-inline:var(--sp-4)}
.p-zine .zine-tags b{font-size:15px}
.p-zine .zine-tags li>span{font-size:13px}
.p-zine .zine-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
}
@media (prefers-reduced-motion:reduce){.p-zine .zine-op,.p-zine .zine-op-x,.p-zine .zine-op-y,.p-zine .zine-op-cup{animation:none}.p-zine .zine-go{transition:none}}
`;
export const plan = { id: 'zine', name: '折り本 ZINE', scenes, css };
