// F わんこのおみせ（タッチ統一）。E2 の完成 HTML を受け取り、ベクターの小物を素材の絵（SD・スタンプ・バッジ）のタッチに描き直す。
// デザイン契約（素材を測って決めた。index.html の F の説明と同じ）
//   線   … 色トレス。塗りと同じ色相で明るさ 0.55 倍、少し茶へ寄せる（測定：緑の皿 #527a44、赤い皿 #993a45、骨 #8e7a78）。一律の #5a3a2c は文字だけ。
//          太さは絵の幅の約 2%（画面で 1.5〜2.5px）。端と角は丸める
//   塗り … 3 段。明（上）→基（下）の縦のぼかし＋くっきりした影 1 段（同じ色相で濃く。灰色を重ねない）＋白いハイライト（左上から光）
//   形   … 角を残さない。ふっくら。木目などの質感のノイズは使わない（木目は線 2〜3 本）
//   ふち … 独立した小物は白ふち 2.5px＋ずらした影 3px 5px（E2 の .sc と同じ値）。窓・黒板・ひさしなど大きな面は白ふちなし
//   色   … クリーム地／いちご赤／ミルク白／キャラメル木／バター黄／若葉／そら色（花と座布団だけ）。文字はココア
//   動き … ばね 1 種（押す・近づく・出る）と減衰 1 種（消える）。吊り物は振り子（支点は上、減衰）。くり返すのは吊り物だけ。reduced-motion ですべて止める

// ------------------------------------------------------------ 色（a 明・b 基・s 影・l 線）
const PAL = {
  red: { a: '#f58a96', b: '#e2566c', s: '#c53a55', l: '#93304a' },
  milk: { a: '#ffffff', b: '#fdf3ec', s: '#ecd5cd', l: '#a58c84' },
  wood: { a: '#f8dfba', b: '#ecc596', s: '#d9a877', l: '#a26f4b' },
  butter: { a: '#ffe9a6', b: '#fbd272', s: '#e9b250', l: '#a87c2e' },
  leaf: { a: '#cfe89b', b: '#a9d26f', s: '#84b854', l: '#557f3f' },
  sky: { a: '#c9e8f7', b: '#9fd3ee', s: '#78b9dc', l: '#4f84a8' },
  cocoa: { a: '#8a5f4c', b: '#6f4636', s: '#5a3a2c', l: '#40281e' },
  slate: { a: '#4f5f55', b: '#3b4a41', s: '#2f3a33', l: '#2a302c' },
  berry: { a: '#cb3c55', b: '#bf344d', s: '#a82a42', l: '#84243b' }, // 白い文字が乗る赤（ひさしの帯・リボン）
  pink: { a: '#ffd9dc', b: '#f9bcc4', s: '#ee9aa8', l: '#b8607a' },
};
const defs = Object.entries(PAL).map(([k, c]) => `<linearGradient id="fg-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>`).join('')
  + '<radialGradient id="fg-glow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>';

