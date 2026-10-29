// symbols-1: 店先の大物（日よけ、吊り看板、窓、棚、ランプ、植木鉢）
import { C, K, ln, f, sh, hl, ck, paw, scallop } from './_lib.mjs';

/** 日よけ：苺色と白、48px 幅ずつ。扇形のフリル。タイルとして横に並べる（96x76） */
const awningUnit = `<symbol id="caf-awning-unit" viewBox="0 0 96 76">
  <path d="M0 0H48V50A24 24 0 0 1 0 50Z" fill="${C.strawberry}" ${ln}/>
  <path d="M48 0H96V50A24 24 0 0 1 48 50Z" fill="${C.milk}" ${ln}/>
  ${sh('M0 0H48V12H0Z')}${sh('M48 0H96V12H48Z')}
  ${sh('M2 50A22 22 0 0 0 46 50A22 22 0 0 1 2 56Z')}
  ${hl('M10 22V40')}
</symbol>`;

/** 日よけの上の横木（金具）：96x18 のタイル */
const awningRail = `<symbol id="caf-awning-rail" viewBox="0 0 96 18">
  <rect x="0" y="3" width="96" height="12" rx="2" fill="${C.gold}" ${ln}/>
  ${sh('M0 10H96V15H0Z')}${hl('M6 7H90', 2)}
  <circle cx="24" cy="9" r="1.8" fill="${K}"/><circle cx="72" cy="9" r="1.8" fill="${K}"/>
</symbol>`;

/** 吊り看板（円形 直径200）：鎖、木の縁、中に肉球とカップ、「わんこカフェ」 */
const hangingSign = `<symbol id="caf-hanging-sign" viewBox="0 0 204 254">
  <g fill="none">
    <path d="M72 3V59M132 3V59" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
    <path d="M72 3V59M132 3V59" stroke="${C.gold}" stroke-width="2.4" stroke-dasharray="5 4"/>
  </g>
  <circle cx="72" cy="4" r="3.2" fill="${C.gold}" ${ln}/><circle cx="132" cy="4" r="3.2" fill="${C.gold}" ${ln}/>
  <g filter="url(#caf-wood)"><circle cx="102" cy="152" r="98" fill="${C.latte}" ${ln}/></g>
  ${sh('M200 152A98 98 0 0 1 53 236.9L61 223.2A82 82 0 0 0 184 152Z')}
  <circle cx="102" cy="152" r="82" fill="${C.cream}" ${ln}/>
  <circle cx="102" cy="152" r="74" fill="none" stroke="${C.strawberry}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>
  <circle cx="72" cy="60" r="3.4" fill="${C.gold}" ${ln}/><circle cx="132" cy="60" r="3.4" fill="${C.gold}" ${ln}/>
  ${paw(102, 92, 0.9, C.strawberry)}
  <g transform="translate(102 140)">
    <path d="M-30 -14H26V6C26 20 16 28 -2 28C-20 28 -30 20 -30 6Z" fill="${C.milk}" ${ln}/>
    <path d="M26 -8H34C42 -8 42 10 30 12" fill="none" ${ln}/>
    <path d="M-30 -14H26V-8H-30Z" fill="${C.latte}"/>
    ${sh('M10 -8H26V6C26 20 16 28 -2 28C6 22 10 14 10 -8Z')}
    <path d="M-30 -14H26V6C26 20 16 28 -2 28C-20 28 -30 20 -30 6Z" fill="none" ${ln}/>
    <ellipse cx="-2" cy="30" rx="40" ry="5" fill="${C.latte}" ${ln}/>
    ${hl('M-23 -2V8', 2.5)}
  </g>
  <text x="102" y="198" text-anchor="middle" font-family="'Kiwi Maru',serif" font-weight="500" font-size="21" fill="${K}">わんこカフェ</text>
</symbol>`;

