// F2 わんこのおみせ（余白とカード）。F の完成 HTML を受け取り、余白を「間隔の段」に乗せ、カード類に同じ「紙と箔」の文法を通す。
// 方向性・世界観・タッチの規則（f-wanko.mjs の冒頭）は F のまま。F の出力は変えない（CSS はすべて .f2 から始め、symbol の差し替えもこの中だけ）。
//
// 余白の規則
//   段   … 4・8・12・16・24・32・48・64・96（--sp-*）。行間は 4 の倍数。v23・E2・F の段から外れた値は、この CSS で上書きする。
//   密度 … ゆったり（こてつについて・TOP）／中間（PICK UP・お仕事のご依頼・フッター）／詰める（アーカイブ）。
//            節の上下 96／64／48、見出しの下 64／48／32、カードの内側 32／24／16、カード同士 48／24／16。
//   小さい画面（479px 以下。320・390）では、上の 4 つをどれも 1 段下げる。カードごとの値もこの 4 つの変数から取る（レシートの上下とお仕事カードの上はカード同士 48、紙の下は節の上下 96 を借りる）。
//   イラストのカード同士は、ずらした影とテープの分だけ広く、中間の 24 にする。
//   段に乗せないもの … 店先の場面（窓・看板・黒板・テーブル）と額・金のプレート。絵の中の位置は --u（絵の幅に比例）で決まる。
//   確認 … tools/f2-rhythm.mjs が 6 幅で計算後の値を測り、段から外れた値を出す。
//
// カードの文法（紙と箔）
//   紙   … 地にごく薄い繊維（短い線。--fib）。色は大カテゴリーの紙色のまま。F の規則「質感のノイズは使わない」は小物の絵の規則で、紙の地だけを例外にする。
//   線   … 外のふちは 3px ココア。中の小片（サムネイル・絵・札）は 2px。内側の線は 箔（1.5px・金）か 縫い目（2px の破線）のどちらか 1 つ。
//   角   … 厚紙・板 20／色紙 12／中の小片 6。内側の線は外の角に沿わせる（厚紙の内線 12、色紙の内線 6）。
//   影   … ずらした影 1 段（ぼかさない）。静止 4px 5px／hover 6px 8px＋左上へ 2px 3px／押下 1px 1px＋右下へ 3px 4px。小片は 2px 3px／3px 4px／0。拡大はしない。
//   留め具 … テープ＝貼ったもの／はと目とひも＝吊るしたもの／縫い目＝綴じたもの・切り取るもの。1 枚に 1 種。
import { PAL, obj, line, tube, ell, rrect, edge } from './f-wanko.mjs';

// CSS の url("…") の中なので、引用符を ' にして # < > だけを符号化する（全部を符号化すると 3 倍近くになる）
const svgUrl = (s) => `url("data:image/svg+xml,${s.replace(/"/g, "'").replace(/[#<>]/g, encodeURIComponent)}")`;

