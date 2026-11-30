// F7・F7b わんこのおみせ（光と壁）。F6・F6b の店先に、光と壁（light.mjs）を重ねる。f6-wanko.mjs は変えない（F6・F6b の出力は変わらない）。
// 方向：午後の光が左上から入る、わんこカフェの店先。物は足さず、「模様の壁」を「光の当たる場所」にする。足すのは影と光と、壁の作り（腰壁）だけ。
//   光   … 壁の明暗（左上が明るく右下が深い）・日よけが壁に落とす波形の影の帯・電球のにじみ・ロゴと看板が壁に落とす影
//   壁   … 窓台の高さから下を板張りの腰壁に（窓台の線が壁を横切る）。床は奥が暗く手前が明るい。窓はガラスの斜めの映り込み・赤い帯の下の内側の影・窓台の厚み
//   接地 … 立て看板の脚の下に短い影（右下）
//   大きさ … 窓を手前で最大。黒板の立て看板は窓と釣り合う大きさ（1600 以上で 320 幅・字 25px。左右の重さ 55:45〜60:40 が目安）。1200 以上は場面だけ --ax より広げる（下の節の幅 --ax は変えない）
//   F7b … 窓の中の台所を、絵を作る段で少しぼかした版（f7b-kitchen）に替え、こてつを手前に出す
// CSS はすべて .f5.f7 から始める（.f5.f6 と同じ強さで後に置く）。配置を変える規則は @media (min-width:1200px) に入れ、F6 の幅別の規則を壊さない。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { opF7b } from './op-f7b.mjs';
import { f6Plan, f6bPlan, f6bFinish } from './f6-wanko.mjs';
import { wallLayers, lightCSS, bulbFinish, contactShadow } from './light.mjs';
import { brushTop, f7bCSS } from './f7b-brush.mjs';

// 看板の脚を伸ばす長さ（看板の絵の座標。幅 420 に対して）。看板の箱の下に、この分の余白（%）を取る
const LEG = 160;
const LEG_S = 60; // 1200〜1599 で見せる長さ
const legX = (x0, x1, y) => +(x0 + (x1 - x0) * (y - 470) / 86).toFixed(1);
const legPath = (o0, o1, i0, i1) => `M${legX(o0, o1, 500)} 500L${legX(o0, o1, 556 + LEG)} ${556 + LEG}H${legX(i0, i1, 556 + LEG)}L${legX(i0, i1, 500)} 500Z`;
const legsSVG = `<svg class="s7-legs" viewBox="0 500 420 ${56 + LEG}" aria-hidden="true" focusable="false"><g fill="url(#fg-wood)" stroke="#a26f4b" stroke-width="2" stroke-linejoin="round"><path d="${legPath(46, 22, 84, 62)}"/><path d="${legPath(374, 398, 336, 358)}"/></g></svg>`;

const put = (h, at, add, what) => {
  if ((h.split(at).length - 1) !== 1) throw new Error('f7 1 か所に決まらない: ' + what);
  return h.replace(at, () => add + at);
};

/** F6・F6b の店先に、光の層・電球のにじみの層・ガラスと窓台の厚みを差し込む */
const lit = (h) => {
  h = put(h, '<svg class="garland s6-gar"', '<i class="s7-lt-bulb" aria-hidden="true"></i>', 'ガーランド');
  // ガラスと窓台の厚みは、窓の中の物（棚・ランプ・台所の絵・赤い帯）の上、こてつの下
  h = put(h, '<div class="wp fig"', '<i class="s7-glass" aria-hidden="true"></i><i class="s7-sill" aria-hidden="true"></i>', '窓のこてつ');
  // 1600 以上は窓が大きくなる（720px → こてつ 約 500px）ので、絵の候補を 1 段上げる
  const sz = 'sizes="(max-width:699px) 66vw, 360px"';
  if ((h.split(sz).length - 1) !== 1) throw new Error('f7 1 か所に決まらない: こてつの sizes');
  h = h.replace(sz, 'sizes="(max-width:699px) 66vw, (min-width:1600px) 510px, 360px"');
  // 立て看板の脚を伸ばす（看板を窓の高さに近づける）。看板の絵の脚（y=470〜556）と同じ傾きのまま、下へ LEG だけ伸ばした脚を、看板の絵の後ろに敷く
  h = put(h, '<svg class="d bd-bg"', legsSVG, '看板の絵');
  return wallLayers('s7-lt') + h;
};

const topScene = (D) => lit(f6Plan.scenes.top(D));
// F7b：台所の絵だけ、ぼかした版に替える（それ以外は F6b の店先のまま）。1600 以上は窓が広がる（絵の幅 約 640px）ので sizes も合わせる
const topSceneB = (D) => {
  let used = 0;
  const h = f6bPlan.scenes.top({ ...D, img: (k, o) => { if (k === 'f6b-kitchen') { used++; return D.img('f7b-kitchen', { ...o, sizes: o.sizes.replace('450px', '(min-width:1600px) 640px, 450px') }); } return D.img(k, o); } });
  if (used !== 1) throw new Error('f7b 台所の絵を替えられない');
  // F7b だけの磨き直し（f7b-brush.mjs）：こてつを窓枠の外へ・窓台の紅茶
  return brushTop(lit(h), D);
};

