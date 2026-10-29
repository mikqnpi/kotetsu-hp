// B「緑の黒板」の作品の節（docs/v22-design-quality.md §2-B を 2026-10-29 に作り直し）。index.html の #song #voice #drama（shared/integrate.mjs）は、
//   トップの黒板（本日のメニュー）と同じ緑の黒板 + 木の枠。チョークの文字のラベル → 代表の 1 本（サムネイルは右・文字は左）→ 残りのリンク行 → メニューに戻る。
//   showSection(key) → worksSection() で包む節の本体
//   showCSS / showJS = 全節の CSS とプレーヤーのスクリプト（shell({ css, js }) に 1 回だけ）
import { sectionData } from '../../shared/showcase.mjs';
import { playerCSS, playerJS, toneVars } from '../../shared/player.mjs';
import { heroPiece } from './show-markup.mjs';
import { cssShowLayout } from './show-layout.mjs';
import { cssShowHero } from './css-show-hero.mjs';
import { cssShowIndex } from './css-show-index.mjs';

export const showCSS = [cssShowLayout, cssShowHero, cssShowIndex, playerCSS].join('\n');
export const showJS = playerJS;

export function showSection(key) {
  const d = sectionData(key);
  return {
    key, label: d.label,
    html: `<div class="show" data-works style="${toneVars(d.hero.id)}">
  <h1 class="sr-only">こてつの${d.label}</h1>
  <div class="sh-wrap">
    <div class="sh-board">
      <div class="sh-face">
        <p class="sh-label" aria-hidden="true"><span class="tx">${d.label}</span></p>
${heroPiece(d.hero, { groups: d.groups, channel: d.channel, label: d.label })}
        <p class="sh-end"><a class="sh-back" href="#top">メニューに戻る</a></p>
      </div>
    </div>
  </div>
</div>`,
  };
}
