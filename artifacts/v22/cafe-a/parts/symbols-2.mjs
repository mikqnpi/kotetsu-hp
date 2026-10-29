// symbols-2: 足元と周りの小物（マット、器、椅子、カップ、お菓子、瓶、観葉植物、電球、リボン、囲み）
import { C, K, ln, lw, sh, hl, paw } from './_lib.mjs';

/** 玄関マット：肉球柄だけ（文字なし）。やや奥行きのある台形でなく平らな長方形（320x110） */
const doormat = `<symbol id="caf-doormat" viewBox="0 0 320 110">
  <rect x="4" y="6" width="312" height="98" rx="14" fill="${C.strawberry}" ${ln}/>
  <rect x="16" y="18" width="288" height="74" rx="8" fill="${C.cream}" ${ln}/>
  <rect x="16" y="18" width="288" height="74" rx="8" fill="url(#caf-pat-paw)"/>
  ${sh('M16 18H304V28H16Z')}
  <rect x="16" y="18" width="288" height="74" rx="8" fill="none" ${ln}/>
  <g stroke="${C.cream}" stroke-width="2.5" stroke-linecap="round" fill="none" stroke-opacity=".9"><path d="M8 20V30M312 20V30"/></g>
</symbol>`;

/** 水の器：骨の絵つき（150x70） */
const waterBowl = `<symbol id="caf-water-bowl" viewBox="0 0 150 70">
  <path d="M6 22H144L128 60C126 64 122 66 118 66H32C28 66 24 64 22 60Z" fill="${C.strawberry}" ${ln}/>
  ${sh('M104 22H144L128 60C126 64 122 66 118 66H98C106 56 106 38 104 22Z')}
  <ellipse cx="75" cy="22" rx="69" ry="13" fill="${C.cream}" ${ln}/>
  <ellipse cx="75" cy="24" rx="58" ry="8.5" fill="${C.milk}" ${ln}/>
  <ellipse cx="75" cy="27" rx="54" ry="5.5" fill="${K}" fill-opacity=".15"/>
  ${hl('M44 24C52 21 62 20 72 20', 2.2)}
  <g transform="translate(75 46) rotate(-4)"><path d="M-20 -3H20M-20 3H20" stroke="none"/><path d="M-17 -4H17C17 -9 24 -9 24 -4C24 -1 21 0 20 0C21 0 24 1 24 4C24 9 17 9 17 4H-17C-17 9 -24 9 -24 4C-24 1 -21 0 -20 0C-21 0 -24 -1 -24 -4C-24 -9 -17 -9 -17 -4Z" fill="${C.cream}" ${ln}/></g>
</symbol>`;

/** カフェの椅子1脚（側面。曲げ木風の背もたれ、丸い座面）（110x170） */
const chair = `<symbol id="caf-chair" viewBox="0 0 110 174">
  <path d="M26 92C16 66 20 28 52 12C66 6 84 10 90 22" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/>
  <path d="M26 92C16 66 20 28 52 12C66 6 84 10 90 22" fill="none" stroke="${C.latte}" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M30 100L22 164M84 100L92 164M44 108L40 166M70 108L74 166" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/>
  <path d="M30 100L22 164M84 100L92 164" fill="none" stroke="${C.latte}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M44 108L40 166M70 108L74 166" fill="none" stroke="${C.latte}" stroke-width="3.5" stroke-linecap="round" stroke-opacity=".7"/>
  <path d="M26 140H88" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M8 90C8 82 18 78 56 78S104 82 104 90C104 100 92 104 56 104S8 100 8 90Z" fill="${C.strawberry}" ${ln}/>
  ${sh('M60 96C84 96 98 94 104 90C104 100 92 104 56 104C40 104 24 104 20 100C36 101 48 96 60 96Z')}
  ${hl('M18 86C30 82 44 81 58 81', 2.2)}
</symbol>`;

/** ラテのカップと受け皿。ラテアートは肉球（170x120） */
const latteCup = `<symbol id="caf-latte-cup" viewBox="2 21 160 97">
  <ellipse cx="82" cy="100" rx="78" ry="16" fill="${C.milk}" ${ln}/>
  ${sh('M118 108C140 106 150 102 156 98C152 108 134 114 112 114Z')}
  <ellipse cx="82" cy="98" rx="48" ry="8" fill="${C.latte}" ${ln}/>
  <path d="M130 44H144C158 44 158 76 138 80" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/>
  <path d="M130 44H144C158 44 158 76 138 80" fill="none" stroke="${C.milk}" stroke-width="5" stroke-linecap="round"/>
  <path d="M26 36H138V64C138 86 118 98 82 98S26 86 26 64Z" fill="${C.milk}" ${ln}/>
  ${sh('M112 36H138V64C138 86 120 97 96 98C108 84 114 62 112 36Z')}
  <ellipse cx="82" cy="36" rx="56" ry="13" fill="${C.milk}" ${ln}/>
  <ellipse cx="82" cy="37" rx="48" ry="9.5" fill="${C.latte}" ${ln}/>
  <ellipse cx="82" cy="40" rx="46" ry="6.5" fill="${K}" fill-opacity=".15"/>
  ${paw(82, 37, 0.42, C.milk, false)}
  ${hl('M38 54V70')}
</symbol>`;