// ------------------------------------------------------------ 描く道具
let uid = 0;
const R = 'stroke-linejoin="round" stroke-linecap="round"';
/** 形 1 つ：塗り（ぼかし）→ 影（形で切る）→ ハイライト（形で切る）→ 線。sh・hi は形の中に切り抜かれるので大きめに描いてよい */
function obj(d, k, { lw = 2, sh = '', hi = '', tr = '', op = '' } = {}) {
  const c = PAL[k], id = `fc${++uid}`;
  const inner = sh || hi ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${sh ? `<path d="${sh}" fill="${c.s}"/>` : ''}${hi ? `<path d="${hi}" fill="#fff" fill-opacity=".72"/>` : ''}</g>` : '';
  return `<g${tr ? ` transform="${tr}"` : ''}${op ? ` opacity="${op}"` : ''}><path d="${d}" fill="url(#fg-${k})"/>${inner}<path d="${d}" fill="none" stroke="${c.l}" stroke-width="${lw}" ${R}/></g>`;
}
/** 重なった形をひとまとまりに見せる（花びらなど）：先に全部の線、あとから全部の塗り */
function union(ds, k, { lw = 2, tr = '' } = {}) {
  const c = PAL[k];
  return `<g${tr ? ` transform="${tr}"` : ''}><g fill="${c.l}" stroke="${c.l}" stroke-width="${lw * 2}" ${R}>${ds.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="url(#fg-${k})">${ds.map((d) => `<path d="${d}"/>`).join('')}</g></g>`;
}
const line = (d, k, lw = 2, extra = '') => `<path d="${d}" fill="none" stroke="${PAL[k].l}" stroke-width="${lw}" ${R} ${extra}/>`;
/** 棒（茎・脚・ひも）：太い線色の上に細い塗り色 */
const tube = (d, k, w, lw = 2) => `<path d="${d}" fill="none" stroke="${PAL[k].l}" stroke-width="${w + lw * 2}" ${R}/><path d="${d}" fill="none" stroke="${PAL[k].b}" stroke-width="${w}" ${R}/>`;
const gloss = (d, w = 2.4, o = 0.85) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-opacity="${o}"/>`;
const dot = (x, y, r = 1.6, o = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity="${o}"/>`;
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const ell = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const PAW = (k = 'red') => `<g fill="${PAL[k].b}"><path d="M0 -1C-7 -1 -12 5 -11 10C-10 15 -5 14 0 13C5 14 10 15 11 10C12 5 7 -1 0 -1Z"/><ellipse cx="-12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(-24 -12.5 -5)"/><ellipse cx="-4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(-8 -4.8 -12.5)"/><ellipse cx="4.8" cy="-12.5" rx="4.2" ry="6" transform="rotate(8 4.8 -12.5)"/><ellipse cx="12.5" cy="-5" rx="4.2" ry="5.6" transform="rotate(24 12.5 -5)"/></g>`;

// ------------------------------------------------------------ 描き直した小物（viewBox は v23 と同じ。上に重なる文字や絵の位置を変えない）
const leafD = (x, y, dx, dy) => `M${x} ${y}C${x + dx * 0.15} ${y - dy * 0.75} ${x + dx * 0.6} ${y - dy * 1.05} ${x + dx} ${y - dy}C${x + dx * 1.05} ${y - dy * 0.35} ${x + dx * 0.55} ${y + dy * 0.05} ${x} ${y}Z`;
const leaf = (x, y, dx, dy, lw = 2) => obj(leafD(x, y, dx, dy), 'leaf', { lw, sh: `M${x} ${y}C${x + dx * 0.5} ${y - dy * 0.3} ${x + dx * 0.8} ${y - dy * 0.6} ${x + dx} ${y - dy}L${x + dx * 1.3} ${y + dy * 0.3}L${x} ${y + 8}Z` })
  + `<path d="M${x + dx * 0.12} ${y - dy * 0.14}C${x + dx * 0.4} ${y - dy * 0.42} ${x + dx * 0.62} ${y - dy * 0.66} ${x + dx * 0.82} ${y - dy * 0.84}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>`;
/** 植木鉢：ふっくらした胴＋丸いふち。cx を中心、ふちの上端が y=82、底が y=146 */
function pot(cx, k, mark = '') {
  const body = `M${cx - 31} 94C${cx - 30} 112 ${cx - 28} 128 ${cx - 26} 137Q${cx - 24} 146 ${cx - 15} 146H${cx + 15}Q${cx + 24} 146 ${cx + 26} 137C${cx + 28} 128 ${cx + 30} 112 ${cx + 31} 94Z`;
  const rim = rrect(cx - 38, 82, 76, 17, 8.5);
  return obj(body, k, { sh: `M${cx + 9} 90C${cx + 15} 112 ${cx + 12} 134 ${cx + 2} 150H${cx + 40}V90ZM${cx - 34} 94H${cx + 34}V104C${cx + 12} 108 ${cx - 12} 108 ${cx - 34} 104Z`, hi: `M${cx - 23} 110C${cx - 23} 106 ${cx - 16} 106 ${cx - 16} 110L${cx - 14} 128C${cx - 14} 132 ${cx - 20} 132 ${cx - 21} 128Z` })
    + mark
    + obj(rim, k, { sh: `M${cx + 14} 80C${cx + 18} 88 ${cx + 16} 96 ${cx + 10} 102H${cx + 44}V80ZM${cx - 40} 94H${cx + 40}V102H${cx - 40}Z`, hi: `M${cx - 30} 86.5a2.6 2.6 0 0 1 2.6 -2.6H${cx - 8}a2.6 2.6 0 0 1 0 5.2H${cx - 27.4}a2.6 2.6 0 0 1 -2.6 -2.6Z` });
}
const petals = (n, r, rx, ry, cx, cy, off = 0) => Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n) * Math.PI / 180, x = cx + Math.sin(a) * r, y = cy - Math.cos(a) * r; return { d: ell(x, y, rx, ry), rot: off + i * 360 / n, x, y }; });
const flower = (cx, cy, k, n, r, rx, ry, cr, off = 0) => {
  const ps = petals(n, r, rx, ry, cx, cy, off), c = PAL[k];
  return `<g stroke="${c.l}" stroke-width="4" fill="${c.l}">${ps.map((p) => `<path d="${p.d}" transform="rotate(${p.rot} ${p.x} ${p.y})"/>`).join('')}</g><g fill="url(#fg-${k})">${ps.map((p) => `<path d="${p.d}" transform="rotate(${p.rot} ${p.x} ${p.y})"/>`).join('')}</g>`
    + `<g fill="${c.s}" fill-opacity=".55">${ps.map((p) => `<path d="${ell(p.x, p.y + ry * 0.45, rx * 0.62, ry * 0.42)}" transform="rotate(${p.rot} ${p.x} ${p.y})"/>`).join('')}</g>`
    + obj(circ(cx, cy, cr), 'butter', { sh: `M${cx - cr} ${cy + cr * 0.3}C${cx} ${cy + cr * 0.9} ${cx + cr * 0.8} ${cy} ${cx + cr * 0.5} ${cy - cr}H${cx + cr * 2}V${cy + cr * 2}H${cx - cr}Z` }) + dot(cx - cr * 0.35, cy - cr * 0.35, cr * 0.22);
};

