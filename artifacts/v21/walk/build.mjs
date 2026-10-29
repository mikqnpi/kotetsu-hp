// v21 / 06 walk「こてとお散歩」 — node artifacts/v21/walk/build.mjs  →  artifacts/v21/walk/index.html, check.config.json
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {kvScript} from '../shared/kit.mjs';
import {defsSvg} from './parts/index.mjs';
import {css1} from './parts/css-1.mjs';
import {css2} from './parts/css-2.mjs';
import {css3} from './parts/css-3.mjs';
import {css4} from './parts/css-4.mjs';
import {css5} from './parts/css-5.mjs';
import {cssS1} from './parts/css-s1.mjs';
import {cssS2} from './parts/css-s2.mjs';
import {cssS3} from './parts/css-s3.mjs';
import {cssS4} from './parts/css-s4.mjs';
import {cssS5} from './parts/css-s5.mjs';
import {cssS6} from './parts/css-s6.mjs';
import {cssS7} from './parts/css-s7.mjs';
import {headerHtml, heroHtml} from './parts/hero.mjs';
import {sectionsHtml} from './parts/sections.mjs';
import {footerHtml, menuHtml} from './parts/footer-menu.mjs';
import {menuJS, stampJS} from './parts/script.mjs';
import {wrapNw} from './parts/nw.mjs';
import {introHead, introHtml, introCss, introJs} from './parts/intro.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
// Web フォントの CSS は描画をブロックしない（media=print で取得 → 読み込み後に all へ）。OP は同梱の CSS だけで即座に描き始め、フォントは後から swap で差し替わる。
const fontsNonBlocking = (q) => {
  const href = `https://fonts.googleapis.com/css2?${q}&display=swap`;
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${href}" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="${href}" rel="stylesheet"></noscript>`;
};
const FONTS = ['Darumadrop One', 'Kiwi Maru', 'Zen Maru Gothic'];
// css1〜5＝TOP（ヒーロー・各 section の主役・フッター・メニュー）。cssS1〜5＝各 section の続き（旧・下層ページの器）
const css = [css1, css2, css3, css4, css5, cssS1, cssS2, cssS3, cssS4, cssS5, cssS6, cssS7, introCss].join('\n');

const body = `${introHtml}`+`\n<svg class="assets" aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute">${defsSvg}</svg>
${headerHtml}
<div id="page"><main>
${heroHtml}
${sectionsHtml}
</main>
${footerHtml}
</div>
${menuHtml}`;

const html = wrapNw(`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>こてつ｜子犬系VTuber</title>
<script>document.documentElement.classList.add('js')</script>
${introHead}
${fontsNonBlocking('family=Darumadrop+One&family=Kiwi+Maru:wght@500&family=Zen+Maru+Gothic:wght@500;700')}
<style>${css}</style></head>
<body>
${body}
<script>${kvScript}</script>
<script>${menuJS}</script>
<script>${stampJS}</script>
<script>${introJs}</script>
</body></html>`);

fs.writeFileSync(path.join(here, 'index.html'), html);
fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({fonts: FONTS, decorMin: {top: 16, activity: 10, profile: 8, works: 4, footer: 5}, onepage: true, maxHeight: {1440: 8500, 390: 12500}}, null, 2));
console.log('WROTE', path.join(here, 'index.html'), Buffer.byteLength(html), 'bytes');
