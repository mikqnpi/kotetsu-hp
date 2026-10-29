// v22 / B「夜のカフェバー」 — node artifacts/v22/cafe-b/build.mjs
//   → index.html（TOP：昼のカフェ。OP つき。歌・ボイス・朗読は夜の店の節 #song #voice #drama）+ check.config.json
//   作品は別ページではなく TOP の中の節。ヘッダー・メニュー・フッターは昼のカフェの 1 組だけ。
//   順番：トップ → 配信 → 歌 → ボイス → 朗読・ボイスドラマ → こてつについて → お仕事（メニューの順）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { facts } from '../shared/kit.mjs';
import { scopeFragment, worksSection, worksCSS, assertIntegrated } from '../shared/integrate.mjs';
import { shell } from './parts/shell.mjs';
import { hero } from './parts/hero.mjs';
import { activity, profile, works } from './parts/sections.mjs';
import { protect } from './parts/nw.mjs';
import { applyIntro } from './parts/intro.mjs';
import { showSection, showCSS, showJS } from './parts/show-page.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const write = (name, html) => { fs.writeFileSync(path.join(here, name), html); console.log('WROTE', name, Buffer.byteLength(html), 'bytes'); };

// 作品の節（OP なし）。代表の 1 本（押すと youtube-nocookie の動画）+ 残りの YouTube リンク行（shared/showcase.mjs）
const sections = ['song', 'voice', 'drama'].map((k) => { const s = showSection(k); return worksSection(k, s.label, scopeFragment(s.html, k)); });

// TOP — OP（オープニング）は index.html にだけ差し込む。protect() の後（OP の文字は aria-hidden の装飾）
const main = `${hero()}
${activity()}
${sections.join('\n')}
${profile()}
${works()}`;
const html = applyIntro(protect(shell({ title: facts.name, main, css: `${showCSS}\n${worksCSS}`, js: showJS })));
assertIntegrated(html, 'cafe-b/index.html');
write('index.html', html);

fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['Kiwi Maru', 'Yomogi', 'Zen Kaku Gothic New'],
  decorMin: { top: 16, activity: 10, profile: 8, works: 4, footer: 5 },
  onepage: false,
}, null, 2));
