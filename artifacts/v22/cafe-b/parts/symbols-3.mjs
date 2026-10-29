// symbols-3: メニューブック・看板犬の紹介・予約票・レシートまわり
import { C, K, ln, lw, sh, hl, paw } from './_lib.mjs';

/** 開いたメニュー（見開き、クラフト紙、中央の綴じ目に影）（880x560）。紙の粒 */
const menuBook = `<symbol id="caf-menu-book" viewBox="0 0 880 560">
  <path d="M10 22C140 8 340 14 440 40C540 14 740 8 870 22V548C740 534 540 540 440 556C340 540 140 534 10 548Z" fill="${C.latte}" ${ln}/>
  <g filter="url(#caf-paper)"><path d="M22 34C148 22 338 28 440 52C542 28 732 22 858 34V534C732 522 542 528 440 544C338 528 148 522 22 534Z" fill="${C.cream}"/></g>
  <path d="M22 34C148 22 338 28 440 52C542 28 732 22 858 34V534C732 522 542 528 440 544C338 528 148 522 22 534Z" fill="none" ${ln}/>
  <path d="M400 46C420 48 432 50 440 52C448 50 460 48 480 46V540C460 534 448 532 440 544C432 532 420 534 400 540Z" fill="${K}" fill-opacity=".15"/>
  <path d="M440 52V544" stroke="${K}" stroke-width="2.5"/>
  <path d="M440 52V544" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 8" stroke-opacity=".7" transform="translate(-6 0)"/>
  <path d="M10 22V548M870 22V548" stroke="${K}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</symbol>`;

/** 「おすすめ」の丸いスタンプ（枠のみ。文字は HTML）。苺色、縁取りの二重線、−8° は呼び出し側で（96x96） */
const stampRec = `<symbol id="caf-stamp-recommend" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="44" fill="${C.cream}" stroke="${C.strawberry}" stroke-width="2.5"/>
  <circle cx="48" cy="48" r="38" fill="none" stroke="${C.strawberry}" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/>
  <path d="M48 18L52 28L63 29L55 36L58 47L48 41L38 47L41 36L33 29L44 28Z" fill="${C.strawberry}" transform="translate(0 -3) scale(1) "/>
  <path d="M26 74H70" stroke="${C.strawberry}" stroke-width="2.5" stroke-linecap="round"/>
</symbol>`;

/** フォーク（斜めに置く向き。縦長）（36x150） */
const fork = `<symbol id="caf-fork" viewBox="0 0 36 150">
  <path d="M5 4V32C5 40 10 44 14 46L14 142C14 148 22 148 22 142L22 46C26 44 31 40 31 32V4" fill="${C.milk}" ${ln}/>
  <path d="M13 4V36M23 4V36" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  ${sh('M22 46C26 44 31 40 31 32V4H23V36L22 46Z')}${hl('M17 60V120', 2)}
</symbol>`;

/** スプーン（36x150） */
const spoon = `<symbol id="caf-spoon" viewBox="0 0 36 150">
  <ellipse cx="18" cy="26" rx="14" ry="22" fill="${C.milk}" ${ln}/>
  <path d="M14 46L15 142C15 148 21 148 21 142L22 46Z" fill="${C.milk}" ${ln}/>
  ${sh('M22 8C34 14 34 40 22 46C28 38 28 16 22 8Z')}${hl('M9 20C9 15 11 12 14 9', 2.2)}
</symbol>`;

/** コーヒー豆（44x30）。2粒の背景に使う小物 */
const bean = `<symbol id="caf-coffee-bean" viewBox="0 -3 44 38">
  <ellipse cx="22" cy="15" rx="19" ry="12" fill="${C.cocoa}" ${ln} transform="rotate(-18 22 15)"/>
  <path d="M5 21C14 18 12 12 22 14C32 16 30 10 39 8" fill="none" stroke="${C.latte}" stroke-width="2.5" stroke-linecap="round"/>
  ${hl('M10 12C12 9 15 8 18 8', 2)}
</symbol>`;

