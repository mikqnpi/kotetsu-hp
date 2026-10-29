// v22 / A「店内ギャラリー」 — node artifacts/v22/cafe-a/build.mjs
//   → index.html（トップ：v21 のわんこカフェ + OP + 作品の節 #song #voice #drama）／ check.config.json
//   作品の節 = 代表の 1 本（額の中。押すと youtube-nocookie の動画に替わる）+ 残りの YouTube リンク行（shared/showcase.mjs）
//   歌・ボイス・朗読は別ページではなく index.html の中の節。ヘッダー・メニュー・フッター・トークン・symbol は shell() の 1 組だけ。
//   順番：トップ → 配信 → 歌 → ボイス → 朗読・ボイスドラマ → こてつについて → お仕事（メニューの順）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { facts } from '../shared/kit.mjs';
import { assertIntegrated } from '../shared/integrate.mjs';
import { shell } from './parts/shell.mjs';
import { hero } from './parts/hero.mjs';
import { activity, profile, works } from './parts/sections.mjs';
import { protect } from './parts/nw.mjs';
import { applyIntro } from './parts/intro.mjs';
import { KEYS, showcaseSection, showcaseCSS, showcaseJS, showcaseFonts } from './parts/show-pages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const write = (name, html) => {
  fs.writeFileSync(path.join(here, name), html);
  console.log('WROTE', name, Buffer.byteLength(html), 'bytes');
};

const main = `${hero()}
${activity()}
${KEYS.map(showcaseSection).join('\n')}
${profile()}
${works()}`;

// OP（オープニング）は index.html にだけ差し込む。protect() の後（OP の文字は aria-hidden の装飾）
const html = applyIntro(protect(shell({ title: facts.name, main, css: showcaseCSS, js: showcaseJS, fontsExtra: showcaseFonts })));
assertIntegrated(html, 'cafe-a/index.html');
write('index.html', html);

fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['Kiwi Maru', 'Yomogi', 'Zen Kaku Gothic New'],
  decorMin: { top: 16, activity: 10, profile: 8, works: 4, footer: 5 },
  onepage: false,
}, null, 2));
