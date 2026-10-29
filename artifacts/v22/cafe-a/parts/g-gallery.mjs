// 作品の節の組み立て（歌・ボイス・朗読で共通）。
//   gallery({ title, hero, groups, channel }) → <section class="gx" data-gallery> … （壁 → 代表の額 → 残りのリンク行 → 戻る札）
//   hero / groups / channel は shared/showcase.mjs の sectionData()。
//   galleryCSS = 共通レイアウト（gBaseCSS）＋壁＋ヒーロー＋リンク行＋末尾＋再生枠（playerCSS）。
import { keyVisualCSS, titleStepCSS } from '../../shared/keyvisual.mjs';
import { moreRows, playerCSS } from '../../shared/player.mjs';
import { gBaseCSS } from './g-base.mjs';
import { gWallCSS, gWallHTML } from './g-wall.mjs';
import { heroWork } from './g-hero.mjs';
import { gHeroCSS } from './g-hero-css.mjs';
import { gMoreCSS } from './g-more.mjs';
import { gBackHTML, gFooterCSS } from './g-footer.mjs';

export const galleryCSS = [gBaseCSS, keyVisualCSS, titleStepCSS, gWallCSS, gHeroCSS, gMoreCSS, gFooterCSS, playerCSS].join('\n');

export function gallery({ title, hero, groups, channel }) {
  return `<section class="gx" data-gallery data-mood="${hero.mood}">
${gWallHTML}
<h1 class="sr-only">こてつの${title}</h1>
<div class="gx-stage">
${heroWork(hero, { pageTitle: title })}
</div>
<div class="gx-ixw g gs">
${moreRows({ groups, label: title, channel })}
</div>
${gBackHTML}
</section>`;
}
