// F10 案「お出迎え2（光と壁）」（omukae2）。f10/omukae.mjs の写しに、光と壁（../light.mjs）を重ねた案。お出迎え（omukae）の出力は変わらない。設計は tools/ux-omukae.md。
// 足したのは影と光だけ（物は増やさない）：壁の明暗・日よけの影の帯・電球のにじみ・ロゴと看板の影・天板の厚みと縁のハイライト・木のつやと木目・伝票の接地の影。絵は omukae の omukae-kote を借りる（build.mjs の dimsFrom）
// 物語：わんこカフェに着くと、カウンターの向こうからこてつが身を乗り出し、手をふって迎えてくれる。
// 最初の画面の構図：層を分けた 1 枚の絵（画面の高さいっぱい）。奥＝F5 の壁・日よけ・ガーランド、中＝腰から上を大きく使ったこてつ（右。手をふる）、手前＝カウンターとその上のカップ・伝票、いちばん手前＝ぼけた明かり。左にロゴとひとこと、主ボタン。カウンターの面に行き先の黒板。
// 動き：こてつだけが小さくゆれ、マウスで層が少しずつずれる。「動きを止める」で全部止まる（reduced-motion・画面の外・タブが裏 でも止まる）。
// 作り替えるのはオープニングと店先だけ。こてつについて・お仕事のご依頼は F5 の場面をそのまま使う（下の「F5 の場面を借りる」）。
import { f5Plan } from '../f5-wanko.mjs';
// 丸い看板の中のカップは、素材のコーヒーの絵（o-coffee）にする。手前のカウンターには同じ絵を置かない（看板と重なるので）。F6b と同じ部品（看板の SVG からカップを抜く signFinish・絵を重ねる signCup）
import { signCup, signCupCSS, signFinish } from '../f6-wanko.mjs';
import { wallLayers, lightCSS, awnShadow, bulbFinish, woodSheen, woodGrain, contactShadow } from '../light.mjs';