/** 湯気（動かす用。1本の波線、stroke-dashoffset で一度だけ立ちのぼる）（40x80） */
const steam = `<symbol id="caf-steam" viewBox="14 2 12 78">
  <path d="M20 78C8 66 32 54 20 42C8 30 30 18 20 4" fill="none" stroke="${K}" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".6"/>
</symbol>`;

/** 骨の形のクッキー（100x56） */
const boneCookie = `<symbol id="caf-bone-cookie" viewBox="0 0 100 56">
  <path d="M26 14C26 4 10 2 6 12C3 19 8 23 12 24C6 27 2 32 5 40C9 51 24 50 26 40H74C76 50 91 51 95 40C98 32 94 27 88 24C92 23 97 19 94 12C90 2 74 4 74 14Z" fill="${C.latte}" ${ln}/>
  ${sh('M26 40H74C76 50 91 51 95 40C95 46 88 54 78 52C74 50 72 46 72 44H28C28 46 26 50 22 52C14 52 8 48 6 42C14 52 24 50 26 40Z')}
  <g fill="${K}" fill-opacity=".55"><circle cx="40" cy="26" r="2"/><circle cx="52" cy="32" r="2"/><circle cx="62" cy="24" r="2"/><circle cx="16" cy="36" r="1.8"/><circle cx="85" cy="34" r="1.8"/></g>
  ${hl('M12 14C14 10 18 10 20 12', 2.2)}
</symbol>`;

/** 苺のケーキ（平面の1切れ。側面図）（110x90） */
const cake = `<symbol id="caf-strawberry-cake" viewBox="0 0 110 90">
  <path d="M10 82H100V78H10Z" fill="${C.latte}" ${ln}/>
  <path d="M10 40H100V76H10Z" fill="${C.cream}" ${ln}/>
  <path d="M10 56H100V62H10Z" fill="${C.strawberry}" fill-opacity=".85" stroke="${K}" stroke-width="2.5"/>
  ${sh('M76 40H100V76H76Z')}
  <path d="M10 40C10 28 100 28 100 40" fill="${C.milk}" ${ln}/>
  <path d="M10 40C10 34 14 30 20 30H90C96 30 100 34 100 40C94 48 90 40 84 46C78 52 74 42 68 46C62 50 58 42 52 46C46 50 42 42 36 46C30 50 26 42 20 46C14 48 12 44 10 40Z" fill="${C.milk}" ${ln}/>
  <g transform="translate(55 22)"><path d="M0 -16C-14 -18 -22 -8 -20 2C-18 14 -6 22 0 24C6 22 18 14 20 2C22 -8 14 -18 0 -16Z" fill="${C.strawberry}" ${ln}/>${sh('M8 -12C18 -6 20 8 6 22C16 16 22 8 20 2C22 -8 16 -14 8 -12Z')}
    <path d="M-8 -17L0 -8L8 -17L0 -20Z" fill="${C.pistachio}" ${ln}/>
    <g fill="${C.cream}"><circle cx="-8" cy="-2" r="1.5"/><circle cx="2" cy="4" r="1.5"/><circle cx="-4" cy="12" r="1.5"/><circle cx="8" cy="-4" r="1.5"/></g></g>
</symbol>`;