const SYM = {};
SYM['caf-flowerpots'] = [
  // 茎と葉（鉢の後ろ）
  tube('M50 86C50 70 48 58 50 46', 'leaf', 2.6), tube('M150 86C152 66 148 50 150 34', 'leaf', 2.6), tube('M250 86C248 72 252 60 250 48', 'leaf', 2.6),
  leaf(50, 78, -27, 24), leaf(50, 70, 25, 26), leaf(150, 76, -28, 24), leaf(150, 66, 27, 28), leaf(250, 78, -26, 24), leaf(250, 70, 26, 26),
  // 左：白いデイジー（赤い鉢）
  flower(50, 30, 'milk', 8, 12.5, 6.2, 9.5, 7.2),
  // 中：いちご色のチューリップ（白い鉢）
  obj('M136 14C136 6 140 -1 143 -4C146 0 148 3 150 -5C152 3 154 0 157 -4C160 -1 164 6 164 14C164 27 157 34 150 34C143 34 136 27 136 14Z', 'red', { sh: 'M154 -6C160 6 160 24 150 36H170V-6ZM143 -6C140 8 142 22 148 30C146 18 146 6 147 -6Z', hi: 'M140.5 10C140.5 5 143.5 4 144 9L144.5 17C144.5 21 141 21 140.8 17Z' }),
  line('M144.6 0C146 8 147 14 147.4 20M155.4 0C154 8 153 14 152.6 20', 'red', 1.4, 'stroke-opacity=".55"'),
  // 右：そら色の 5 弁（バター色の鉢）。SD の背景に出てくる花と同じ形
  flower(250, 34, 'sky', 5, 11, 8.6, 9.6, 6.4),
  pot(50, 'red'), pot(150, 'milk', `<g transform="translate(150 124) scale(.62)">${PAW('red')}</g>`), pot(250, 'butter'),
].join('');

SYM['caf-lamp'] = [
  tube('M32 0V40', 'cocoa', 1.6, 1.4),
  '<circle cx="32" cy="98" r="27" fill="url(#fg-glow)" class="f-glow"/>',
  obj(circ(32, 93, 10.5), 'butter', { lw: 2.4, hi: 'M25 90a4 4 0 0 1 4 -4a2 2 0 0 1 0 4a2.5 2.5 0 0 0 -2 2a1.2 1.2 0 0 1 -2 -2Z' }),
  obj('M32 46C16 46 5 62 3.5 80Q3 88 10 88H54Q61 88 60.5 80C59 62 48 46 32 46Z', 'red', { lw: 2.4, sh: 'M40 44C50 56 52 72 46 90H66V44ZM0 80H64V90H0Z', hi: 'M12.5 74C12 64 18 56 24 53C27 52 28 55 25.5 57C21 61 18 67 17.6 74C17.4 77.4 12.7 77.4 12.5 74Z' }),
  obj(rrect(25, 35, 14, 13, 5), 'butter', { lw: 2.4, sh: 'M33 34H42V50H31C34 46 34 40 33 34Z' }),
].join('');

SYM['caf-chair'] = [
  // 背もたれ（曲げ木）と脚：棒は線色の上に塗り色
  tube('M27 92C17 66 21 30 52 14C66 8 83 11 89 23', 'wood', 5.5, 2.4),
  gloss('M24.5 70C23 52 30 32 47 20', 1.6, 0.7),
  tube('M44 108L41 164M70 108L73 164', 'wood', 4.6, 2.2), '<path d="M44 108L41 164M70 108L73 164" fill="none" stroke="#d9a877" stroke-width="4.6" stroke-linecap="round"/>',
  tube('M28 136H86', 'wood', 2.6, 2),
  tube('M30 100L22 164M84 100L92 164', 'wood', 5, 2.4),
  // 座面：ふっくらした丸いクッション
  obj('M7 90C7 80 20 76 56 76S105 80 105 90C105 101 92 106 56 106S7 101 7 90Z', 'red', { lw: 2.4, sh: 'M0 94C30 104 80 104 110 90V110H0Z', hi: 'M18 86C18 82 30 80 44 80C48 80 48 84 44 84C34 84 26 85 22 88C20 89 18 88 18 86Z' }),
  dot(52, 82, 1.8),
].join('');