/** 店の窓（560x440＋出窓の台）。上部に苺色の帯（白文字が読める）、壁、腰板、ガラスの反射 */
const bandD = (() => {
  // 右→左へスカラップ（下に膨らむ）。幅520 / 26個 = 直径20
  let d = 'M34 24H554V60';
  for (let x = 554; x > 34; x -= 20) d += ` A10 10 0 0 1 ${x - 20} 60`;
  return d + 'Z';
})();
const window_ = `<symbol id="caf-window" viewBox="0 0 588 466">
  <g filter="url(#caf-wood)"><rect x="14" y="4" width="560" height="440" rx="38" fill="${C.latte}" ${ln}/></g>
  <rect x="34" y="24" width="520" height="400" rx="24" fill="${C.cream}" ${ln}/>
  <path d="M35 330H553V400A23 23 0 0 1 530 423H58A23 23 0 0 1 35 400Z" fill="${C.pistachio}" ${ln}/>
  <path d="M35 330H553V344H35Z" fill="${C.latte}" ${ln}/>
  ${sh('M36 344H552V356H36Z')}
  <g fill="none" ${ln} stroke-opacity=".55"><path d="M120 358V418M230 358V418M340 358V418M450 358V418"/></g>
  <path d="${bandD}" fill="${C.strawberry}" ${ln}/>
  ${sh('M36 24H552V30H36Z')}
  <rect x="34" y="24" width="520" height="400" rx="24" fill="none" ${ln}/>
  <path d="M150 90L98 300M178 90L126 300" stroke="#fff" stroke-opacity=".28" stroke-width="14" stroke-linecap="butt" fill="none"/>
  ${hl('M515 290V380')}
  <g filter="url(#caf-wood)"><rect x="4" y="440" width="580" height="22" rx="7" fill="${C.latte}" ${ln}/></g>
  ${sh('M10 454H578V458H10Z')}
</symbol>`;

/** 棚：板、金具、カップ2つ、瓶、小さな観葉植物（220x120） */
const shelf = `<symbol id="caf-shelf" viewBox="0 32 220 88">
  <path d="M30 98V118M190 98V118" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  <g transform="translate(26 70)"><path d="M0 0H30V20C30 28 24 32 15 32C6 32 0 28 0 20Z" fill="${C.milk}" ${ln}/>${sh('M20 0H30V20C30 28 24 32 15 32C20 26 20 14 20 0Z')}<path d="M30 6H35C41 6 41 20 30 20" fill="none" ${ln}/><path d="M0 7H30" ${ln}/></g>
  <g transform="translate(64 66)"><path d="M0 0H34V24C34 32 27 36 17 36C7 36 0 32 0 24Z" fill="${C.strawberry}" ${ln}/>${sh('M22 0H34V24C34 32 27 36 17 36C22 28 22 14 22 0Z')}<path d="M34 8H40C47 8 47 24 34 24" fill="none" ${ln}/>${hl('M7 8V20')}</g>
  <g transform="translate(112 34)"><rect x="0" y="0" width="38" height="14" rx="3" fill="${C.gold}" ${ln}/><path d="M4 14C-4 22 -4 62 4 68H34C42 62 42 22 34 14Z" fill="${C.milk}" fill-opacity=".85" ${ln}/><path d="M6 44C6 40 10 38 19 38S32 40 32 44V62C32 66 28 66 19 66S6 66 6 62Z" fill="${C.latte}" ${ln}/>${sh('M27 20C34 28 36 52 33 66H34C40 60 40 24 33 17Z')}${hl('M9 24V32')}</g>
  <g transform="translate(162 40)"><path d="M0 36H28L25 60H3Z" fill="${C.latte}" ${ln}/>${sh('M18 36H28L25 60H17Z')}<path d="M14 36C14 22 6 14 2 8C12 8 15 20 14 36Z" fill="${C.pistachio}" ${ln}/><path d="M14 36C14 20 22 8 30 4C30 18 22 30 14 36Z" fill="${C.pistachio}" ${ln}/><path d="M14 36C14 24 14 14 14 4" fill="none" ${ln}/></g>
  <g filter="url(#caf-wood)"><rect x="2" y="98" width="216" height="14" rx="4" fill="${C.latte}" ${ln}/></g>
  ${sh('M6 108H214V111H6Z')}
</symbol>`;