/** ドーナツ（正面のやや斜め。苺のアイシング）（96x80） */
const donut = `<symbol id="caf-donut" viewBox="0 0 96 80">
  <ellipse cx="48" cy="44" rx="44" ry="34" fill="${C.latte}" ${ln}/>
  ${sh('M10 52C14 70 34 76 48 76C66 76 84 68 88 50C80 62 62 66 48 66C32 66 18 62 10 52Z')}
  <path d="M8 40C8 22 26 8 48 8S88 22 88 40C88 50 80 54 74 52C70 56 64 58 60 54C54 60 46 58 44 54C38 58 30 56 28 52C20 56 8 52 8 40Z" fill="${C.strawberry}" ${ln}/>
  <ellipse cx="48" cy="38" rx="15" ry="9" fill="${C.cream}" ${ln}/>
  <g stroke-width="3" stroke-linecap="round"><path d="M22 28L28 24" stroke="${C.milk}"/><path d="M36 16L42 14" stroke="${C.pistachio}"/><path d="M62 16L68 18" stroke="${C.milk}"/><path d="M72 30L78 34" stroke="${C.pistachio}"/><path d="M60 50L66 48" stroke="${C.milk}"/><path d="M30 46L36 48" stroke="${C.pistachio}"/></g>
  ${hl('M18 34C20 26 26 20 34 17', 2.2)}
</symbol>`;

/** ガラスの瓶（クッキー入り）。金のふた、中に骨のクッキー、肉球ラベル（100x150） */
const cookieJar = `<symbol id="caf-cookie-jar" viewBox="0 0 100 150">
  <rect x="20" y="4" width="60" height="22" rx="6" fill="${C.gold}" ${ln}/>
  ${sh('M60 4H80V26H60Z')}${hl('M28 11H50', 2.2)}
  <rect x="26" y="26" width="48" height="10" fill="${C.milk}" fill-opacity=".8" ${ln}/>
  <path d="M26 36C8 44 6 56 6 70V128C6 142 14 146 28 146H72C86 146 94 142 94 128V70C94 56 92 44 74 36Z" fill="${C.milk}" fill-opacity=".75" ${ln}/>
  <g transform="translate(24 96) rotate(-12)" ><path d="M2 8C0 2 8 0 10 4H34C36 0 44 2 42 8C42 11 40 12 38 12C40 12 42 13 42 16C44 22 36 22 34 18H10C8 22 0 22 2 16C2 13 4 12 6 12C4 12 2 11 2 8Z" fill="${C.latte}" ${ln}/></g>
  <g transform="translate(34 118) rotate(10)" ><path d="M2 8C0 2 8 0 10 4H34C36 0 44 2 42 8C42 11 40 12 38 12C40 12 42 13 42 16C44 22 36 22 34 18H10C8 22 0 22 2 16C2 13 4 12 6 12C4 12 2 11 2 8Z" fill="${C.latte}" ${ln}/></g>
  <g transform="translate(18 120) rotate(-6)" ><path d="M2 8C0 2 8 0 10 4H20C22 0 30 2 28 8C28 11 26 12 24 12C26 12 28 13 28 16C30 22 22 22 20 18H10C8 22 0 22 2 16C2 13 4 12 6 12C4 12 2 11 2 8Z" fill="${C.latte}" ${ln}/></g>
  <rect x="26" y="58" width="48" height="30" rx="5" fill="${C.cream}" ${ln}/>
  ${paw(50, 73, 0.6, C.strawberry, false)}
  ${sh('M76 44C90 54 92 62 92 74V128C92 140 86 144 76 145C82 138 84 128 84 118V74C84 60 80 50 76 44Z')}
  ${hl('M14 74V112')}
</symbol>`;

/** 観葉植物（モンステラ風の鉢植え）（130x190） */
const plant = `<symbol id="caf-plant" viewBox="0 0 130 193">
  <path d="M65 120V60M65 112C50 90 38 70 30 52M65 112C78 96 92 76 100 56" fill="none" ${ln}/>
  <path d="M65 64C46 62 38 40 52 18C60 4 74 6 80 18C90 36 82 62 65 64Z" fill="${C.pistachio}" ${ln}/>
  <path d="M30 56C10 62 2 44 10 30C16 20 28 22 36 28C44 36 42 52 30 56Z" fill="${C.pistachio}" ${ln}/>
  <path d="M100 60C118 66 128 48 120 34C114 24 102 26 94 32C86 40 88 56 100 60Z" fill="${C.pistachio}" ${ln}/>
  ${sh('M72 14C86 22 86 60 66 64C82 52 84 28 72 14Z')}
  <path d="M65 62V22M65 40L56 32M65 50L74 44M30 54L18 36M100 58L112 40" fill="none" ${lw(2)}/>
  <path d="M26 128H104L96 184C95 188 92 190 88 190H42C38 190 35 188 34 184Z" fill="${C.milk}" ${ln}/>
  ${sh('M82 128H104L96 184C95 188 92 190 88 190H76C84 176 84 150 82 128Z')}
  <rect x="20" y="116" width="90" height="18" rx="5" fill="${C.milk}" ${ln}/>
  <path d="M20 128H110V134H20Z" fill="${K}" fill-opacity=".15"/>
  ${paw(65, 160, 0.55, C.strawberry, false)}
  ${hl('M36 144L40 172')}
</symbol>`;

