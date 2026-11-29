// F10 案「お出迎え3（奥に台所）」（omukae3）。f10/omukae2.mjs の写しに、カウンターの向こう（こてつの後ろ）の台所の絵を足し、ぼけた明かりの丸 3 つを外した案。お出迎え・お出迎え2 の出力は変わらない。
// 見本は renders/_s/omukae-mock-B-*.jpg（利用者が選んだ B）。台所はいちばん奥の層：広い画面は右 62% に置いて左へ薄れる（左の字の下は壁のまま）。899 以下は頭の後ろが戸棚の無地の面になるよう、別の切り方の絵（picture の source）にする。
// 絵は自分で持つ（build.mjs の dimsFrom は変えないので、こてつの絵も omukae3-kote として同じ指定で作る。f10/omukae3.assets.json）
// 物語：わんこカフェに着くと、カウンターの向こうからこてつが身を乗り出し、手をふって迎えてくれる。
// 最初の画面の構図：層を分けた 1 枚の絵（画面の高さいっぱい）。奥＝F5 の壁・日よけ・ガーランド、いちばん奥＝カウンターの向こうの台所の絵、中＝腰から上を大きく使ったこてつ（右。手をふる）、手前＝カウンターとその上のカップ・伝票。左にロゴとひとこと、主ボタン。カウンターの面に行き先の黒板。
// 動き：こてつだけが小さくゆれ、マウスで層が少しずつずれる。「動きを止める」で全部止まる（reduced-motion・画面の外・タブが裏 でも止まる）。
// 作り替えるのはオープニングと店先だけ。こてつについて・お仕事のご依頼は F5 の場面をそのまま使う（下の「F5 の場面を借りる」）。
import { f5Plan } from '../f5-wanko.mjs';
// 丸い看板の中のカップは、素材のコーヒーの絵（o-coffee）にする。手前のカウンターには同じ絵を置かない（看板と重なるので）。F6b と同じ部品（看板の SVG からカップを抜く signFinish・絵を重ねる signCup）
import { signCup, signCupCSS, signFinish } from '../f6-wanko.mjs';
import { wallLayers, lightCSS, awnShadow, bulbFinish, woodSheen, woodGrain, contactShadow } from '../light.mjs';

