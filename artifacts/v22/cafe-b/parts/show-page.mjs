// B「緑の黒板」の作品の節（歌・ボイス・朗読を 1 枚の黒板メニューにまとめ、タブで切り替える）。
//   トップの配信欄（ギンガムの地・日よけの帯・緑の黒板）につづく、同じ緑の黒板 + 木の枠。チョークの「お品書き」→ タブ（歌／ボイス／朗読・ボイスドラマ）→ 選んだ 1 本。
//   各パネルは index.html の #song #voice #drama（トップの黒板・メニューの導線と直接のURLはそのまま）。JS なし：タブは出ず、3 つが縦に並ぶ（それぞれ YouTube へのリンク）。
//   showBoard() → <div id="menu-board"> 全体の HTML
//   showCSS / showJS = CSS とスクリプト（タブ + プレーヤー）を shell({ css, js }) に 1 回だけ
import { sectionData } from '../../shared/showcase.mjs';
import { playerCSS, playerJS } from '../../shared/player.mjs';
import { scopeFragment } from '../../shared/integrate.mjs';
import { deco } from './dom.mjs';
import { heroPiece } from './show-markup.mjs';
import { cssShowLayout } from './show-layout.mjs';
import { cssShowHero } from './css-show-hero.mjs';
import { cssShowTabs, tabJS } from './css-show-tabs.mjs';

export const showCSS = [cssShowLayout, cssShowHero, cssShowTabs, playerCSS].join('\n');
export const showJS = `${playerJS}\n${tabJS}`;

const KEYS = ['song', 'voice', 'drama'];
const ICON = { song: 'caf-chalk-note', voice: 'caf-chalk-heart', drama: 'caf-chalk-book' };

export function showBoard() {
  const data = KEYS.map(sectionData);
  const tabs = data.map((d, i) => `<button class="sh-tab" type="button" role="tab" id="tab-${d.key}" data-tab="${d.key}" aria-selected="${i === 0}" aria-controls="${d.key}" tabindex="${i === 0 ? 0 : -1}">${deco(ICON[d.key], `tab-icon-${d.key}`, { cls: 'sh-ti' })}<span class="tx">${d.label}</span></button>`).join('\n');
  const panels = data.map((d, i) => `<section id="${d.key}" class="ws ws-${d.key} sh-panel${i === 0 ? ' is-on' : ''}" tabindex="-1" aria-label="${d.label}">
<p class="sh-label" aria-hidden="true"><span class="tx">${d.label}</span></p>
${scopeFragment(heroPiece(d.hero, { channel: d.channel }), d.key)}
<p class="sh-end"><a class="sh-back" href="#top">メニューに戻る</a></p>
</section>`).join('\n');
  return `<div class="show" id="menu-board" data-works>
  <svg class="sh-bg" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-gingham)"/></svg>
  <svg class="sh-awn" data-decor data-name="board-awning-band" aria-hidden="true" focusable="false" width="100%" height="30"><rect x="0" y="1.25" width="100%" height="27.5" fill="url(#caf-pat-awning-thin)"/><path d="M0 28.75H3000" stroke="#5a3a2c" stroke-width="2.5"/></svg>
  <h2 class="sr-only">こてつの歌・ボイス・朗読</h2>
  <div class="sh-wrap">
    <div class="sh-board">
      <div class="sh-face">
        <p class="sh-head" aria-hidden="true"><span class="tx">お品書き</span></p>
        <div class="sh-tabs" role="tablist" aria-label="歌・ボイス・朗読">
${tabs}
        </div>
${panels}
      </div>
    </div>
  </div>
</div>`;
}
