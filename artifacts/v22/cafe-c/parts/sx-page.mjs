// sx-page: v22 C「罫線の紙面」— 作品の節（song / voice / drama）の組み立て。クリームの紙に赤い罫：見出しの罫（節の名前）→ 作品名 → サムネイルとクレジット → 残りの YouTube リンク行（罫の表）→ 戻る。
//   sxMain({ key, label, hero, groups, channel }) → 節の中身（<div class="sx" data-page="…">）。build.mjs が scopeFragment() と worksSection() で index.html の #<key> にする
//     hero / groups / channel は shared/showcase.mjs の sectionData()。作品の割り当てと重複の整理はそちらで行う。
//   sxCSS = 全節の共通 CSS
import { toneVars, playerCSS } from '../../shared/player.mjs';
import { sxGrid } from './sx-grid.mjs';
import { panel } from './sx-hero.mjs';
import { sxHeroCSS } from './sx-hero-css.mjs';
import { sxMoreCSS } from './sx-more-css.mjs';

export const sxFontQuery = 'family=Kiwi+Maru:wght@500&family=Shippori+Mincho+B1:wght@700&family=Yomogi&family=Zen+Kaku+Gothic+New:wght@500;700';
export const sxCSS = [sxGrid, sxHeroCSS, sxMoreCSS, playerCSS].join('\n');

export function sxMain({ key, label, hero, groups, channel }) {
  return `<div class="sx" data-page="${key}" style="${toneVars(hero.id)}">
<h1 class="sr-only">こてつの${label}</h1>
<div class="sx-sheet g">
<p class="sx-label" aria-hidden="true"><span>${label}</span></p>
${panel(hero, { groups, channel, label })}
<p class="sx-end"><a class="sx-back" href="#top">メニューに戻る</a></p>
</div>
</div>`;
}
