// F7b の磨き直し（F7b だけ。f7-wanko.mjs の f7bPlan が使う）。F7・F6b ほかの出力は変わらない。CSS はすべて .f5.f7b から始める。
// 直す考え方：「店先の部品を横一列に並べた展示」をやめ、こてつが窓から身を乗り出して迎える 1 枚の絵にする。
//   主役   … こてつを大きくし、頭と耳を窓枠の上へ、袖を窓枠の右へ出す（電球のガーランドの手前に重なる）。窓の中（台所）は 1 段暗くして奥へ引く。
//             絵は hero5 と同じ範囲の大きい版（f7b-kote。img/dims-f7b.json）。表情の 2 枚も同じ範囲の大きい版
//   手前   … 窓台に紅茶とロールケーキ（o-tea。看板のコーヒーとは別の絵）を置く。窓枠の角に重ねて、奥（台所）・中（こてつ）・手前（窓台）の 3 段にする
//   壁     … 空いていた壁に、店の名前の大きなペンキ文字（WANKO CAFE）を薄く。窓・ロゴ・黒板の後ろに隠れて、すき間から見える
//   字     … ロゴを大きく（列を広げ、列から少しはみ出させる）。ひとことは 1 行目を大きく、「甘えん坊」だけ赤＋マーカー。2 行目は小さく字間を広げる
//   動き   … 続く動きは入れない（このページには「動きを止める」スイッチがない）。幕が上がった後に 1 回だけ：こてつが窓台の下から顔を出す・電球が灯る。終わりの形は静止の形と同じ
//   下の場面 … こてつについて：左右の列の罫線の高さをそろえる。ご依頼：頼めることを注文票の行（縦 3 行）にして、右の列と高さをそろえる。フッター：店の名前の大きな字を下の端に半分埋める（店先の壁の字と対）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const IMG = '../img/';
const one = (h, re, to, what) => {
  const n = (h.match(new RegExp(re.source, 'g')) || []).length;
  if (n !== 1) throw new Error(`f7b 1 か所に決まらない（${n}）: ${what}`);
  return h.replace(re, to);
};

/** 店先（F7b の lit 済みの HTML）を磨く。D＝f5Read の結果 */
export function brushTop(h, D) {
  // F7b の絵の寸法（img/dims-f7b.json）。F7b を組むときだけ読む（ほかの出力のビルドを、このファイルの有無に左右させない）
  const dimsB = JSON.parse(fs.readFileSync(path.join(here, 'img/dims-f7b.json'), 'utf8'));
  const files = (key) => { if (!dimsB[key]) throw new Error('f7b 絵がない: ' + key); return dimsB[key].files; };
  const srcset = (key) => files(key).map((f) => `${IMG}${f.file} ${f.w}w`).join(', ');
  const big = (key) => files(key)[files(key).length - 1];
  const mid = files('f7b-kote').find((f) => f.w === 640);
  if (!mid) throw new Error('f7b こてつの絵に 640 幅がない');
  // こてつ：同じ範囲の大きい版に替える（先読みの 2 枚のうちの 1 枚のまま）。窓の幅は 1600 以上で約 690px・1200〜1599 で約 560px・狭い画面で画面の約 90%。こてつはその 470/588
  const alt = /<img src="\.\.\/img\/hero5-600\.webp"[^>]* alt="([^"]*)"/.exec(h);
  if (!alt) throw new Error('f7b こてつの絵が見つからない');
  const b = big('f7b-kote');
  h = one(h, /<img src="\.\.\/img\/hero5-600\.webp"[^>]*>/, () => `<img src="${IMG}${mid.file}" srcset="${srcset('f7b-kote')}" sizes="(max-width:699px) 72vw, (min-width:1600px) 560px, (min-width:1200px) 450px, 46vw" width="${b.w}" height="${b.h}" alt="${alt[1]}" loading="eager" fetchpriority="high" decoding="async">`, 'こてつの絵');
  h = one(h, /data-faces="\.\.\/img\/hero5-wink-480\.webp,\.\.\/img\/hero5-doya-480\.webp"/, () => `data-faces="${IMG}${big('f7b-kote-wink').file},${IMG}${big('f7b-kote-doya').file}"`, '表情の絵');
  // 大きさと位置：下の端は窓台の上（y=438）のまま、幅 404 → 470。頭は窓枠の上へ約 67、袖は窓枠の右へ約 40 出る
  h = one(h, /style="--x:180;--y:3;--w:404;--h:433"/, () => 'style="--x:146;--y:-67;--w:470;--h:505"', 'こてつの位置');
  // 手前：窓台の紅茶（最初の画面の絵なので lazy にしない。先読みは付けない）
  const tea = D.img('o-tea', { sizes: '(max-width:699px) 64px, 132px' });
  if (!tea.includes(' loading="lazy"')) throw new Error('f7b 紅茶の絵の loading を外せない');
  h = one(h, /<p class="greet onsvg"/, () => `<span class="s7b-tea" aria-hidden="true">${tea.replace(' loading="lazy"', '')}</span>\n  <p class="greet onsvg"`, 'あいさつの帯');
  return h;
}