/** 苺（へたつき）（44x50） */
const strawberry = `<symbol id="caf-strawberry" viewBox="0 0 44 50">
  <path d="M22 12C8 8 2 18 4 28C6 38 16 46 22 48C28 46 38 38 40 28C42 18 36 8 22 12Z" fill="${C.strawberry}" ${ln}/>
  ${sh('M30 14C40 18 40 34 22 48C34 40 42 28 40 22C40 16 36 12 30 14Z')}
  <path d="M10 12L22 8L34 12L28 16L22 14L16 16Z" fill="${C.pistachio}" ${ln}/>
  <path d="M22 8V2" ${ln} fill="none"/>
  <g fill="${C.cream}"><ellipse cx="14" cy="26" rx="1.4" ry="2"/><ellipse cx="24" cy="24" rx="1.4" ry="2"/><ellipse cx="18" cy="35" rx="1.4" ry="2"/><ellipse cx="29" cy="33" rx="1.4" ry="2"/></g>
</symbol>`;

/** ミントの葉（茎つき2枚）（50x56） */
const mint = `<symbol id="caf-mint-leaf" viewBox="0 0 50 56">
  <path d="M24 54C24 40 24 30 26 22" fill="none" ${ln}/>
  <path d="M25 30C8 30 2 18 6 8C18 6 28 16 25 30Z" fill="${C.pistachio}" ${ln}/>
  <path d="M26 22C30 6 40 2 46 4C48 16 40 28 26 22Z" fill="${C.pistachio}" ${ln}/>
  ${sh('M26 22C40 28 48 16 46 4C46 14 40 20 26 22Z')}
  <path d="M25 30C20 22 14 16 8 10M26 22C32 16 38 10 44 6" fill="none" ${lw(1.8)}/>
</symbol>`;

/** コースター（丸、波の縁、肉球）（80x80） */
const coaster = `<symbol id="caf-coaster" viewBox="0 0 80 80">
  <circle cx="40" cy="40" r="37" fill="${C.latte}" ${ln}/>
  <circle cx="40" cy="40" r="30" fill="${C.cream}" ${ln}/>
  ${sh('M40 70C57 70 70 57 70 40C70 36 69 32 68 29C66 48 56 62 40 66Z')}
  ${paw(40, 42, 1.0, C.strawberry, false)}
  <circle cx="40" cy="40" r="26" fill="none" stroke="${C.gold}" stroke-width="1.8" stroke-dasharray="2 4" stroke-linecap="round"/>
</symbol>`;

/** クラフト紙の角飾り（左上用。回転して4隅に使う）（110x110） */
const corner = `<symbol id="caf-corner-kraft" viewBox="0 0 110 110">
  <path d="M4 4H106V20H20V106H4Z" fill="${C.latte}" ${ln}/>
  ${sh('M20 20H106V26H26V106H20Z')}
  <path d="M30 30H100M30 30V100" stroke="${C.cocoa}" stroke-width="1.8" stroke-dasharray="2 5" stroke-linecap="round" fill="none"/>
  <circle cx="14" cy="14" r="4" fill="${C.gold}" ${ln}/>
  <path d="M0 8C-12 0 -10 -9 -4 -9C-1 -9 0 -7 0 -6C0 -7 1 -9 4 -9C10 -9 12 0 0 8Z" fill="${C.strawberry}" ${ln} transform="translate(58 58) scale(1.5)"/>
</symbol>`;

/** 額（木の枠、クリームのマット、壁掛けの紐と釘）。中は空き（360x460） */
const frame = `<symbol id="caf-frame-wood" viewBox="0 0 360 460">
  <path d="M60 40L180 10L300 40" fill="none" ${lw(2)}/>
  <circle cx="180" cy="10" r="5" fill="${C.gold}" ${ln}/>
  <g filter="url(#caf-wood)"><rect x="4" y="34" width="352" height="422" rx="10" fill="${C.latte}" ${ln}/></g>
  ${sh('M10 446H350V452H10Z')}
  <rect x="26" y="56" width="308" height="378" rx="4" fill="${C.cream}" ${ln}/>
  <rect x="44" y="74" width="272" height="342" rx="2" fill="${C.milk}" ${ln}/>
  ${sh('M44 74H316V86H44Z')}${sh('M44 74H56V416H44Z')}
  <circle cx="18" cy="48" r="3" fill="${C.gold}" ${ln}/><circle cx="342" cy="48" r="3" fill="${C.gold}" ${ln}/>
  <circle cx="18" cy="442" r="3" fill="${C.gold}" ${ln}/><circle cx="342" cy="442" r="3" fill="${C.gold}" ${ln}/>
</symbol>`;

