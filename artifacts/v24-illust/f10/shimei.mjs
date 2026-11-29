// F10 案 9「本日の指名」（shimei）。設計は tools/ux-10.md、ブリーフは tools/brief-10/shimei.md。
// 物語：今日のこてつを指名する。表情を選ぶと、その気分のこてつが最後まで接客してくれる。
// 最初の画面の構図：腰から上の大きなこてつ 1 体（主役）。背後に縦書きの大きな表情名（飾り）。右に「指名札」（色帯に縦書きの表情名、穴と紐。ロゴ・ひとこと・ボタン）。足もとに表情のサムネイルを掛けた木の板（指名パネル）。
// 場面の進み方：操作で進む。店先で選んだ表情が、こてつについての顔・お仕事のご依頼のこてつまで、ページの中だけで残る（保存しない）。
import { phrase } from '../f4-wanko.mjs';

// 値・表示名・大きい絵（720px 幅。選ぶまで読まない）・サムネイル（順番はブリーフのまま）
const FACES = [
  ['niko', 'ニコニコ', 'shimei-niko', 'shimei-t-niko'],
  ['wink', 'ウインク', 'shimei-wink', 'shimei-t-wink'],
  ['doya', 'どや！', 'shimei-doya', 'shimei-t-doya'],
  ['kira', 'キラキラ', 'shimei-kira', 'shimei-t-kira'],
  ['tere', '照れ', 'shimei-tere', 'shimei-t-tere'],
  ['odoroki', '驚き', 'shimei-odoroki', 'shimei-t-odoroki'],
  ['naki', '泣き', 'shimei-naki', 'shimei-t-naki'],
  ['ikari', '怒り', 'shimei-ikari', 'shimei-t-ikari'],
  ['ni', 'ニッ', 'shimei-ni', 'shimei-t-ni'],
];
const NAME0 = FACES[0][1];
const nameI = `<i class="shimei-name" aria-hidden="true" data-shimei-name="${NAME0}"></i>`;

const scenes = {
  // オープニング：指名ボード。木の板の釘に、裏を向けた札が 3 枚。左から順にめくれて表情名が見え、中央のニコニコの札が前に出る。幕（クリームの地）ごと去る
  intro: (D) => {
    const pick = ['wink', 'niko', 'doya'].map((v) => FACES.find((f) => f[0] === v));
    const tag = ([, label, , thumb]) => `<i class="shimei-op-w"><i class="shimei-op-c"><b class="shimei-op-back"><span class="shimei-op-paw">${D.pawGlyph}</span></b><b class="shimei-op-front"><i class="shimei-op-fb"></i><span class="shimei-op-ph">${D.img(thumb, { sizes: '(max-width:699px) 24vw, 180px', alt: '' })}</span><span class="shimei-op-nm">${label}</span></b></i></i>`;
    return `<div class="shimei-op"><div class="shimei-op-board"><div class="shimei-op-in"><p class="shimei-op-plate">本日の指名</p><div class="shimei-op-rail">${pick.map(tag).join('')}</div></div></div></div>`;
  },

  // 店先：こてつ（主役）→ 指名札（ロゴ・ひとこと・Xでフォローする）→ 表情の指名パネル → 行き先
  top: (D) => {
    const T = D.top;
    return `
<div class="shimei-in">
<div class="shimei-stage">
<div class="shimei-left">${nameI}<figure class="shimei-fig">${D.img('shimei-niko', { sizes: '(max-width:699px) 62vw, 440px', alt: T.winAlt, eager: true }).replace('<img ', '<img data-shimei-big ')}</figure></div>
<div class="shimei-paper shimei-fuda"><i class="shimei-nail" aria-hidden="true"></i><i class="shimei-fband" aria-hidden="true"><i data-shimei-name="${NAME0}"></i></i><div class="shimei-fbody">${T.h1}${T.catchP}${T.ribbon}</div></div>
</div>
<div class="shimei-board" role="group" aria-label="表情を選ぶ">${FACES.map(([v, label, big, thumb], i) => `<button type="button" class="shimei-b" aria-pressed="${i === 0}" data-face="${v}" data-label="${label}" data-big="${D.srcOf(big)}" data-thumb="${D.srcOf(thumb)}"><span class="shimei-th">${D.img(thumb, { sizes: '64px', alt: '' })}</span><span class="shimei-bl">${label}</span></button>`).join('')}</div>
<p class="sr-only" aria-live="polite" data-shimei-live></p>
<nav class="shimei-go" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a data-entry="${r.entry}" href="${r.href}"><span data-entry-label>${r.label}</span></a>`).join('')}</nav>
</div>
`;
  },

  // こてつについて：人物紹介（キャラカード）→ これまでのあゆみ → ハッシュタグ → SNS のリンク
  profile: (D) => {
    const P = D.profile;
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('shimei: あゆみの数と絵の数が合わない');
    return `${P.h2}
