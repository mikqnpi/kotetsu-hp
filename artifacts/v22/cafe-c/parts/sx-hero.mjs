// sx-hero: 紙面の 1 本（節の代表）。見出し（作品名）→ 罫 → サムネイル（YouTube の実画像。切り取らず、文字を重ねない）と、クレジット・外部リンク（文字）→ 残りのリンク行。
//   panel(work, { groups, channel, label }) → <article class="sx-item" id="work-<id>">
//   DOM の順は 作品名 → クレジット + 外部リンク（文字）→ サムネイル + 再生ボタン（絵の外）→ 残りのリンク行（最大 2 本）。並びは sx-hero-css.mjs の grid。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。
import { arrow, moreRows, playFrame, thumbArt, toneVars } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function panel(w, { groups, channel, label }) {
  const tall = w.ratio === '9:16';
  return `<article class="sx-item" id="work-${w.id}" data-ratio="${tall ? '9x16' : '16x9'}" style="${toneVars(w.id)}">
  <h2 class="sx-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}>${esc(w.title)}</h2>
  <div class="sx-meta">
    ${w.sub ? `<p class="sx-by">${esc(w.sub)}</p>` : ''}
    <a class="sx-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
  </div>
  <div class="sx-media">${playFrame(thumbArt(w), w)}</div>
  <div class="sx-rows">${moreRows({ groups, label, channel })}</div>
</article>`;
}