/** 吊りランプ：コード、金のキャップ、苺色のかさ、電球の灯り（64x130） */
const lamp = `<symbol id="caf-lamp" viewBox="0 0 64 130">
  <path d="M32 0V40" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="26" y="36" width="12" height="12" rx="3" fill="${C.gold}" ${ln}/>
  <path d="M32 48C14 48 4 66 3 86H61C60 66 50 48 32 48Z" fill="${C.strawberry}" ${ln}/>
  ${sh('M44 50C54 58 59 70 61 86H48C48 70 46 58 44 50Z')}
  ${hl('M14 74C15 66 19 60 24 56')}
  <path d="M3 86H61" ${ln}/>
  <path d="M20 86C20 98 24 104 32 104S44 98 44 86Z" fill="${C.cream}" ${ln}/>
  <path d="M32 112V120M20 110L15 116M44 110L49 116" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</symbol>`;

/** 花（5枚の花びら）。中心(cx,cy)、花びらの大きさ r */
const flower = (cx, cy, r, petal, center) => {
  let g = '';
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180;
    g += `<circle cx="${(cx + Math.cos(a) * r * 1.05).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 1.05).toFixed(1)}" r="${r}" fill="${petal}" ${ln}/>`;
  }
  return g + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.85).toFixed(1)}" fill="${center}" ${ln}/>`;
};
const leaf = (d) => `<path d="${d}" fill="${C.pistachio}" ${ln}/>`;
const pot = (x, fill) => `<g transform="translate(${x} 0)">
  <path d="M-34 92H34L28 144H-28Z" fill="${fill}" ${ln}/>${sh('M16 92H34L28 144H12Z')}
  <rect x="-39" y="82" width="78" height="16" rx="4" fill="${fill}" ${ln}/>${sh('M-39 92H39V98H-39Z')}${hl('M-25 104L-22 132')}
</g>`;
/** 植木鉢3つ（300x150）：苺色・白・金。花と葉つき */
const flowerpots = `<symbol id="caf-flowerpots" viewBox="0 -6 300 156">
  <path d="M50 84V46M150 84V30M250 84V48" fill="none" ${ln}/>
  ${leaf('M50 70C36 70 26 62 24 52C36 50 48 56 50 70Z')}${leaf('M50 62C62 62 72 54 74 44C62 42 52 50 50 62Z')}
  ${leaf('M150 66C136 66 126 58 124 48C136 46 148 52 150 66Z')}${leaf('M150 58C164 58 174 50 176 40C164 38 152 46 150 58Z')}
  ${leaf('M250 70C236 70 226 62 224 52C236 50 248 56 250 70Z')}${leaf('M250 62C262 62 272 54 274 44C262 42 252 50 250 62Z')}
  ${flower(50, 34, 9, C.strawberry, C.gold)}
  ${flower(150, 20, 10, C.milk, C.gold)}
  <g transform="translate(250 34)"><path d="M-12 -4C-12 -16 -6 -22 0 -26C6 -22 12 -16 12 -4C12 6 6 12 0 12C-6 12 -12 6 -12 -4Z" fill="${C.gold}" ${ln}/><path d="M-12 -4C-6 -6 -4 -14 0 -26C4 -14 6 -6 12 -4" fill="none" ${ln}/></g>
  ${pot(50, C.strawberry)}${pot(150, C.milk)}${pot(250, C.latte)}
</symbol>`;

/** 立て看板の黒板（A型 420x560）：木枠、黒板の面、チョークの粉、受け皿、脚 */
const chalkboard = `<symbol id="caf-chalkboard" viewBox="0 0 420 560">
  <g filter="url(#caf-wood-v)">
    <path d="M46 470L22 556H62L84 470Z" fill="${C.latte}" ${ln}/>
    <path d="M374 470L398 556H358L336 470Z" fill="${C.latte}" ${ln}/>
  </g>
  <path d="M66 520H356" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  <g filter="url(#caf-wood)"><rect x="4" y="4" width="412" height="480" rx="14" fill="${C.latte}" ${ln}/></g>
  ${sh('M10 476H410V482H10Z')}
  <rect x="24" y="24" width="372" height="424" rx="6" fill="${C.chalk}" ${ln}/>
  ${sh('M24 24H396V34H24Z')}
  <rect x="25" y="25" width="370" height="422" rx="5" fill="#0d1410" filter="url(#caf-charcoal)" opacity=".04"/>
  <g filter="url(#caf-chalk)"><rect x="34" y="34" width="352" height="404" rx="4" ${'fill="none"'} stroke="${C.chalkWhite}" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/></g>
  <g filter="url(#caf-wood)"><rect x="14" y="448" width="392" height="26" rx="6" fill="${C.latte}" ${ln}/></g>
  ${sh('M18 466H402V470H18Z')}
  <rect x="300" y="438" width="34" height="10" rx="3" fill="${C.chalkWhite}" ${ln}/>
  <circle cx="210" cy="14" r="5" fill="${C.gold}" ${ln}/>
</symbol>`;

