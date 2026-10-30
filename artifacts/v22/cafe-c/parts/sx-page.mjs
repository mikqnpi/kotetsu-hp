// sx-page: v22 C「ショーウィンドウ」— 作品の節（song / voice / drama）の組み立て。配信欄につづくギンガムの地に、赤白の日除けと木枠のショーウィンドウが 3 つ（歌・ボイス・朗読）。
//   窓の中：ガラスのジャンル札（PC は縦書きで左、モバイルは横書きで上）→ 代表の 1 本（作品名 → クレジットとリンク → 動画 → 再生 → もっと見る）。窓の下は木の張り出し（ウィンドウシル）に手描きのカップなどを置く。
//   sxMain({ key, label, hero, channel }) → 節の中身（<div class="sx" data-page="…">）。build.mjs が scopeFragment() と worksSection() で index.html の #<key> にする
//     hero / channel は shared/showcase.mjs の sectionData()。
//   sxCSS = 全節の共通 CSS
import { playerCSS } from '../../shared/player.mjs';
import { deco } from './dom.mjs';
import { sxGrid } from './sx-grid.mjs';
import { panel } from './sx-hero.mjs';
import { sxHeroCSS } from './sx-hero-css.mjs';

export const sxCSS = [sxGrid, sxHeroCSS, playerCSS].join('\n');

// 窓のシルに置くもの（手描きのカップ・ケーキ・肉球）。左右のはしに 2 つずつ
const SILL = {
  song: [['caf-latte-cup', 'sill-cup', 'l1', 0], ['caf-paw', 'sill-paw', 'r1', 14]],
  voice: [['caf-strawberry-cake', 'sill-cake', 'l1', 0], ['caf-latte-cup', 'sill-cup', 'r1', 0]],
  drama: [['caf-latte-cup', 'sill-cup', 'l1', 0], ['caf-strawberry-cake', 'sill-cake', 'r1', 0]],
};

export function sxMain({ key, label, hero, channel }) {
  const sill = SILL[key].map(([sym, name, pos, rot]) => deco(sym, `${name}-${key}`, { cls: `sx-it ${pos}`, rot })).join('');
  return `<div class="sx" data-page="${key}">
<svg class="sx-bg" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-gingham)"/></svg>
<h1 class="sr-only">こてつの${label}</h1>
<div class="sx-sheet g">
<svg class="sx-awn" data-decor data-name="window-awning-${key}" aria-hidden="true" focusable="false" width="100%" height="78"><defs><pattern id="awn-${key}" width="96" height="76" patternUnits="userSpaceOnUse"><use href="#caf-awning-unit" width="96" height="76"/></pattern></defs><rect y="1" width="100%" height="76" fill="url(#awn-${key})"/></svg>
<div class="sx-window">
<div class="sx-glass">
<p class="sx-label" aria-hidden="true">${label}</p>
${panel(hero, { channel })}
</div>
</div>
<div class="sx-ledge" aria-hidden="true">${sill}</div>
<p class="sx-end"><a class="sx-back" href="#top">メニューに戻る</a></p>
</div>
</div>`;
}
