// 共有の色と描き方の約束（喫茶店のイラスト）
// 線 2.5px cocoa / 平らな塗り / 影1段（cocoa 15%） / ハイライト1種（白）
export const C = {
  cream: '#fff6ea', latte: '#ecd6b8', cocoa: '#5a3a2c', strawberry: '#d8445b',
  milk: '#ffffff', chalk: '#2f3a33', chalkWhite: '#f4f1ea', pistachio: '#b9d39a', gold: '#c9a15a',
};
export const K = C.cocoa;
/** 輪郭線の属性（2.5px cocoa、丸い端） */
export const ln = `stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
/** 線幅を変えた輪郭（細い筋用） */
export const lw = (w) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/** 塗り＋輪郭 */
export const f = (fill, extra = '') => `fill="${fill}" ${ln} ${extra}`.trim();
/** 影1段：cocoa 15%（multiply 相当）。輪郭なし */
export const sh = (d, extra = '') => `<path d="${d}" fill="${K}" fill-opacity=".15" ${extra}/>`;
/** ハイライト（白の短い線）1種 */
export const hl = (d, w = 2.5) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-opacity=".9"/>`;
/** チョーク線（黒板用、白＋かすれフィルター） */
export const ck = (extra = '') => `fill="none" stroke="${C.chalkWhite}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" ${extra}`.trim();

/** 肉球。中心(cx,cy)、拡大 s、塗り fill。線幅は s で割って 2.5px 相当にする */
export const paw = (cx, cy, s, fill, withLine = true) => {
  const sw = withLine ? `stroke="${K}" stroke-width="${(2.5 / s).toFixed(2)}" stroke-linejoin="round"` : '';
  return `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}" ${sw}>` +
    `<path d="M0 -1 C-7 -1 -13 6 -12 11 C-11 16 -5 15 0 14 C5 15 11 16 12 11 C13 6 7 -1 0 -1Z"/>` +
    `<ellipse cx="-14" cy="-6" rx="4.6" ry="6.2" transform="rotate(-24 -14 -6)"/>` +
    `<ellipse cx="-5.2" cy="-14" rx="4.6" ry="6.6" transform="rotate(-8 -5.2 -14)"/>` +
    `<ellipse cx="5.2" cy="-14" rx="4.6" ry="6.6" transform="rotate(8 5.2 -14)"/>` +
    `<ellipse cx="14" cy="-6" rx="4.6" ry="6.2" transform="rotate(24 14 -6)"/></g>`;
};
/** 半円の連続（スカラップ）。x0→x1 の下縁を半径 r の弧で作る path 断片（左→右、下に膨らむ） */
export const scallop = (x0, x1, y, r) => {
  let d = '';
  for (let x = x0; x + 2 * r <= x1 + 0.01; x += 2 * r) d += ` A${r} ${r} 0 0 0 ${x + 2 * r} ${y}`;
  return d;
};