/** 吊りの電球の列（ガーランド）：垂れる紐と7つの電球（640x80）。横幅に合わせて伸ばしてよい */
const garland = (() => {
  const xs = [40, 130, 220, 310, 400, 490, 580];
  const fills = [C.cream, C.strawberry, C.cream, C.gold, C.cream, C.strawberry, C.cream];
  let rope = 'M4 3L40 6';
  for (let i = 0; i < xs.length - 1; i++) rope += ` Q${(xs[i] + xs[i + 1]) / 2} 22 ${xs[i + 1]} 6`;
  rope += ' L636 3';
  const bulbs = xs.map((x, i) => {
    const y = 6;
    return `<g transform="translate(${x} ${y})"><path d="M0 0V8" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><rect x="-4.5" y="8" width="9" height="8" rx="2" fill="${C.gold}" ${ln}/><path d="M-4.5 16C-12 22 -11 38 0 40C11 38 12 22 4.5 16Z" fill="${fills[i]}" ${ln}/>${hl('M-5 24V30', 2)}</g>`;
  }).join('');
  return `<symbol id="caf-bulb-garland" viewBox="0 0 640 54">
  <path d="${rope}" fill="none" ${ln}/>
  ${bulbs}
</symbol>`;
})();

/** 苺色のリボンのボタン：両端を燕尾に切る。文字は HTML で重ねる（300x72） */
const ribbon = `<symbol id="caf-ribbon-button" viewBox="0 0 300 72">
  <path d="M3 6H297L278 36L297 66H3L22 36Z" fill="${C.strawberry}" ${ln}/>
  ${sh('M3 54H297L297 66H3L10 56Z')}
  <path d="M10 14H290" stroke="${C.milk}" stroke-width="1.8" stroke-dasharray="2 6" stroke-linecap="round" stroke-opacity=".8" fill="none"/>
  <path d="M10 58H290" stroke="${C.milk}" stroke-width="1.8" stroke-dasharray="2 6" stroke-linecap="round" stroke-opacity=".8" fill="none"/>
</symbol>`;

/** 手描きの丸の囲み（h1 の後ろ）。苺色、二重に重ねた線（360x170） */
const scribble = `<symbol id="caf-circle-scribble" viewBox="0 0 360 170">
  <g fill="none" stroke="${C.strawberry}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M52 40C110 8 250 4 316 30C354 46 352 110 292 142C230 168 100 168 48 134C8 108 14 56 66 34C80 28 92 26 100 26"/>
    <path d="M70 22C140 10 260 18 322 50" stroke-opacity=".55" stroke-width="3.5"/>
  </g>
</symbol>`;

/** メニューのトリガー用カップのアイコン（48x48）。湯気つき */
const cupIcon = `<symbol id="caf-cup-icon" viewBox="0 0 48 48">
  <path d="M15 6C11 10 19 12 15 17M24 6C20 10 28 12 24 17" fill="none" ${lw(2)}/>
  <path d="M6 22H34V32C34 40 29 44 20 44S6 40 6 32Z" fill="${C.milk}" ${ln}/>
  <path d="M34 25H38C45 25 45 37 34 37" fill="none" ${ln}/>
  ${sh('M26 22H34V32C34 40 29 44 24 44C26 38 26 30 26 22Z')}
  ${paw(20, 33, 0.3, C.strawberry, false)}
</symbol>`;

/** 肉球（苺色、単体）と、骨（単体） */
const pawBone = `<symbol id="caf-paw" viewBox="0 0 40 40">${paw(20, 22, 0.9, C.strawberry)}</symbol>
<symbol id="caf-bone" viewBox="0 0 80 36">
  <path d="M18 9C18 1 6 0 3 8C1 14 5 17 8 18C5 19 1 22 3 28C6 36 18 35 18 27H62C62 35 74 36 77 28C79 22 75 19 72 18C75 17 79 14 77 8C74 0 62 1 62 9Z" fill="${C.milk}" ${ln}/>
  ${sh('M18 27H62C62 35 74 36 77 28C75 31 72 32 70 31C66 29 64 27 62 25H18C16 27 12 29 10 31C8 32 5 31 3 28C6 36 18 35 18 27Z')}
  ${hl('M9 9C10 6 13 6 14 8', 2.2)}
</symbol>`;

export const symbols2 = [doormat, waterBowl, chair, latteCup, steam, boneCookie, cake, donut, cookieJar, plant, garland, ribbon, scribble, cupIcon, pawBone].join('\n');
