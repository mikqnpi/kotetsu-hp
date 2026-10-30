// sx-hero: ショーウィンドウに飾った 1 本（節の代表）。サムネイル（YouTube の実画像。切り取らず、文字を重ねない）と、作品名・クレジット・外部リンク（文字）・もっと見る（チャンネル）。
//   panel(work, { channel }) → <article class="sx-item" id="work-<id>">
//   DOM の順は サムネイル + 再生ボタン（絵の外）→ 作品名 → クレジット → 外部リンク（文字）→ もっと見る。並びは sx-hero-css.mjs の grid。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。
import { arrow, chanLink, playFrame, thumbArt } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function panel(w, { channel }) {
  return `<article class="sx-item" id="work-${w.id}">
  <div class="sx-media">${playFrame(thumbArt(w), w)}</div>
  <div class="sx-info">
    <h3 class="sx-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}>${esc(w.title)}</h3>
    ${w.sub ? `<p class="sx-by">${esc(w.sub)}</p>` : ''}
    <a class="sx-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
    ${chanLink(channel)}
  </div>
</article>`;
}