/** 真鍮の名札。文字は HTML で重ねる（260x64） */
const brass = `<symbol id="caf-brass-plate" viewBox="0 0 260 64">
  <rect x="4" y="6" width="252" height="52" rx="8" fill="${C.gold}" ${ln}/>
  ${sh('M6 44H254V50C254 54 250 56 246 56H14C10 56 6 54 6 50Z')}
  <rect x="14" y="14" width="232" height="36" rx="4" fill="none" stroke="${C.cream}" stroke-width="1.8" stroke-opacity=".75"/>
  <circle cx="16" cy="32" r="3" fill="${C.cream}" ${lw(1.8)}/><circle cx="244" cy="32" r="3" fill="${C.cream}" ${lw(1.8)}/>
  ${hl('M26 17H120', 2)}
</symbol>`;

/** スタッフ紹介のカード（紙、手描き風の罫線、上に穴）（440x560）。文字は HTML で重ねる */
const staffCard = (() => {
  let rules = '';
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 70;
    rules += `<path d="M30 ${y}C120 ${y - 3} 300 ${y + 3} 410 ${y - 1}" fill="none" stroke="${C.strawberry}" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<symbol id="caf-staff-card" viewBox="0 0 440 560">
  <g filter="url(#caf-paper)"><rect x="4" y="4" width="432" height="552" rx="12" fill="${C.cream}"/></g>
  ${sh('M4 534H436V544C436 551 431 556 424 556H16C9 556 4 551 4 544Z')}
  <rect x="4" y="4" width="432" height="552" rx="12" fill="none" ${ln}/>
  <path d="M4 16C4 9 9 4 16 4H424C431 4 436 9 436 16V84H4Z" fill="${C.pistachio}" ${ln}/>
  ${sh('M4 74H436V84H4Z')}
  <circle cx="220" cy="30" r="9" fill="${C.cream}" ${ln}/>
  ${rules}
  ${paw(392, 120, 0.7, C.strawberry, false)}
</symbol>`;
})();

/** マスキングテープ（端がギザギザ、苺色に白い点）（150x36） */
const washi = `<symbol id="caf-washi-tape" viewBox="0 0 150 36">
  <path d="M6 4L12 8L6 12L12 16L6 20L12 24L6 28L12 32H138L144 28L138 24L144 20L138 16L144 12L138 8L144 4Z" fill="${C.strawberry}" fill-opacity=".85" ${ln}/>
  <path d="M12 32H138L144 28L138 24L144 20L138 16L144 12L138 8" fill="none"/>
  <g fill="${C.milk}"><circle cx="30" cy="14" r="2.6"/><circle cx="50" cy="24" r="2.6"/><circle cx="70" cy="14" r="2.6"/><circle cx="90" cy="24" r="2.6"/><circle cx="110" cy="14" r="2.6"/><circle cx="128" cy="24" r="2.6"/></g>
</symbol>`;

/** ラテのカップの輪じみ（薄い茶の二重の輪）（120x120）。線なし */
const cupRing = `<symbol id="caf-cup-ring" viewBox="0 0 120 120">
  <path d="M60 8C90 6 112 28 112 60C112 92 90 114 58 112C28 110 8 90 8 60C8 30 30 10 60 8Z M60 16C34 16 16 34 16 60C16 86 34 104 60 104C88 104 104 86 104 60C104 36 88 14 60 16Z" fill="${C.cocoa}" fill-opacity=".18" fill-rule="evenodd"/>
  <path d="M30 22C40 14 52 12 64 12" fill="none" stroke="${C.cocoa}" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>
</symbol>`;

/** 予約票（クラフト紙、左の半券にミシン目の点線、角に切り欠き）（520x300）。文字は HTML */
const ticket = `<symbol id="caf-reservation-ticket" viewBox="0 0 520 300">
  <g filter="url(#caf-paper)"><path d="M12 4H508A8 8 0 0 0 516 12V138A12 12 0 0 0 516 162V288A8 8 0 0 0 508 296H12A8 8 0 0 0 4 288V162A12 12 0 0 0 4 138V12A8 8 0 0 0 12 4Z" fill="${C.latte}"/></g>
  ${sh('M12 280H508A8 8 0 0 0 516 288A8 8 0 0 1 508 296H12A8 8 0 0 1 4 288A8 8 0 0 0 12 280Z')}
  <path d="M12 4H508A8 8 0 0 0 516 12V138A12 12 0 0 0 516 162V288A8 8 0 0 0 508 296H12A8 8 0 0 0 4 288V162A12 12 0 0 0 4 138V12A8 8 0 0 0 12 4Z" fill="none" ${ln}/>
  <path d="M120 14V286" stroke="${K}" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" fill="none"/>
  <rect x="18" y="18" width="88" height="264" rx="4" fill="none" stroke="${C.cocoa}" stroke-width="1.8" stroke-opacity=".35" stroke-dasharray="6 4"/>
  ${paw(62, 150, 1.5, C.strawberry, false)}
  <rect x="134" y="18" width="368" height="264" rx="4" fill="none" stroke="${C.cocoa}" stroke-width="1.8" stroke-opacity=".35" stroke-dasharray="6 4"/>
</symbol>`;

