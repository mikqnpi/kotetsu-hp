// v21 / 05 カフェ「わんこカフェ こてつ」 — node artifacts/v21/cafe/build.mjs
//   → index.html（1ページ完結の LP）+ check.config.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { facts } from '../shared/kit.mjs';
import { shell } from './parts/shell.mjs';
import { hero } from './parts/hero.mjs';
import { activity, profile, works } from './parts/sections.mjs';
import { protect } from './parts/nw.mjs';
import { applyIntro } from './parts/intro.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const main = `${hero()}
${activity()}
${profile()}
${works()}`;

// OP（オープニング）は index.html にだけ差し込む。protect() の後（OP の文字は aria-hidden の装飾）
const html = applyIntro(protect(shell({ title: facts.name, main })));
fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('WROTE index.html', Buffer.byteLength(html), 'bytes');

fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['Kiwi Maru', 'Yomogi', 'Zen Kaku Gothic New'],
  decorMin: { top: 16, activity: 10, profile: 8, works: 4, footer: 5 },
  onepage: true,
  maxHeight: { 1440: 8500, 390: 12500 },
}, null, 2));