// ---- F5 の場面を借りる：殻（shell.mjs）は F5 のクラス（p5-・c5-）と .f5 から始まる CSS を受け付けないので、名前だけを omukae3- に付け替える。中身は F5 が正本
const own = (html) => html.replace(/class="([^"]*)"/g, (m, c) => `class="${c.split(/\s+/).map((t) => (/^(?:p5|c5)(?:-|$)/.test(t) ? 'omukae3-' + t : t)).join(' ')}"`);
const f5At = f5Plan.css.indexOf('\n.f5 .p5-fr ');
if (f5At < 0) throw new Error('omukae3: F5 の「こてつについて」の CSS の頭が見つからない（f5-wanko.mjs の profileCSS が変わった）');
const f5CSS = f5Plan.css.slice(f5At).replace(/\.f5 /g, '.p-omukae3 ').replace(/\.(p5|c5)(?![\w])/g, '.omukae3-$1');
if (/\.f5[ .{]|\.(?:o5|s5b?)-|@keyframes/.test(f5CSS)) throw new Error('omukae3: F5 の CSS の付け替えもれ（借りる範囲に、店先・オープニングの規則か @keyframes が入った）');

const scenes = {
  // オープニング：店のドア（すりガラスの向こうに本物の店先がぼんやり見える）→ 札が「準備中」から「OPEN」に返る → ドアが左右に開く → 手をふるこてつ（本物の店先）
  intro: () => {
    const face = (cls, word) => `<span class="omukae3-op-f ${cls}"><small>わんこカフェ</small><b>${word}</b></span>`;
    return `<div class="omukae3-op"><div class="omukae3-op-d omukae3-op-l"><i class="omukae3-op-g"></i><i class="omukae3-op-h"></i><div class="omukae3-op-tag"><div class="omukae3-op-flip">${face('omukae3-op-a', '準備中')}${face('omukae3-op-b', 'OPEN')}</div></div></div><div class="omukae3-op-d omukae3-op-r"><i class="omukae3-op-g"></i><i class="omukae3-op-h"></i></div></div>`;
  },

  // 店先：層を分けた 1 枚の絵。いちばん奥＝台所の絵／奥＝F5 の壁と日よけ・ガーランド／中＝こてつ（腰から上を大きく。腰はカウンターの後ろ）／手前＝カウンターと、その上のカップ・伝票
  // 見る順路は こてつ（右）→ ロゴとひとこと（左）→ Xでフォローする → カウンターの黒板（行き先 6 つ。脇役）
  top: (D) => {
    const T = D.top;
    const h1 = T.h1.replace(/sizes="[^"]*"/, 'sizes="(max-width:899px) min(264px,68vw), min(562px,33vw)"');
    const garland = (/<svg class="garland"[\s\S]*?<\/svg>/.exec(T.tail) || [])[0];
    if (h1 === T.h1 || !garland || T.rows.some((r) => !r.icon.includes('class="d ri"'))) throw new Error('omukae3: ロゴの sizes／ガーランド／黒板の行のアイコンを取り出せない');
    const nav = `<nav class="omukae3-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="omukae3-row" data-entry="${r.entry}" href="${r.href}">${r.icon.replace('class="d ri"', 'class="omukae3-i"')}<span class="omukae3-lab" data-entry-label>${r.label.replace(/<wbr>/g, '')}</span></a>`).join('')}</nav>`;
    // 台所の絵（飾り・lazy）。899 以下は別の切り方（source）。sizes は箱より一回り大きい img の表示幅（下の CSS の .omukae3-back img）
    const wide = D.img('omukae3-kitchen', { sizes: 'calc(62vw + 24px)' });
    const sp = /srcset="([^"]+)"/.exec(D.img('omukae3-kitchen-sp', { sizes: '1px' }));
    if (!sp) throw new Error('omukae3: 台所の絵（狭い画面用）の srcset を取り出せない');
    const back = `<div class="omukae3-back" aria-hidden="true"><picture><source media="(max-width:899px)" srcset="${sp[1]}" sizes="(max-width:599px) 240vw, 180vw">${wide}</picture></div>`;
    return `${wallLayers('omukae3-lt')}${T.head}
<div class="omukae3-kv">
<div class="omukae3-stage">${back}<div class="omukae3-far" aria-hidden="true">${garland}</div>
<figure class="omukae3-who">${D.img('omukae3-kote', { sizes: '(max-width:899px) min(145vw,760px), 58vw', alt: '手をふって迎えるこてつ', eager: true })}</figure>
<i class="omukae3-edge" aria-hidden="true"></i>
<div class="omukae3-near"><p class="omukae3-slip"><i class="omukae3-paw" aria-hidden="true">${D.pawGlyph}</i><b>いらっしゃいませ！</b><span>わんこカフェへ、ようこそ</span></p></div>
</div>
<div class="omukae3-side"><div class="omukae3-sign">${T.sign}${signCup(D, '(max-width:899px) 40px, 84px')}</div>${h1}${T.catchP}${T.ribbon}</div>
<div class="omukae3-counter"><i class="omukae3-cake" aria-hidden="true">${D.img('omukae3-cake', { sizes: '(max-width:899px) 96px, (min-width:1913px) 220px, max(120px,11.5vw)' })}</i><i class="omukae3-lt-slipsh" aria-hidden="true"></i><button class="omukae3-stop" type="button"><span>動きを止める</span></button>${nav}</div>
</div>
`;
  },

  profile: (D) => own(f5Plan.scenes.profile(D)),
  contact: (D) => own(f5Plan.scenes.contact(D)),
};

const css = `
/* ===== オープニング：店のドア。すりガラスの向こうに本物の店先が見え、札が OPEN に返り、ドアが左右に開く（2.3 秒）。ドアに載る物はドアと一緒に去り、最後のコマは店先と同じ ===== */
.p-omukae3 #intro{background:none;animation-name:omukae3-out;animation-delay:2.3s}
.p-omukae3 .omukae3-op{position:absolute;left:0;right:0;top:63px;bottom:0;overflow:hidden}
.p-omukae3 .omukae3-op-d{position:absolute;top:0;bottom:0;width:50.1%;overflow:hidden;will-change:translate}
.p-omukae3 .omukae3-op-d::after{content:"";position:absolute;left:0;right:0;bottom:0;height:10%;background:linear-gradient(#e2c08f,#d3ad78);border-top:3px solid var(--cocoa)}
.p-omukae3 .omukae3-op-l{left:0;border-right:2px solid var(--cocoa);animation:omukae3-l 800ms cubic-bezier(.6,.02,.2,1) 1.4s both}
.p-omukae3 .omukae3-op-r{right:0;border-left:2px solid var(--cocoa);animation:omukae3-r 800ms cubic-bezier(.6,.02,.2,1) 1.4s both}
/* ガラス：自分の外側を大きな影（木の色）で塗って、ドアの板にする。ガラスの所だけ、下の本物の店先がぼけて透ける */
.p-omukae3 .omukae3-op-g{position:absolute;inset:7% 11% 17%;border:4px solid var(--cocoa);border-radius:240px 240px 14px 14px;background:rgba(255,248,238,.3);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 4px rgba(255,255,255,.55),0 0 0 7px #fff6e4,0 0 0 10px var(--cocoa),0 0 0 200vmax #f0d5a6}
.p-omukae3 .omukae3-op-h{position:absolute;top:calc(45% - 60px);z-index:1;width:16px;height:120px;border:3px solid var(--cocoa);border-radius:9px;background:linear-gradient(90deg,#e3c078,#c9a15a)}
.p-omukae3 .omukae3-op-l .omukae3-op-h{right:28px}
.p-omukae3 .omukae3-op-r .omukae3-op-h{left:28px}
.p-omukae3 .omukae3-op-tag{position:absolute;left:50%;top:30%;z-index:2;width:232px;margin-left:-116px;perspective:900px;transform-origin:50% -56px;animation:omukae3-sway 760ms var(--spring) 80ms both}
.p-omukae3 .omukae3-op-tag::before{content:"";position:absolute;left:50%;bottom:100%;width:112px;height:56px;margin-left:-56px;border:3px solid #a26f4b;border-bottom:0;border-radius:56px 56px 0 0}
.p-omukae3 .omukae3-op-flip{position:relative;height:148px;transform-style:preserve-3d;animation:omukae3-flip 600ms var(--spring) 660ms both}
.p-omukae3 .omukae3-op-f{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;backface-visibility:hidden;border:3px solid var(--wood-l);border-radius:20px;background:linear-gradient(var(--wood-a),var(--wood-b));color:var(--cocoa);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -7px 0 var(--wood-s),0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
.p-omukae3 .omukae3-op-f small{font:500 15px/20px var(--f-body);letter-spacing:.22em}
.p-omukae3 .omukae3-op-f b{font:400 44px/56px var(--f-pop);letter-spacing:.06em}
.p-omukae3 .omukae3-op-b{transform:rotateX(180deg);border-color:#8e2337;background:linear-gradient(#e2566c,#d8445b);color:#fff;box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),inset 0 -7px 0 #b8334b,0 0 0 3px #fff,5px 8px 0 3px rgba(90,58,44,.28)}
@keyframes omukae3-sway{from{rotate:-6deg}to{rotate:0deg}}
@keyframes omukae3-flip{from{transform:rotateX(0)}to{transform:rotateX(180deg)}}
@keyframes omukae3-l{from{translate:0 0}to{translate:-102% 0}}
@keyframes omukae3-r{from{translate:0 0}to{translate:102% 0}}
/* 消すのは visibility で（opacity の動きを #intro に付けると、すりガラスの backdrop-filter が下の本物の店先を拾えなくなる） */
@keyframes omukae3-out{from{visibility:visible}to{visibility:hidden}}
@media (max-width:699px){
.p-omukae3 .omukae3-op-l .omukae3-op-g{inset:7% 36px 22% 12px}
.p-omukae3 .omukae3-op-r .omukae3-op-g{inset:7% 12px 22% 36px}
.p-omukae3 .omukae3-op-h{width:12px;height:88px}
.p-omukae3 .omukae3-op-l .omukae3-op-h{right:9px}
.p-omukae3 .omukae3-op-r .omukae3-op-h{left:9px}
.p-omukae3 .omukae3-op-tag{width:136px;margin-left:-68px;top:28%}
.p-omukae3 .omukae3-op-flip{height:104px}
.p-omukae3 .omukae3-op-f b{font-size:28px;line-height:36px}
.p-omukae3 .omukae3-op-f small{font-size:11px;line-height:16px;letter-spacing:.12em}
}
@media (prefers-reduced-motion:reduce){.p-omukae3 .omukae3-op-d,.p-omukae3 .omukae3-op-tag,.p-omukae3 .omukae3-op-flip{animation:none}}

/* ===== 店先：層を分けた 1 枚の絵（画面の高さいっぱい）。奥＝壁・日よけ・ガーランド／中＝こてつ／手前＝カウンターとその上の物／いちばん手前＝ぼけた明かり ===== */
.p-omukae3 #top{isolation:isolate;padding-bottom:0}
.p-omukae3 .omukae3-kv{--ch:150px;--mx:0;--my:0;position:relative;z-index:5;height:clamp(460px,calc(100vh - var(--hd) - 104px),900px)}
@supports (height:100svh){.p-omukae3 .omukae3-kv{height:clamp(460px,calc(100svh - var(--hd) - 104px),900px)}}
/* 舞台：カウンターの天板の線まで。上は日よけの前まで出る（左右と下だけ切る） */
.p-omukae3 .omukae3-stage{position:absolute;inset:-104px 0 var(--ch) 0;overflow:hidden;isolation:isolate}
/* いちばん奥：カウンターの向こうの台所の絵（見本 B）。箱は動かさず（切り抜きと薄れの面）、中の img を箱より 12px ずつ大きくしてマウスでずらす（四隅で絵の端が出ない）。右 62% に置き、左の端 32px は壁のまま、その先 20% で壁へ薄れる（左の字の下と脇に絵の細部を入れない。いちばん狭い 900 でボタンの右の端が箱の左の端より 24px 右に来るため）。
   絵は左下に合わせて箱を覆う。ただし箱が縦長のとき（900×900 など）は覆うと 2 倍近くに寄って電子レンジとミトンが字の横まで来たので、寄りは幅の 1.15 倍まで。そのとき足りない上は、絵の上の端を壁へ薄れさせる（日よけの下に絵の硬い端を出さない）。位置は整数の px（半端だとオープニングの覆いの有無で縁が 1px ずれる） */
.p-omukae3 .omukae3-back{position:absolute;z-index:0;left:38%;left:round(38%,1px);right:0;top:92px;bottom:0;overflow:hidden;container-type:size;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent 32px,#000 calc(32px + 20%));mask-image:linear-gradient(90deg,transparent 32px,#000 calc(32px + 20%))}
.p-omukae3 .omukae3-back img{position:absolute;left:-12px;bottom:-12px;display:block;width:max(calc(100cqw + 24px),min(calc((100cqh + 24px)*1.4143),calc((100cqw + 24px)*1.15)));height:auto;max-width:none;-webkit-mask-image:linear-gradient(transparent,#000 56px);mask-image:linear-gradient(transparent,#000 56px);translate:calc(var(--mx)*-6px) calc(var(--my)*-3px);transition:translate .6s var(--out)}
/* 奥：ガーランド（日よけのすぐ下の壁を、端から端まで。こてつの頭と手の後ろを通る） */
.p-omukae3 .omukae3-far{position:absolute;z-index:1;left:0;right:0;top:94px;translate:calc(var(--mx)*-5px) calc(var(--my)*-2px);transition:translate .6s var(--out)}
.p-omukae3 .omukae3-far .garland{position:static;display:block;width:100%;height:max(44px,2.85vw)}
/* 中：こてつ。腰から上を大きく。下の端はカウンターの後ろに入る。壁に落ちる影は、壁から離れて立っている分だけずらす */
.p-omukae3 .omukae3-who{position:absolute;z-index:2;right:4vw;right:round(4vw,1px);bottom:-14px;height:min(calc(100% - 4px),48vw);height:round(down,min(calc(100% - 4px),48vw),1px);aspect-ratio:2225/1872;margin:0;pointer-events:none;will-change:translate;translate:calc(var(--mx)*9px) calc(var(--my)*4px);transition:translate .6s var(--out)}
.p-omukae3 .omukae3-who img{display:block;width:100%;height:100%;transform-origin:42% 100%;filter:drop-shadow(18px 12px 0 rgba(90,58,44,.13))}
/* カウンターがこてつに落とす影（こてつが後ろにいると分かる） */
.p-omukae3 .omukae3-edge{position:absolute;z-index:3;left:0;right:0;bottom:0;height:26px;background:linear-gradient(rgba(90,58,44,0),rgba(90,58,44,.2));pointer-events:none}
/* 手前：カウンターの上のカップと伝票（こてつの前に重なる） */
.p-omukae3 .omukae3-near{position:absolute;z-index:4;inset:0;pointer-events:none;will-change:translate;translate:calc(var(--mx)*-14px) 0;transition:translate .6s var(--out)}
.p-omukae3 .omukae3-slip{position:absolute;right:max(96px,7vw);bottom:0;display:grid;justify-items:center;row-gap:2px;box-sizing:border-box;margin:0;padding:var(--sp-24) var(--sp-16) var(--sp-12);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:6px;box-shadow:6px 0 0 rgba(90,58,44,.22);rotate:2deg;transform-origin:50% 100%;text-align:center}
.p-omukae3 .omukae3-slip::before{content:"";position:absolute;left:50%;top:-14px;width:64px;height:24px;margin-left:-32px;box-sizing:border-box;border:3px solid var(--cocoa);border-radius:8px;background:linear-gradient(var(--wood-a),var(--wood-b))}
.p-omukae3 .omukae3-slip b{font:400 clamp(21px,1.9vw,28px)/1.45 var(--f-pop);color:var(--cocoa);white-space:nowrap}
.p-omukae3 .omukae3-slip span{padding-top:var(--sp-4);border-top:2px dashed rgba(90,58,44,.4);font:500 16px/24px var(--f-body);color:var(--cocoa);white-space:nowrap}
.p-omukae3 .omukae3-paw{position:absolute;right:-14px;top:-12px;display:grid;place-items:center;width:36px;height:36px;box-sizing:border-box;border:2px solid var(--cocoa);border-radius:50%;background:var(--strawberry);color:#fff;rotate:-14deg}
.p-omukae3 .omukae3-paw svg{display:block;width:20px;height:20px}
/* 動き：カーソルがなくても、こてつだけが小さくゆれる（数 px・8 秒で 1 往復）。止めるスイッチ・reduced-motion・画面の外・タブが裏 では止まる（JS が .omukae3-on を外す） */
.p-omukae3 .omukae3-on .omukae3-who img{animation:omukae3-bob 8s ease-in-out var(--wait,0s) infinite}
@keyframes omukae3-bob{0%,100%{transform:none}25%{transform:rotate(.7deg) translateY(-5px)}50%{transform:translateY(1px)}75%{transform:rotate(-.6deg) translateY(-4px)}}
.p-omukae3 .omukae3-stop{flex:none;position:relative;z-index:7;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fffdf8;color:var(--cocoa);font:700 14px/20px var(--f-body);cursor:pointer}
.p-omukae3 .omukae3-stop::before{content:"";flex:none;width:10px;height:12px;margin-right:var(--sp-8);border-inline:4px solid var(--cocoa);box-sizing:border-box}
.p-omukae3 .omukae3-stop span{white-space:nowrap}
.p-omukae3 .omukae3-stop[data-off]::before{width:0;height:0;border-block:6px solid transparent;border-inline:0 solid transparent;border-left:10px solid var(--cocoa)}
.p-omukae3 .omukae3-stop:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.p-omukae3 .omukae3-stop{display:none}}
/* 左：丸い看板（日よけから吊るす）→ ロゴ → ひとこと → 主ボタン。自分の層にする（オープニングの覆いがある間とない間で、字のふちの描き方が変わらないように） */
.p-omukae3 .omukae3-side{will-change:transform;position:absolute;z-index:6;left:max(96px,var(--gut),calc((100% - 1560px) / 2));top:0;bottom:var(--ch);width:min(520px,30vw);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-bottom:var(--sp-32)}
.p-omukae3 .omukae3-sign{position:relative;flex:none;width:clamp(112px,8vw,148px);margin:-36px 0 auto}
.p-omukae3 .omukae3-sign .sign-art{position:static;display:block;width:100%}
.p-omukae3 .omukae3-side .h1wrap{order:0;max-width:none;width:100%;padding:0;margin-top:var(--sp-8)}
.p-omukae3 .omukae3-side .h1-logo img{width:100%}
.p-omukae3 .omukae3-side .catch{order:0;max-width:none;margin:var(--sp-16) var(--sp-4) var(--sp-24);font-size:clamp(17px,1.25vw,23px)}
.p-omukae3 .omukae3-side .catch>.nw:first-child{font-size:clamp(19px,1.5vw,28px)}
.p-omukae3 .omukae3-side .ribbon{order:0;max-width:clamp(280px,19vw,360px);margin:0 auto auto}
/* 手前：カウンター（天板＋面）。面に、行き先の黒板を 1 枚はめる（脇役） */
.p-omukae3 .omukae3-counter{position:absolute;z-index:6;left:0;right:0;bottom:0;height:var(--ch);display:flex;align-items:center;justify-content:center;column-gap:var(--sp-16);box-sizing:border-box;padding:22px max(96px,var(--gut)) 0;border-top:3px solid var(--cocoa);background:repeating-linear-gradient(90deg,transparent 0 118px,rgba(90,58,44,.14) 118px 120px),linear-gradient(#fbe6c6,#f1d5a8)}
.p-omukae3 .omukae3-counter::before{content:"";position:absolute;left:0;right:0;top:0;height:22px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-bottom:3px solid var(--cocoa);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 6px 0 rgba(90,58,44,.16)}
.p-omukae3 .omukae3-nav{flex:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));box-sizing:border-box;min-width:0;max-width:1120px;background:var(--chalk);border:3px solid var(--cocoa);border-radius:14px;outline:7px solid var(--wood-b);outline-offset:0;box-shadow:inset 0 0 0 4px var(--chalk),inset 0 0 0 6px rgba(244,241,234,.35),0 0 0 10px var(--cocoa),4px 6px 0 10px rgba(90,58,44,.25)}
.p-omukae3 .omukae3-row{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 12px;color:var(--chalk-white);text-decoration:none;font:400 18px/28px var(--f-chalk)}
.p-omukae3 .omukae3-lab{white-space:nowrap;filter:url(#caf-chalk)}
.p-omukae3 .omukae3-i{position:static;display:block;flex:none;width:26px;height:26px}
.p-omukae3 .omukae3-row:is(:hover,:focus-visible) .omukae3-lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.p-omukae3 .omukae3-row:focus-visible{outline:3px solid #ffc2cc;outline-offset:-6px;border-radius:10px}
@media (max-width:1599px){.p-omukae3 .omukae3-row{gap:6px;padding:0 8px;font-size:16px}.p-omukae3 .omukae3-i{width:20px;height:20px}}
@media (max-width:1439px){.p-omukae3 .omukae3-row{padding:0 4px;font-size:15px}}
/* 背の低い画面（横長）：左の塊がカウンターにかからないよう、看板を外してロゴを高さに合わせる */
@media (min-width:900px) and (max-height:799px){.p-omukae3 .omukae3-sign{display:none}.p-omukae3 .omukae3-side .h1wrap{width:min(100%,46vh);margin-top:0}.p-omukae3 .omukae3-side .catch{margin:var(--sp-8) var(--sp-4) var(--sp-16)}.p-omukae3 .omukae3-side .ribbon{margin:0 auto}}
@media (max-width:1199px){
.p-omukae3 .omukae3-who{right:-1vw;height:min(calc(100% - 4px),46vw);height:round(down,min(calc(100% - 4px),46vw),1px)}
.p-omukae3 .omukae3-stop{justify-content:center;width:44px;padding:0}
.p-omukae3 .omukae3-stop::before{margin-right:0}
.p-omukae3 .omukae3-stop span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.p-omukae3 .omukae3-row{font-size:16px}
.p-omukae3 .omukae3-i{display:none}
.p-omukae3 .omukae3-slip{right:96px}
}
/* 899 以下：上にこてつ（大きく）。その手前のカウンターの面に ロゴ → ひとこと → 主ボタン → 黒板 */
@media (max-width:899px){
.p-omukae3 .omukae3-kv{--sh:clamp(280px,calc(100vh - var(--hd) - 104px - 334px),600px);height:auto}
.p-omukae3 .omukae3-stage{position:relative;inset:auto;height:calc(var(--sh) + 104px);margin-top:-104px}
.p-omukae3 .omukae3-far{display:none}
/* 台所：画面の幅いっぱい。絵は戸棚の帯を中心に切った別の絵で、こてつの頭の後ろに戸棚の無地の面、下の端にカップケーキが来る（電子レンジは入れない） */
.p-omukae3 .omukae3-back{left:0;top:96px;-webkit-mask-image:none;mask-image:none}
.p-omukae3 .omukae3-back img{top:-12px;bottom:auto;width:calc(100% + 24px);height:calc(100% + 24px);object-fit:cover;object-position:50% 50%;-webkit-mask-image:none;mask-image:none}
/* こてつは寄りで大きく。顔と体の中心（絵の左から 42%）を画面の中央に、頭のてっぺんを日よけのすぐ下に置く。胸から下はカウンターの後ろ。上げた手は右上で切れてよい */
.p-omukae3 .omukae3-who{--kw:min(145vw,760px);right:auto;left:50%;top:calc(98px - var(--kw)*.059);bottom:auto;height:auto;width:var(--kw);margin-left:calc(var(--kw)*-.42);translate:calc(var(--mx)*9px) calc(var(--my)*4px)}
.p-omukae3 .omukae3-who img{height:auto}
/* 位置と大きさを整数の px にそろえる（半端な px だと、オープニングの覆いがある間とない間で、絵のふちが 1px ずれて描かれる） */
@supports (width:round(1.5px,1px)){.p-omukae3 .omukae3-who{left:round(50%,1px);width:round(var(--kw),1px);top:round(calc(98px - var(--kw)*.059),1px);height:round(calc(var(--kw)*.8413),1px);margin-left:round(calc(var(--kw)*-.42),1px)}.p-omukae3 .omukae3-who img{height:100%}}
.p-omukae3 .omukae3-slip{left:auto;right:8px;padding:var(--sp-16) var(--sp-8) var(--sp-4);rotate:3deg}
.p-omukae3 .omukae3-slip b{font-size:17px;line-height:24px}
.p-omukae3 .omukae3-slip span{font-size:13px;line-height:20px}
.p-omukae3 .omukae3-paw{width:30px;height:30px;right:-10px;top:-10px}
.p-omukae3 .omukae3-paw svg{width:16px;height:16px}
.p-omukae3 .omukae3-stop{position:absolute;right:8px;top:calc(var(--sh) + 104px + 30px)}
.p-omukae3 .omukae3-side{position:relative;left:auto;top:auto;bottom:auto;width:auto;box-sizing:border-box;padding:32px 16px 16px;border-top:3px solid var(--cocoa);background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),linear-gradient(#fbe6c6,#f5dcb4)}
.p-omukae3 .omukae3-side::before{content:"";position:absolute;left:0;right:0;top:0;height:20px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-bottom:3px solid var(--cocoa);box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 5px 0 rgba(90,58,44,.16)}
.p-omukae3 .omukae3-sign{position:absolute;z-index:6;left:8px;top:calc(-1*var(--sh) - 40px);width:72px;margin:0}
.p-omukae3 .omukae3-side .h1wrap{width:min(264px,68vw);margin-top:0}
.p-omukae3 .omukae3-side .catch{margin:var(--sp-4) var(--sp-4) var(--sp-12)}
.p-omukae3 .omukae3-side .ribbon{margin:0 auto}
.p-omukae3 .omukae3-counter{position:static;height:auto;padding:var(--sp-16) 26px var(--sp-32);border-top:0;background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),#f5dcb4}
.p-omukae3 .omukae3-counter::before{content:none}
.p-omukae3 .omukae3-nav{grid-template-columns:repeat(3,minmax(0,1fr));max-width:540px}
.p-omukae3 .omukae3-row{min-height:52px}
.p-omukae3 .omukae3-i{display:block}
}
@supports (height:100svh){@media (max-width:899px){.p-omukae3 .omukae3-kv{--sh:clamp(280px,calc(100svh - var(--hd) - 104px - 334px),600px)}}}
@media (max-width:559px){
.p-omukae3 .omukae3-nav{grid-template-columns:repeat(2,minmax(0,1fr))}
.p-omukae3 .omukae3-row{justify-content:flex-start;min-height:48px;padding:0 8px 0 12px;font-size:15px}
}
@media (max-width:359px){.p-omukae3 .omukae3-i{display:none}.p-omukae3 .omukae3-slip b{font-size:15px}.p-omukae3 .omukae3-slip span{font-size:12px}}
@media (prefers-reduced-motion:reduce){.p-omukae3 .omukae3-who img{animation:none}}
` + f5CSS;

// 店先の動き：.omukae3-on が付いている間だけ動く（CSS）。止めるスイッチ・reduced-motion・画面の外・タブが裏・オープニングの間 は外す。オープニングなしで開いたとき（?intro=0・# 付き）の最初の 1 回だけ、読み込みの 4.5 秒後から動く（tools/f5-intro.mjs が、オープニングの最後のコマと ?intro=0 の店先を 3 秒後に比べるため）。オープニングの後と、スイッチで戻したときは、すぐ動く。マウスの位置は -1〜1 にして層へ渡す（動かすのは translate だけ）
const js = `(()=>{var kv=document.querySelector('.omukae3-kv');if(!kv)return;
var b=kv.querySelector('.omukae3-stop'),calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),root=document.documentElement,ready=document.readyState==='complete',first=!root.classList.contains('intro-on'),off=false,vis=true,raf=0;
function rest(){kv.style.removeProperty('--mx');kv.style.removeProperty('--my')}
function sync(){var on=ready&&!off&&!calm.matches&&vis&&!document.hidden&&!root.classList.contains('intro-on');if(on&&!kv.classList.contains('omukae3-on')){if(first)kv.style.setProperty('--wait','4.5s');else kv.style.removeProperty('--wait');first=false}kv.classList.toggle('omukae3-on',on);if(!on)rest()}
if(b)b.addEventListener('click',function(){off=!off;b.firstElementChild.textContent=off?'動かす':'動きを止める';off?b.setAttribute('data-off',''):b.removeAttribute('data-off');sync()});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()}).observe(kv);
document.addEventListener('visibilitychange',sync);
if(root.classList.contains('intro-on')&&'MutationObserver' in window){var mo=new MutationObserver(function(){if(!root.classList.contains('intro-on')){mo.disconnect();sync()}});mo.observe(root,{attributes:true,attributeFilter:['class']})}
try{calm.addEventListener('change',sync)}catch(e){}
var px=0,py=0;
kv.addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY;if(raf||!fine.matches||!kv.classList.contains('omukae3-on'))return;raf=requestAnimationFrame(function(){raf=0;if(!kv.classList.contains('omukae3-on'))return;var r=kv.getBoundingClientRect();kv.style.setProperty('--mx',((px-r.left)/r.width*2-1).toFixed(3));kv.style.setProperty('--my',((py-r.top)/r.height*2-1).toFixed(3))})});
kv.addEventListener('pointerleave',rest);
if(ready)sync();else addEventListener('load',function(){ready=true;sync()})})();`;

// ---- 光と壁（お出迎え2 で足した所。上の規則に、同じ強さで後から重ねる） ----
const lightBlock = lightCSS('.p-omukae3 #top', 'omukae3-lt', { sign: '.omukae3-sign > svg', bulb: '.omukae3-far::before' }) + `
/* 電球のにじみの層は、ガーランドのすぐ後ろ（奥の層の中。マウスで一緒にずれる） */
.p-omukae3 .omukae3-far::before{content:"";position:absolute;left:0;right:0;top:0;z-index:-1}
/* 天板：奥の縁（上）→ 天板の面（いちばん明るい。上から光を受ける）→ 手前の縁のハイライト → 厚み（濃い木）。カウンターの面は、壁より一段深い別の面（天板の下で日陰になる）。左上が明るく右下が深い */
.p-omukae3 .omukae3-counter{padding-top:30px;background:linear-gradient(rgba(90,58,44,.24),rgba(90,58,44,0)) 0 30px/100% 22px no-repeat,${woodSheen},${woodGrain},repeating-linear-gradient(90deg,transparent 0 118px,rgba(90,58,44,.16) 118px 120px),linear-gradient(#eccb9c,#dfbb88)}
.p-omukae3 .omukae3-counter::before{height:30px;box-shadow:inset 0 3px 0 rgba(255,255,255,.6);background:linear-gradient(transparent 0 calc(100% - 12px),rgba(255,248,232,.95) calc(100% - 12px) calc(100% - 10px),var(--wood-s) calc(100% - 10px)),${woodSheen},linear-gradient(#fff4e0,#f8e1bb)}
/* 伝票の接地の影（天板の奥の縁。右下へ少しずらす。伝票と同じだけマウスでずれる） */
.p-omukae3 .omukae3-lt-slipsh{position:absolute;z-index:7;top:2px;right:calc(max(96px,7vw) - 14px);width:calc(9.1*clamp(21px,1.9vw,28px) + 40px);height:14px;background:${contactShadow(0.3)};pointer-events:none;translate:calc(var(--mx)*-14px) 0;transition:translate .6s var(--out)}
/* ひとこと：1 行目と 2 行目の大きさの差を広げる */
.p-omukae3 .omukae3-side .catch{font-size:clamp(16px,1.15vw,21px)}
.p-omukae3 .omukae3-side .catch>.nw:first-child{font-size:clamp(21px,1.7vw,32px)}
@media (max-width:1199px){.p-omukae3 .omukae3-lt-slipsh{right:82px}}
@media (max-width:899px){
/* 狭い画面はガーランドを出さないので、日よけの影は細く淡い帯にする（26px・.2 では、こてつの頭の上で灰色の半円の列に見えた） */
.p-omukae3 #top .omukae3-lt-awn{${awnShadow(16, '.15')}}
.p-omukae3 .omukae3-side{background:${woodSheen},repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),linear-gradient(#fbe6c6,#f5dcb4)}
.p-omukae3 .omukae3-side::before{height:26px;background:linear-gradient(transparent 0 calc(100% - 10px),rgba(255,248,232,.9) calc(100% - 10px) calc(100% - 8px),var(--wood-s) calc(100% - 8px)),${woodSheen},linear-gradient(var(--wood-a),var(--wood-b))}
.p-omukae3 .omukae3-counter{padding-top:var(--sp-16);background:${woodSheen},${woodGrain},repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),#f5dcb4}
/* 899 以下は伝票の接地の影を出さない（天板の位置が舞台の高さから決まらず、壁の上に浮いた灰色の帯になった） */
.p-omukae3 .omukae3-lt-slipsh{display:none}
}
`;

// ---- 仕上げ（brush）：効かせる手は 3 つ。(1) 一つの日差しが壁と台所をまたぐ（左右を 1 枚の絵にする）＋壁の柄を一段静める (2) ロゴを大きく傾け、こてつも一回り大きくして、左右の列の境目で近づける (3) ひとことの 1 行目を大きくして印を 1 つ。動きは電球のにじみの呼吸だけ（.omukae3-on の間だけ） ----
const brushBlock = `
/* (1) 壁：柄の上にクリームを一枚（文字の下の柄を静める）。左上が明るく右下が深いのは元のまま */
.p-omukae3 #top .omukae3-lt-wall{background:linear-gradient(118deg,rgba(255,252,244,.45),rgba(255,252,244,0) 40%),linear-gradient(118deg,rgba(90,58,44,0) 50%,rgba(90,58,44,.09)),linear-gradient(rgba(255,248,236,.42),rgba(255,248,236,.42))}
/* (1) 日差し：左上から入る光の帯（縁は硬いまま＝絵の塗りに合わせる。ぼかさない）。台所とガーランドの上・こてつの後ろ。壁と台所の両方にまたがる */
.p-omukae3 .omukae3-stage::before{content:"";position:absolute;z-index:1;inset:92px 0 0;pointer-events:none;background:linear-gradient(108deg,rgba(255,244,208,0) 20%,rgba(255,244,208,.5) 20% 29%,rgba(255,244,208,0) 29% 32%,rgba(255,244,208,.36) 32% 45%,rgba(255,244,208,0) 45% 49%,rgba(255,244,208,.24) 49% 55%,rgba(255,244,208,0) 55%)}
/* (3) ひとこと：1 行目を大きく、印（苺色のマーカー）を「甘えん坊」に 1 つ。2 行目は字間を少し開ける */
.p-omukae3 .omukae3-side .catch>.nw:first-child{font-size:clamp(22px,1.9vw,36px)}
.p-omukae3 .omukae3-side .catch>.nw:first-child .kw{color:#a3223a;background:linear-gradient(rgba(216,68,91,0) 66%,rgba(216,68,91,.22) 66% 92%,rgba(216,68,91,0) 92%)}
.p-omukae3 .omukae3-side .catch2{letter-spacing:.06em}
/* 動き：電球のにじみがゆっくり呼吸する */
.p-omukae3 .omukae3-on .omukae3-far::before{animation:omukae3-glow 4.8s ease-in-out var(--wait,0s) infinite alternate}
@keyframes omukae3-glow{from{opacity:1}to{opacity:.5}}
/* 狭い画面は日差しの帯を出さない（舞台が小さく、帯が絵を白く濁すだけになる） */
@media (max-width:899px){.p-omukae3 .omukae3-stage::before{content:none}
/* 小さい字（22px）では赤を一段深くする（地の木の色と印の上で 4.5 を割らないように） */
.p-omukae3 .omukae3-side .catch>.nw:first-child .kw{color:#8f1a30}}
@media (prefers-reduced-motion:reduce){.p-omukae3 .omukae3-on .omukae3-far::before{animation:none}}
@media (min-width:900px){
/* (1) 壁の欧文（名前）。ガーランドのすぐ下に、左の段（壁）の中だけで収める（斜めの切り口・こてつにかけない）。ロゴの列を中心に、列の幅＋左右 64px に字の幅（5.98em）を合わせる。
   字の上端の高さは端から端まで通していたとき（15.2vw の字を top:172px）と同じにする（.1235em＝この書体の行の上端から字の上端まで）。太い字ではっきり。読み上げには出さない */
.p-omukae3 .omukae3-stage::after{--kf:calc((min(520px,30vw) + 128px) / 5.98);content:"KOTETSU";content:"KOTETSU" / "";position:absolute;z-index:1;left:calc(max(96px,var(--gut),calc((100% - 1560px) / 2)) + min(520px,30vw) / 2);top:calc(172px + .1235 * (15.2vw - var(--kf)));translate:-50% 0;font:400 var(--kf)/1 'Mochiy Pop One',sans-serif;letter-spacing:.02em;white-space:nowrap;color:rgba(216,68,91,.26);pointer-events:none}
/* (1) 壁と台所の境目：ぼかして溶かすのをやめ、日差しと同じ角度（108deg）の斜めの線で切る。切り口にクリームの細い縁と、壁が台所へ落とす影。こてつの袖とこぶしがこの線をまたぐ */
.p-omukae3 .omukae3-back{--cut:20%;-webkit-mask-image:linear-gradient(108deg,transparent var(--cut),#000 var(--cut));mask-image:linear-gradient(108deg,transparent var(--cut),#000 var(--cut))}
.p-omukae3 .omukae3-back::after{content:"";position:absolute;inset:0;background:linear-gradient(108deg,rgba(255,250,236,0) var(--cut),rgba(255,250,236,.95) var(--cut) calc(var(--cut) + 5px),rgba(90,58,44,.2) calc(var(--cut) + 5px),rgba(90,58,44,0) calc(var(--cut) + 36px))}
/* (2) こてつを一回り大きく（下はカウンターの後ろへ深く入れる。頭の位置はほぼ同じ） */
.p-omukae3 .omukae3-who{bottom:-74px;height:min(calc(100% + 56px),51vw);height:round(down,min(calc(100% + 56px),51vw),1px)}
}
@media (min-width:900px) and (min-height:800px){
/* (2) ロゴを大きく、少し傾ける（左の列からはみ出して、こてつのこぶしの手前まで） */
.p-omukae3 .omukae3-side .h1wrap{width:108%;margin-inline:-4%;rotate:-3deg}
}
@media (min-width:900px) and (max-height:799px){.p-omukae3 .omukae3-side .h1wrap{rotate:-3deg}
/* 背の低い画面は、左の段がロゴ・ひとこと・ボタンで詰まり、欧文が「KO…SU」と欠けて不具合に見えるので出さない */
.p-omukae3 .omukae3-stage::after{display:none}
/* ひとことの赤い 1 語が欧文の上に載るので、赤を一段深くする */
.p-omukae3 .omukae3-side .catch>.nw:first-child .kw{color:#8f1a30}}
/* 900〜1199：箱が縦長になるので切る位置を右へ寄せる（斜めの線が箱の左の端に当たって、下に縦の端が出ないように） */
@media (min-width:900px) and (max-width:1199px){.p-omukae3 .omukae3-back{--cut:28%}
/* この幅ではリボンの右の端が近いので、ケーキを右へ寄せる */
.p-omukae3 .omukae3-counter .omukae3-cake{left:round(41.5vw,1px)}}
/* 手前の層：カウンターの縁に載るケーキ（肉球クッキー）。斜めの切り口の足元で、こてつの袖とカウンターの線をまたぐ。マウスでいちばん大きくずれる */
.p-omukae3 .omukae3-cake{position:absolute;z-index:7;left:round(36vw,1px);bottom:calc(100% - 22px);width:round(clamp(120px,11.5vw,220px),1px);pointer-events:none;translate:calc(var(--mx)*-18px) 0;transition:translate .6s var(--out)}
.p-omukae3 .omukae3-cake img{display:block;width:100%;height:auto;filter:drop-shadow(7px 5px 0 rgba(90,58,44,.2))}
@media (max-width:899px){
/* 狭い画面：絵と下の段の境目を、右上がりの斜めにする（広い画面の斜めの切り口と同じ向き）。天板の縁も同じ傾きで通し、伝票とケーキをその線に載せる */
.p-omukae3 .omukae3-kv{--dg:min(12vw,64px)}
.p-omukae3 .omukae3-side{border-top:0}
.p-omukae3 .omukae3-side::after{content:"";position:absolute;left:0;right:0;bottom:calc(100% - 1px);height:calc(var(--dg) + 1px);background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(90,58,44,.12) 78px 80px),#fbe6c6;clip-path:polygon(0 100%,100% 0,100% 100%)}
.p-omukae3 .omukae3-side::before{z-index:1;right:auto;width:hypot(100vw,var(--dg));transform-origin:0 0;rotate:calc(-1*atan2(var(--dg),100vw));border-top:3px solid var(--cocoa)}
.p-omukae3 .omukae3-slip{bottom:calc(var(--dg) - 8px);rotate:-5deg}
.p-omukae3 .omukae3-cake{left:6px;bottom:auto;top:calc(var(--sh) + 104px - 72px);width:96px;translate:none}
}
/* 下の場面にも同じ太い欧文を通す（見出しの後ろ。下の端はカードの後ろに少し埋まる）。広い画面は左寄せ、狭い画面は中央。読み上げには出さない */
.p-omukae3 .omukae3-p5::before,.p-omukae3 .omukae3-c5::before{position:absolute;z-index:-1;left:0;right:0;text-align:center;font:400 19vw/1 'Mochiy Pop One',sans-serif;letter-spacing:.02em;white-space:nowrap;color:rgba(216,68,91,.28);pointer-events:none}
.p-omukae3 .omukae3-p5::before{content:"ABOUT";content:"ABOUT" / "";bottom:calc(100% - .14em - 10px);font-size:15vw}
.p-omukae3 .omukae3-c5{isolation:isolate}
.p-omukae3 .omukae3-c5::before{content:"ORDER";content:"ORDER" / "";bottom:calc(100% - .14em - 77px)}
@media (min-width:900px){.p-omukae3 .omukae3-p5::before,.p-omukae3 .omukae3-c5::before{left:8px;text-align:left;font-size:clamp(76px,6.9vw,100px)}}
`;

// ---- 共通の場面（PICK UP と作品アーカイブの境目・作品アーカイブ・フッター）の仕上げ。案の css は 4 場面の外に届かない決まりなので、finish で、この出力だけに .p-omukae3 付きの <style> を足す（ほかの案・共通部分のファイルは変えない）。動きは足さない ----
const TAPE = 'KOTETSU ✦ WANKO CAFE ✦ WELCOME ✦ '.repeat(14).trim();
const commonCSS = `
/* 区切りの帯：PICK UP と作品アーカイブの境目に、少し傾けた苺色のテープを端から端まで貼る（店先の斜めの切り口と同じ向き）。読み上げには出さない */
.p-omukae3 #archive::before{content:"${TAPE}";content:"${TAPE}" / "";position:absolute;z-index:2;left:-4%;top:-26px;width:108%;box-sizing:border-box;padding:0 8px;overflow:hidden;white-space:nowrap;text-align:center;font:400 16px/40px 'Mochiy Pop One',sans-serif;letter-spacing:.18em;color:#fff6ea;background:#c93a52;border-block:2px solid var(--cocoa);box-shadow:0 5px 0 rgba(90,58,44,.18);rotate:-1.6deg;pointer-events:none}
/* 作品アーカイブ：見出しの右に、店先と同じ太い欧文（検索の欄のすぐ上。中身の重なりの順は変えない）。広い画面だけ */
@media (min-width:1100px){.p-omukae3 #archive::after{content:"WORKS";content:"WORKS" / "";position:absolute;z-index:0;right:max(24px,calc(50% - 592px));top:calc(144px - .86em);font:400 clamp(76px,6.9vw,100px)/1 'Mochiy Pop One',sans-serif;letter-spacing:.02em;white-space:nowrap;color:rgba(216,68,91,.26);pointer-events:none}}
/* フッター：名前の欧文を大きく、下の縞に半分埋める */
.p-omukae3 footer{isolation:isolate}
.p-omukae3 footer::before{content:"KOTETSU";content:"KOTETSU" / "";position:absolute;z-index:-1;left:0;right:0;bottom:calc(28px - .3em);text-align:center;font:400 min(14.4vw,260px)/1 'Mochiy Pop One',sans-serif;letter-spacing:.03em;white-space:nowrap;color:rgba(255,246,234,.1);pointer-events:none}
`;
const withCommon = (h) => { const at = h.indexOf('</head>'); if (at < 0) throw new Error('omukae3: </head> が見つからない'); return h.slice(0, at) + '<style>' + commonCSS + '</style>' + h.slice(at); };

// finish：組み上がった HTML に build.mjs が掛ける（看板のシンボルから SVG のカップを抜く／ガーランドの電球のにじみを強める）
export const plan = { id: 'omukae3', name: 'お出迎え3（奥に台所）', scenes, css: css + signCupCSS('.p-omukae3 .omukae3-sign') + lightBlock + brushBlock, js, finish: (h) => withCommon(bulbFinish(signFinish(h))) };
