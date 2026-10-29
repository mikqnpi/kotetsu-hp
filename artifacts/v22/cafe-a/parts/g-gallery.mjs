// 作品の節の組み立て（歌・ボイス・朗読で共通）。
//   gallery({ title, hero, groups, channel }) → <section class="gx" data-gallery> … （木の看板 → 代表のメニューカード（サムネイル・残りのリンク行）→ 戻る）
//   hero / groups / channel は shared/showcase.mjs の sectionData()。
//   galleryCSS = 土台（gBaseCSS）＋看板とカード（gHeroCSS）＋リンク行（gMoreCSS）＋末尾＋再生枠（playerCSS）。
import { playerCSS } from '../../shared/player.mjs';
import { gBaseCSS } from './g-base.mjs';
import { heroCard } from './g-hero.mjs';
import { gHeroCSS } from './g-hero-css.mjs';
import { gMoreCSS } from './g-more.mjs';
import { gBackHTML, gFooterCSS } from './g-footer.mjs';

export const galleryCSS = [gBaseCSS, gHeroCSS, gMoreCSS, gFooterCSS, playerCSS].join('\n');

export function gallery({ title, hero, groups, channel }) {
  return `<section class="gx" data-gallery>
<h1 class="sr-only">こてつの${title}</h1>
<div class="gx-wrap">
<p class="gx-sign" aria-hidden="true">${title}</p>
${heroCard(hero, { groups, channel, label: title })}
${gBackHTML}
</div>
</section>`;
}