/** チョークの小さな絵（56x56）。白い線だけ。黒板の上に置く */
const chalkIcon = (id, body) => `<symbol id="${id}" viewBox="0 0 56 56"><g filter="url(#caf-chalk)" ${ck()}>${body}</g></symbol>`;
const chalkIcons = [
  chalkIcon('caf-chalk-controller', `<path d="M14 18H42C50 18 53 36 49 42C46 46 42 42 39 38H17C14 42 10 46 7 42C3 36 6 18 14 18Z"/><path d="M17 27H25M21 23V31"/><circle cx="35" cy="25" r="2"/><circle cx="40" cy="30" r="2"/>`),
  chalkIcon('caf-chalk-note', `<path d="M22 44V14L44 9V39"/><path d="M22 22L44 17"/><ellipse cx="16" cy="44" rx="7" ry="5.5" transform="rotate(-18 16 44)"/><ellipse cx="38" cy="39" rx="7" ry="5.5" transform="rotate(-18 38 39)"/>`),
  chalkIcon('caf-chalk-headphones', `<path d="M9 36V28C9 16 17 8 28 8S47 16 47 28V36"/><rect x="6" y="32" width="10" height="16" rx="4"/><rect x="40" y="32" width="10" height="16" rx="4"/>`),
  chalkIcon('caf-chalk-paw', `<path d="M28 27C20 27 14 35 15 41C16 47 22 46 28 45C34 46 40 47 41 41C42 35 36 27 28 27Z"/><ellipse cx="12" cy="24" rx="4.5" ry="6" transform="rotate(-24 12 24)"/><ellipse cx="21" cy="14" rx="4.5" ry="6.4" transform="rotate(-8 21 14)"/><ellipse cx="35" cy="14" rx="4.5" ry="6.4" transform="rotate(8 35 14)"/><ellipse cx="44" cy="24" rx="4.5" ry="6" transform="rotate(24 44 24)"/>`),
  chalkIcon('caf-chalk-envelope', `<rect x="6" y="12" width="44" height="32" rx="3"/><path d="M6 15L28 32L50 15"/><path d="M6 42L21 27M50 42L35 27"/>`),
  chalkIcon('caf-chalk-heart', `<path d="M28 46C10 34 6 24 10 16C14 9 24 10 28 18C32 10 42 9 46 16C50 24 46 34 28 46Z"/>`),
  chalkIcon('caf-chalk-star', `<path d="M28 7L34 21L49 22L37 32L41 47L28 39L15 47L19 32L7 22L22 21Z"/>`),
  chalkIcon('caf-chalk-cup', `<path d="M10 24H38V36C38 44 32 48 24 48S10 44 10 36Z"/><path d="M38 28H42C48 28 48 40 38 40"/><path d="M18 8C14 12 22 14 18 19M28 8C24 12 32 14 28 19"/>`),
].join('\n');

/** チョークの下線（ホバー用、200x12）と点線の区切り（400x8） */
const chalkLines = `<symbol id="caf-chalk-underline" viewBox="0 0 200 12"><g filter="url(#caf-chalk)" ${ck()}><path d="M4 7C40 3 80 9 120 5S180 7 196 4"/></g></symbol>
<symbol id="caf-chalk-dots" viewBox="0 0 400 8"><g filter="url(#caf-chalk)"><rect x="0" y="0" width="400" height="4" transform="translate(0 2)" fill="url(#caf-pat-chalk-dots)"/></g></symbol>`;

export const symbols1 = [awningUnit, awningRail, hangingSign, window_, shelf, lamp, flowerpots, chalkboard, chalkIcons, chalkLines].join('\n');
