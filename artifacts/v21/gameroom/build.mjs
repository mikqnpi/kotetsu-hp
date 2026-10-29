// v21 / 04 gameroom「犬小屋ゲーム部屋」 — node artifacts/v21/gameroom/build.mjs  ->  index.html (one-page LP) + check.config.json
// Shell (header / menu / footer / CSS / symbols / scripts) lives in parts/shell*.mjs; the content blocks of
// stream / song / voice / profile / works are parts/page-*.mjs and are placed inside the TOP sections by parts/sections*.mjs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {docHtml, baseCss} from './parts/shell.mjs';
import {siteHeader} from './parts/shell-base.mjs';
import {menuFor} from './parts/footer-menu.mjs';
import {hero} from './parts/hero.mjs';
import {activity, profile, works} from './parts/sections.mjs';
import {stageJS, typeJS, menuJS} from './parts/script.mjs';
import {introHtml, introHead, introCss, introJs, deferFonts} from './parts/intro.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const html = deferFonts(docHtml({
  title: 'こてつ｜仔犬系VTuber',
  css: baseCss + '\n' + introCss,
  headScript: introHead,
  intro: introHtml,
  header: siteHeader({home: '#top', skip: '#activity'}),
  main: `<main>
${hero}
${activity}
${profile}
${works}
</main>`,
  menu: menuFor('top', '#top'),
  scripts: [stageJS, typeJS, menuJS, introJs],
}));

fs.writeFileSync(path.join(here, 'index.html'), html);
console.log('WROTE index.html', Buffer.byteLength(html), 'bytes');
fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({
  fonts: ['DotGothic16', 'M PLUS 1p'],
  decorMin: {top: 18, activity: 10, profile: 8, works: 4, footer: 5},
  onepage: true,
  maxHeight: {1440: 8500, 390: 12500},
}, null, 2));