// 観葉植物（丸い葉 3 枚）。鉢は白、肉球のしるし
SYM['caf-plant'] = [
  tube('M65 122V62M65 114C52 94 40 74 32 56M65 114C78 98 91 78 98 58', 'leaf', 2.4, 2),
  obj('M31 58C11 63 2 45 10 31C16 21 29 22 37 29C45 37 43 53 31 58Z', 'leaf', { lw: 2.4, sh: 'M34 22C42 34 38 52 22 62H50V22Z', hi: 'M13 38C14 32 19 29 23 30C25 31 24 34 22 34C19 35 17 37 16.5 40C16 42 12.6 41 13 38Z' }),
  obj('M99 60C119 65 128 47 120 33C114 23 101 24 93 31C85 39 87 55 99 60Z', 'leaf', { lw: 2.4, sh: 'M118 24C126 38 122 56 104 66H134V24Z', hi: 'M95 40C96 34 100 31 104 31C106 31.5 106 34.5 104 35C101 36 99.5 38 99 41C98.5 43 94.6 43 95 40Z' }),
  obj('M65 66C46 64 37 42 51 20C59 6 74 7 80 20C90 38 83 63 65 66Z', 'leaf', { lw: 2.4, sh: 'M74 6C86 24 84 54 62 70H96V6Z', hi: 'M50 36C50 26 55 18 61 16C64 15.4 64.6 19 62.4 20.4C58 23.4 55.4 29 55 36C54.8 39.4 50 39.4 50 36Z' }),
  '<path d="M65 60V28M65 44L57 36M65 52L73 45M30 54L20 39M100 56L110 41" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>',
  obj('M27 130C28 150 31 170 34 181Q36 190 45 190H85Q94 190 96 181C99 170 102 150 103 130Z', 'milk', { lw: 2.4, sh: 'M78 126C86 150 84 176 72 194H110V126ZM20 130H110V141C84 146 46 146 20 141Z', hi: 'M36 146C36 141 43 141 43 146L45 168C45 173 39 173 38 168Z' }),
  `<g transform="translate(65 164) scale(.56)">${PAW('red')}</g>`,
  obj(rrect(20, 116, 90, 19, 9.5), 'milk', { lw: 2.4, sh: 'M84 112C90 122 88 132 80 140H116V112ZM16 129H114V138H16Z', hi: 'M29 121a2.8 2.8 0 0 1 2.8 -2.8H56a2.8 2.8 0 0 1 0 5.6H31.8a2.8 2.8 0 0 1 -2.8 -2.8Z' }),
].join('');

// 棚：マグ 2 つ、クッキーの瓶、小さな鉢
const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;
SYM['caf-shelf'] = [
  tube('M30 100V116M190 100V116', 'wood', 2.4, 1.8),
  at(26, 70, tube('M30 6H35C41 6 41 20 30 20', 'milk', 2, 1.6)),
  obj('M0 0H30V20C30 28 24 32 15 32C6 32 0 28 0 20Z', 'milk', { tr: 'translate(26 70)', sh: 'M20 -2C23 10 22 24 14 34H34V-2Z', hi: 'M4 6a2 2 0 0 1 4 0V15a2 2 0 0 1 -4 0Z' }),
  '<path transform="translate(41 86) scale(.5)" d="M0 6C-10 -2 -12 -12 -5 -14C-2 -15 0 -12 0 -10C0 -12 2 -15 5 -14C12 -12 10 -2 0 6Z" fill="#e2566c"/>',
  at(64, 66, tube('M34 8H40C47 8 47 24 34 24', 'red', 2.2, 1.6)),
  obj('M0 0H34V24C34 32 27 36 17 36C7 36 0 32 0 24Z', 'red', { tr: 'translate(64 66)', sh: 'M22 -2C26 10 25 26 16 38H38V-2Z', hi: 'M5 7a2.2 2.2 0 0 1 4.4 0V18a2.2 2.2 0 0 1 -4.4 0Z' }),
  obj('M4 13C-4 21 -4 62 4 68H34C42 62 42 21 34 13Z', 'milk', { tr: 'translate(112 34)', sh: 'M27 10C36 26 36 54 26 70H44V10Z' }),
  obj('M6 46C6 41 10 39 19 39S32 41 32 46V61C32 65 28 65.5 19 65.5S6 65 6 61Z', 'wood', { tr: 'translate(112 34)', lw: 1.6, sh: 'M22 36C28 46 27 58 20 68H36V36Z' }),
  at(112, 34, gloss('M9.5 22V33', 2.6, 0.9)),
  obj(rrect(-1, 0, 40, 13, 5), 'butter', { tr: 'translate(112 34)', sh: 'M26 -2C29 4 28 10 24 15H42V-2Z', hi: 'M4 4.2a1.6 1.6 0 0 1 1.6 -1.6H16a1.6 1.6 0 0 1 0 3.2H5.6a1.6 1.6 0 0 1 -1.6 -1.6Z' }),
  at(162, 40, tube('M14 38V10', 'leaf', 1.8, 1.6) + leaf(14, 34, -13, 24, 1.8) + leaf(14, 32, 15, 28, 1.8)),
  obj('M0 37H28L25.5 56Q25 60 21 60H7Q3 60 2.5 56Z', 'wood', { tr: 'translate(162 40)', sh: 'M18 34C21 44 20 54 15 62H32V34Z', hi: 'M4.5 41.5a1.5 1.5 0 0 1 3 0L8 50a1.5 1.5 0 0 1 -3 0Z' }),
  obj(rrect(2, 98, 216, 14, 6), 'wood', { sh: 'M0 107H220V114H0Z', hi: 'M12 101H96a1.4 1.4 0 0 1 0 2.8H12a1.4 1.4 0 0 1 0 -2.8Z' }),
].join('');

