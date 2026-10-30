// 共通の骨組み：<html>。トップ（index.html）1 枚。歌・ボイス・朗読は同じページの節（#song #voice #drama）で、ヘッダー・メニュー・フッターは 1 組だけ。
//   shell({ title, main, top, css, js, fonts }) → 完成した HTML 文字列
//     top=true  : トップ。ロゴ→#top、メニュー→ページ内アンカー
//     top=false : ほかのページ用。ロゴ→index.html、メニュー→index.html#…
//     css / js / fonts : 作品の節の追加（CSS と、作品を切り替える JS、書体）
//   CSS トークンと土台 = css-1..4 + 各 section の CSS（baseCSS）、SVG の symbol = cafeDefs / cafeSymbols、kv = kvScript、メニュー JS = menuJS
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

export function shell({ title, main, top = true, css = '', js = '', bodyCls = '', fonts = fontQuery }) {
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<script>document.documentElement.classList.add('js')</script>
${fontsLink(fonts)}
<style>${baseCSS}${css ? '\n' + css : ''}</style></head>
<body${bodyCls ? ` class="${bodyCls}"` : ''}>
${assets}
${header(top ? '#top' : 'index.html')}
<div id="page"><main>
${main}
</main>
${footer()}
</div>
${menu(top)}
<script>${kvScript}</script>
<script>${menuJS}</script>${js ? `\n<script>${js}</script>` : ''}
</body></html>`;
}
export { facts };
