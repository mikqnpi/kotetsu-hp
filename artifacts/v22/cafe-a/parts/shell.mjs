// 共通の骨組み：トップ（index.html）と下層ページ（song.html …）が同じ店の部品を使う。
//   shell({ title, main, current?, css?, js?, bodyClass? })  → 完成した HTML 文字列
//   current なし = トップ。ロゴは #top、メニューは「トップ内は #hash／別ページは *.html」
//   current あり = 下層ページ（'song' など）。ロゴは index.html、メニューの現在地に aria-current
//   CSS トークンと土台 = baseCSS、SVG の symbol = assets、kv = kvScript、メニュー JS = menuJS
//   css / js は下層ページ固有の追加分（baseCSS のあとに置く）
import { facts, kvScript, kvCSS, fontsLink } from '../../shared/kit.mjs';
import { pcFitCSS } from '../../shared/pc-fit.mjs';
import { cafeDefs, cafeSymbols } from './index.mjs';
import { css1 } from './css-1.mjs';
import { css2 } from './css-2.mjs';
import { css3 } from './css-3.mjs';
import { css4 } from './css-4.mjs';
import { cssPage } from './css-page.mjs';
import { cssFit } from './css-fit.mjs';
import { cssShort } from './css-short.mjs';
import { cssStream } from './css-stream.mjs';
import { cssProfile } from './css-profile.mjs';
import { cssWorks } from './css-works.mjs';
import { header, footer, menu } from './footer-menu.mjs';
import { menuJS } from './script.mjs';

// css-4 はレスポンシブの上書きなので、各 section の CSS のあと（kvCSS の前）に置く
export const baseCSS = [css1, css2, css3, cssPage, cssStream, cssProfile, cssWorks, cssFit, css4, cssShort, kvCSS, pcFitCSS].join('\n');
export const assets = `<svg class="assets" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${cafeDefs}</defs>${cafeSymbols}</svg>`;
export const fontQuery = 'family=Kiwi+Maru:wght@500&family=Yomogi&family=Zen+Kaku+Gothic+New:wght@500;700';

//   footerHtml：作品ページはコンパクトなフッター（g-footer.mjs）を渡す。fontsExtra：追加の Google Fonts クエリ
export function shell({ title, main, current = '', css = '', js = '', bodyClass = '', footerHtml = '', fontsExtra = '' }) {
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<script>document.documentElement.classList.add('js')</script>
${fontsLink(fontsExtra ? `${fontQuery}&${fontsExtra}` : fontQuery)}
<style>${baseCSS}${css ? '\n' + css : ''}</style></head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${assets}
${header(current ? 'index.html' : '#top')}
<div id="page"><main>
${main}
</main>
${footerHtml || footer()}
</div>
${menu(current)}
<script>${kvScript}</script>
<script>${menuJS}</script>${js ? `\n<script>${js}</script>` : ''}
</body></html>`;
}
export { facts };