// ------------------------------------------------------------ 紙の地：短い繊維（濃い線と白い線）。乱数は固定の種で、何度作っても同じ
const FIB = (() => {
  let s = 24;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, f = (n) => +n.toFixed(1);
  const one = () => { const x = 14 + r() * 132, y = 14 + r() * 132, a = r() * Math.PI, l = 2.5 + r() * 4, c = (r() - 0.5) * 3, dx = Math.cos(a) * l, dy = Math.sin(a) * l; return `M${f(x - dx)} ${f(y - dy)}Q${f(x - dy * c / l)} ${f(y + dx * c / l)} ${f(x + dx)} ${f(y + dy)}`; };
  const dark = Array.from({ length: 14 }, one).join(''), light = Array.from({ length: 8 }, one).join('');
  return `<path d="${dark}" fill="none" stroke="#5a3a2c" stroke-opacity=".08" stroke-width="1" stroke-linecap="round"/><path d="${light}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.1" stroke-linecap="round"/>`;
})();
const fibTile = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">${FIB}</svg>`);
// テープ：こてつについての紙に貼ってある symbol（caf-washi-tape）と同じ形。CSS の擬似要素で使うので、ぼかしを自分で持つ
const tape = (k) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 36"><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL[k].a}"/><stop offset="1" stop-color="${PAL[k].b}"/></linearGradient><path d="M6 4L12 8L6 12L12 16L6 20L12 24L6 28L12 32H138L144 28L138 24L144 20L138 16L144 12L138 8L144 4Z" fill="url(#g)" fill-opacity=".92" stroke="${PAL[k].l}" stroke-width="2" stroke-linejoin="round"/><path d="M20 9H130" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff"><circle cx="30" cy="16" r="2.6"/><circle cx="50" cy="24" r="2.6"/><circle cx="70" cy="16" r="2.6"/><circle cx="90" cy="24" r="2.6"/><circle cx="110" cy="16" r="2.6"/><circle cx="128" cy="24" r="2.6"/></g></svg>`);
const pawMark = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -21 40 38"><g fill="#fffaf2"><path d="M0 -1C-7 -1 -12 5 -11 10C-10 15 -5 14 0 13C5 14 10 15 11 10C12 5 7 -1 0 -1Z"/><ellipse cx="-12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(-24 -12.5 -5)"/><ellipse cx="-4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(-8 -4.8 -12.5)"/><ellipse cx="4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(8 4.8 -12.5)"/><ellipse cx="12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(24 12.5 -5)"/></g></svg>');

