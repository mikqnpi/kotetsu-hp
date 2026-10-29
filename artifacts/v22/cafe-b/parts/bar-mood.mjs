// B「夜のカフェバー」— mood framing table. One place decides how a work's mood (sweet / cool / dark) is drawn.
//   kv     = how the placeholder figure (kit.mjs kvSlot) is treated for the artwork slot
//   crop() = which part of the figure the slot shows (x y w h in the figure's 500x1000 space; rectangles may leave the figure → bg shows)
// CSS for the same three moods lives in css-bar-*.mjs: [data-mood="sweet|cool|dark"] on .bar (whole room), .piece (cinema frame) and .pick (bottle / glass).
import { crops } from '../../shared/kit.mjs';

export const moods = {
  // 暖かい電球・夕方の窓。ピンクの duotone。
  sweet: { kv: { mode: 'duotone', opts: { dark: '#7d2745', light: '#fff1f5', bg: '#ffd3e0', grain: 0.05, contrast: 1.08 } } },
  // 青いネオン・都会の夜。モノクロ。
  cool: { kv: { mode: 'mono', opts: { grain: 0.1, contrast: 1.35, vignette: 0.5, bg: '#2a3140' } } },
  // 赤いスポット・雨。網点。
  dark: { kv: { mode: 'screen', opts: { cell: 5, angle: 45, contrast: 1.3, ink: '#14080c', paper: '#cdb9b3', bg: '#bdb0aa' } } },
};
export const moodOf = (w) => (moods[w.mood] ? w.mood : 'sweet');

// The artwork slot is a portrait / key visual: always the BUST of the figure (face + ears + collar + shoulders), never a small full-body.
// crops.bust = '100 0 330 360' (x y w h in the 500x1000 figure space). Its height (0..360 = hair top to chest) and the head centre (x 250) are kept;
// only the window is widened / narrowed to the slot's aspect, and the canvas covers the whole slot (cover-fit).
export const HEAD = { cx: 250, cy: 108, rx: 107, ry: 82 };   // head ellipse in figure space (hair top ~y 30, chin ~y 190, x 143..356)
const BUST_H = Number(crops.bust.split(/\s+/)[3]);            // 360
const WIDE_W = BUST_H * 16 / 9;                               // 640 → 16:9 window of the bust height
const TALL_W = 286, TALL_H = Math.round(TALL_W * 16 / 9);     // 286 x 508 → 9:16 window (head fills ~75% of the width)

/** crop for a slot. tall = 9:16 portrait; wide = 16:9. side 'l' / 'r' = where the figure stands in a wide frame (the caption takes the other side) */
export function cropFor(ratio, side = 'l') {
  if (ratio === 'tall') return `${HEAD.cx - TALL_W / 2} 0 ${TALL_W} ${TALL_H}`;
  const at = side === 'l' ? 0.25 : 0.75;                       // head centre at 25% / 75% of the frame width
  return `${HEAD.cx - at * WIDE_W} 0 ${WIDE_W} ${BUST_H}`;
}

/** where the head sits inside the slot, in % — drives the rim light (a ring in the mood colour just outside the hairline) */
export function rimFor(crop) {
  const [x, y, w, h] = crop.split(/\s+/).map(Number);
  const f = (v) => +v.toFixed(1);
  return { hx: f((HEAD.cx - x) / w * 100), hy: f((HEAD.cy - y) / h * 100), rx: f(HEAD.rx * 1.3 / w * 100), ry: f(HEAD.ry * 1.3 / h * 100) };
}
export { crops };