const SH = '90,58,44';
export const f7bCSS = `
/* ===== F7b 磨き直し：店先 ===== */
/* こてつ：窓枠の外へ出す（上と左右は切らない。下は窓台の上で切る）。白いふちは 4px、影は右下へ（窓枠と台所に落ちる） */
.f5.f7b .real-fig.in-win{clip-path:inset(-240px -240px 0 -240px)}
.f5.f7b .real-fig.in-win img{filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(9px 11px 0 rgba(${SH},.2))}
.f5.f7b .fig .x5-face{inset:10% 18% 0 18%}
/* あいさつの帯：こてつが左へ広がったぶん、字を少し小さく左へ（表情を替えても「！」が髪に隠れない） */
.f5.f7b .greet{left:calc(24*var(--u));width:calc(270*var(--u));font-size:max(16px,calc(26.5*var(--u)))}
/* 窓の中を奥へ引く：帯の下の影（F7 と同じ）＋ 全体を少し暗く・四隅をさらに暗く。こてつ（ガラスより手前）には掛からない */
.f5.f7b .s7-glass{background:linear-gradient(rgba(${SH},.26),rgba(${SH},0) calc(26*var(--u))),radial-gradient(90% 80% at 34% 46%,rgba(${SH},0) 30%,rgba(${SH},.3)),linear-gradient(rgba(${SH},.12),rgba(${SH},.12))}
/* 窓台の紅茶：窓枠の左下の角に重ねる。細い茶色の線でふちを取り（看板のカップと同じ）、窓台に短い影 */
.f5.f7b .s7b-tea{position:absolute;left:calc(-4*var(--u));top:calc(334*var(--u));width:calc(124*var(--u));pointer-events:none}
.f5.f7b .s7b-tea img{display:block;width:100%;height:auto;filter:drop-shadow(0 0 .7px rgba(${SH},.85)) drop-shadow(0 0 .7px rgba(${SH},.6)) drop-shadow(4px 5px 0 rgba(${SH},.22))}
/* 壁の大きな字：店の名前のペンキ文字。飾り（読み上げない） */
.f5.f7b #top .s7-lt-wall::before{content:"WANKO CAFE" / "";position:absolute;left:50%;top:clamp(128px,10.6vw,212px);translate:-50% 0;white-space:nowrap;font:400 clamp(40px,11.6vw,228px)/1 var(--f-pop);letter-spacing:.02em;color:rgba(216,68,91,.1);pointer-events:none}
/* ひとこと：「甘えん坊」だけ赤＋マーカー */
.f5.f7b .s5-side .catch>.nw .kw{color:#a62a41;background:linear-gradient(rgba(255,214,120,.75),rgba(255,214,120,.75)) 0 88%/100% 28% no-repeat}
.f5.f7b .s5-side .catch2{letter-spacing:.06em}
@media (min-width:1200px){
/* 列：ロゴの列を広げ、黒板は少し細く。窓は小さくなるが、こてつは窓枠の外へ出るので前より大きい */
.f5.f7b .s5{grid-template-columns:minmax(0,1fr) 328px 280px}
.f5.f7b .s5-side .h1-logo img{width:104%;max-width:none;margin-left:-2%}
.f5.f7b .s5-side .catch{margin-top:24px}
.f5.f7b .s5-side .catch>.nw{font-size:29px;line-height:40px}
.f5.f7b .s5-side .catch2{margin-top:8px;font-size:17px;line-height:28px}
.f5.f7b .s5-sign{width:104px;margin-top:-72px}
}
@media (min-width:1600px){
.f5.f7b .s5{grid-template-columns:minmax(0,1fr) 384px 312px;column-gap:40px}
.f5.f7b .s5-side .catch>.nw{font-size:33px;line-height:44px}
.f5.f7b .s5-side .catch2{font-size:18px}
.f5.f7b .s5-sign{width:116px;margin-top:-60px}
.f5.f7b .s5-side .h1-logo img{width:112%;margin-left:-6%}
}
/* 黒板の行に番号（品書きの番号。飾り。立て看板になる 1200 以上だけ） */
@media (min-width:1200px){
.f5.f7b .s5-menu .rows{counter-reset:f7b-m}
.f5.f7b .s5-menu .row{counter-increment:f7b-m}
.f5.f7b .s5-menu .row::after{content:"0" counter(f7b-m) / "";margin-left:auto;font:400 calc(19*var(--u))/1 var(--f-chalk);letter-spacing:.04em;color:var(--chalk-white);opacity:.5}
}
/* 狭い画面：頭が窓枠の上へ出るので、丸い看板は左へ（右の耳に重ならない） */
@media (max-width:699px){
.f5.f7b .s5{padding-top:64px}
.f5.f7b .s5-sign{left:12px;right:auto;top:-40px;width:70px}
.f5.f7b .s7b-tea{left:calc(-10*var(--u));top:calc(352*var(--u));width:calc(108*var(--u))}
}
/* ごく狭い画面：あいさつの帯の字が、こてつの髪の下に入らない大きさに */
@media (max-width:359px){.f5.f7b .greet{font-size:14px;letter-spacing:.02em}}
/* 動き（1 回だけ。幕が上がった後）：こてつが窓台の下から顔を出す・電球が灯る。終わりは静止の形 */
@media (prefers-reduced-motion:no-preference){
html:not(.intro-on) .f5.f7b .real-fig.in-win img:not(.x5-pop){animation:f7b-peek 640ms cubic-bezier(.22,1.2,.36,1) 160ms backwards}
html:not(.intro-on) .f5.f7b .s7-lt-bulb{animation:f7b-lit 1200ms ease-out 240ms backwards}
html:not(.intro-on) .f5.f7b .s7b-tea{animation:f7b-set 420ms cubic-bezier(.22,1.2,.36,1) 620ms backwards}
}
@keyframes f7b-peek{from{transform:translateY(12%)}to{transform:none}}
@keyframes f7b-lit{from{opacity:.2}to{opacity:1}}
@keyframes f7b-set{from{transform:translateY(-10px);opacity:0}to{transform:none;opacity:1}}

/* ===== F7b 磨き直し：PICK UP。黒板の上の端（木の縁のすぐ下）に、チョークで書いた帯（止まっている。流さない）。床から黒板への切り替わりに 1 段はさむ ===== */
.f5.f7b .op .cw::before{content:"PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP ・ PICK UP" / "";position:absolute;left:0;right:0;top:16px;height:32px;box-sizing:border-box;overflow:hidden;white-space:nowrap;text-align:center;font:400 13px/31px 'Fredericka the Great',var(--f-chalk);letter-spacing:.34em;color:rgba(244,241,234,.3);border-bottom:1px dashed rgba(244,241,234,.22);pointer-events:none}
/* 狭い画面では節の上の余白が小さく、帯が見出しに詰まるので出さない */
@media (max-width:1023px){.f5.f7b .op .cw::before{display:none}}
/* ===== F7b 磨き直し：こてつについて（1440 以上の 2 列）。左 3 行・右 2 行の罫線の高さをそろえる：右は 1 行目＝左の 1 行目、2 行目＝左の 2〜3 行目 ===== */
@media (min-width:1440px){
.f5.f7b .p5-rows{grid-template-rows:repeat(3,minmax(72px,auto))}
.f5.f7b .p5-r:nth-child(1){grid-area:1/1/2/2}
.f5.f7b .p5-r:nth-child(2){grid-area:1/2/2/3}
.f5.f7b .p5-r:nth-child(3){grid-area:2/1/3/2}
.f5.f7b .p5-r:nth-child(4){grid-area:2/2/4/3}
.f5.f7b .p5-r:nth-child(5){grid-area:3/1/4/2}
}
/* ===== F7b 磨き直し：ご依頼（1200 以上の 2 列）。頼めることを注文票の行にする（縦 3 行・行ごとに罫線）。右の列と高さがそろう ===== */
@media (min-width:1200px){
.f5.f7b .c5-items{flex-direction:column;flex-wrap:nowrap;gap:0;max-width:352px;margin:0 auto;padding:0;border-bottom:0}
.f5.f7b .c5-items li{min-height:56px;column-gap:16px;padding:0 8px;border-bottom:2px dashed rgba(${SH},.4)}
.f5.f7b .c5-n{font-size:24px;line-height:32px}
}
/* ===== F7b 磨き直し：フッター。店の名前の大きな字を、下の端に半分埋める（店先の壁の字と対。飾り） ===== */
.f5.f7b .r5{position:relative;overflow:hidden;max-width:none}
.f5.f7b .r5>*{position:relative;z-index:1}
.f5.f7b .r5::before{content:"WANKO CAFE" / "";position:absolute;left:50%;bottom:-.24em;translate:-50% 0;white-space:nowrap;font:400 clamp(40px,10.4vw,180px)/1 var(--f-pop);letter-spacing:.02em;color:rgba(255,243,226,.08);pointer-events:none}
`;
