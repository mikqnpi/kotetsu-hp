// sx-hero: ショーウィンドウに飾る代表の 1 本（節の代表）。サムネイルは YouTube の実画像（切り取らず、文字を重ねない）。
//   panel(work, { channel }) → <article class="sx-item" id="work-<id>">
//   DOM の順（= 見える順 = キーボードの順）: 作品名 → クレジット + YouTube への直接リンク（文字）→ 横長 16:9 の動画 → 再生ボタン（絵の外）→ もっと見る（チャンネル）。
//   data 属性：data-hero-title（作品名）／data-art（実サムネイルの figure）／data-hero-cta（YouTube への直接のリンク。常に出る）。並びは sx-hero-css.mjs。
import { arrow, chanLink, playFrame, thumbArt } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function panel(w, { channel }) {
  return `<article class="sx-item" id="work-${w.id}">
  <div class="sx-info">
    <h3 class="sx-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}>${esc(w.title)}</h3>
    <div class="sx-meta">
      ${w.sub ? `<p class="sx-by">${esc(w.sub)}</p>` : ''}
      <a class="sx-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
    </div>
  </div>
  <div class="sx-media">${playFrame(thumbArt(w), w)}</div>
  ${chanLink(channel)}
</article>`;
}