// ------------------------------------------------------------ 描き直した小物（F では色と線だけを寄せていたもの）。viewBox は v23 と同じ
const SYM2 = {};
// 苺：ふっくらした実＋丸いへた。影は右下、ハイライトは左上
SYM2['caf-strawberry'] = [
  obj('M22 13C13 8.5 4 14 4 25C4 36 13 44.5 19.5 47.6Q22 48.8 24.5 47.6C31 44.5 40 36 40 25C40 14 31 8.5 22 13Z', 'red', { sh: 'M30 6C41 18 38 38 20 50H46V6Z', hi: 'M8.6 23.5C8.6 18.5 12.4 15.6 15.6 15.4C17.6 15.4 17.8 18 16 18.6C13.6 19.6 12.4 21.4 12.2 24C12 26.2 8.6 25.8 8.6 23.5Z' }),
  `<g fill="#fff1cf" fill-opacity=".95">${[[17, 28, -14], [24.5, 24.5, 0], [31.5, 28, 14], [20, 36, -8], [28, 36.5, 10], [24, 43, 0]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="1.9" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`,
  tube('M22 9C22 6 23 4 24.8 3', 'leaf', 1.6, 1.5),
  obj('M22 6.5C24.2 6.5 25.6 8.6 28 8.4C31.4 7.4 35.6 8.6 36.2 11.2C36.6 13.6 33 15.2 30 14.4C27.6 13.8 25.4 17.4 22 17.4C18.6 17.4 16.4 13.8 14 14.4C11 15.2 7.4 13.6 7.8 11.2C8.4 8.6 12.6 7.4 16 8.4C18.4 8.6 19.8 6.5 22 6.5Z', 'leaf', { sh: 'M6 13C14 16.4 30 16.4 38 12V20H6Z' }),
].join('');
// 肉球：5 つの玉をそれぞれ 1 つの形として描く（ぼかし・影・ハイライト・線）
const PT = 'translate(20 22) scale(.9)';
SYM2['caf-paw'] = [
  ...[[-12.5, -5, 4.2, 5.6, -24], [-4.8, -12.5, 4.2, 6, -8], [4.8, -12.5, 4.2, 6, 8], [12.5, -5, 4.2, 5.6, 24]].map(([x, y, rx, ry, a]) => obj(ell(x, y, rx, ry), 'red', { lw: 2.2, tr: `${PT} rotate(${a} ${x} ${y})`, sh: `M${x - rx - 1} ${y + ry * 0.3}C${x} ${y + ry * 0.95} ${x + rx} ${y + ry * 0.2} ${x + rx + 1} ${y - ry * 0.3}V${y + ry + 2}H${x - rx - 1}Z`, hi: ell(x - rx * 0.32, y - ry * 0.42, rx * 0.3, ry * 0.24) })),
  obj('M0 -1C-7 -1 -12 5 -11 10C-10 15 -5 14 0 13C5 14 10 15 11 10C12 5 7 -1 0 -1Z', 'red', { lw: 2.2, tr: PT, sh: 'M-13 8.5C-6 13 6 13 13 8V18H-13Z', hi: 'M-6.6 4.8C-5.6 2.4 -3 1.6 -1.2 1.8C0 2 0 3.6 -1.2 3.9C-2.8 4.3 -3.8 5.1 -4.4 6.3C-5 7.5 -7.1 6.4 -6.6 4.8Z' }),
].join('');
// 豆：色トレスの線（塗りより濃い同じ色相）。まんなかの溝は濃い線＋下に明るい線
SYM2['caf-coffee-bean'] = [
  obj(ell(22, 15, 18.5, 11.5), 'cocoa', { tr: 'rotate(-18 22 15)', sh: 'M2 18C12 27 32 27 42 16V30H2Z', hi: 'M9 11.5C10.5 8.2 14 6.6 17 6.4C18.6 6.4 18.6 8.4 17 8.8C14.8 9.4 13 10.6 12 12.6C11.2 14 8.4 13.2 9 11.5Z' }),
  `<g transform="rotate(-18 22 15)" fill="none" stroke-linecap="round"><path d="M5 17C12 13.6 15 20 22 16.6C29 13.2 32 19.6 39 16" stroke="#d9a877" stroke-opacity=".6" stroke-width="1.4"/><path d="M5 15.4C12 12 15 18.4 22 15C29 11.6 32 18 39 14.6" stroke="${PAL.cocoa.l}" stroke-width="2.2"/></g>`,
].join('');
// 電球のガーランド：ひもは両端（x=0・640）で同じ高さ・同じ向きにして、並べても継ぎ目が出ないようにする。電球は 80 おきに 8 個
SYM2['caf-bulb-garland'] = [
  line(`M0 14Q20 14 40 6${Array.from({ length: 7 }, (_, i) => `Q${80 + i * 80} 22 ${120 + i * 80} 6`).join('')}Q620 14 640 14`, 'wood', 2),
  ...Array.from({ length: 8 }, (_, i) => {
    const x = 40 + i * 80, k = ['milk', 'red', 'butter'][i % 3];
    return line(`M${x} 6V13`, 'wood', 2)
      + `<circle cx="${x}" cy="31" r="17" fill="url(#fg-glow)" opacity=".5"/>`
      + obj(`M${x - 4.5} 19.5C${x - 11.5} 24 ${x - 12} 38.5 ${x} 41.5C${x + 12} 38.5 ${x + 11.5} 24 ${x + 4.5} 19.5Z`, k, { sh: `M${x + 3} 17C${x + 9} 26 ${x + 8} 36 ${x - 2} 43H${x + 14}V17Z`, hi: `M${x - 7} 29C${x - 7} 26 ${x - 5.6} 24.2 ${x - 4.4} 24C${x - 3.2} 24 ${x - 3} 25.6 ${x - 3.8} 26.4C${x - 4.6} 27.4 ${x - 4.8} 28.4 ${x - 4.8} 30C${x - 4.8} 31.6 ${x - 7} 31.4 ${x - 7} 29Z` })
      + obj(rrect(x - 5, 12, 10, 8.5, 3), 'butter', { lw: 1.8, sh: `M${x + 1} 11C${x + 3} 14 ${x + 3} 18 ${x + 1} 22H${x + 7}V11Z` });
  }),
].join('');