const f7CSS = lightCSS('.f5.f7 #top', 's7-lt', { sign: '.s5-sign > svg', bulb: '.s7-lt-bulb' }) + `
/* ===== F7 店先：光と壁 ===== */
/* 腰壁を左右の端まで伸ばすので、店先の横だけ切る（縦は日よけ・看板がはみ出すので切らない） */
.f5.f7 #top{overflow-x:clip}
/* 電球のにじみの層：ガーランドと同じ所（ひさしの波形のすぐ下）、そのすぐ後ろ */
.f5.f7 .s7-lt-bulb{position:absolute;left:0;right:0;top:84px;z-index:2}
/* ガラス：赤い帯の下の内側の影（上から）と、左上から差す光の斜めの映り込み 2 本、ガラスのごく薄い色（白い店内でも映り込みが見えるように）。こてつ（ガラスより手前に身を乗り出している）には掛けない */
.f5.f7 .s7-glass{position:absolute;left:calc(34*var(--u));top:calc(70*var(--u));width:calc(520*var(--u));height:calc(354*var(--u));border-radius:0 0 calc(23*var(--u)) calc(23*var(--u));pointer-events:none;background:linear-gradient(rgba(90,58,44,.2),rgba(90,58,44,0) calc(18*var(--u))),linear-gradient(118deg,rgba(255,255,255,0) 14%,rgba(255,255,255,.42) 15%,rgba(255,255,255,.3) 24%,rgba(255,255,255,0) 25%,rgba(255,255,255,0) 28%,rgba(255,255,255,.26) 29%,rgba(255,255,255,.18) 32%,rgba(255,255,255,0) 33%),linear-gradient(118deg,rgba(90,58,44,.04),rgba(90,58,44,.09))}
/* 窓台の厚み：窓台（SVG の y=440〜462）の下に濃い木の小口。壁（腰壁）へ右下に短い影 */
.f5.f7 .s7-sill{position:absolute;left:calc(8*var(--u));width:calc(572*var(--u));top:calc(460*var(--u));height:calc(6*var(--u));border-radius:0 0 calc(5*var(--u)) calc(5*var(--u));background:linear-gradient(var(--wood-s),#a97c52);box-shadow:5px 7px 4px -2px rgba(90,58,44,.22);pointer-events:none}
/* 床：奥（上）が暗く、手前（下）が明るい。左から光 */
.f5.f7 .floor::after{content:"";position:absolute;left:0;right:0;top:10px;bottom:0;z-index:1;pointer-events:none;background:linear-gradient(rgba(90,58,44,.16),rgba(90,58,44,0) 70%),linear-gradient(90deg,rgba(255,250,240,.16),rgba(255,250,240,0) 55%)}
/* 狭い画面では窓が小さく、映り込みは汚れに見え、棚の小物の色もあせるので、帯の下の影だけにする */
@media (max-width:699px){.f5.f7 .s7-glass{background:linear-gradient(rgba(90,58,44,.2),rgba(90,58,44,0) calc(18*var(--u)))}}
/* F7b は窓の中が素材の絵。映り込みと色を重ねると絵の劣化に見えるので、帯の下の影だけにする */
.f5.f7b .s7-glass{background:linear-gradient(rgba(90,58,44,.2),rgba(90,58,44,0) calc(18*var(--u)))}
/* 伸ばした脚は、立て看板になる 1200 以上だけ（それより狭いと黒板は壁掛けの品書き） */
.f5.f7 .s7-legs{display:none}
@media (min-width:1200px){
/* 腰壁：窓台の高さから床まで、端から端まで。上に見切りの木の帯（床の巾木と同じ作り）、その下に帯の影、板の継ぎ目（左に影・右に光）。板は壁の色に塗った板（木の色にすると床や台に見えるので） */
.f5.f7 .win::before{content:"";position:absolute;z-index:-1;left:-100vw;right:-100vw;top:calc(446*var(--u));bottom:-28px;pointer-events:none;background:linear-gradient(rgba(90,58,44,.18),rgba(90,58,44,0)) 0 12px/100% 9px no-repeat,linear-gradient(var(--cocoa) 0 2px,var(--wood-a) 2px,var(--wood-b) 10px,var(--cocoa) 10px) 0 0/100% 12px no-repeat,repeating-linear-gradient(90deg,rgba(90,58,44,.13) 0 2px,rgba(255,250,240,.4) 2px 3px,rgba(255,250,240,0) 3px 46px),linear-gradient(#fff4ec,#f6e2d6)}
/* 立て看板の脚を伸ばす：看板の絵は脚の先（y=530 より下）を切り、後ろに敷いた長い脚（.s7-legs）につなぐ。看板の箱の下に脚の分の余白を取る（% は列の幅に対して） */
.f5.f7 .s5-menu{position:relative;padding-bottom:${(LEG / 420 * 100).toFixed(3)}%}
.f5.f7 .s5-menu .bd-bg{clip-path:inset(0 0 calc(30*var(--u)) 0)}
.f5.f7 .s7-legs{display:block;position:absolute;left:0;top:calc(500*var(--u));width:100%;height:auto;overflow:visible;pointer-events:none}
/* 立て看板の脚の下に、接地の影（右下へ）。伸ばした脚は先が看板の幅の外（左右の端）に出るので、影も端に置く */
.f5.f7 .s5-menu::after{content:"";position:absolute;left:-15%;right:-15%;bottom:-7px;height:14px;z-index:-1;pointer-events:none;background:${contactShadow(0.3)} 0 50%/24% 100% no-repeat,${contactShadow(0.3)} 100% 50%/24% 100% no-repeat}
/* 主ボタンは、腰壁の見切りの線より上に（字とボタンの下に光や壁の境目を通さない） */
.f5.f7 .s5-side{margin-bottom:104px}
/* 窓と看板の釣り合い：1200〜1599 は場面の幅（--ax）も窓も前のまま（1440 で窓 536）、看板は縮めずに 280 幅。
   看板の中（行の高さ・絵文字・字）は看板の幅（--u）に比例させる。元の下限（行 48px・字 20px）のままだと、看板が 300 幅前後で 6 行目がはみ出す。押せる高さは 44px を下回らせない（280 幅でちょうど約 44px） */
.f5.f7 .s5{grid-template-columns:minmax(0,1fr) 320px 280px}
.f5.f7 .s5-menu .row{min-height:max(44px,calc(64*var(--u)))}
.f5.f7 .s5-menu .ri{width:calc(44*var(--u))}
.f5.f7 .s5-menu .lab{font-size:calc(32.8*var(--u));line-height:1.2}
/* ひとこと：1 行目と 2 行目の大きさの差を広げる */
.f5.f7 .s5-side .catch>.nw{font-size:26px}
.f5.f7 .s5-side .catch2{font-size:18px}
}
/* 1200〜1599：窓が小さい（すき間を 20 に詰めて 1440 で 560）ので、脚は短く（LEG のうち LEG_S だけ見せる。看板の箱の下の余白も合わせる）。長いままだと看板が窓より高くなり、右が重い */
@media (min-width:1200px) and (max-width:1599px){.f5.f7 .s5{column-gap:20px}.f5.f7 .s5-menu{padding-bottom:${(LEG_S / 420 * 100).toFixed(3)}%}.f5.f7 .s7-legs{clip-path:inset(0 0 calc(${LEG - LEG_S}*var(--u)) 0)}}
/* 1600 以上：場面を 1456 で止める（窓 720・看板 320・字 25px）。看板 340 では右が重く（左右 52〜54:46〜48）、320 で 55〜57:43〜45 */
@media (min-width:1600px){.f5.f7 .s5{max-width:calc(1456px + var(--g5)*2);column-gap:48px;grid-template-columns:minmax(0,1fr) 320px 320px}}
`;

