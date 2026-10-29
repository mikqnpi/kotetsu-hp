// Showcase builder of B (docs/v22-design-quality.md §2-B). Each section of index.html (#song #voice #drama, shared/integrate.mjs) is the night bar:
//   the chalk plate + the hero screen (one featured work; tap to play in place) + the bar menu (YouTube link rows of the other works) + the chalk back plate.
//   showSection(key) → the night block (<div class="show night">) to wrap with worksSection()
//   showCSS / showJS = the CSS and the player script of all the sections (added once to shell({ css, js }))
import { sectionData } from '../../shared/showcase.mjs';
import { moreRows, playerCSS, playerJS } from '../../shared/player.mjs';
import { keyVisualCSS, titleStepCSS } from '../../shared/keyvisual.mjs';
import { facts } from '../../shared/kit.mjs';
import { moodOf } from './bar-mood.mjs';
import { heroPiece } from './show-markup.mjs';
import { cssShowLayout } from './show-layout.mjs';
import { cssShowHero } from './css-show-hero.mjs';
import { cssShowIndex } from './css-show-index.mjs';

export const showCSS = [keyVisualCSS, titleStepCSS, cssShowLayout, cssShowHero, cssShowIndex, playerCSS].join('\n');
export const showJS = playerJS;

export function showSection(key) {
  const d = sectionData(key);
  return {
    key, label: d.label,
    html: `<div class="show night" data-works data-mood="${moodOf(d.hero)}">
  <section class="sh-hero">
    <div class="g sh-top"><h1 class="sh-plate"><span class="sr-only">${facts.name}</span>${d.label}</h1></div>
${heroPiece(d.hero)}
  </section>
  <section class="sh-sec sh-counter">
    <div class="g">
      <div class="sh-board">
${moreRows({ groups: d.groups, label: d.label, channel: d.channel })}
      </div>
    </div>
  </section>
  <section class="sh-sec sh-back">
    <div class="g"><a class="sh-chalk" href="#top">メニューに戻る</a></div>
  </section>
</div>`,
  };
}
