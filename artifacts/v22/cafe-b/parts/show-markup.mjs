// 作品の節のマークアップ（B）：代表の 1 本の黒板メニュー。
//   work = shared/showcase.mjs sectionData().hero  { id, href, title, sub, mood, ratio: '9:16' | '16:9', action }
//   DOM の順は 作品名 → クレジット → 外部リンク（チョークの文字）→ サムネイル + 再生ボタン（絵の外）→ 残りのリンク行（最大 2 本）。並びは css-show-hero.mjs の grid。
import { arrow, moreRows, playFrame, thumbArt, toneVars } from '../../shared/player.mjs';
import { ext } from './dom.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function heroPiece(w, { groups, channel, label }) {
  const tall = w.ratio === '9:16';
  return `<article id="work-${w.id}" class="sh-item" data-ratio="${tall ? '9x16' : '16x9'}" style="${toneVars(w.id)}">
  <div class="sh-info">
    <h2 class="sh-title" data-hero-title data-work-title="${esc(w.title)}"${[...w.title].length > 16 ? ' data-title-long' : ''}><span class="tx">${esc(w.title)}</span></h2>
    ${w.sub ? `<p class="sh-by">${esc(w.sub)}</p>` : ''}
    <a class="sh-link" data-hero-cta href="${esc(w.href)}" ${ext}><span>${w.action}</span>${arrow}</a>
  </div>
  <div class="sh-media">${playFrame(thumbArt(w), w)}</div>
  <div class="sh-rows">${moreRows({ groups, label, channel })}</div>
</article>`;
}
