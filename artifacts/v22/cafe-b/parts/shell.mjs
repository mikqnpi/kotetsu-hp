// 共通の骨組み：index.html（TOP）。歌・ボイス・朗読の作品は TOP の中の節（#song #voice #drama）で、ヘッダー・メニュー・フッターは 1 組だけ。
//   shell({ title, main, css?, js? })  → TOP。css / js は作品の節の追加分（ショーケースの CSS と切り替えの JS）。夜の書体（Shippori Mincho B1）も読み込む
//   共通：トークン・ヘッダー・メニュー・フッター・SVG symbol = baseCSS / header / menu / footer / assets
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
import { cssB } from './css-b.mjs';
import { header, footer, menu } from './footer-menu.mjs';
import { menuJS } from './script.mjs';

// css-4 はレスポンシブの上書きなので、各 section の CSS のあと（kvCSS の前）に置く。cssB（v22 の上書き）は最後。
export const baseCSS = [css1, css2, css3, cssPage, cssStream, cssProfile, cssWorks, cssFit, css4, cssShort, kvCSS, cssB, pcFitCSS].join('\n');
export const assets = `<svg class="assets" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>${cafeDefs}</defs>${cafeSymbols}</svg>`;
// 夜の書体：Shippori Mincho B1（cool / dark の作品名）。作品の節（css あり）のときだけ読み込む。
export const fontQuery = 'family=Kiwi+Maru:wght@500&family=Yomogi&family=Zen+Kaku+Gothic+New:wght@500;700';
export const fontQueryNight = fontQuery + '&family=Shippori+Mincho+B1:wght@700';

export function shell({ title, main, css = '', js = '' }) {
  const ctx = 'top';
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<script>document.documentElement.classList.add('js')</script>
${fontsLink(css ? fontQueryNight : fontQuery)}
<style>${baseCSS}${css ? '\n' + css : ''}</style></head>
<body>
${assets}
${header(ctx)}
<div id="page"><main>
${main}
</main>
${footer()}
</div>
${menu(ctx)}
<script>${kvScript}</script>
<script>${menuJS}</script>${js ? `\n<script>${js}</script>` : ''}
</body></html>`;
}
export { facts };
