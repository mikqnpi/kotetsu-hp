// sx-page: v22 C「ショーウィンドウ」— 歌・ボイス・朗読の 3 枚のカードを、赤白の日除けと木枠の 1 つの窓の中に横一列に並べる（スクロールスナップ）。配信欄につづくギンガムの地。
//   sxMain({ key, label, hero, channel }) → 1 枚のカードの中身（.cw-in：ジャンル札 → 代表の 1 本（作品名 → クレジットと直接リンク → 動画 → 再生 → もっと見る）→ メニューに戻る）。
//     build.mjs が scopeFragment() と worksSection() で index.html の #<key> のカードにする。hero / channel は shared/showcase.mjs の sectionData()。
//   sxShow([{ key, short, html }]) → 窓ぜんたい（日除け・上段の矢印と番号 #song #voice #drama・カードの列・窓シルの置き物）。html は worksSection() の出力。
//   sxCSS = 窓・カード・共通の CSS。動きは sx-js.mjs（前後の移動・隣のカードの端を押したとき・履歴・再生中の 1 本の停止）。
import { playerCSS } from '../../shared/player.mjs';
import { deco } from './dom.mjs';
import { sxGrid } from './sx-grid.mjs';
import { panel } from './sx-hero.mjs';
import { sxHeroCSS } from './sx-hero-css.mjs';

export const sxCSS = [sxGrid, sxHeroCSS, playerCSS].join('\n');

// 窓シルに置くもの（手描きのカップ・ケーキ・肉球）
const SILL = [['caf-latte-cup', 'sill-cup', 'l1', 0], ['caf-strawberry-cake', 'sill-cake', 'r1', 0], ['caf-paw', 'sill-paw', 'r2', 14]];

const chevron = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function sxMain({ key, label, hero, channel }) {
  return `<div class="cw-in" data-page="${key}">
<h1 class="sr-only">こてつの${label}</h1>
<p class="sx-label" aria-hidden="true">${label}</p>
${panel(hero, { channel })}
<p class="sx-end"><a class="sx-back" href="#top">メニューに戻る</a></p>
</div>`;
}

export function sxShow(cards) {
  const sill = SILL.map(([sym, name, pos, rot]) => deco(sym, name, { cls: `sx-it ${pos}`, rot })).join('');
  const nums = cards.map((c, i) => `<a class="cw-num" href="#${c.key}" aria-label="${i + 1} ${c.short}"><span>${i + 1}</span> <span class="cw-nm">${c.short}</span></a>`).join('\n');
  return `<div class="sx" data-cw>
<svg class="sx-bg" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-gingham)"/></svg>
<div class="sx-sheet">
<svg class="sx-awn" data-decor data-name="window-awning" aria-hidden="true" focusable="false" width="100%" height="78"><defs><pattern id="awn-show" width="96" height="76" patternUnits="userSpaceOnUse"><use href="#caf-awning-unit" width="96" height="76"/></pattern></defs><rect y="1" width="100%" height="76" fill="url(#awn-show)"/></svg>
<div class="sx-window">
<div class="sx-glass">
<h2 class="sr-only">こてつの歌・ボイス・朗読</h2>
<div class="cw-bar">
<button class="cw-btn" type="button" data-dir="-1" aria-label="前のジャンル">${chevron('M12.5 3.5 6 10l6.5 6.5')}</button>
<nav class="cw-nums" aria-label="歌・ボイス・朗読の番号">
${nums}
</nav>
<button class="cw-btn" type="button" data-dir="1" aria-label="次のジャンル">${chevron('M7.5 3.5 14 10l-6.5 6.5')}</button>
</div>
<p class="sr-only" role="status" data-cw-live></p>
<div class="cw-track" tabindex="0" role="region" aria-label="歌・ボイス・朗読">
${cards.map((c) => c.html).join('\n')}
</div>
</div>
</div>
<div class="sx-ledge" aria-hidden="true">${sill}</div>
</div>
</div>`;
}
