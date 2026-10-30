// 代表の 1 本：縦縞の壁に掛けた木の額（サムネイル）と、横の真ちゅうの銘板（作品名・クレジット・リンク）。節ごとに代表 1 本だけ。
//   サムネイルは YouTube の実画像（16:9、切り取らず、文字や飾りを重ねない）。再生ボタン（いちご色）は額の外。
//   heroFrame(work, { channel }) → <article class="gx-art" …>
//   work: { id, href, title, sub?, action }
//   DOM の順は 額（サムネイル + 再生ボタン）→ 銘板（作品名 → クレジット → 外部リンク（文字）→ もっと見る（チャンネル））。見た目の並びは g-hero-css.mjs の grid。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。作品名は data-work-title。
import { arrow, chanLink, playFrame, thumbArt } from '../../shared/player.mjs';
import { deco, ext } from './dom.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function heroFrame(w, { channel }) {
  return `<article class="gx-art" id="work-${w.id}" data-id="${w.id}">
  <div class="gx-media">
    ${deco('caf-hang', 'frame-wire', { cls: 'gx-hang', none: true })}
    ${playFrame(thumbArt(w), w)}
  </div>
  <div class="gx-plate">
    <h3 class="gx-title t-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}>${esc(w.title)}</h3>
    ${w.sub ? `<p class="gx-credit">${esc(w.sub)}</p>` : ''}
    <a class="gx-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
    ${chanLink(channel)}
  </div>
</article>`;
}