// つり看板：木の輪に白い皿、まんなかにカップ。文字の位置は v23 と同じ
SYM['caf-hanging-sign'] = [
  tube('M72 3V59M132 3V59', 'wood', 2.6, 1.8),
  obj(circ(72, 4, 3.6), 'butter', { lw: 1.8 }), obj(circ(132, 4, 3.6), 'butter', { lw: 1.8 }),
  '<circle cx="102" cy="152" r="100.5" fill="#fff"/>', // 白ふちは絵の中に描く（揺れる大きな絵に filter を掛けない）
  obj(circ(102, 152, 98), 'wood', { lw: 2.4, sh: 'M196 80C214 168 150 252 46 240L40 256H210V80Z' }),
  gloss('M17.4 121.2A90 90 0 0 1 64 70.4', 4.5, 0.7), dot(76, 62.5, 2.4, 0.75),
  obj(circ(102, 152, 82), 'milk', { lw: 2.2, sh: 'M178 110C194 170 150 232 80 232C140 226 176 176 170 108Z' }),
  '<circle cx="102" cy="152" r="74" fill="none" stroke="#e2566c" stroke-width="2.2" stroke-dasharray="1 6.2" stroke-linecap="round"/>',
  obj(circ(72, 60, 3.8), 'butter', { lw: 1.8 }), obj(circ(132, 60, 3.8), 'butter', { lw: 1.8 }),
  `<g transform="translate(102 93) scale(.92)"><g stroke="${PAL.red.l}" stroke-width="4.4" stroke-linejoin="round">${PAW('red')}</g>${PAW('red')}<ellipse cx="-4.6" cy="-14.6" rx="1.3" ry="2.2" fill="#fff" fill-opacity=".8" transform="rotate(-8 -4.6 -14.6)"/></g>`,
  at(102, 140, [
    obj(ell(-2, 30.5, 41, 5.8), 'milk', { sh: 'M10 30C24 30 34 28 40 26V38H-2C4 36 8 33 10 30Z' }),
    tube('M27 -6H33C41 -6 41 11 29 13', 'milk', 2.6, 1.9),
    obj('M-30 -14H26V6C26 20 16 28 -2 28C-20 28 -30 20 -30 6Z', 'milk', { sh: 'M12 -16C16 0 14 18 0 30H30V-16Z', hi: 'M-25 -3a2.4 2.4 0 0 1 4.8 0V8a2.4 2.4 0 0 1 -4.8 0Z' }),
    obj(ell(-2, -13.5, 28, 5.2), 'cocoa', { lw: 1.8, hi: 'M-22 -15C-14 -18 -4 -18.4 4 -18L4 -16.6C-4 -17 -13 -16.4 -21 -13.6Z' }),
  ].join('')),
  `<text x="102" y="198" text-anchor="middle" font-family="'Kiwi Maru',serif" font-weight="500" font-size="21" fill="#5a3a2c">わんこカフェ</text>`,
].join('');

// 描き足し：色と線を寄せたあとに、ハイライトと木目の線を足すもの
const grain = (ds) => `<path d="${ds}" fill="none" stroke="${PAL.wood.l}" stroke-opacity=".32" stroke-width="1.6" stroke-linecap="round"/>`;
const EXTRA = {
  'caf-window': grain('M60 13H150M180 13H212M390 13H500M24 120V210M24 250V280M564 90V170M564 300V360') + gloss('M26 44C26 30 34 22 48 22', 4, 0.75) + gloss('M20 449H120', 3, 0.6) + dot(134, 449, 1.6, 0.6),
  'caf-chalkboard': grain('M50 14H130M250 14H330M14 90V190M14 300V360M406 120V240M406 330V400M60 461H150M260 461H360') + gloss('M14 40C14 24 22 16 38 16', 4, 0.7) + gloss('M24 455H90', 3, 0.55) + gloss('M40 480L30 520M352 480L362 520', 3, 0.5),
  'caf-frame-wood': grain('M60 45H140M230 45H300M15 150V240M15 320V370M345 130V220M345 300V380') + gloss('M15 72C15 54 24 45 42 45', 4, 0.7),
};