/** 呼び鈴（卓上ベル）。ドーム、押しボタン、台座、肉球の飾り（110x100） */
const bell = `<symbol id="caf-bell" viewBox="0 0 110 100">
  <rect x="50" y="6" width="10" height="14" rx="3" fill="${C.strawberry}" ${ln}/>
  <ellipse cx="55" cy="6" rx="12" ry="4" fill="${C.strawberry}" ${ln}/>
  <path d="M14 70C14 40 32 22 55 22S96 40 96 70Z" fill="${C.gold}" ${ln}/>
  ${sh('M72 26C88 34 96 50 96 70H78C80 54 78 38 72 26Z')}
  ${hl('M26 62C28 48 34 38 44 31')}
  <rect x="6" y="70" width="98" height="16" rx="8" fill="${C.gold}" ${ln}/>
  ${sh('M10 80H100C98 84 96 85 92 85H18C14 85 12 84 10 80Z')}
  <ellipse cx="55" cy="94" rx="40" ry="4" fill="${K}" fill-opacity=".15"/>
  ${paw(55, 54, 0.45, C.cream, false)}
</symbol>`;

/** レシート（白い紙。上下がギザギザに切れた端。幅420、高さ560）。文字は HTML */
const receipt = (() => {
  let top = 'M4 14', bot = '';
  const tw = 412 / 28;
  for (let i = 0; i < 28; i++) { const x = 4 + i * tw; top += `L${(x + tw / 2).toFixed(2)} 4L${(x + tw).toFixed(2)} 14`; }
  let b = '';
  for (let i = 0; i < 28; i++) { const x = 416 - i * tw; b += `L${(x - tw / 2).toFixed(2)} 556L${(x - tw).toFixed(2)} 546`; }
  const d = `${top}V546${b}Z`;
  return `<symbol id="caf-receipt" viewBox="0 0 420 560">
  <g filter="url(#caf-paper-light)"><path d="${d}" fill="${C.milk}"/></g>
  <path d="${d}" fill="none" ${ln}/>
  <path d="M416 14V546L410 546L408 14Z" fill="${K}" fill-opacity=".15"/>
</symbol>`;
})();

/** 肉球のスタンプ（苺色のインク、少しかすれた押し跡）（100x100） */
const pawStamp = `<symbol id="caf-paw-stamp" viewBox="6 6 88 74">
  <g fill="${C.strawberry}" fill-opacity=".92" stroke="${C.strawberry}" stroke-width="2.5" stroke-linejoin="round">
    <path d="M50 46C34 46 22 60 24 70C26 80 38 78 50 76C62 78 74 80 76 70C78 60 66 46 50 46Z"/>
    <ellipse cx="22" cy="42" rx="9" ry="12" transform="rotate(-24 22 42)"/>
    <ellipse cx="38" cy="22" rx="9" ry="13" transform="rotate(-8 38 22)"/>
    <ellipse cx="62" cy="22" rx="9" ry="13" transform="rotate(8 62 22)"/>
    <ellipse cx="78" cy="42" rx="9" ry="12" transform="rotate(24 78 42)"/>
  </g>
  <g fill="${C.milk}" fill-opacity=".85"><circle cx="40" cy="62" r="1.6"/><circle cx="58" cy="68" r="1.4"/><circle cx="36" cy="18" r="1.5"/><circle cx="68" cy="40" r="1.4"/><circle cx="26" cy="38" r="1.4"/></g>
</symbol>`;

/** 日よけのストライプの細い帯（フッター地用）。横に伸ばして使う（480x28） */
const stripeBand = `<symbol id="caf-awning-band" viewBox="0 0 480 28">
  <rect x="1.25" y="1.25" width="477.5" height="25.5" fill="url(#caf-pat-awning-thin)" ${ln}/>
  ${sh('M2 2H478V8H2Z')}
</symbol>`;

export const symbols3 = [menuBook, stampRec, fork, spoon, bean, strawberry, mint, coaster, corner, frame, brass, staffCard, washi, cupRing, ticket, bell, receipt, pawStamp, stripeBand].join('\n');