export const f7Plan = { ...f6Plan, scenes: { ...f6Plan.scenes, top: topScene }, css: f6Plan.css + f7CSS };
// F7b のオープニングは「いらっしゃいませ！」（op-f7b.mjs。設計は Fable 5.2）。店先の登場（f7b-peek・f7b-set）は、オープニングの間は最初の姿で待たせる（op-f7b.mjs の CSS）。
// オープニングの絵（f7b-op-*）は img/dims-f7b.json にある（F7b を組むときは build.mjs がその dims を読まないので、ここで読む）
const otherImg = (file, key, { sizes }) => {
  const d = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'img', file), 'utf8'))[key];
  if (!d) throw new Error(`f7b: オープニングの絵（${key}）が img/${file} にない`);
  const big = d.files[d.files.length - 1], mid = d.files[Math.min(1, d.files.length - 1)];
  return `<img src="../img/${mid.file}" srcset="${d.files.map((f) => `../img/${f.file} ${f.w}w`).join(', ')}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="" loading="lazy" decoding="async">`;
};
export const f7bPlan = { ...f6bPlan, scenes: { ...f6bPlan.scenes, intro: (D) => opF7b.html({ ...D, img: (key, o) => (key.startsWith('f7b-op-') ? otherImg('dims-f7b.json', key, o) : D.img(key, o)) }), top: topSceneB }, css: f6bPlan.css + f7CSS + f7bCSS + opF7b.css, js: [f6bPlan.js, opF7b.js].filter(Boolean).join('\n') };
/** 仕上げ（build.mjs が、組み上がった HTML に掛ける）。電球のにじみ／F7b は看板のカップも */
export const f7Finish = bulbFinish;
export const f7bFinish = (h) => bulbFinish(f6bFinish(h));
