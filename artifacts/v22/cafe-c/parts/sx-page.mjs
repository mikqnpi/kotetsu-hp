// sx-page: v22 作品の節（song / voice / drama）の組み立て。ヒーロー（開いたメニューブック。代表の 1 本）→ 残りの YouTube リンク行（メニューの行）→ 戻る。
//   sxMain({ label, hero, groups, channel, cta }) → 節の中身（<div class="sx" data-page="…">）。build.mjs が scopeFragment() と worksSection() で index.html の #<key> にする
//     hero / groups / channel は shared/showcase.mjs の sectionData()。作品の割り当てと重複の整理はそちらで行う。
//   sxCSS = 全節の共通 CSS　titleFitCSS(main) = 全節の本文から作る作品名の大きさの規則
import { facts, figureDataURL } from '../../shared/kit.mjs';
import { titleStepCSS } from '../../shared/keyvisual.mjs';
import { moreRows, playerCSS } from '../../shared/player.mjs';
import { sxGrid } from './sx-grid.mjs';
import { sxMood } from './sx-mood.mjs';
import { panel } from './sx-hero.mjs';
import { sxHeroCSS } from './sx-hero-css.mjs';
import { sxMoreCSS } from './sx-more-css.mjs';

export { titleFitCSS } from './sx-hero.mjs';
export const sxFontQuery = 'family=Kiwi+Maru:wght@500&family=Shippori+Mincho+B1:wght@700&family=Yomogi&family=Zen+Kaku+Gothic+New:wght@500;700';

const sxBackCSS = String.raw`
.sx-end{padding-block:var(--s6) var(--sec)}
.sx-back{display:inline-flex;align-items:center;justify-self:start;min-height:56px;padding:0 var(--s3) 0 var(--s4);background:#b8324a;color:#fff;
  font:700 var(--t-cta)/1 var(--f-body);letter-spacing:.06em;text-decoration:none;clip-path:polygon(0 50%,20px 0,100% 0,100% 100%,20px 100%);transition:transform 160ms var(--ease)}
.sx-back:hover{transform:translateX(-4px)}
.sx-back:focus-visible{outline-offset:-6px}
`;
// 仮の絵の no-JS 用の立ち絵（data URL）は同じ文字列になるので、CSS に 1 回だけ置く（img の src は外す）。
// 節（.sx）の中だけ：TOP の img[data-kv-fallback] は自分の src を持つので、触らない。
const fallbackCSS = `.sx img[data-kv-fallback]{content:url("${figureDataURL}")}`;
export const lean = (html) => html.replace(/(<img data-kv-fallback alt="") src="data:[^"]*"/g, '$1');
export const sxCSS = [titleStepCSS, sxGrid, sxMood, sxHeroCSS, sxMoreCSS, sxBackCSS, fallbackCSS, playerCSS].join('\n');

export function sxMain({ key, label, hero, groups, channel, cta }) {
  return `<div class="sx" data-page="${key}">
<section class="hero"><div class="g"><div class="bk gc">
  <h1 class="bk-page" aria-label="${facts.name} ${label}"><span>${label}</span></h1>
${panel(hero, { ratio: hero.ratio, cta })}
</div></div></section>
<div class="ix-sec g">
${moreRows({ groups, label, channel })}
</div>
<div class="sx-end g"><a class="sx-back gc" href="#top">メニューに戻る</a></div>
</div>`;
}
