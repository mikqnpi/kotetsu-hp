// v21 / 03 doghouse「こてつの犬小屋」 — node artifacts/v21/doghouse/build.mjs
// → index.html (one-page LP: every content block lives in #top / #activity(#stream #song #voice) / #profile / #works) + check.config.json
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {document_} from './parts/shell.mjs';
import {hero} from './parts/hero.mjs';
import {activity, profile, works} from './parts/sections.mjs';
import {introHead, introCSS, introHTML, introJS} from './parts/intro.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const write = (file, html) => { fs.writeFileSync(path.join(here, file), html); console.log('WROTE', file, Buffer.byteLength(html), 'bytes'); };

write('index.html', document_({
  title: 'こてつ｜子犬系VTuber',
  intro: {head: introHead, css: introCSS, html: introHTML, js: introJS},
  main: `<main>
${hero}
${activity}
${profile}
${works}
</main>`,
}));

fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['Yusei Magic', 'Zen Maru Gothic'],
  decorMin: {top: 16, activity: 10, profile: 8, works: 4, footer: 5},
  onepage: true,
  maxHeight: {1440: 8500, 390: 12500},
}, null, 2));