// ---- F5 の場面を借りる：殻（shell.mjs）は F5 のクラス（p5-・c5-）と .f5 から始まる CSS を受け付けないので、名前だけを omukae2- に付け替える。中身は F5 が正本
const own = (html) => html.replace(/class="([^"]*)"/g, (m, c) => `class="${c.split(/\s+/).map((t) => (/^(?:p5|c5)(?:-|$)/.test(t) ? 'omukae2-' + t : t)).join(' ')}"`);
const f5At = f5Plan.css.indexOf('\n.f5 .p5-fr ');
if (f5At < 0) throw new Error('omukae2: F5 の「こてつについて」の CSS の頭が見つからない（f5-wanko.mjs の profileCSS が変わった）');
const f5CSS = f5Plan.css.slice(f5At).replace(/\.f5 /g, '.p-omukae2 ').replace(/\.(p5|c5)(?![\w])/g, '.omukae2-$1');
if (/\.f5[ .{]|\.(?:o5|s5b?)-|@keyframes/.test(f5CSS)) throw new Error('omukae2: F5 の CSS の付け替えもれ（借りる範囲に、店先・オープニングの規則か @keyframes が入った）');

const scenes = {
  // オープニング：店のドア（すりガラスの向こうに本物の店先がぼんやり見える）→ 札が「準備中」から「OPEN」に返る → ドアが左右に開く → 手をふるこてつ（本物の店先）
  intro: () => {
    const face = (cls, word) => `<span class="omukae2-op-f ${cls}"><small>わんこカフェ</small><b>${word}</b></span>`;
    return `<div class="omukae2-op"><div class="omukae2-op-d omukae2-op-l"><i class="omukae2-op-g"></i><i class="omukae2-op-h"></i><div class="omukae2-op-tag"><div class="omukae2-op-flip">${face('omukae2-op-a', '準備中')}${face('omukae2-op-b', 'OPEN')}</div></div></div><div class="omukae2-op-d omukae2-op-r"><i class="omukae2-op-g"></i><i class="omukae2-op-h"></i></div></div>`;
  },

  // 店先：層を分けた 1 枚の絵。奥＝F5 の壁と日よけ・ガーランド／中＝こてつ（腰から上を大きく。腰はカウンターの後ろ）／手前＝カウンターと、その上のカップ・伝票／いちばん手前＝ぼけた明かり
  // 見る順路は こてつ（右）→ ロゴとひとこと（左）→ Xでフォローする → カウンターの黒板（行き先 6 つ。脇役）
  top: (D) => {
    const T = D.top;
    const h1 = T.h1.replace(/sizes="[^"]*"/, 'sizes="(max-width:899px) min(264px,68vw), min(520px,30vw)"');
    const garland = (/<svg class="garland"[\s\S]*?<\/svg>/.exec(T.tail) || [])[0];
    if (h1 === T.h1 || !garland || T.rows.some((r) => !r.icon.includes('class="d ri"'))) throw new Error('omukae2: ロゴの sizes／ガーランド／黒板の行のアイコンを取り出せない');
    const nav = `<nav class="omukae2-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="omukae2-row" data-entry="${r.entry}" href="${r.href}">${r.icon.replace('class="d ri"', 'class="omukae2-i"')}<span class="omukae2-lab" data-entry-label>${r.label.replace(/<wbr>/g, '')}</span></a>`).join('')}</nav>`;
    return `${wallLayers('omukae2-lt')}${T.head}
<div class="omukae2-kv">
<div class="omukae2-stage"><div class="omukae2-far" aria-hidden="true">${garland}</div>
<figure class="omukae2-who">${D.img('omukae-kote', { sizes: '(max-width:899px) min(145vw,760px), 58vw', alt: '手をふって迎えるこてつ', eager: true })}</figure>
<i class="omukae2-edge" aria-hidden="true"></i>
<div class="omukae2-near"><p class="omukae2-slip"><i class="omukae2-paw" aria-hidden="true">${D.pawGlyph}</i><b>いらっしゃいませ！</b><span>わんこカフェへ、ようこそ</span></p></div>
<div class="omukae2-glow" aria-hidden="true"><i></i><i></i><i></i></div></div>
<div class="omukae2-side"><div class="omukae2-sign">${T.sign}${signCup(D, '(max-width:899px) 40px, 84px')}</div>${h1}${T.catchP}${T.ribbon}</div>
<div class="omukae2-counter"><i class="omukae2-lt-slipsh" aria-hidden="true"></i><button class="omukae2-stop" type="button"><span>動きを止める</span></button>${nav}</div>
</div>
`;
  },

  profile: (D) => own(f5Plan.scenes.profile(D)),
  contact: (D) => own(f5Plan.scenes.contact(D)),
};

const css = `
/* ===== オープニング：店のドア。すりガラスの向こうに本物の店先が見え、札が OPEN に返り、ドアが左右に開く（2.3 秒）。ドアに載る物はドアと一緒に去り、最後のコマは店先と同じ ===== */
.p-omukae2 #intro{background:none;animation-name:omukae2-out;animation-delay:2.3s}
.p-omukae2 .omukae2-op{position:absolute;left:0;right:0;top:63px;bottom:0;overflow:hidden}
.p-omukae2 .omukae2-op-d{position:absolute;top:0;bottom:0;width:50.1%;overflow:hidden;will-change:translate}
.p-omukae2 .omukae2-op-d::after{content:"";position:absolute;left:0;right:0;bottom:0;height:10%;background:linear-gradient(#e2c08f,#d3ad78);border-top:3px solid var(--cocoa)}
.p-omukae2 .omukae2-op-l{left:0;border-right:2px solid var(--cocoa);animation:omukae2-l 800ms cubic-bezier(.6,.02,.2,1) 1.4s both}
.p-omukae2 .omukae2-op-r{right:0;border-left:2px solid var(--cocoa);animation:omukae2-r 800ms cubic-bezier(.6,.02,.2,1) 1.4s both}
/* ガラス：自分の外側を大きな影（木の色）で塗って、ドアの板にする。ガラスの所だけ、下の本物の店先がぼけて透ける */
.p-omukae2 .omukae2-op-g{position:absolute;inset:7% 11% 17%;border:4px solid var(--cocoa);border-radius:240px 240px 14px 14px;background:rgba(255,248,238,.3);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 4px rgba(255,255,255,.55),0 0 0 7px #fff6e4,0 0 0 10px var(--cocoa),0 0 0 200vmax #f0d5a6}
.p-omukae2 .omukae2-op-h{position:absolute;top:calc(45% - 60px);z-index:1;width:16px;height:120px;border:3px solid var(--cocoa);border-radius:9px;background:linear-gradient(90deg,#e3c078,#c9a15a)}
.p-omukae2 .omukae2-op-l .omukae2-op-h{right:28px}
.p-omukae2 .omukae2-op-r .omukae2-op-h{left:28px}
.p-omukae2 .omukae2-op-tag{position:absolute;left:50%;top:30%;z-index:2;width:232px;margin-left:-116px;perspective:900px;transform-origin:50% -56px;animation:omukae2-sway 760ms var(--spring) 80ms both}
.p-omukae2 .omukae2-op-tag::before{content:"";position:absolute;left:50%;bottom:100%;width:112px;height:56px;margin-left:-56px;border:3px solid #a26f4b;border-bottom:0;border-radius:56px 56px 0 0}
.p-omukae2 .omukae2-op-flip{position:relative;height:148px;transform-style:preserve-3d;animation:omukae2-flip 600ms var(--spring) 660ms both}
.p-omukae2 .omukae2-op-f{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;backface-visibility:hidden;border:3px solid var(--wood-l);border-radius:20px;background:linear-gradient(var(--wood-a),var(--wood-b));color:var(--cocoa);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
.p-omukae2 .omukae2-op-f small{font:500 15px/20px var(--f-body);letter-spacing:.22em}
.p-omukae2 .omukae2-op-f b{font:400 44px/56px var(--f-pop);letter-spacing:.06em}
.p-omukae2 .omukae2-op-b{transform:rotateX(180deg);border-color:#8e2337;background:linear-gradient(#e2566c,#d8445b);color:#fff;box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),inset 0 -7px 0 #b8334b,0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
@keyframes omukae2-sway{from{rotate:-6deg}to{rotate:0deg}}
@keyframes omukae2-flip{from{transform:rotateX(0)}to{transform:rotateX(180deg)}}
@keyframes omukae2-l{from{translate:0 0}to{translate:-102% 0}}
@keyframes omukae2-r{from{translate:0 0}to{translate:102% 0}}
/* 消すのは visibility で（opacity の動きを #intro に付けると、すりガラスの backdrop-filter が下の本物の店先を拾えなくなる） */
@keyframes omukae2-out{from{visibility:visible}to{visibility:hidden}}
@media (max-width:699px){
.p-omukae2 .omukae2-op-l .omukae2-op-g{inset:7% 36px 22% 12px}
.p-omukae2 .omukae2-op-r .omukae2-op-g{inset:7% 12px 22% 36px}
.p-omukae2 .omukae2-op-h{width:12px;height:88px}
.p-omukae2 .omukae2-op-l .omukae2-op-h{right:9px}
.p-omukae2 .omukae2-op-r .omukae2-op-h{left:9px}
.p-omukae2 .omukae2-op-tag{width:136px;margin-left:-68px;top:28%}
.p-omukae2 .omukae2-op-flip{height:104px}
.p-omukae2 .omukae2-op-f b{font-size:28px;line-height:36px}
.p-omukae2 .omukae2-op-f small{font-size:11px;line-height:16px;letter-spacing:.12em}
}
@media (prefers-reduced-motion:reduce){.p-omukae2 .omukae2-op-d,.p-omukae2 .omukae2-op-tag,.p-omukae2 .omukae2-op-flip{animation:none}}

/* ===== 店先：層を分けた 1 枚の絵（画面の高さいっぱい）。奥＝壁・日よけ・ガーランド／中＝こてつ／手前＝カウンターとその上の物／いちばん手前＝ぼけた明かり ===== */
.p-omukae2 #top{isolation:isolate;padding-bottom:0}
.p-omukae2 .omukae2-kv{--ch:150px;--mx:0;--my:0;position:relative;z-index:5;height:clamp(460px,calc(100vh - var(--hd) - 104px),900px)}
@supports (height:100svh){.p-omukae2 .omukae2-kv{height:clamp(460px,calc(100svh - var(--hd) - 104px),900px)}}
/* 舞台：カウンターの天板の線まで。上は日よけの前まで出る（左右と下だけ切る） */
.p-omukae2 .omukae2-stage{position:absolute;inset:-104px 0 var(--ch) 0;overflow:hidden;isolation:isolate}
/* 奥：ガーランド（日よけのすぐ下の壁を、端から端まで。こてつの頭と手の後ろを通る） */
.p-omukae2 .omukae2-far{position:absolute;z-index:1;left:0;right:0;top:94px;translate:calc(var(--mx)*-5px) calc(var(--my)*-2px);transition:translate .6s var(--out)}
.p-omukae2 .omukae2-far .garland{position:static;display:block;width:100%;height:max(44px,2.85vw)}
/* 中：こてつ。腰から上を大きく。下の端はカウンターの後ろに入る。壁に落ちる影は、壁から離れて立っている分だけずらす */
.p-omukae2 .omukae2-who{position:absolute;z-index:2;right:4vw;right:round(4vw,1px);bottom:-14px;height:min(calc(100% - 4px),48vw);height:round(down,min(calc(100% - 4px),48vw),1px);aspect-ratio:2225/1872;margin:0;pointer-events:none;will-change:translate;translate:calc(var(--mx)*9px) calc(var(--my)*4px);transition:translate .6s var(--out)}
.p-omukae2 .omukae2-who img{display:block;width:100%;height:100%;transform-origin:42% 100%;filter:drop-shadow(18px 12px 0 rgba(90,58,44,.13))}
/* カウンターがこてつに落とす影（こてつが後ろにいると分かる） */
.p-omukae2 .omukae2-edge{position:absolute;z-index:3;left:0;right:0;bottom:0;height:26px;background:linear-gradient(rgba(90,58,44,0),rgba(90,58,44,.2));pointer-events:none}
/* 手前：カウンターの上のカップと伝票（こてつの前に重なる） */
.p-omukae2 .omukae2-near{position:absolute;z-index:4;inset:0;pointer-events:none;will-change:translate;translate:calc(var(--mx)*-14px) 0;transition:translate .6s var(--out)}
.p-omukae2 .omukae2-slip{position:absolute;right:max(96px,7vw);bottom:0;display:grid;justify-items:center;row-gap:2px;box-sizing:border-box;margin:0;padding:var(--sp-24) var(--sp-16) var(--sp-12);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:6px;box-shadow:6px 0 0 rgba(90,58,44,.22);rotate:2deg;transform-origin:50% 100%;text-align:center}
.p-omukae2 .omukae2-slip::before{content:"";position:absolute;left:50%;top:-14px;width:64px;height:24px;margin-left:-32px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:8px;background:linear-gradient(var(--wood-a),var(--wood-b))}
.p-omukae2 .omukae2-slip b{font:400 clamp(21px,1.9vw,28px)/1.45 var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-omukae2 .omukae2-slip span{padding-top:var(--sp-4);border-top:2px dashed rgba(90,58,44,.4);font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-omukae2 .omukae2-paw{position:absolute;right:-14px;top:-12px;display:grid;place-items:center;width:36px;height:36px;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:50%;background:var(--strawberry);color:#fff;rotate:-14deg}
.p-omukae2 .omukae2-paw svg{display:block;width:20px;height:20px}
/* こてつの前に、ぼけた明かり（丸 3 つ）。伝票とカップの字や絵にはかけない（その後ろ） */
.p-omukae2 .omukae2-glow{position:absolute;z-index:3;inset:0;pointer-events:none;translate:calc(var(--mx)*-22px) calc(var(--my)*-8px);transition:translate .6s var(--out)}
.p-omukae2 .omukae2-glow i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.62),rgba(255,236,214,.3) 60%,rgba(255,236,214,0))}
.p-omukae2 .omukae2-glow i:nth-child(1){right:-70px;bottom:-60px;width:320px;height:320px}
.p-omukae2 .omukae2-glow i:nth-child(2){left:38%;bottom:-90px;width:240px;height:240px;background:radial-gradient(closest-side,rgba(255,214,222,.6),rgba(255,214,222,.26) 60%,rgba(255,214,222,0))}
.p-omukae2 .omukae2-glow i:nth-child(3){right:30%;top:150px;width:150px;height:150px}
/* 動き：カーソルがなくても、こてつだけが小さくゆれる（数 px・8 秒で 1 往復）。止めるスイッチ・reduced-motion・画面の外・タブが裏 では止まる（JS が .omukae2-on を外す） */
.p-omukae2 .omukae2-on .omukae2-who img{animation:omukae2-bob 8s ease-in-out var(--wait,0s) infinite}
.p-omukae2 .omukae2-on .omukae2-glow i{animation:omukae2-drift 11s ease-in-out var(--wait,0s) infinite}
.p-omukae2 .omukae2-on .omukae2-glow i:nth-child(2){animation-duration:14s}
@keyframes omukae2-bob{0%,100%{transform:none}25%{transform:rotate(.7deg) translateY(-5px)}50%{transform:translateY(1px)}75%{transform:rotate(-.6deg) translateY(-4px)}}
@keyframes omukae2-drift{0%,100%{transform:none;opacity:1}50%{transform:translate(10px,-14px);opacity:.72}}
.p-omukae2 .omukae2-stop{flex:none;position:relative;z-index:7;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fffdf8;color:var(--cocoa);font:700 14px/20px var(--f-body);cursor:pointer}
.p-omukae2 .omukae2-stop::before{content:"";flex:none;width:10px;height:12px;margin-right:var(--sp-8);border-inline:4px solid var(--cocoa);box-sizing:border-box}
.p-omukae2 .omukae2-stop span{white-space:nowrap}
.p-omukae2 .omukae2-stop[data-off]::before{width:0;height:0;border-block:6px solid transparent;border-inline:0 solid transparent;border-left:10px solid var(--cocoa)}
.p-omukae2 .omukae2-stop:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.p-omukae2 .omukae2-stop{display:none}}
/* 左：丸い看板（日よけから吊るす）→ ロゴ → ひとこと → 主ボタン。自分の層にする（オープニングの覆いがある間とない間で、字のふちの描き方が変わらないように） */
.p-omukae2 .omukae2-side{will-change:transform;position:absolute;z-index:6;left:max(96px,var(--gut),calc((100% - 1560px) / 2));top:0;bottom:var(--ch);width:min(520px,30vw);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-bottom:var(--sp-32)}
.p-omukae2 .omukae2-sign{position:relative;flex:none;width:clamp(112px,8vw,148px);margin:-36px 0 auto}
.p-omukae2 .omukae2-sign .sign-art{position:static;display:block;width:100%}
.p-omukae2 .omukae2-side .h1wrap{order:0;max-width:none;width:100%;padding:0;margin-top:var(--sp-8)}
.p-omukae2 .omukae2-side .h1-logo img{width:100%}
.p-omukae2 .omukae2-side .catch{order:0;max-width:none;margin:var(--sp-16) var(--sp-4) var(--sp-24);font-size:clamp(17px,1.25vw,23px)}
.p-omukae2 .omukae2-side .catch>.nw:first-child{font-size:clamp(19px,1.5vw,28px)}
.p-omukae2 .omukae2-side .ribbon{order:0;max-width:clamp(280px,19vw,360px);margin:0 auto auto}
/* 手前：カウンター（天板＋面）。面に、行き先の黒板を 1 枚はめる（脇役） */
.p-omukae2 .omukae2-counter{position:absolute;z-index:6;left:0;right:0;bottom:0;height:var(--ch);display:flex;align-items:center;justify-content:center;column-gap:var(--sp-16);box-sizing:border-box;padding:22px max(96px,var(--gut)) 0;border-top:3px solid var(--cocoa);background:repeating-linear-gradient(90deg,transparent 0 118px,rgba(90,58,44,.14) 118px 120px),linear-gradient(#fbe6c6,#f1d5a8)}
.p-omukae2 .omukae2-counter::before{content:"";position:absolute;left:0;right:0;top:0;height:22px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-bottom:3px solid var(--cocoa);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 6px 0 rgba(90,58,44,.16)}
.p-omukae2 .omukae2-nav{flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));box-sizing:border-box;min-width:0;max-width:1120px;background:var(--chalk);border:3px solid var(--cocoa);border-radius:14px;outline:7px solid var(--wood-b);outline-offset:0;box-shadow:inset 0 0 0 4px var(--chalk),inset 0 0 0 6px rgba(244,241,234,.35),0 0 0 10px var(--cocoa),4px 6px 0 10px rgba(90,58,44,.25)}
.p-omukae2 .omukae2-row{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 12px;color:var(--chalk-white);text-decoration:none;font:400 18px/28px var(--f-chalk)}
.p-omukae2 .omukae2-lab{white-space:nowrap;filter:url(#caf-chalk)}
.p-omukae2 .omukae2-i{position:static;display:block;flex:none;width:26px;height:26px}
.p-omukae2 .omukae2-row:is(:hover,:focus-visible) .omukae2-lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.p-omukae2 .omukae2-row:focus-visible{outline:3px solid #ffc2cc;outline-offset:-6px;border-radius:10px}
@media (max-width:1599px){.p-omukae2 .omukae2-row{gap:6px;padding:0 8px;font-size:16px}.p-omukae2 .omukae2-i{width:20px;height:20px}}
@media (max-width:1439px){.p-omukae2 .omukae2-row{padding:0 4px;font-size:15px}}
/* 背の低い画面（横長）：左の塊がカウンターにかからないよう、看板を外してロゴを高さに合わせる */
@media (min-width:900px) and (max-height:799px){.p-omukae2 .omukae2-sign{display:none}.p-omukae2 .omukae2-side .h1wrap{width:min(100%,46vh);margin-top:0}.p-omukae2 .omukae2-side .catch{margin:var(--sp-8) var(--sp-4) var(--sp-16)}.p-omukae2 .omukae2-side .ribbon{margin:0 auto}}
@media (max-width:1199px){
.p-omukae2 .omukae2-who{right:-1vw;height:min(calc(100% - 4px),46vw);height:round(down,min(calc(100% - 4px),46vw),1px)}
.p-omukae2 .omukae2-stop{justify-content:center;width:44px;padding:0}
.p-omukae2 .omukae2-stop::before{margin-right:0}
.p-omukae2 .omukae2-stop span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.p-omukae2 .omukae2-row{font-size:16px}
.p-omukae2 .omukae2-i{display:none}
.p-omukae2 .omukae2-slip{right:96px}
}
/* 899 以下：上にこてつ（大きく）。その手前のカウンターの面に ロゴ → ひとこと → 主ボタン → 黒板 */
@media (max-width:899px){
.p-omukae2 .omukae2-kv{--sh:clamp(280px,calc(100vh - var(--hd) - 104px - 334px),600px);height:auto}
.p-omukae2 .omukae2-stage{position:relative;inset:auto;height:calc(var(--sh) + 104px);margin-top:-104px}
.p-omukae2 .omukae2-far{display:none}
/* こてつは寄りで大きく。顔と体の中心（絵の左から 42%）を画面の中央に、頭のてっぺんを日よけのすぐ下に置く。胸から下はカウンターの後ろ。上げた手は右上で切れてよい */
.p-omukae2 .omukae2-who{--kw:min(145vw,760px);right:auto;left:50%;top:calc(98px - var(--kw)*.059);bottom:auto;height:auto;width:var(--kw);margin-left:calc(var(--kw)*-.42);translate:calc(var(--mx)*9px) calc(var(--my)*4px)}
.p-omukae2 .omukae2-who img{height:auto}
/* 位置と大きさを整数の px にそろえる（半端な px だと、オープニングの覆いがある間とない間で、絵のふちが 1px ずれて描かれる） */
@supports (width:round(1.5px,1px)){.p-omukae2 .omukae2-who{left:round(50%,1px);width:round(var(--kw),1px);top:round(calc(98px - var(--kw)*.059),1px);height:round(calc(var(--kw)*.8413),1px);margin-left:round(calc(var(--kw)*-.42),1px)}.p-omukae2 .omukae2-who img{height:100%}}
.p-omukae2 .omukae2-slip{left:auto;right:8px;padding:var(--sp-16) var(--sp-8) var(--sp-4);rotate:3deg}
.p-omukae2 .omukae2-slip b{font-size:17px;line-height:24px}
.p-omukae2 .omukae2-slip span{font-size:13px;line-height:20px}
.p-omukae2 .omukae2-paw{width:30px;height:30px;right:-10px;top:-10px}
.p-omukae2 .omukae2-paw svg{width:16px;height:16px}
.p-omukae2 .omukae2-glow i:nth-child(1){width:200px;height:200px}
.p-omukae2 .omukae2-glow i:nth-child(2){left:-60px;width:180px;height:180px}
.p-omukae2 .omukae2-glow i:nth-child(3){display:none}
.p-omukae2 .omukae2-stop{position:absolute;right:8px;top:calc(var(--sh) + 104px + 30px)}
.p-omukae2 .omukae2-side{position:relative;left:auto;top:auto;bottom:auto;width:auto;box-sizing:border-box;padding:32px 16px 16px;border-top:3px solid var(--cocoa);background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),linear-gradient(#fbe6c6,#f5dcb4)}
.p-omukae2 .omukae2-side::before{content:"";position:absolute;left:0;right:0;top:0;height:20px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-bottom:3px solid var(--cocoa);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 5px 0 rgba(90,58,44,.16)}
.p-omukae2 .omukae2-sign{position:absolute;z-index:6;left:8px;top:calc(-1*var(--sh) - 40px);width:72px;margin:0}
.p-omukae2 .omukae2-side .h1wrap{width:min(264px,68vw);margin-top:0}
.p-omukae2 .omukae2-side .catch{margin:var(--sp-4) var(--sp-4) var(--sp-12)}
.p-omukae2 .omukae2-side .ribbon{margin:0 auto}
.p-omukae2 .omukae2-counter{position:static;height:auto;padding:var(--sp-16) 26px var(--sp-32);border-top:0;background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),#f5dcb4}
.p-omukae2 .omukae2-counter::before{content:none}
.p-omukae2 .omukae2-nav{grid-template-columns:repeat(3,minmax(0,1fr));max-width:540px}
.p-omukae2 .omukae2-row{min-height:52px}
.p-omukae2 .omukae2-i{display:block}
}
@supports (height:100svh){@media (max-width:899px){.p-omukae2 .omukae2-kv{--sh:clamp(280px,calc(100svh - var(--hd) - 104px - 334px),600px)}}}
@media (max-width:559px){
.p-omukae2 .omukae2-nav{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-omukae2 .omukae2-row{justify-content:flex-start;min-height:48px;padding:0 8px 0 12px;font-size:15px}
}
@media (max-width:359px){.p-omukae2 .omukae2-i{display:none}.p-omukae2 .omukae2-slip b{font-size:15px}.p-omukae2 .omukae2-slip span{font-size:12px}}
@media (prefers-reduced-motion:reduce){.p-omukae2 .omukae2-who img,.p-omukae2 .omukae2-glow i{animation:none}}
` + f5CSS;

// 店先の動き：.omukae2-on が付いている間だけ動く（CSS）。止めるスイッチ・reduced-motion・画面の外・タブが裏・オープニングの間 は外す。オープニングなしで開いたとき（?intro=0・# 付き）の最初の 1 回だけ、読み込みの 4.5 秒後から動く（tools/f5-intro.mjs が、オープニングの最後のコマと ?intro=0 の店先を 3 秒後に比べるため）。オープニングの後と、スイッチで戻したときは、すぐ動く。マウスの位置は -1〜1 にして層へ渡す（動かすのは translate だけ）
const js = `(()=>{var kv=document.querySelector('.omukae2-kv');if(!kv)return;
var b=kv.querySelector('.omukae2-stop'),calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),root=document.documentElement,ready=document.readyState==='complete',first=!root.classList.contains('intro-on'),off=false,vis=true,raf=0;
function rest(){kv.style.removeProperty('--mx');kv.style.removeProperty('--my')}
function sync(){var on=ready&&!off&&!calm.matches&&vis&&!document.hidden&&!root.classList.contains('intro-on');if(on&&!kv.classList.contains('omukae2-on')){if(first)kv.style.setProperty('--wait','4.5s');else kv.style.removeProperty('--wait');first=false}kv.classList.toggle('omukae2-on',on);if(!on)rest()}
if(b)b.addEventListener('click',function(){off=!off;b.firstElementChild.textContent=off?'動かす':'動きを止める';off?b.setAttribute('data-off',''):b.removeAttribute('data-off');sync()});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()}).observe(kv);
document.addEventListener('visibilitychange',sync);
if(root.classList.contains('intro-on')&&'MutationObserver' in window){var mo=new MutationObserver(function(){if(!root.classList.contains('intro-on')){mo.disconnect();sync()}});mo.observe(root,{attributes:true,attributeFilter:['class']})}
try{calm.addEventListener('change',sync)}catch(e){}
var px=0,py=0;
kv.addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY;if(raf||!fine.matches||!kv.classList.contains('omukae2-on'))return;raf=requestAnimationFrame(function(){raf=0;if(!kv.classList.contains('omukae2-on'))return;var r=kv.getBoundingClientRect();kv.style.setProperty('--mx',((px-r.left)/r.width*2-1).toFixed(3));kv.style.setProperty('--my',((py-r.top)/r.height*2-1).toFixed(3))})});
kv.addEventListener('pointerleave',rest);
if(ready)sync();else addEventListener('load',function(){ready=true;sync()})})();`;

// ---- 光と壁（お出迎え2 で足した所。上の規則に、同じ強さで後から重ねる） ----
const lightBlock = lightCSS('.p-omukae2 #top', 'omukae2-lt', { sign: '.omukae2-sign > svg', bulb: '.omukae2-far::before' }) + `
/* 電球のにじみの層は、ガーランドのすぐ後ろ（奥の層の中。マウスで一緒にずれる） */
.p-omukae2 .omukae2-far::before{content:"";position:absolute;left:0;right:0;top:0;z-index:-1}
/* 天板：奥の縁（上）→ 天板の面（いちばん明るい。上から光を受ける）→ 手前の縁のハイライト → 厚み（濃い木）。カウンターの面は、壁より一段深い別の面（天板の下で日陰になる）。左上が明るく右下が深い */
.p-omukae2 .omukae2-counter{padding-top:30px;background:linear-gradient(rgba(90,58,44,.24),rgba(90,58,44,0)) 0 30px/100% 22px no-repeat,${woodSheen},${woodGrain},repeating-linear-gradient(90deg,transparent 0 118px,rgba(90,58,44,.16) 118px 120px),linear-gradient(#eccb9c,#dfbb88)}
.p-omukae2 .omukae2-counter::before{height:30px;box-shadow:inset 0 3px 0 rgba(255,255,255,.6);background:linear-gradient(transparent 0 calc(100% - 12px),rgba(255,248,232,.95) calc(100% - 12px) calc(100% - 10px),var(--wood-s) calc(100% - 10px)),${woodSheen},linear-gradient(#fff4e0,#f8e1bb)}
/* 伝票の接地の影（天板の奥の縁。右下へ少しずらす。伝票と同じだけマウスでずれる） */
.p-omukae2 .omukae2-lt-slipsh{position:absolute;z-index:7;top:2px;right:calc(max(96px,7vw) - 14px);width:calc(9.1*clamp(21px,1.9vw,28px) + 40px);height:14px;background:${contactShadow(0.3)};pointer-events:none;translate:calc(var(--mx)*-14px) 0;transition:translate .6s var(--out)}
/* ひとこと：1 行目と 2 行目の大きさの差を広げる */
.p-omukae2 .omukae2-side .catch{font-size:clamp(16px,1.15vw,21px)}
.p-omukae2 .omukae2-side .catch>.nw:first-child{font-size:clamp(21px,1.7vw,32px)}
@media (max-width:1199px){.p-omukae2 .omukae2-lt-slipsh{right:82px}}
@media (max-width:899px){
/* 狭い画面はガーランドを出さないので、日よけの影は細く淡い帯にする（26px・.2 では、こてつの頭の上で灰色の半円の列に見えた） */
.p-omukae2 #top .omukae2-lt-awn{${awnShadow(16, '.15')}}
.p-omukae2 .omukae2-side{background:${woodSheen},repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),linear-gradient(#fbe6c6,#f5dcb4)}
.p-omukae2 .omukae2-side::before{height:26px;background:linear-gradient(transparent 0 calc(100% - 10px),rgba(255,248,232,.9) calc(100% - 10px) calc(100% - 8px),var(--wood-s) calc(100% - 8px)),${woodSheen},linear-gradient(var(--wood-a),var(--wood-b))}
.p-omukae2 .omukae2-counter{padding-top:var(--sp-16);background:${woodSheen},${woodGrain},repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),#f5dcb4}
/* 899 以下は伝票の接地の影を出さない（天板の位置が舞台の高さから決まらず、壁の上に浮いた灰色の帯になった） */
.p-omukae2 .omukae2-lt-slipsh{display:none}
}
`;

// finish：組み上がった HTML に build.mjs が掛ける（看板のシンボルから SVG のカップを抜く／ガーランドの電球のにじみを強める）
export const plan = { id: 'omukae2', name: 'お出迎え2（光と壁）', scenes, css: css + signCupCSS('.p-omukae2 .omukae2-sign') + lightBlock, js, finish: (h) => bulbFinish(signFinish(h)) };
