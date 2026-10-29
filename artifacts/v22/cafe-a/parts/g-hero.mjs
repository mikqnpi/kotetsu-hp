// 代表の 1 本のメニューカード。節ごとに代表 1 本だけ。サムネイルは YouTube の実画像（切り取らず、文字や飾りを重ねない）。
//   heroCard(work, { groups, channel, label }) → <article class="gx-card" …>
//   work: { id, href, title, sub?, mood, ratio: '9:16' | '16:9', action }
//   DOM の順は 作品名 → クレジット → 外部リンク（文字）→ サムネイル + 再生ボタン（絵の外）→ 残りのリンク行（最大 2 本）。見た目の並びは g-hero-css.mjs の grid。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。作品名は data-work-title。
import { arrow, moreRows, playFrame, thumbArt, toneVars } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function heroCard(w, { groups, channel, label }) {
  const tall = w.ratio === '9:16';
  return `<article class="gx-card" id="work-${w.id}" data-id="${w.id}" data-ratio="${tall ? '9x16' : '16x9'}" style="${toneVars(w.id)}">
  <div class="gx-info">
    <h2 class="gx-title t-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}>${esc(w.title)}</h2>
    ${w.sub ? `<p class="gx-credit">${esc(w.sub)}</p>` : ''}
    <a class="gx-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
  </div>
  <div class="gx-media">${playFrame(thumbArt(w), w)}</div>
  <div class="gx-rows">${moreRows({ groups, label, channel })}</div>
</article>`;
}
