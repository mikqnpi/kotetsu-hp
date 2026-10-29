// アートの枠：<figure data-art aria-label="作品名"> 。
//   works.mjs の art があれば <img src="art/<id>.webp">、なければ mood の仮の絵（kvSlot と同じ canvas[data-kv]）。
//   mood の処理（API）：MOOD_KV[mood] = { mode, opts, crop: {wide, tall} } を差し替えれば、ここだけで仮の絵が変わる。
//   枠の形は data-ratio（wide=16:9 / tall=9:16）。tall は枠の中央に縦長（SP は枠いっぱい）、左右は同じ絵のぼかしで満たす。
import { crops, figureDataURL } from '../../shared/kit.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const MOOD_KV = {
  // sweet：duotone のピンク
  sweet: { mode: 'duotone', opts: { dark: '#9c2a4a', light: '#fff1f4', bg: '#ffd3de', grain: 0.04, contrast: 1.05 } },
  // cool：mono（白黒）。青い光は CSS の ::after で重ねる
  cool: { mode: 'mono', opts: { grain: 0.07, contrast: 1.35, vignette: 0.45, bg: '#9fb0c4' } },
  // dark：screen（網点）。ワインの影とゆらぎは CSS の ::after
  dark: { mode: 'screen', opts: { ink: '#4a0d1c', paper: '#e9d9d0', cell: 4, angle: 45, contrast: 1.35, bg: '#c9b8b0' } },
};
// 仮の絵は「立ち絵の顔」：wide は head（顔・耳・襟）、tall は bust（9:16 でも耳と襟まで入る）を、枠いっぱいに敷く。
const CROP = { wide: crops.head, tall: crops.bust };

/** w: works.mjs の1件（id, title, mood, art?）。ratio: 'wide' | 'tall'。fallback: no-JS 用の人物（重いので最初の1枚だけ） */
export function artFigure(w, { ratio = 'wide', fallback = false } = {}) {
  const kv = MOOD_KV[w.mood] || MOOD_KV.sweet;
  const real = !!w.art;
  const inner = real
    ? `<img class="sh-img" src="${esc(w.art)}" alt="">${ratio === 'tall' ? `<img class="sh-ext" src="${esc(w.art)}" alt="" aria-hidden="true">` : ''}`
    : (ratio === 'tall' ? `<canvas class="sh-bgc" data-kv="${kv.mode}" data-crop="${crops.head}" data-opts='${JSON.stringify(kv.opts)}' aria-hidden="true"></canvas>` : '') + `<canvas class="sh-main" data-kv="${kv.mode}" data-crop="${CROP[ratio]}" data-opts='${JSON.stringify(kv.opts)}' role="img" aria-label="こてつ"></canvas>${fallback ? `<img data-kv-fallback alt="" src="${figureDataURL}">` : ''}`;
  return `<figure class="sh-art" data-art data-ratio="${ratio}" data-mood="${w.mood}"${real ? ' data-real' : ''} data-ambient aria-label="${esc(w.title)}">${inner}</figure>`;
}
