// F10 案 3「メニューブック」（menubook）。設計は tools/ux-10.md・tools/brief-10/menubook.md。
// 物語：席に置かれたメニューブックを開き、最後のページの注文票まで読む。
// 最初の画面の構図：開いた本の見開き（左ページ＝絵、右ページ＝もくじ）が中身の幅いっぱい。中央に綴じ目（のど）。
// 場面の進み方：見開きを 1 つずつめくる（どの見開きも 左＝絵、右＝文）。右の小口のつまみと、下のノンブルが進む。
const TABS = 5; // 見開き 5 つ（店先・人物・あゆみ・ハッシュタグ・ご依頼）に 1 つずつ

const tabs = (n) => `<i class="menubook-tabs" aria-hidden="true">${Array.from({ length: TABS }, (_, i) => `<b class="menubook-tab menubook-t${i + 1}${i + 1 === n ? ' is-on' : ''}"></b>`).join('')}</i>`;
const spread = (extra, n, no, left, right, head = '') => `<div class="menubook-spread ${extra}"><div class="menubook-book">${head}${tabs(n)}<div class="menubook-pg menubook-l">${left}</div><div class="menubook-pg menubook-r">${right}</div><p class="menubook-no">${no}</p></div></div>`;

const scenes = {
  // オープニング：閉じた本の表紙（箔押し風の印・「わんこカフェ」「MENU」）が左の辺を軸に開く → 見開き → 幕が引いて本物の店先
  intro: () => `<div class="menubook-op"><div class="menubook-ob"><i class="menubook-opg"></i><div class="menubook-oc"><div class="menubook-of"><span class="menubook-seal"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="#caf-cup-icon" x="0" y="0" width="48" height="48"/></svg></span><small>わんこカフェ</small><b>MENU</b></div><i class="menubook-oi"></i></div></div></div>`,

  // 店先：見開き 1 つ。左＝コーヒーポットを持つ店員、右＝ロゴ → ひとこと → Xでフォローする → もくじ
  top: (D) => {
    const T = D.top;
    const toc = `<nav class="menubook-toc" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="menubook-go" data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span><i class="menubook-lead" aria-hidden="true"></i><i class="menubook-paw" aria-hidden="true">${D.pawGlyph}</i></a>`).join('')}</nav>`;
    return `<div class="menubook-stack">${spread('menubook-s1', 1, '1',
      `<div class="menubook-art">${D.img('menubook-cover', { sizes: '(max-width:699px) 160px, 300px', alt: 'コーヒーポットを持つ店員のこてつ', eager: true })}</div>${D.deco('menubook-cup', 'menubook-coffee', '(max-width:699px) 64px, 96px')}`,
      `<div class="menubook-hello">${T.h1}${T.catchP}${T.ribbon}</div>${toc}`)}</div>`;
  },

  // こてつについて：人物 → あゆみ → ハッシュタグと SNS のリンク（見開き 3 つ。リンクの一覧はここ 1 か所）
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は F5 と同じ（2024年1月＝いまのモデルだけ裏づけあり。ほかの 2 つは時期を主張しないスタンプの絵）
    const pics = ['st-hajime', null, 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('menubook: あゆみの数と絵の数が合わない');
    const who = spread('menubook-s2', 2, '2 — 3',
      `<div class="menubook-photo">${D.img('profile5', { sizes: '(max-width:699px) 190px, 300px', alt: P.frameAlt })}${D.faceBtn(['profile5-wink', 'profile5-kira'])}</div>`,
      `<dl class="menubook-rows">${P.rows.map((r) => `<div class="menubook-row"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>`);
    const walk = spread('menubook-s3', 3, '4 — 5',
      `<div class="menubook-art">${D.img('tl-model', { sizes: '(max-width:699px) 150px, 230px', alt: '' })}</div>`,
      `<ol class="menubook-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="menubook-ev"><span class="menubook-ph" aria-hidden="true">${pics[i] ? D.img(pics[i], { sizes: '72px' }) : D.pawGlyph}</span><p class="menubook-cap">${c.html}</p></li>`).join('')}</ol>`,
      D.anim('menubook-nap', 'a-lie', '112px'));
    const tags = spread('menubook-s4', 4, '6 — 7',
      `<div class="menubook-art">${D.deco('menubook-cake', 'menubook-cake', '(max-width:699px) 150px, 270px')}</div>`,
      `<ul class="menubook-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}</ul>