// ------------------------------------------------------------ 描き直していない symbol は、色と線だけを同じ規則に寄せる（symbol の中だけ）
const FILL = { '#d8445b': 'red', '#ffffff': 'milk', '#fff': 'milk', '#ecd6b8': 'wood', '#c9a15a': 'butter', '#b9d39a': 'leaf', '#fff6ea': 'milk', '#f4c4c8': 'pink' };
const FILLX = { 'caf-window': { '#d8445b': 'berry' }, 'caf-ribbon-button': { '#d8445b': 'berry' } };
// 個別の直し：プロフィールの紙の肉球は 1 行目の文字の末尾に重なっていたので、上の帯へ移す
const TWEAK = { 'caf-staff-card': [/<g transform="translate\(392 120\) scale\(0\.7\)" fill="#d8445b" >/, '<g transform="translate(398 46) scale(0.74)" fill="#fffaf2" >'] };
function reink(inner, id) {
  if (TWEAK[id]) { if (!TWEAK[id][0].test(inner)) throw new Error('not found: tweak ' + id); inner = inner.replace(TWEAK[id][0], TWEAK[id][1]); }
  const map = { ...FILL, ...FILLX[id] };
  inner = inner.replace(/ filter="url\(#caf-(wood(-v)?|paper(-light)?)\)"/g, ''); // 木目や紙のノイズは素材のタッチに無い
  inner = inner.replace(/fill="#5a3a2c" fill-opacity=".15"/g, 'fill="#a04a5c" fill-opacity=".2"'); // 影：灰茶ではなく赤みのある影
  // 塗りと線を持つ要素：線を塗りの濃色に、塗りをぼかしに
  inner = inner.replace(/<(\w+)([^>]*?)fill="(#[0-9a-fA-F]{3,6})"([^>]*?)stroke="#5a3a2c"([^>]*?)>/g, (m, tag, a, f, b, c) => {
    const k = map[f.toLowerCase()];
    return k ? `<${tag}${a}fill="url(#fg-${k})"${b}stroke="${PAL[k].l}"${c}>` : m;
  });
  inner = inner.replace(/stroke="#5a3a2c"/g, 'stroke="#8a5644"').replace(/stroke-width="2\.5"/g, 'stroke-width="2"');
  return inner;
}

