// 作品の節のマークアップ（B）：緑の黒板メニューの 1 品（タブの中身）。
//   work = shared/showcase.mjs sectionData().hero  { id, href, title, sub, ratio: '16:9', action }
//   DOM の順は 作品名 → クレジット → 外部リンク（チョークの文字）→ もっと見る（チャンネル）→ サムネイル + 再生ボタン（絵の外）。並びは css-show-hero.mjs の grid。
import { arrow, chanLink, playFrame, thumbArt } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function heroPiece(w, { channel }) {
  return `<article id="work-${w.id}" class="sh-item">
  <div class="sh-info">
    <h3 class="sh-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}><span class="tx">${esc(w.title)}</span></h3>
    ${w.sub ? `<p class="sh-by">${esc(w.sub)}</p>` : ''}
    <a class="sh-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
    ${chanLink(channel)}
  </div>
  <div class="sh-media">${playFrame(thumbArt(w), w)}</div>
</article>`;
}
