// 作品の節の組み立て（歌・ボイス・朗読で共通）。
//   gallery({ title, icon, hero, channel }) → <section class="gx" data-gallery> … （壁の看板 → 木の額に入れた代表 → 戻る）
//   hero / channel は shared/showcase.mjs の sectionData()。
//   galleryCSS = 土台（gBaseCSS）＋壁・看板・額・銘板（gHeroCSS）＋末尾＋再生枠（playerCSS）。
import { playerCSS } from '../../shared/player.mjs';
import { deco } from './dom.mjs';
import { gBaseCSS } from './g-base.mjs';
import { heroFrame } from './g-hero.mjs';
import { gHeroCSS } from './g-hero-css.mjs';
import { gBackHTML, gFooterCSS } from './g-footer.mjs';

export const galleryCSS = [gBaseCSS, gHeroCSS, gFooterCSS, playerCSS].join('\n');

export function gallery({ key, title, icon, hero, channel }) {
  return `<section class="gx" data-gallery>
<h1 class="sr-only">こてつの${title}</h1>
${deco('caf-lamp', `wall-lamp-l-${key}`, { cls: 'gx-lamp l1' })}${deco('caf-lamp', `wall-lamp-r-${key}`, { cls: 'gx-lamp l2' })}
<div class="gx-wrap">
<p class="gx-sign" aria-hidden="true">${deco(icon, `sign-icon-${key}`, { cls: 'gx-ic' })}<span>${title}</span>${deco('caf-paw', `sign-paw-${key}`, { cls: 'gx-ic', rot: 12 })}</p>
${heroFrame(hero, { channel })}
${gBackHTML}
</div>
</section>`;
}