// ------------------------------------------------------------ 見た目（F だけ）
// 白ふち＋ずらした影：E2 が素材の絵（.sc）に掛けているのと同じ値。独立した小物だけに掛ける
const edge = (w, sh = '3px 5px') => `filter:drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(${sh} 0 rgba(90,58,44,.28))`;
const fCSS = `
.f{--spring:linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938 16.7%,1.017,1.077 20.4%,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1);--out:cubic-bezier(.2,.8,.2,1);--wood-a:${PAL.wood.a};--wood-b:${PAL.wood.b};--wood-s:${PAL.wood.s};--wood-l:${PAL.wood.l}}
@supports not (transition-timing-function:linear(0,1)){.f{--spring:cubic-bezier(.34,1.56,.64,1)}}
.f .flow,.f .pl-plant,.f .nk-chair,.f .pf-plant,.f .pf-lamp,.f .f-ph img{${edge(2.5)}}
.f .props svg.pr,.f .sp-only,.f .gl-s,.f .bl-st,.f .bl-paw,.f .bl-co,.f .cta-row>svg.d,.f .hdp,.f .oc-h .d{${edge(2, '2px 3px')}}
.f .frame{filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(4px 7px 0 rgba(90,58,44,.25))}
/* テーブル：木の色と線を小物と同じに */
.f .tbl-top{background:linear-gradient(var(--wood-a),var(--wood-b));border:2px solid var(--wood-l);border-radius:999px;box-shadow:inset 0 -4px 0 var(--wood-s)}
.f .tbl-top::after{content:"";position:absolute;left:5%;top:3px;width:22%;height:3px;border-radius:3px;background:rgba(255,255,255,.7)}
.f .tbl::before,.f .tbl::after{background:linear-gradient(90deg,var(--wood-b) 58%,var(--wood-s) 58%);border:2px solid var(--wood-l);border-top:0;border-radius:0 0 6px 6px}
/* 黒板の節の木枠・写真の額 */
.f .op::before,.f .op::after{height:16px;background:linear-gradient(var(--wood-a) 0 22%,var(--wood-b) 22% 68%,var(--wood-s) 68%);border-block:2px solid var(--wood-l)}
.f .ph-fr{background:linear-gradient(var(--wood-a),var(--wood-b));border:2px solid var(--wood-l);border-radius:14px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),inset 0 -6px 0 var(--wood-s),3px 5px 0 rgba(90,58,44,.25)}
.f .oc-board{border-color:var(--wood-b);border-radius:18px;box-shadow:inset 0 0 0 2px var(--wood-l),0 0 0 2px var(--wood-l),inset 0 0 0 4px rgba(0,0,0,.18),5px 7px 0 rgba(90,58,44,.28)}
.f .f-ph{display:block}.f .f-ph img{display:block;width:100%;height:auto}
/* 見出しの札：左にはと目、そこから小物がぶら下がる（下げる小物は JS が足す。無くても札は成り立つ） */
.f .hdt,.f .oc-h>span{position:relative;padding-left:48px}
.f .hdt::before,.f .oc-h>span::before{content:"";position:absolute;left:17px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:radial-gradient(circle,#fff3e2 0 3.4px,var(--cocoa) 4px)}
.f .hd,.f .oc-h{margin-bottom:64px}
.f-hang{position:absolute;left:25px;top:50%;z-index:2;width:0;height:0;transform-origin:0 0;pointer-events:none;--len:42px}
.f-hang i{position:absolute;left:-1px;top:0;width:2px;height:var(--len);border-radius:2px;background:var(--wood-l)}
.f-hang svg{position:absolute;left:-16px;top:calc(var(--len) - 4px);width:32px;max-width:none;height:auto;pointer-events:auto;${edge(2, '2px 3px')}}
/* 押せるシール：近づくと浮き、押すと沈む（拡大はしない。影の長さと位置で伝える） */
.f .lk-card,.f .btn-dm,.f .oc-mc,.f .e-top{transition:transform .5s var(--spring),box-shadow .2s var(--out)}
.f .lk-card:active,.f .btn-dm:active,.f .oc-mc:active{transition-duration:.08s}
@media (hover:hover) and (pointer:fine){.f .lk-card:hover{transform:translate(-2px,-3px);box-shadow:6px 8px 0 var(--cocoa)}.f .btn-dm:hover{transform:translate(-1px,-2px);box-shadow:5px 7px 0 var(--cocoa)}.f .oc-mc:hover{transform:translate(-1px,-1px);box-shadow:3px 4px 0 var(--cocoa)}}
.f .lk-card:active{transform:translate(3px,4px);box-shadow:1px 1px 0 var(--cocoa)}
.f .btn-dm:active{transform:translate(3px,4px)}
.f .sc img,.f .e-pr img,.f .e-prow img,.f .e-top img{transition:transform .6s var(--spring)}
.f .lamp,.f .pf-lamp,.f .ct-str{transform-origin:50% 0}
.f .sign[data-sway]{animation:none}
.f .f-glow{opacity:.9}
@media (max-width:767px){.f .hd,.f .oc-h{margin-bottom:56px}.f .hdt,.f .oc-h>span{padding-left:42px}.f .hdt::before,.f .oc-h>span::before{left:14px}.f-hang{left:22px;--len:36px}.f-hang svg{left:-14px;width:28px}}
@media (max-width:419px){.f .hdt,.f .oc-h>span{white-space:nowrap;font-size:19px;padding-right:18px}.f .hd,.f .oc-h{gap:8px}.f .hd .d,.f .oc-h .d{width:24px;height:24px}.f .e-pick{top:-52px;right:0;width:50px}}
@media (max-width:359px){.f .ph figcaption{min-width:0}.f .ph figcaption b{white-space:nowrap;font-size:15px}.f .ph figcaption .nw{white-space:normal}.f .pl-plant{width:62px;left:calc(100% + 8px)}}
@media (prefers-reduced-motion:reduce){.f .lk-card,.f .btn-dm,.f .oc-mc,.f .e-top,.f .sc img,.f .e-pr img,.f .e-prow img,.f .e-top img{transition:none}}
`;

// F2（f2-wanko.mjs）が同じ道具で小物を描く。F の出力は変わらない
export { PAL, obj, line, tube, ell, rrect, edge };