// ------------------------------------------------------------ 見た目（F2 だけ）
const f2CSS = `
/* ===== 間隔の段と、節ごとの密度 ===== */
.f2{--sp-4:4px;--sp-8:8px;--sp-12:12px;--sp-16:16px;--sp-24:24px;--sp-32:32px;--sp-48:48px;--sp-64:64px;--sp-96:96px;
--sec-l:var(--sp-96);--sec-m:var(--sp-64);--sec-t:var(--sp-48);
--hd-l:var(--sp-64);--hd-m:var(--sp-48);--hd-t:var(--sp-32);
--pad-l:var(--sp-32);--pad-m:var(--sp-24);--pad-t:var(--sp-16);
--gap-l:var(--sp-48);--gap-m:var(--sp-24);--gap-t:var(--sp-16);
--gut:var(--sp-24);--hang-l:42px;--hang-m:28px;--hang-t:14px;
--r-s:6px;--r-m:12px;--r-l:20px;
--sh-rest:4px 5px 0;--sh-up:6px 8px 0;--sh-down:1px 1px 0;--shs-rest:2px 3px 0;--shs-up:3px 4px 0;--shs-down:0 0 0;
--foil:#c9a15a;--fib:${fibTile}}
@media (max-width:479px){.f2{--sec-l:var(--sp-64);--sec-m:var(--sp-48);--sec-t:var(--sp-32);--hd-l:var(--sp-48);--hd-m:var(--sp-32);--hd-t:var(--sp-24);--pad-l:var(--sp-24);--pad-m:var(--sp-16);--pad-t:var(--sp-12);--gap-l:var(--sp-32);--gap-m:var(--sp-16);--gap-t:var(--sp-12);--gut:var(--sp-16);--hang-l:28px;--hang-m:14px;--hang-t:12px}}
@media (max-width:1023px){.f2{--cw:calc(100% - var(--gut)*2)}}

/* 節の上下 */
.f2 .op{padding:var(--sec-m) 0}
.f2 .oc{padding:var(--sec-t) 0}
.f2 #profile{padding:var(--sec-l) var(--sp-24)}
.f2 #contact{padding:var(--sec-m) var(--gut)}
.f2 footer{padding-bottom:var(--sp-32)}
.f2 .ft-in{padding:var(--sec-m) var(--gut) var(--sp-32)}
@media (max-width:1023px){.f2 .ft-in{padding-bottom:var(--sp-48)}}
@media (max-width:767px){.f2 #profile{padding-inline:var(--sp-8)}.f2 #profile .blk{padding-inline:var(--sp-4)}}

/* 見出しから中身まで。札から下げた小物のひもは、すき間に合わせて短くする */
.f2 .op-h{margin-bottom:var(--hd-m);line-height:64px}
.f2 .hd,.f2 .oc-h{gap:var(--sp-12)}
.f2 #profile .hd{margin-bottom:var(--hd-l)}
.f2 #contact .hd{margin-bottom:var(--hd-m)}
.f2 .oc-h{margin-bottom:var(--hd-t)}
.f2 #profile .f-hang{--len:var(--hang-l)}
.f2 #contact .f-hang{--len:var(--hang-m)}
.f2 #archive .f-hang{--len:var(--hang-t)}
.f2 .hdt,.f2 .oc-h>span{padding-top:var(--sp-8);line-height:round(1.4em,4px)}
@media (max-width:767px){.f2 .op-h{line-height:40px}.f2 .hdt,.f2 .oc-h>span{padding-left:var(--sp-48)}.f2 .hdt::before,.f2 .oc-h>span::before{left:16px}.f2 .f-hang{left:24px}}
@media (max-width:419px){.f2 .hd,.f2 .oc-h{gap:var(--sp-8)}.f2 .hdt,.f2 .oc-h>span{padding-right:var(--sp-16)}}

/* TOP：場面の中は絵なので触らない。キャッチの上下だけ */
.f2 .catch{margin:var(--sp-8) var(--sp-4) var(--sp-16);line-height:round(down,1.7em,4px)}
.f2 .catch>.nw:first-child{line-height:round(down,1.5em,4px)}
@media (max-width:999px){.f2 .catch{margin:var(--sp-16) var(--sp-8)}}

/* PICK UP（中間） */
.f2 .op-list{gap:var(--gap-m)}
.f2 .op-tx{padding:var(--sp-16) var(--sp-8) 0;gap:var(--sp-8)}
.f2 .op-cats{gap:var(--sp-4) var(--sp-8)}
.f2 .op-cat{gap:var(--sp-4);padding:var(--sp-4) var(--sp-12) var(--sp-4) var(--sp-8);line-height:20px}
.f2 .op-sub,.f2 .op-go{line-height:24px}
.f2 .op-go{gap:var(--sp-4)}
.f2 .op-t,.f2 .op-lead{line-height:28px}
@media (max-width:767px){.f2 .op-row{margin:0 calc(var(--gut)*-1)}.f2 .op-list{padding:var(--sp-16) var(--gut);scroll-padding:var(--gut)}}

/* アーカイブ（詰める） */
.f2 .oc-status{margin:var(--sp-16) 0 var(--sp-8)}
.f2 .oc-cur,.f2 .oc-ph{line-height:40px}
.f2 .oc-cl{gap:var(--sp-8);border-radius:var(--r-s);line-height:24px}
.f2 .oc-sl,.f2 .oc-t,.f2 .oc-n,.f2 .oc-chip,.f2 .oc-sub,.f2 .oc-tag,.f2 .amore,.f2 .asm,.f2 .acr{line-height:24px}
.f2 .oc-mc,.f2 .oc-reset{line-height:20px}
.f2 .oc-qx{padding:0}
.f2 .oc-chips{gap:var(--sp-4) var(--sp-8)}
.f2 .oc-chip{padding:0 var(--sp-8)}
.f2 .oc-empty{padding:var(--sp-32) var(--sp-24);line-height:32px}
.f2 .oc-group{margin-top:var(--gap-t)}
.f2 .oc-a{grid-template-columns:168px minmax(0,1fr);gap:var(--gap-t);padding:var(--pad-t) var(--sp-48) var(--pad-t) var(--sp-16)}
@media (min-width:1024px){.f2 .oc-wrap{gap:var(--sp-32)}.f2 .oc-board{padding-bottom:var(--sp-48);border-radius:var(--r-l)}.f2 .oc-cl{padding:var(--sp-4) var(--sp-8)}}
@media (max-width:1023px){.f2 .oc-side{margin:0 calc(var(--gut)*-1) var(--sp-24)}.f2 .oc-mchips{margin:var(--sp-16) calc(var(--gut)*-1) 0;padding:var(--sp-4) var(--gut) var(--sp-8)}}
@media (max-width:767px){.f2 .oc-cur,.f2 .oc-ph{line-height:32px}
.f2 .oc-a{grid-template-columns:120px minmax(0,1fr);gap:var(--sp-12);padding-right:var(--sp-32);padding-left:var(--sp-12)}}

/* こてつについて（ゆったり） */
.f2 .wall{gap:var(--gap-l)}
.f2 #profile .blk{padding-block:calc(var(--gap-l)/2)}
.f2 .duo-goal{gap:0 var(--sp-24)}
/* 写真の列：横に並べて吊るす幅（641〜1023・1100 以上）と、縦に積む幅で、すき間を変える */
.f2 .photos,.f2 .duo .photos,.f2 .hist .photos{gap:var(--sp-16)}
@media (min-width:641px) and (max-width:1023px),(min-width:1100px){.f2 .photos,.f2 .duo .photos,.f2 .hist .photos{gap:var(--sp-32) var(--sp-24)}.f2 .ph{padding-top:var(--sp-32)}}
.f2 .ph{gap:var(--sp-16)}
.f2 .ph-fr{padding:var(--sp-12);border-radius:var(--r-m)}
.f2 .ph figcaption{padding:var(--sp-8) var(--sp-16)}
.f2 .ph figcaption b,.f2 .ph figcaption span,.f2 .tg span{line-height:28px}
.f2 .cb-face{padding:var(--sp-12) var(--sp-24);border-radius:var(--r-s)}
.f2 .tg-grid,.f2 .folds .tg-grid{gap:var(--sp-4) var(--sp-32)}
.f2 .tg,.f2 .folds .tg{padding:var(--sp-8) var(--sp-4)}
.f2 .tg b{line-height:round(1.4em,4px)}
.f2 .gl-t{line-height:round(1.7em,4px)}
.f2 .gl-n,.f2 .pawlist li,.f2 .ct-p{line-height:32px}
.f2 .pawlist{gap:var(--sp-12)}
.f2 .pawlist li{padding-left:var(--sp-32)}
.f2 .lk-grid{gap:var(--sp-16)}
.f2 .lk-card{gap:var(--sp-12);padding:var(--sp-12) var(--sp-16);line-height:24px}
.f2 .prow{gap:var(--sp-32);margin-top:var(--sp-24);padding-bottom:var(--sp-8)}
.f2 .cta-row{gap:var(--sp-12) var(--sp-24);padding:var(--sp-4) var(--sp-24) var(--sp-16)}
.f2 .btn-dm{padding:0 var(--sp-24);line-height:24px}
@media (max-width:767px){.f2 .tg-grid,.f2 .folds .tg-grid{gap:var(--sp-12) var(--sp-32)}.f2 .prow{margin-top:var(--sp-8)}}

/* お仕事のご依頼・フッター（中間） */
.f2 .ct-row{gap:var(--gap-m) var(--sp-32)}
.f2 .ct-link{line-height:24px}
.f2 .rc-in{padding:var(--gap-l) var(--sp-32)}
.f2 .rc-links{margin:var(--sp-16) 0 var(--sp-8);padding:var(--sp-16) 0;border-block-width:2px}
.f2 .rc-links a{gap:var(--sp-12);line-height:24px}
.f2 .rc-stamp{padding-top:var(--sp-8)}
@media (max-width:767px){.f2 .rc-in{padding-inline:var(--sp-24)}}

/* ===== カードの文法（紙と箔） ===== */
/* 紙：カードの面にだけ繊維を重ねる。色は各カードの background-color のまま */
.f2 :is(.op-card,.oc-list,.oc-search,.oc-empty,.gw-it,.kraft,.cboard,.card,.ct-card,.lk-card,.lb,.ph figcaption){background-image:var(--fib);background-size:160px 160px}
/* 動き：位置と影だけ（拡大しない）。ばねは F と同じ */
.f2 :is(.op-card,.gw-it,.oc-th){transition:translate .5s var(--spring),box-shadow .2s var(--out)}
.f2 .op-card:active,.f2 .gw-it:has(.gw-b:active),.f2 a.oc-a:active .oc-th{transition-duration:.08s}
/* テープ（貼ったもの）：PICK UP とイラスト */
.f2 .op-card::before,.f2 .gw-it::before{content:"";position:absolute;left:50%;z-index:3;width:84px;height:20px;margin-left:-42px;background:${tape('red')} center/100% 100% no-repeat;rotate:-3deg;pointer-events:none}
.f2 .op-it:nth-child(even) .op-card::before,.f2 .gw-it:nth-child(even)::before{background-image:${tape('butter')};rotate:3deg}

/* イラストのテープは台紙の内側に貼る（段組みの中なので、台紙の外にはみ出すと前の段の下に回ってしまう） */
.f2 .op-card::before{top:-10px}
.f2 .gw-it::before{top:2px}
.f2 .gw-it:has(.gw-b:focus-visible)::before{opacity:.35}

/* PICK UP：色紙（12）＋箔の内線＋テープ。黒板の上なので影は黒 */
.f2 .op-card{padding:var(--sp-12) var(--sp-12) var(--pad-m);border:3px solid var(--cocoa);border-radius:var(--r-m);box-shadow:var(--sh-rest) rgba(0,0,0,.45)}
.f2 .op-card::after{inset:var(--sp-4);border-radius:var(--r-s)}
.f2 .op-card .ath{border-radius:var(--r-s)}
.f2 .op-card:hover{transform:none}
@media (hover:hover) and (pointer:fine){.f2 .op-card:hover{translate:-2px -3px;box-shadow:var(--sh-up) rgba(0,0,0,.45)}}
.f2 .op-card:active{translate:3px 4px;box-shadow:var(--sh-down) rgba(0,0,0,.45)}

/* 伝票：厚紙（20）。行の区切りは縫い目。動くのは行の中のサムネイル（小片）だけ＝伝票のふちで切れない */
.f2 .oc-row+.oc-row::before{border-top-width:2px}
.f2 .oc-th{border:2px solid var(--cocoa);border-radius:var(--r-s);overflow:hidden;box-shadow:var(--shs-rest) rgba(90,58,44,.3)}
.f2 .oc-th .ath{border-radius:0}
@media (hover:hover) and (pointer:fine){.f2 a.oc-a:hover .oc-th{translate:-1px -2px;box-shadow:var(--shs-up) rgba(90,58,44,.3)}}
.f2 a.oc-a:active .oc-th{translate:2px 3px;box-shadow:var(--shs-down) rgba(90,58,44,.3)}

/* イラスト：厚紙（20）＋テープ。絵は小片（6・2px） */
.f2 .gw-it{position:relative;margin-bottom:var(--gap-m);padding:var(--sp-12);box-shadow:var(--sh-rest) var(--cocoa)}
.f2 .gw-b{border:2px solid var(--cocoa);border-radius:var(--r-s)}
.f2 .gw-t{margin:var(--sp-8) var(--sp-4) 0;line-height:24px}
.f2 .gw-it .acr{margin:var(--sp-4) var(--sp-4) 0}
@media (hover:hover) and (pointer:fine){.f2 .gw-it:has(.gw-b:hover){translate:-2px -3px;box-shadow:var(--sh-up) var(--cocoa)}}
.f2 .gw-it:has(.gw-b:active){translate:3px 4px;box-shadow:var(--sh-down) var(--cocoa)}
@media (max-width:767px){.f2 .gw-t{line-height:20px}}
@media (max-width:479px){.f2 .gw-it{padding:var(--sp-8)}.f2 .gw-it::before{width:68px;height:16px;margin-left:-34px;top:0}}

/* プロフィールの紙：SVG の紙をやめ、CSS の厚紙（20）にする。罫線の間隔も段に乗る。留め具は左上のテープ（F のまま） */
.f2 .card{aspect-ratio:auto;align-self:stretch;margin-top:var(--sp-24);background-color:#fff6ea;border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) var(--cocoa)}
.f2 .cd-bg{display:none}
.f2 .card::before{content:"";display:block;height:var(--sp-64);border-bottom:2px solid ${PAL.leaf.l};border-radius:17px 17px 0 0;background:${pawMark} right 24px center/28px auto no-repeat,linear-gradient(${PAL.leaf.a},${PAL.leaf.b});box-shadow:inset 0 -8px 0 ${PAL.leaf.s}}
.f2 .cd-in{position:static;padding:var(--sp-8) var(--sp-24) var(--sec-l)}
.f2 .cd-rows{margin:0}
.f2 .cd-r{grid-template-columns:120px minmax(0,1fr);column-gap:var(--sp-12);min-height:var(--sp-64);padding:var(--sp-12) 0;border-bottom:2px solid rgba(216,68,91,.45)}
.f2 .cd-r dt{line-height:24px}
.f2 .cd-r dd{line-height:28px}
@media (max-width:767px){.f2 .card{margin-top:0}.f2 .cd-in{padding-inline:var(--sp-16)}.f2 .cd-r{grid-template-columns:104px minmax(0,1fr)}}

/* v23 の壁の帯（クラフト紙の後ろに隠れていた下地）は、紙の上下に線だけがはみ出すので消す */
.f2 .wall-sec::before{display:none}
/* クラフト紙と掲示板：板（20）。クラフト紙の内線は縫い目、留め具はテープ（F のまま） */
.f2 .kraft,.f2 .folds .kraft.fold.static{padding:var(--pad-l);border-radius:var(--r-l)}
.f2 .kraft::before{inset:var(--sp-8);border-radius:var(--r-m)}
.f2 .kraft.goal{padding-right:var(--sp-96)}
.f2 .kraft.has-ring{padding-bottom:var(--sp-64)}
.f2 .cboard{padding:var(--sp-16);border-radius:var(--r-l)}
@media (max-width:767px){.f2 .kraft.goal{padding-right:var(--pad-l);padding-bottom:var(--sp-64)}.f2 .kraft.has-ring{padding-bottom:var(--sp-96)}.f2 .cboard{padding:var(--sp-8)}.f2 .cb-face{padding-inline:var(--sp-16)}}

/* お仕事のご依頼：厚紙（20）＋箔の内線。留め具は はと目とひも（F のまま） */
.f2 .ct-card{padding:var(--gap-l) var(--pad-m) var(--pad-m)}
.f2 .ct-card::after,.f2 .lb::before{content:"";position:absolute;inset:var(--sp-4);border:1.5px solid var(--foil);border-radius:var(--r-m);pointer-events:none}

/* レシート：紙の地は symbol の中（ギザギザの形に合わせる）。切り取り線は縫い目。影だけここで */
.f2 .rc-bg{filter:drop-shadow(4px 5px 0 rgba(0,0,0,.3))}

/* 拡大表示：絵を厚紙の台紙（20）に載せる。箔の内線。題は台紙の上に書く */
.f2 .lb{padding:var(--sp-12) var(--sp-12) var(--sp-8);background-color:#fffdf8;border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-up) rgba(0,0,0,.45)}
.f2 .lb img{max-height:calc(86vh - 88px);border:2px solid var(--cocoa);border-radius:var(--r-s)}
.f2 .lb p{margin:var(--sp-8) 0 0;color:var(--cocoa);line-height:24px}
.f2 .lb button{right:var(--sp-24);top:var(--sp-24);border:3px solid var(--cocoa);box-shadow:var(--shs-rest) var(--cocoa);padding:0;line-height:24px}

/* ===== 小物 ===== */
/* 散らした絵は、節を詰めた分だけ中身から離し直す（中身まで 24px 以上） */
.f2 .e-pick{top:-32px;width:88px}
.f2 .e-pick2{top:-8px}
.f2 .e-x1{top:var(--sp-4);right:max(8px,calc(50% - 700px));width:72px}
@media (max-width:1279px){.f2 .e-x2{display:none}}
@media (max-width:767px){.f2 .e-pick{top:-28px;right:-8px;width:44px}}
/* 近づいたときの反応も、拡大ではなく位置で（E2 は 1.08 倍にしていた） */
.f2 .sc.is-near img,.f2 .sc.e-stk.is-near img{transform:rotate(-7deg) translateY(-3px)}
/* フッターの散らしにも、ほかの小物と同じ白ふちと影 */
.f2 .fp:not(.sc){${edge(2, '2px 3px')}}

@media (prefers-reduced-motion:reduce){.f2 :is(.op-card,.gw-it,.oc-th){transition:none}}
`;

export function f2Build(html, { swap, addCSS }) {
  const seen = new Set();
  html = swap(html, new RegExp(`<symbol id="(${Object.keys(SYM2).join('|')})"([^>]*)>[\\s\\S]*?</symbol>`, 'g'), (m, id, attrs) => { seen.add(id); return `<symbol id="${id}"${attrs}>${SYM2[id]}</symbol>`; }, 'f2 symbols');
  for (const id of Object.keys(SYM2)) if (!seen.has(id)) throw new Error('not found: symbol ' + id);
  // レシート：ギザギザの紙の形に、繊維の模様を重ねる
  html = swap(html, /<filter id="caf-wood"/, (m) => `<pattern id="f2-fib" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill="#fff"/>${FIB}</pattern>${m}`, 'defs');
  html = swap(html, /(<symbol id="caf-receipt"[^>]*>\s*<g><path d="[^"]+" fill=")#ffffff("\/><\/g>)/, (m, a, z) => `${a}url(#f2-fib)${z}`, 'receipt paper');
  return addCSS(html, f2CSS);
}
