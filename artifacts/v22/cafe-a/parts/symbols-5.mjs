// symbols-5: v22 追加分（黒板の本のチョーク絵、ピクチャーライト、ろうそく）。描き方は symbols-1〜4 と同じ。
import { C, K, ln, lw, sh, hl, ck } from './_lib.mjs';

/** チョークの小さな本（56x56）：朗読・ボイスドラマの行 */
const chalkBook = `<symbol id="caf-chalk-book" viewBox="0 0 56 56"><g filter="url(#caf-chalk)" ${ck()}><path d="M28 14C22 9 12 9 6 11V43C12 41 22 41 28 46C34 41 44 41 50 43V11C44 9 34 9 28 14Z"/><path d="M28 14V46"/><path d="M12 19C16 18 20 18 23 19M12 26C16 25 20 25 23 26"/></g></symbol>`;

/** ピクチャーライト（160x44）：真ちゅうの腕と笠。光は CSS の円錐で重ねる */
const pictureLight = `<symbol id="caf-picture-light" viewBox="0 0 160 44">
  <path d="M80 2V16" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
  <path d="M80 2V16" stroke="${C.gold}" stroke-width="2" stroke-linecap="round"/>
  <path d="M14 36C14 24 30 16 80 16S146 24 146 36C146 40 140 42 132 42H28C20 42 14 40 14 36Z" fill="${C.gold}" ${ln}/>
  ${sh('M30 36H130C138 36 144 38 145 40C140 42 134 42 130 42H28C20 42 14 40 14 36Z')}
  ${hl('M26 30C40 24 60 21 80 21', 2.5)}
</symbol>`;

/** ろうそく（40x90）：dark の額の脇に灯る。炎は別 CSS で揺らす */
const candle = `<symbol id="caf-candle" viewBox="0 0 40 90">
  <ellipse cx="20" cy="84" rx="18" ry="5" fill="${C.gold}" ${ln}/>
  <rect x="11" y="38" width="18" height="46" rx="3" fill="${C.cream}" ${ln}/>
  ${sh('M22 40H27V82H22Z')}
  <path d="M20 34V38" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M20 8C26 16 28 22 26 28C24 32 16 32 14 28C12 22 16 16 20 8Z" fill="#ffb347" ${ln}/>
  <path d="M20 18C23 22 23 26 20 28C17 26 17 22 20 18Z" fill="#fff6ea"/>
</symbol>`;

/** 苺のリボン飾り（額の角）ではなく、真ちゅうの鋲（20x20） */
const stud = `<symbol id="caf-stud" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="${C.gold}" ${ln}/>${hl('M5 8C6 6 8 5 10 5', 2)}</symbol>`;

export const symbols5 = [chalkBook, pictureLight, candle, stud].join('\n');