<div class="shimei-in shimei-col">
<div class="shimei-card">
<div class="shimei-band" aria-hidden="true"><i data-shimei-name="${NAME0}"></i></div>
<div class="shimei-face">${D.img('shimei-t-niko', { sizes: '160px', alt: P.frameAlt }).replace('<img ', '<img data-shimei-thumb ')}</div>
<dl class="shimei-rows">${P.rows.map((r) => `<div class="shimei-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
</div>
<ol class="shimei-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="shimei-ev"><span class="shimei-ph" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:699px) 72px, 96px' })}</span><p class="shimei-cap">${c.html}</p></li>`).join('')}</ol>
<ul class="shimei-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}<li class="shimei-fan"><p>${P.fan}</p></li></ul>
<div class="shimei-foot"><div class="shimei-goal"><p class="shimei-gt">${P.goalT}</p><p class="shimei-gn">${P.goalN}</p></div>
<ul class="shimei-links" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>`;
  },

  // お仕事のご依頼：選んだ表情のこてつが、伝票を出す
  contact: (D) => {
    const C = D.contact;
    return `
  ${C.h2}
<div class="shimei-in">
<div class="shimei-order">
<div class="shimei-left shimei-who">${nameI}<figure class="shimei-fig">${D.img('shimei-niko', { sizes: '(max-width:699px) 60vw, 300px', alt: '' }).replace('<img ', '<img data-shimei-big ')}</figure></div>
<div class="shimei-slip">${D.deco('shimei-sign', 'p-sign', '96px')}
${phrase(`<ul class="shimei-items">${C.items.map((t) => `<li><i class="shimei-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="shimei-how">${C.how}</p>`)}
<p class="shimei-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="shimei-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
</div>
</div>`;
  },
};
const css = `
/* ===== オープニング：指名ボード。木の板の釘に札が 3 枚（裏向き）。左から順にめくれ、中央のニコニコの札が前に出る。幕（クリームの地）ごと去り、最後のコマは店先と同じ ===== */
.p-shimei #intro{background:none;animation:shimei-out 60ms linear 2.3s both}
.p-shimei .shimei-op{position:absolute;inset:0;display:grid;place-items:center;background:#fff5ec;animation:shimei-veil 400ms linear 1.9s both}
.p-shimei .shimei-op-board{container-type:inline-size;box-sizing:border-box;width:min(86vw,720px);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-shimei .shimei-op-in{padding:3cqw 5cqw 5cqw}
.p-shimei .shimei-op-plate{display:block;box-sizing:border-box;width:fit-content;margin:0 auto 6.5cqw;padding:.6cqw 5cqw;background:#fffdf8;border:3px solid var(--cocoa);border-radius:999px;font:400 4.4cqw/1.6 var(--f-pop);color:var(--cocoa)}
.p-shimei .shimei-op-rail{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:4cqw}
.p-shimei .shimei-op-rail::before{content:"";position:absolute;left:-2cqw;right:-2cqw;top:.6cqw;height:1.6cqw;background:var(--wood-s);border:2px solid var(--cocoa);border-radius:999px}
.p-shimei .shimei-op-w{position:relative;display:block;height:var(--op-h,44cqw);perspective:120cqw}
.p-shimei .shimei-op-w:nth-child(2){z-index:1;animation:shimei-pop 400ms var(--spring) 1.15s both}
.p-shimei .shimei-op-w:nth-child(odd){animation:shimei-dim 400ms linear 1.15s both}
.p-shimei .shimei-op-c{position:absolute;inset:0;display:block;transform-style:preserve-3d;transform-origin:50% 0;animation:shimei-flip 300ms var(--out) both}
.p-shimei .shimei-op-w:nth-child(1) .shimei-op-c{animation-delay:.2s}
.p-shimei .shimei-op-w:nth-child(2) .shimei-op-c{animation-delay:.5s}
.p-shimei .shimei-op-w:nth-child(3) .shimei-op-c{animation-delay:.8s}
.p-shimei .shimei-op-back,.p-shimei .shimei-op-front{position:absolute;inset:0;display:block;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:1.6cqw 1.6cqw 3cqw 3cqw;backface-visibility:hidden;box-shadow:0 .8cqw 0 rgba(90,58,44,.28)}
.p-shimei .shimei-op-back::before,.p-shimei .shimei-op-front::before{content:"";position:absolute;left:50%;top:1.2cqw;z-index:1;width:2.8cqw;height:2.8cqw;margin-left:-1.4cqw;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:50%;background:var(--wood-s)}
.p-shimei .shimei-op-back{background:#c23a50}
.p-shimei .shimei-op-paw{position:absolute;left:50%;top:55%;display:block;width:44%;translate:-50% -50%;color:#fff5ec;opacity:.9}
.p-shimei .shimei-op-paw svg{display:block;width:100%;height:auto}
.p-shimei .shimei-op-front{background:#fffdf8;transform:rotateY(180deg)}
.p-shimei .shimei-op-fb{display:block;height:6.4cqw;background:#c23a50}
.p-shimei .shimei-op-ph{display:block;width:66%;aspect-ratio:1;box-sizing:border-box;margin:3cqw auto 0;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;box-shadow:0 0 0 .8cqw #fff,0 0 0 1.5cqw var(--strawberry)}
.p-shimei .shimei-op-ph img{display:block;width:100%;height:100%;object-fit:cover}
.p-shimei .shimei-op-nm{display:block;margin-top:3cqw;text-align:center;font:400 4.8cqw/1.2 var(--f-pop);color:var(--cocoa);white-space:nowrap}
@keyframes shimei-flip{from{transform:rotateY(0deg)}to{transform:rotateY(180deg)}}
@keyframes shimei-pop{from{scale:1;translate:0 0}to{scale:1.14;translate:0 -2cqw}}
@keyframes shimei-dim{from{opacity:1}to{opacity:.55}}
@keyframes shimei-veil{from{opacity:1}to{opacity:0}}
@keyframes shimei-out{from{opacity:1}to{opacity:0}}

/* ===== 共通の部品（紙・表情名・大きい絵） ===== */
.p-shimei #top,.p-shimei #profile,.p-shimei #contact{background:#fff5ec}
.p-shimei .shimei-in{box-sizing:border-box;max-width:var(--ax);margin:0 auto}
.p-shimei .shimei-left{position:relative;min-height:0}
.p-shimei .shimei-name{position:absolute;left:var(--sp-24);top:0;z-index:0;display:block;writing-mode:vertical-rl;font:400 136px/1 var(--f-pop);font-style:normal;letter-spacing:.04em;color:#f6cdd3;white-space:nowrap;pointer-events:none;user-select:none}
.p-shimei .shimei-fig{position:relative;z-index:1;margin:0 0 0 auto;width:min(100%,440px)}
.p-shimei .shimei-fig img{display:block;width:100%;height:auto;aspect-ratio:720/943;object-fit:cover;object-position:50% 0}
.p-shimei .shimei-paper,.p-shimei .shimei-slip,.p-shimei .shimei-card,.p-shimei .shimei-foot{box-sizing:border-box;background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}

/* ===== 店先 ===== */
.p-shimei #top{padding:var(--sp-24) var(--gut) var(--sp-24)}
.p-shimei .shimei-stage{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);column-gap:var(--sp-48);align-items:center}
.p-shimei .shimei-stage .shimei-left{min-height:576px;display:flex;align-items:flex-end}
.p-shimei .shimei-stage .shimei-fig{margin:0 auto}
/* 指名札：釘に紐で掛けた札。色帯に縦書きの表情名（背後の大きな名前と同じ字） */
.p-shimei .shimei-fuda{position:relative;display:grid;grid-template-columns:72px minmax(0,1fr);justify-self:center;width:min(100%,500px);padding:0;border-radius:var(--r-s) var(--r-s) var(--r-l) var(--r-l)}
.p-shimei .shimei-fuda::before{content:"";position:absolute;left:calc(72px + (100% - 72px) / 2);top:var(--sp-16);width:24px;height:24px;margin-left:-12px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:50%;background:#fff5ec}
.p-shimei .shimei-nail{position:absolute;left:calc(72px + (100% - 72px) / 2);bottom:calc(100% - 28px);width:3px;height:68px;margin-left:-1.5px;background:var(--cocoa);pointer-events:none}
.p-shimei .shimei-nail::before{content:"";position:absolute;left:-6px;top:-4px;width:15px;height:15px;border-radius:50%;background:var(--cocoa)}
.p-shimei .shimei-fband{display:flex;align-items:center;justify-content:center;min-height:0;overflow:hidden;background:#c23a50;border-radius:calc(var(--r-s) - 3px) 0 0 calc(var(--r-l) - 3px)}
.p-shimei .shimei-fband i{writing-mode:vertical-rl;font:400 40px/1 var(--f-pop);font-style:normal;letter-spacing:.12em;color:#fff;white-space:nowrap}
.p-shimei .shimei-name::before,.p-shimei .shimei-band i::before,.p-shimei .shimei-fband i::before{content:attr(data-shimei-name)}
.p-shimei .shimei-fbody{display:flex;flex-direction:column;align-items:center;text-align:center;padding:var(--sp-48) var(--sp-24) var(--sp-32)}
.p-shimei .shimei-paper .h1wrap{max-width:none;width:min(100%,340px);padding:0}
.p-shimei .shimei-paper .h1-logo img{width:100%}
.p-shimei .shimei-paper .catch{max-width:none;margin:var(--sp-16) var(--sp-4) var(--sp-24)}
.p-shimei .shimei-paper .ribbon{margin:0 auto}
/* 指名パネル：木の板に丸いサムネイルを掛ける。選ばれた 1 枚はいちご色の輪とリボン */
.p-shimei .shimei-board{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));column-gap:var(--sp-4);box-sizing:border-box;margin-top:var(--sp-24);padding:var(--sp-16) var(--sp-16) var(--sp-12);background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -6px 0 var(--wood-s),var(--sh-rest) rgba(90,58,44,.3)}
.p-shimei .shimei-b{position:relative;display:flex;flex-direction:column;align-items:center;row-gap:var(--sp-8);min-height:44px;box-sizing:border-box;margin:0;padding:var(--sp-4) 0;border:0;border-radius:var(--r-m);background:none;color:var(--cocoa);font:inherit;cursor:pointer}
.p-shimei .shimei-b::before{content:"";position:absolute;left:50%;top:-8px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--cocoa)}
.p-shimei .shimei-th{display:block;width:64px;height:64px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;transition:box-shadow .2s var(--out),translate .2s var(--out)}
.p-shimei .shimei-th img{display:block;width:100%;height:100%;object-fit:cover}
.p-shimei .shimei-bl{display:block;padding:0 var(--sp-8);border-radius:999px;font:500 14px/24px var(--f-body);white-space:nowrap}
.p-shimei .shimei-b:hover .shimei-th{translate:0 -2px}
.p-shimei .shimei-b[aria-pressed="true"] .shimei-th{box-shadow:0 0 0 4px var(--strawberry)}
.p-shimei .shimei-b[aria-pressed="true"] .shimei-bl{background:#c23a50;color:#fff;font-weight:700}
.p-shimei .shimei-b:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}
/* 行き先：パネルの下の細い帯に字だけで */
.p-shimei .shimei-go{display:flex;flex-wrap:wrap;justify-content:center;column-gap:var(--sp-16);margin-top:var(--sp-12)}
.p-shimei .shimei-go a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-12);border-radius:999px;color:var(--cocoa);text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:5px;font:500 17px/24px var(--f-head)}
.p-shimei .shimei-go a:is(:hover,:focus-visible){background-color:#fffdf8}
.p-shimei .shimei-go a:focus-visible{outline:3px solid var(--strawberry);outline-offset:-3px}

/* ===== こてつについて ===== */
.p-shimei #profile{padding-inline:var(--gut)}
.p-shimei #profile .hd{margin-bottom:var(--sp-32)}
.p-shimei .shimei-col{display:flex;flex-direction:column;row-gap:var(--sp-24)}
.p-shimei .shimei-card{display:grid;grid-template-columns:72px 160px minmax(0,1fr);column-gap:var(--sp-32);align-items:center;overflow:hidden;padding-right:var(--sp-32)}
.p-shimei .shimei-band{align-self:stretch;display:flex;align-items:center;justify-content:center;background:#c23a50}
.p-shimei .shimei-name::before,.p-shimei .shimei-band i::before{content:attr(data-shimei-name)}
.p-shimei .shimei-band i{writing-mode:vertical-rl;font:400 28px/1 var(--f-pop);font-style:normal;letter-spacing:.1em;color:#fff;white-space:nowrap}
.p-shimei .shimei-face{width:160px;height:160px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8;box-shadow:0 0 0 4px #fff,0 0 0 7px var(--strawberry)}
.p-shimei .shimei-face img{display:block;width:100%;height:100%;object-fit:cover}
.p-shimei .shimei-rows{margin:0;padding:var(--sp-8) 0;display:grid;grid-template-columns:minmax(0,1fr)}
.p-shimei .shimei-r{display:grid;grid-template-columns:9em minmax(0,1fr);column-gap:var(--sp-12);align-items:center;min-height:52px;box-sizing:border-box;padding:var(--sp-4) 0;border-bottom:2px dashed rgba(90,58,44,.3)}
.p-shimei .shimei-r:last-child{border-bottom:0}
.p-shimei .shimei-r dt{font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-shimei .shimei-r dd{margin:0;font:700 19px/28px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-r .lk{min-height:44px}
.p-shimei .shimei-tl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:var(--sp-24)}
.p-shimei .shimei-ev{display:flex;align-items:center;column-gap:var(--sp-16);box-sizing:border-box;padding:var(--sp-12) var(--sp-16);background:#fffdf8;border:2px solid var(--cocoa);border-left:10px solid #c23a50;border-radius:var(--r-m);box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.p-shimei .shimei-ph{flex:none;display:block;width:96px;height:96px;box-sizing:border-box;overflow:hidden;border:3px solid var(--cocoa);border-radius:50%;background:#fffdf8}
.p-shimei .shimei-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.p-shimei .shimei-ev:nth-child(1) .shimei-ph img{object-position:50% 80%}
.p-shimei .shimei-cap{margin:0}
.p-shimei .shimei-cap b{display:block;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-shimei .shimei-cap span{display:block;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-tags{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-16)}
.p-shimei .shimei-tags li{position:relative;box-sizing:border-box;padding:var(--sp-16) var(--sp-16) var(--sp-8);background:#fffdf8;border:2px solid var(--cocoa);border-left:8px solid #c23a50;border-radius:var(--r-m);box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.p-shimei .shimei-tags li::before{content:"";position:absolute;left:calc(50% - 5px);top:var(--sp-4);width:10px;height:10px;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:50%;background:#fff5ec}
.p-shimei .shimei-tags li::after{content:"";position:absolute;left:calc(50% - 1px);top:-2px;width:2px;height:var(--sp-8);background:var(--cocoa)}
.p-shimei .shimei-tags b{display:block;font:400 19px/28px var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-shimei .shimei-tags b span{font:inherit;color:inherit}
.p-shimei .shimei-tags li>span{display:block;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-tags .shimei-fan{display:flex;align-items:center;background:#fde3e6}
.p-shimei .shimei-fan p{margin:0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-foot{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--sp-32);align-items:center;padding:var(--sp-16) var(--sp-32)}
.p-shimei .shimei-gt{margin:0;font:400 22px/32px var(--f-pop);color:var(--cocoa)}
.p-shimei .shimei-gn{margin:var(--sp-4) 0 0;font:500 16px/24px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-12) var(--sp-16)}

/* ===== お仕事のご依頼：選んだ表情のこてつが伝票を出す ===== */
.p-shimei #contact{padding-bottom:var(--sp-48)}
.p-shimei .shimei-order{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);column-gap:var(--sp-48);align-items:end}
.p-shimei .shimei-who .shimei-name{font-size:72px}
.p-shimei .shimei-who .shimei-fig{width:min(100%,300px)}
.p-shimei .shimei-slip{position:relative;align-self:center;padding:var(--sp-24) var(--sp-96) var(--sp-24) var(--sp-32);border-left:12px solid #c23a50;text-align:center}
.p-shimei .shimei-sign{position:absolute;right:var(--sp-16);top:var(--sp-16);display:block;width:72px;pointer-events:none}
.p-shimei .shimei-sign img{display:block;width:100%;height:auto}
.p-shimei .shimei-items{list-style:none;margin:0 auto;padding:var(--sp-8) 0;display:flex;flex-wrap:wrap;justify-content:center;gap:var(--sp-4) var(--sp-32);border-block:2px dashed rgba(90,58,44,.4)}
.p-shimei .shimei-items li{display:flex;align-items:center;column-gap:var(--sp-8);min-height:40px;font:400 20px/28px var(--f-pop);color:var(--cocoa)}
.p-shimei .shimei-ok{flex:none;display:block;width:22px;height:22px;color:var(--strawberry);rotate:-12deg}
.p-shimei .shimei-ok svg{display:block;width:100%;height:100%}
.p-shimei .shimei-how{margin:var(--sp-24) 0 var(--sp-16);font:500 17px/28px var(--f-body);color:var(--cocoa)}
.p-shimei .shimei-act,.p-shimei .shimei-sub{margin:0}
.p-shimei .shimei-sub{margin-top:var(--sp-4)}

@media (max-width:1099px){
.p-shimei .shimei-stage{column-gap:var(--sp-24)}
.p-shimei .shimei-name{font-size:112px}
.p-shimei .shimei-stage .shimei-left{min-height:471px}
.p-shimei .shimei-fig{width:min(100%,360px)}
.p-shimei .shimei-fband i{font-size:32px}
.p-shimei .shimei-fuda{grid-template-columns:56px minmax(0,1fr)}
.p-shimei .shimei-fuda::before,.p-shimei .shimei-nail{left:calc(56px + (100% - 56px) / 2)}
.p-shimei .shimei-fbody{padding-inline:var(--sp-12)}
.p-shimei .shimei-who .shimei-name{font-size:56px}
.p-shimei .shimei-card{grid-template-columns:56px 128px minmax(0,1fr);column-gap:var(--sp-24)}
.p-shimei .shimei-face{width:128px;height:128px}
.p-shimei .shimei-r{grid-template-columns:7em minmax(0,1fr)}
.p-shimei .shimei-tl{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12)}
.p-shimei .shimei-tags{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-shimei .shimei-foot{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-12);text-align:center}
.p-shimei .shimei-order{column-gap:var(--sp-24);grid-template-columns:minmax(0,240px) minmax(0,1fr)}
.p-shimei .shimei-slip{padding-right:var(--sp-96)}
}
@media (max-width:699px){
.p-shimei #top{padding:var(--sp-16) var(--gut) var(--sp-16)}
.p-shimei .shimei-stage{grid-template-columns:minmax(0,1fr)}
.p-shimei .shimei-stage .shimei-left{min-height:0;display:block}
.p-shimei .shimei-stage .shimei-fig{width:min(70vw,276px);margin:0 var(--sp-8) 0 auto}
.p-shimei .shimei-name{font-size:64px;left:0;letter-spacing:0}
.p-shimei .shimei-fuda{position:relative;z-index:2;width:100%;margin-top:calc(var(--sp-12) * -10);grid-template-columns:44px minmax(0,1fr)}
.p-shimei .shimei-fuda::before{left:calc(44px + (100% - 44px) / 2);top:var(--sp-8);width:20px;height:20px;margin-left:-10px}
.p-shimei .shimei-nail{display:none}
.p-shimei .shimei-fband i{font-size:22px}
.p-shimei .shimei-fbody{padding:var(--sp-24) var(--sp-12) var(--sp-12)}
.p-shimei .shimei-paper .h1wrap{width:min(100%,224px)}
.p-shimei .shimei-paper .catch{margin:var(--sp-8) var(--sp-4) var(--sp-12)}
.p-shimei .shimei-board{display:flex;justify-content:flex-start;column-gap:var(--sp-4);overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:thin;margin-top:var(--sp-12);padding:var(--sp-16) var(--sp-8) var(--sp-8)}
.p-shimei .shimei-b{flex:none;width:72px;row-gap:var(--sp-4);scroll-snap-align:start}
.p-shimei .shimei-th{width:56px;height:56px}
.p-shimei .shimei-b::before{top:-6px}
.p-shimei .shimei-bl{padding:0 var(--sp-4);font-size:13px}
.p-shimei .shimei-go{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:var(--sp-8)}
.p-shimei .shimei-go a{font-size:16px;padding:0 var(--sp-8)}
.p-shimei #profile .hd{margin-bottom:var(--sp-24)}
.p-shimei .shimei-card{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"band face" "band rows";row-gap:var(--sp-8);padding:0 var(--sp-12) 0 0;column-gap:var(--sp-12);align-items:start}
.p-shimei .shimei-band{grid-area:band}
.p-shimei .shimei-band i{font-size:22px}
.p-shimei .shimei-face{grid-area:face;justify-self:center;margin-top:var(--sp-16);width:112px;height:112px}
.p-shimei .shimei-rows{grid-area:rows}
.p-shimei .shimei-r{grid-template-columns:6.5em minmax(0,1fr);min-height:48px}
.p-shimei .shimei-r dt{font-size:15px}
.p-shimei .shimei-r dd{font-size:16px;line-height:24px}
.p-shimei .shimei-ph{width:72px;height:72px}
.p-shimei .shimei-ev{padding:var(--sp-8) var(--sp-12);column-gap:var(--sp-12)}
.p-shimei .shimei-cap b{font-size:20px;line-height:28px}
.p-shimei .shimei-tags{grid-template-columns:minmax(0,1fr);gap:var(--sp-8)}
.p-shimei .shimei-tags li{display:flex;align-items:baseline;justify-content:space-between;column-gap:var(--sp-8);padding:var(--sp-16) var(--sp-12) var(--sp-8)}
.p-shimei .shimei-tags b{font-size:17px}
.p-shimei .shimei-tags li>span{flex:none;font-size:14px}
.p-shimei .shimei-foot{padding:var(--sp-16) var(--sp-12)}
.p-shimei .shimei-gt{font-size:20px}
.p-shimei .shimei-order{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-16)}
.p-shimei .shimei-who .shimei-name{font-size:56px}
.p-shimei .shimei-who .shimei-fig{width:min(60vw,240px);margin:0 auto}
.p-shimei .shimei-slip{padding:var(--sp-64) var(--sp-16) var(--sp-16) var(--sp-16);border-left-width:8px}
.p-shimei .shimei-sign{width:48px;right:var(--sp-12);top:var(--sp-8)}
.p-shimei .shimei-items li{font-size:17px}
.p-shimei .shimei-how{margin:var(--sp-16) 0 var(--sp-12);font-size:16px}
.p-shimei .shimei-op-w{--op-h:58cqw}
.p-shimei .shimei-op-ph{width:72%}
.p-shimei .shimei-op-nm{font-size:5.4cqw}
.p-shimei .shimei-op-plate{font-size:5cqw}
}
@media (max-width:359px){
.p-shimei .shimei-fbody{padding-inline:var(--sp-8)}
.p-shimei .shimei-tags b{font-size:15px}
.p-shimei .shimei-tags li>span{font-size:13px}
.p-shimei .shimei-bl{font-size:12px;padding:0}
.p-shimei .shimei-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-shimei .shimei-r dt{font-size:14px}
.p-shimei .shimei-card{grid-template-columns:32px minmax(0,1fr)}
.p-shimei .shimei-band i{font-size:18px}
}
@media (prefers-reduced-motion:reduce){.p-shimei .shimei-op,.p-shimei .shimei-op-w,.p-shimei .shimei-op-c{animation:none}.p-shimei .shimei-op-c{transform:rotateY(180deg)}.p-shimei .shimei-op-w:nth-child(2){scale:1.14;translate:0 -2cqw}.p-shimei .shimei-op-w:nth-child(odd){opacity:.55}.p-shimei .shimei-th{transition:none}}
`;

// 表情名の飾り字は ::before が data-shimei-name を出す（本文ではないので、字として読ませない）。選んだ表情はこのページの中だけで持つ（保存しない）。絵は選ぶまで読まない。読み込めてから替える（連打は最後の 1 回だけ。読めなければ替えない）
const js = `
(function(){
  var btns=[].slice.call(document.querySelectorAll('.shimei-b'));
  if(!btns.length) return;
  var bigs=[].slice.call(document.querySelectorAll('[data-shimei-big]'));
  var thumb=document.querySelector('[data-shimei-thumb]');
  var names=[].slice.call(document.querySelectorAll('[data-shimei-name]'));
  var live=document.querySelector('[data-shimei-live]');
  var seq=0;
  function put(img,url){img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=url;}
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      var n=++seq,left=2,label=b.getAttribute('data-label');
      if(live) live.textContent='表情：'+label;
      function ready(){
        if(--left||n!==seq) return;
        bigs.forEach(function(i){put(i,b.getAttribute('data-big'));});
        if(thumb) put(thumb,b.getAttribute('data-thumb'));
        names.forEach(function(e){e.setAttribute('data-shimei-name',label);});
      }
      [b.getAttribute('data-big'),b.getAttribute('data-thumb')].forEach(function(u){
        var im=new Image();im.onload=ready;im.src=u;
      });
    });
  });
})();
`;

export const plan = { id: 'shimei', name: '本日の指名', scenes, css, js };