// 吊り物の振り子。sashimi-hp の hang.js と同じ考え方（支点を軸にした振り子を固定の刻みで計算し、画面の外と reduced-motion では計算しない）を、こちらの絵柄に合わせて作り直したもの。
//   きっかけは 3 つだけ：画面に入ったとき・スクロールの勢い・マウスが触れたとき（触れて反応するのは看板と見出しの小物。ランプとひもは pointer-events:none）。
//   勢いは足し込まず上限で打ち切る（スクロールを続けても振れ幅は約 9 度まで。実測）。ふだんは止まっている（くり返す動きは置かない）
const hangJS = `(()=>{var calm=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
var CH={archive:['caf-strawberry','0 0 44 50'],profile:['caf-bone','0 0 80 36',44],contact:['caf-paw','0 0 40 40']};
document.querySelectorAll('.hdt,.oc-h>span').forEach(function(t){var s=t.closest('section'),c=CH[s&&s.id]||CH.archive,h=document.createElement('span');h.className='f-hang';h.setAttribute('aria-hidden','true');
h.innerHTML='<i></i><svg viewBox="'+c[1]+'" focusable="false"><use href="#'+c[0]+'"/></svg>';if(c[2]){var g=h.lastChild;g.style.width=c[2]+'px';g.style.left=-c[2]/2+'px'}t.append(h)});
if(!('IntersectionObserver' in window))return;
var K=30,D=1.9,STEP=1/120,MAX=.35,items=[],active=new Set(),raf=0,last=0;
function tick(now){raf=0;var dt=Math.min((now-last)/1000,1/30);last=now;if(dt<=0)dt=STEP;
active.forEach(function(c){if(!c.vis||calm.matches){c.th=c.w=0;c.el.style.rotate='';c.el.style.willChange='';active.delete(c);return}
for(var t=dt;t>0;t-=STEP){var h=Math.min(STEP,t);c.w+=(-K*Math.sin(c.th)-D*c.w)*h;c.th+=c.w*h}
if(c.th>MAX){c.th=MAX;c.w=0}if(c.th<-MAX){c.th=-MAX;c.w=0}
if(Math.abs(c.th)<.004&&Math.abs(c.w)<.02){c.th=c.w=0;c.el.style.rotate='';c.el.style.willChange='';active.delete(c)}else c.el.style.rotate=(c.th*57.2958).toFixed(2)+'deg'});
if(active.size)raf=requestAnimationFrame(tick)}
function kick(c,w,cap){if(calm.matches||!c.vis)return;cap=(cap||1.3)*c.amp;c.w=Math.max(-cap,Math.min(cap,c.w+w));c.el.style.willChange='transform';active.add(c);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var c=e.target._hang;c.vis=e.isIntersecting;if(c.vis&&!c.seen){c.seen=1;kick(c,c.sgn*.8*c.amp)}})},{threshold:.2});
document.querySelectorAll('.f-hang,.sign[data-sway],.lamp,.pf-lamp,.ct-str').forEach(function(el,i){var c={el:el,th:0,w:0,vis:false,seen:0,sgn:i%2?-1:1,amp:el.classList.contains('sign')?.45:1};el._hang=c;items.push(c);io.observe(el);
el.addEventListener('pointerenter',function(e){if(fine.matches&&e.pointerType==='mouse')var r=el.getBoundingClientRect();kick(c,(e.clientX<r.left+r.width/2?-1:1)*1.3*c.amp)})});
var ly=scrollY,lt=0;addEventListener('scroll',function(){var y=scrollY,now=performance.now(),v=(y-ly)/Math.max(16,now-lt);ly=y;lt=now;if(Math.abs(v)<.6)return;
var w=Math.max(-1.6,Math.min(1.6,v*.5));for(var i=0;i<items.length;i++)if(items[i].vis)kick(items[i],w*items[i].sgn*items[i].amp*.5,.9)},{passive:true});
})();`;

export function fBuild(html, t) {
  const { swap, addCSS, addJS, img } = t;
  const used = new Set();
  html = swap(html, /<symbol id="(caf-[^"]+)"([^>]*)>([\s\S]*?)<\/symbol>/g, (m, id, attrs, inner) => {
    if (SYM[id]) { used.add(id); return `<symbol id="${id}"${attrs}>${SYM[id]}</symbol>`; }
    if (EXTRA[id]) used.add(id);
    return `<symbol id="${id}"${attrs}>${reink(inner, id)}${EXTRA[id] || ''}</symbol>`;
  }, 'symbols');
  for (const id of [...Object.keys(SYM), ...Object.keys(EXTRA)]) if (!used.has(id)) throw new Error('not found: symbol ' + id);
  html = swap(html, /<filter id="caf-wood"/, (m) => defs + m, 'defs');
  // こてつについての写真 3 枚：ベクターのお菓子 → 素材の絵（骨・ケーキ・紅茶）
  ['o-bone', 'o-cake', 'o-tea'].forEach((k, i) => {
    html = swap(html, new RegExp(`<svg class="d ph-art"[^>]*data-name="photo-art-${i + 1}"[\\s\\S]*?</svg>`), `<span class="d ph-art f-ph" aria-hidden="true">${img(k, { sizes: '112px' })}</span>`, 'photo art ' + (i + 1));
  });
  // 足あとは地の上だけ（文字・絵・押せるものの上には出さない）
  html = swap(html, /"trail":true/, '"trail":true,"ground":true', 'fx config');
  return addJS(addCSS(html, fCSS), hangJS);
}