<p class="menubook-fan">${P.fan}</p>
<div class="menubook-goal"><p class="menubook-gt">${P.goalT}</p><p class="menubook-gn">${P.goalN}</p></div>
<ul class="menubook-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul>`);
    return `${P.h2}<div class="menubook-stack">${who}${walk}${tags}</div>`;
  },

  // お仕事のご依頼：最後の見開き。左＝フォークを持つ SD、右＝注文票（頼めること → 連絡のしかた → XのDMで連絡する → 実績へ）
  contact: (D) => {
    const C = D.contact;
    return `${C.h2}<div class="menubook-stack">${spread('menubook-s5', 5, '8 — 9',
      `<div class="menubook-art">${D.deco('menubook-fork', 'menubook-fork', '(max-width:699px) 130px, 260px')}</div>`,
      `<div class="menubook-slip">${D.phrase(`<ul class="menubook-items">${C.items.map((t) => `<li><i class="menubook-ck" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="menubook-how">${C.how}</p>`)}
<p class="menubook-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="menubook-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p></div>`)}</div>`;
  },
};

const css = `
/* ===== オープニング：閉じた本が机に置かれ、表紙が左の辺を軸に開く → 幕（机）が消えて本物の店先 ===== */
.p-menubook #intro{background:none;animation:menubook-out 60ms linear 2.3s both}
.p-menubook .menubook-op{position:absolute;inset:0;background:var(--wood-a);overflow:hidden;animation:menubook-fade 500ms linear 1.75s both}
.p-menubook .menubook-ob{position:absolute;left:var(--gut);right:var(--gut);top:88px;box-sizing:border-box;max-width:var(--ax);height:632px;margin:0 auto;perspective:2200px;animation:menubook-slide 900ms cubic-bezier(.6,.02,.2,1) .75s both}
.p-menubook .menubook-opg{position:absolute;top:0;bottom:0;right:0;width:50%;box-sizing:border-box;border:8px solid var(--cocoa);border-left:0;border-radius:0 var(--r-l) var(--r-l) 0;background-color:#fffbf0;background-image:linear-gradient(90deg,rgba(90,58,44,.2),rgba(90,58,44,0) 14%),var(--fib)}
.p-menubook .menubook-oc{position:absolute;top:0;bottom:0;left:50%;width:50%;transform-style:preserve-3d;transform-origin:0 50%;animation:menubook-open 900ms cubic-bezier(.6,.02,.2,1) .75s both,menubook-pop 420ms var(--spring) 0s backwards}
.p-menubook .menubook-of,.p-menubook .menubook-oi{position:absolute;inset:0;box-sizing:border-box;backface-visibility:hidden}
.p-menubook .menubook-of{display:flex;flex-direction:column;align-items:center;justify-content:center;row-gap:var(--sp-8);border-radius:0 var(--r-l) var(--r-l) 0;background:var(--cocoa);box-shadow:inset 0 0 0 10px var(--cocoa),inset 0 0 0 13px #e8c46a,var(--sh-rest) rgba(90,58,44,.3);color:#f6dc9a}
.p-menubook .menubook-seal{display:block;width:104px;height:104px;box-sizing:border-box;padding:var(--sp-16);border:3px solid #e8c46a;border-radius:50%;box-shadow:inset 0 0 0 5px var(--cocoa),inset 0 0 0 7px #e8c46a;background:radial-gradient(circle at 35% 30%,#f6dc9a,#d9a94a);color:var(--cocoa)}
.p-menubook .menubook-seal svg{display:block;width:100%;height:100%}
.p-menubook .menubook-of small{margin-top:var(--sp-8);font:500 17px/24px var(--f-body);letter-spacing:.3em;text-indent:.3em}
.p-menubook .menubook-of b{font:400 48px/56px var(--f-pop);letter-spacing:.2em;text-indent:.2em}
.p-menubook .menubook-oi{transform:rotateY(180deg);border:8px solid var(--cocoa);border-right:0;border-radius:var(--r-l) 0 0 var(--r-l);background-color:#fffbf0;background-image:linear-gradient(270deg,rgba(90,58,44,.2),rgba(90,58,44,0) 14%),var(--fib)}
@keyframes menubook-open{from{transform:rotateY(0deg)}to{transform:rotateY(-178deg)}}
@keyframes menubook-slide{from{translate:-25% 0}to{translate:0 0}}
@keyframes menubook-pop{from{scale:.94}to{scale:1}}
@keyframes menubook-fade{from{opacity:1}to{opacity:0}}
@keyframes menubook-out{from{opacity:1}to{opacity:0}}

/* ===== 本（どの見開きも同じ部品。机＝木の 1 色、表紙＝ココアの厚紙が 8px のぞく、ページ＝繊維のクリームの紙） ===== */
.p-menubook #top{padding:var(--sp-24) var(--gut) var(--sp-32);background:var(--wood-a)}
.p-menubook #profile{padding:var(--sp-24) var(--gut) var(--sp-48);background:var(--wood-a)}
.p-menubook #contact{padding:var(--sp-24) var(--gut) var(--sp-48);background:var(--wood-a)}
.p-menubook #profile .hd,.p-menubook #contact .hd{margin-bottom:var(--sp-24)}
.p-menubook .menubook-stack{display:flex;flex-direction:column;row-gap:var(--sp-32);max-width:var(--ax);margin:0 auto}
.p-menubook .menubook-spread{position:relative}
.p-menubook .menubook-book{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);box-sizing:border-box;padding:8px;background:var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-menubook .menubook-pg{position:relative;box-sizing:border-box;min-width:0;background-color:#fffbf0;box-shadow:inset 0 -3px 0 #efe0c2}
.p-menubook .menubook-l{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:var(--sp-32);border-radius:var(--r-m) 0 0 var(--r-m);background-image:linear-gradient(270deg,rgba(90,58,44,.2),rgba(90,58,44,0) 14%),var(--fib)}
.p-menubook .menubook-r{padding:var(--sp-24) var(--sp-48) var(--sp-48);border-radius:0 var(--r-m) var(--r-m) 0;background-image:linear-gradient(90deg,rgba(90,58,44,.2),rgba(90,58,44,0) 14%),var(--fib);transform-origin:0 50%}
.p-menubook .menubook-no{position:absolute;left:50%;bottom:var(--sp-16);translate:-50% 0;margin:0;padding:0 var(--sp-8);background:#fffbf0;border-radius:var(--r-s);text-align:center;white-space:nowrap;font:500 15px/20px var(--f-body);letter-spacing:.2em;text-indent:.2em;color:var(--cocoa);pointer-events:none}
.p-menubook .menubook-art{display:flex;justify-content:center;align-items:flex-end}
.p-menubook .menubook-art img{display:block;width:auto;max-width:100%}
.p-menubook .menubook-tabs{position:absolute;top:var(--sp-32);right:-20px;z-index:3;display:grid;row-gap:var(--sp-8);pointer-events:none}
.p-menubook .menubook-tab{display:block;width:30px;height:40px;box-sizing:border-box;border:2px solid var(--cocoa);border-left-width:0;border-radius:0 var(--r-s) var(--r-s) 0;background:var(--strawberry);transition:translate .3s var(--out)}
.p-menubook .menubook-t2{background:#f2c14e}
.p-menubook .menubook-t3{background:#8fc9b4}
.p-menubook .menubook-t4{background:#9cc3e6}
.p-menubook .menubook-t5{background:var(--latte)}
.p-menubook .menubook-tab.is-on{translate:6px 0;box-shadow:3px 3px 0 rgba(90,58,44,.28)}
.p-menubook .menubook-cup{position:absolute;right:var(--sp-24);bottom:var(--sp-48);z-index:1;display:block;width:88px;pointer-events:none}
.p-menubook .menubook-cup img,.p-menubook .menubook-cake img,.p-menubook .menubook-fork img{display:block;width:100%;height:auto}
.p-menubook .menubook-nap{position:absolute;right:var(--sp-96);bottom:calc(100% - 14px);z-index:4;display:block;width:104px;pointer-events:none}
.p-menubook .menubook-nap img{display:block;width:100%;height:auto}

/* ===== 店先 ===== */
.p-menubook .menubook-s1 .menubook-art img{height:400px}
.p-menubook .menubook-hello{display:flex;flex-direction:column;align-items:center;text-align:center}
.p-menubook .menubook-hello .h1wrap{max-width:none;width:min(100%,264px);padding:0}
.p-menubook .menubook-hello .h1-logo img{width:100%}
.p-menubook .menubook-hello .catch{max-width:none;margin:var(--sp-8) var(--sp-4) var(--sp-16)}
.p-menubook .menubook-hello .ribbon{margin:0 auto}
.p-menubook .menubook-toc{display:grid;margin-top:var(--sp-16)}
.p-menubook .menubook-go{display:flex;align-items:center;column-gap:var(--sp-8);min-height:44px;box-sizing:border-box;padding:0 var(--sp-8);border-radius:var(--r-s);color:var(--cocoa);text-decoration:none;font:500 18px/24px var(--f-head);transition:background-color .2s var(--out)}
.p-menubook .menubook-lead{flex:1;min-width:var(--sp-16);height:0;border-bottom:2px dotted rgba(90,58,44,.55);translate:0 5px}
.p-menubook .menubook-paw{flex:none;display:block;width:20px;height:20px;color:var(--strawberry)}
.p-menubook .menubook-paw svg,.p-menubook .menubook-ck svg,.p-menubook .menubook-ph svg{display:block;width:100%;height:100%}
.p-menubook .menubook-go:is(:hover,:focus-visible){background-color:#fff0d2}
.p-menubook .menubook-go:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}

/* ===== こてつについて：品書きの行（点線） ===== */
.p-menubook .menubook-photo{position:relative;box-sizing:border-box;width:min(100%,250px);padding:var(--sp-8);background:#fff;border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:var(--shs-rest) rgba(90,58,44,.3);rotate:-1.5deg}
.p-menubook .menubook-photo img{display:block;width:100%;height:auto;aspect-ratio:600/755;object-fit:cover;border-radius:var(--r-s)}
.p-menubook .menubook-rows{margin:0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-menubook .menubook-row{display:grid;grid-template-columns:8em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dotted rgba(90,58,44,.5)}
.p-menubook .menubook-row:last-child{border-bottom:0}
.p-menubook .menubook-row dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-menubook .menubook-row dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-menubook .menubook-row .lk{min-height:44px}
.p-menubook .menubook-s3 .menubook-art img{height:280px}
.p-menubook .menubook-tl{list-style:none;margin:0;padding:0;display:grid}
.p-menubook .menubook-ev{display:grid;grid-template-columns:72px minmax(0,1fr);column-gap:var(--sp-16);align-items:center;min-height:64px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dotted rgba(90,58,44,.5)}
.p-menubook .menubook-ev:last-child{border-bottom:0}
.p-menubook .menubook-ph{display:block;width:72px;height:72px;box-sizing:border-box;overflow:hidden;padding:0;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8}
.p-menubook .menubook-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-menubook .menubook-ev:nth-child(1) .menubook-ph img{object-position:50% 80%}
.p-menubook .menubook-ph svg{padding:var(--sp-16);box-sizing:border-box;color:var(--strawberry)}
.p-menubook .menubook-cap{margin:0}
.p-menubook .menubook-cap b{display:block;font:400 26px/36px var(--f-pop);color:var(--cocoa)}
.p-menubook .menubook-cap span{display:block;font:500 17px/24px var(--f-body);color:var(--cocoa)}
.p-menubook .menubook-s4 .menubook-art{position:relative}
.p-menubook .menubook-cake{position:relative;display:block;width:min(100%,270px)}
.p-menubook .menubook-tags{list-style:none;margin:0;padding:0;display:grid}
.p-menubook .menubook-tags li{display:grid;grid-template-columns:auto minmax(8px,1fr) auto;column-gap:var(--sp-8);align-items:baseline;min-height:34px;box-sizing:border-box;padding:var(--sp-4) 0}
.p-menubook .menubook-tags li::before{content:"";grid-column:2;grid-row:1;align-self:center;height:0;border-bottom:2px dotted rgba(90,58,44,.55);translate:0 4px}
.p-menubook .menubook-tags li>b{grid-column:1;grid-row:1;font:400 18px/24px var(--f-pop);color:var(--cocoa)}
.p-menubook .menubook-tags li>span{grid-column:3;grid-row:1;font:500 15px/24px var(--f-body);color:var(--cocoa);text-align:right}
.p-menubook .menubook-tags b span{font:inherit;color:inherit}
.p-menubook .menubook-fan{margin:var(--sp-8) 0 0;padding:var(--sp-4) var(--sp-16);background:#ffe6e9;border:2px dashed var(--cocoa);border-radius:var(--r-m);font:400 17px/24px var(--f-pop);color:var(--cocoa);text-align:center}
.p-menubook .menubook-goal{margin-top:var(--sp-16);text-align:center}
.p-menubook .menubook-gt{margin:0;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-menubook .menubook-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-menubook .menubook-links{list-style:none;margin:var(--sp-12) 0 0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-8) var(--sp-16)}

/* ===== お仕事のご依頼：注文票 ===== */
.p-menubook .menubook-fork{position:relative;display:block;width:min(100%,260px)}
.p-menubook .menubook-slip{box-sizing:border-box;padding:var(--sp-16) var(--sp-24);background:#fffdf8;border:2px dashed rgba(90,58,44,.6);border-radius:var(--r-m);text-align:center}
.p-menubook .menubook-items{list-style:none;margin:0;padding:0;display:grid;text-align:left}
.p-menubook .menubook-items li{display:flex;align-items:center;column-gap:var(--sp-12);min-height:48px;border-bottom:2px dotted rgba(90,58,44,.5);font:400 19px/28px var(--f-pop);color:var(--cocoa)}
.p-menubook .menubook-ck{flex:none;display:block;width:26px;height:26px;box-sizing:border-box;padding:3px;border:2px solid var(--cocoa);border-radius:6px;background:#fff;color:var(--strawberry)}
.p-menubook .menubook-how{margin:var(--sp-16) 0;font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-menubook .menubook-act,.p-menubook .menubook-sub{margin:0}
.p-menubook .menubook-sub{margin-top:var(--sp-4)}

/* ===== 遊び：見開きが画面に入るとき、右ページが少し起きてから寝る（対応していないブラウザーと reduced-motion では寝たまま） ===== */
@supports (animation-timeline:view()){
@media (prefers-reduced-motion:no-preference){
.p-menubook .menubook-r{animation:menubook-wake linear both;animation-timeline:view();animation-range:entry 0% entry 70%}
}
}
@keyframes menubook-wake{from{transform:perspective(1800px) rotateY(-10deg)}to{transform:perspective(1800px) rotateY(0deg)}}

@media (max-width:1099px){
.p-menubook .menubook-r{padding-inline:var(--sp-32)}
.p-menubook .menubook-row{grid-template-columns:7em minmax(0,1fr)}
.p-menubook .menubook-nap{right:var(--sp-48)}
.p-menubook .menubook-slip{padding-inline:var(--sp-16)}
}
/* 390：見開きをやめて 1 ページずつ縦に積む。左の辺に綴じ穴（丸 6 つ） */
@media (max-width:699px){
.p-menubook #top{padding:var(--sp-16) var(--gut) var(--sp-32)}
.p-menubook #profile,.p-menubook #contact{padding:var(--sp-16) var(--gut) var(--sp-48)}
.p-menubook .menubook-ob{left:0;right:0;width:min(76vw,320px);height:440px;margin:0 auto;top:calc(50vh - 220px);animation:none}
.p-menubook .menubook-oc{left:0;width:100%}
.p-menubook .menubook-opg{width:100%;border-left:8px solid var(--cocoa)}
.p-menubook .menubook-book{grid-template-columns:minmax(0,1fr)}
.p-menubook .menubook-book::before{content:"";position:absolute;left:14px;top:var(--sp-16);bottom:var(--sp-16);z-index:2;width:16px;background:radial-gradient(circle at 8px 50%,var(--wood-a) 0 5px,var(--cocoa) 5px 7px,transparent 7px) 0 0/16px 16.6667% repeat-y;pointer-events:none}
.p-menubook .menubook-l{padding:var(--sp-16) var(--sp-16) var(--sp-8) var(--sp-32);border-radius:var(--r-m) var(--r-m) 0 0;background-image:var(--fib)}
.p-menubook .menubook-r{padding:var(--sp-16) var(--sp-8) var(--sp-48) var(--sp-32);border-radius:0 0 var(--r-m) var(--r-m);background-image:linear-gradient(180deg,rgba(90,58,44,.14),rgba(90,58,44,0) 20px),var(--fib)}
.p-menubook .menubook-tabs{right:-12px;top:var(--sp-24);row-gap:var(--sp-4)}
.p-menubook .menubook-tab{width:18px;height:28px}
.p-menubook .menubook-tab.is-on{translate:3px 0}
.p-menubook .menubook-art{height:180px;align-items:center}
.p-menubook .menubook-s1 .menubook-art img,.p-menubook .menubook-s3 .menubook-art img{height:180px}
.p-menubook .menubook-cup{right:var(--sp-16);bottom:var(--sp-8);width:64px}
.p-menubook .menubook-photo{width:min(100%,170px)}
.p-menubook .menubook-cake{width:min(100%,140px)}
.p-menubook .menubook-fork{width:auto;height:170px}
.p-menubook .menubook-fork img{width:auto;height:100%}
.p-menubook .menubook-nap{right:var(--sp-24);width:80px}
.p-menubook .menubook-hello .h1wrap{width:min(100%,264px)}
.p-menubook .menubook-row{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-menubook .menubook-row dt{font-size:15px}
.p-menubook .menubook-row dd{font-size:16px;line-height:24px}
.p-menubook .menubook-ev{grid-template-columns:64px minmax(0,1fr);column-gap:var(--sp-12)}
.p-menubook .menubook-ph{width:64px;height:64px}
.p-menubook .menubook-cap b{font-size:22px;line-height:28px}
.p-menubook .menubook-tags li>b{font-size:16px;line-height:24px}
.p-menubook .menubook-tags li>span{font-size:14px}
.p-menubook .menubook-slip{padding:var(--sp-8) var(--sp-8)}
.p-menubook .menubook-items li{font-size:17px}
.p-menubook .menubook-how{font-size:16px}
}
/* 320：紙の中の幅が足りず、ボタンの字が 2 行に割れるので、本の縁と紙の余白を詰める。綴じ穴はやめる */
@media (max-width:359px){
.p-menubook .menubook-book{padding:4px}
.p-menubook .menubook-book::before{display:none}
.p-menubook .menubook-l{padding-inline:var(--sp-8)}
.p-menubook .menubook-r{padding-inline:var(--sp-8)}
.p-menubook .menubook-slip{padding-inline:var(--sp-8)}
.p-menubook .menubook-row{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-menubook .menubook-tags li>b{font-size:15px}
.p-menubook .menubook-tags li>span{font-size:13px}
.p-menubook .menubook-tabs{display:none}
}
@media (prefers-reduced-motion:reduce){.p-menubook .menubook-ob,.p-menubook .menubook-oc,.p-menubook .menubook-op{animation:none}.p-menubook .menubook-go,.p-menubook .menubook-tab{transition:none}}
`;

export const plan = { id: 'menubook', name: 'メニューブック', scenes, css };
