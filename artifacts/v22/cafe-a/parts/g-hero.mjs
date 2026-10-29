// ヒーロー（主役の額と銘板）。節ごとに代表の 1 点だけ。額の中の絵は YouTube の実サムネイル（切り取らず、文字を重ねない）。押したときだけ YouTube（youtube-nocookie）の動画に替わる。
//   heroWork(work, { pageTitle }) → <article class="gx-work g" …>
//   work: { id, href, title, sub?, mood, ratio: '9:16' | '16:9', action }
//   9:16 は 12 列の 1–3 列に飾り／5–8 列に額（画像 360×640）／9–12 列に銘板（下揃え）。
//   16:9 は 1–9 列に額（画像 912×513）／11–12 列に飾り／額の下に銘板（1–3 列にページ名、4–12 列に作品名・クレジット・ボタン）。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。作品名は data-work-title。
import { titleHTML } from '../../shared/keyvisual.mjs';
import { playFrame, thumbArt } from '../../shared/player.mjs';
import { deco, ext } from './dom.mjs';

const DECO = {
  sweet: (id) => [deco('caf-strawberry', `deco-strawberry-${id}`, { cls: 'gd1' }), deco('caf-paw', `deco-paw-${id}`, { cls: 'gd2', rot: -14 }), deco('caf-bone', `deco-bone-${id}`, { cls: 'gd3', rot: 12 })],
  cool: (id) => [deco('caf-record', `deco-record-${id}`, { cls: 'gd1' }), deco('caf-note', `deco-note-${id}`, { cls: 'gd2' }), deco('caf-note', `deco-note2-${id}`, { cls: 'gd3', rot: 10 })],
  dark: (id) => [deco('caf-candle', `deco-candle-${id}`, { cls: 'gd1 candle' }), deco('caf-candle', `deco-candle2-${id}`, { cls: 'gd2 candle' })],
};

export const key = (ratio) => (ratio === '9:16' ? '9x16' : '16x9');

export function heroWork(w, { pageTitle }) {
  const credit = w.sub ? `<p class="gx-credit t-credit">${w.sub}</p>` : '';
  return `<article class="gx-work g" id="work-${w.id}" data-id="${w.id}" data-mood="${w.mood}" data-ratio="${key(w.ratio)}" data-ambient>
  <div class="gx-deco" data-decor="bg" aria-hidden="true">${(DECO[w.mood] || DECO.sweet)(w.id).join('')}</div>
  <div class="gx-fr">
    ${deco('caf-hang', `cord-${w.id}`, { cls: 'gx-cord', none: true })}
    ${playFrame(thumbArt(w), w)}
    <i class="gx-cone" data-decor="bg" aria-hidden="true"></i>
    ${deco('caf-picture-light', `picture-light-${w.id}`, { cls: 'gx-light' })}
  </div>
  <div class="gx-pl">
    <div class="gx-pg"><i class="gx-rule" aria-hidden="true"></i><p class="gx-h1 t-page" aria-hidden="true">${pageTitle}</p></div>
    <div class="gx-tt">
      ${titleHTML(w, { as: 'h2', attrs: `data-hero-title data-overlap-ok${(w.cover || []).length > 2 || [...w.title].length > 20 ? ' data-title-long' : ''}` })}
      ${credit}
      <div class="gx-act"><a class="gx-cta t-btn" data-hero-cta href="${w.href}" ${ext}>${w.action}</a></div>
    </div>
  </div>
</article>`;
}
