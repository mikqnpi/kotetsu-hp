// v22 C「季節の特別メニュー」 — node artifacts/v22/cafe-c/build.mjs
//   → index.html（v21 カフェのトップ。OP つき。歌・ボイス・朗読はメニューカードの節 #song #voice #drama）+ check.config.json
//   作品は別ページではなく index.html の中の節。ヘッダー・メニュー・フッターは 1 組だけ。
//   順番：トップ → 配信 → 歌 → ボイス → 朗読・ボイスドラマ → こてつについて → お仕事（メニューの順）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { facts } from '../shared/kit.mjs';
import { keyVisualCSS } from '../shared/keyvisual.mjs';
import { scopeFragment, worksSection, worksCSS, assertIntegrated } from '../shared/integrate.mjs';
import { shell } from './parts/shell.mjs';
import { hero } from './parts/hero.mjs';
import { activity, profile, works } from './parts/sections.mjs';
import { protect } from './parts/nw.mjs';
import { applyIntro } from './parts/intro.mjs';
import { showPages } from './parts/show-pages.mjs';
import { sxCSS, sxFontQuery, titleFitCSS, lean } from './parts/sx-page.mjs';
import { playerJS } from '../shared/player.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const write = (file, html) => { fs.writeFileSync(path.join(here, file), html); console.log('WROTE', file, Buffer.byteLength(html), 'bytes'); };

// ---- 作品の節（OP なし）：代表の 1 本（見開きの左ページ。押すと youtube-nocookie の動画）+ 残りの YouTube リンク行を #<key> に入れる。作品名の大きさの規則は全節の本文から 1 回で作る
const mains = showPages.map((pg) => scopeFragment(lean(pg.main()), pg.key));
const sections = showPages.map((pg, i) => worksSection(pg.key, pg.label, mains[i]));
const css = [keyVisualCSS, sxCSS, titleFitCSS(mains.join('\n')), ...showPages.map((pg) => pg.css || ''), worksCSS].join('\n');

// ---- TOP（OP つき）。OP（オープニング）は index.html にだけ差し込む。protect() の後（OP の文字は aria-hidden の装飾）
const main = `${hero()}
${activity()}
${sections.join('\n')}
${profile()}
${works()}`;
const html = applyIntro(protect(shell({ title: facts.name, main, css, js: playerJS, fonts: sxFontQuery })));
assertIntegrated(html, 'cafe-c/index.html');
write('index.html', html);

fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['Kiwi Maru', 'Yomogi', 'Zen Kaku Gothic New'],
  decorMin: { top: 16, activity: 10, profile: 8, works: 4, footer: 5 },
  onepage: false,
}, null, 2));
