// v21 / 01 ロマンティック「サテンとレースの手紙」 — node artifacts/v21/romantic/build.mjs  →  index.html（1ページ完結のLP）
// The hero/section hero objects live here; shared shell/CSS/art are in parts/*, each section's letter in sections/*.mjs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {facts, entries, videoTags, kvSlot} from '../shared/kit.mjs';
import {pages} from '../shared/content.mjs';
import {C, ext, CW, CH, heartTag, kurumi, E, xIcon, nw, sewn} from './parts/art.mjs';
import {topCSS} from './parts/top-css.mjs';
import {sectionsCSS} from './parts/sections-css.mjs';
import {tightCSS} from './parts/tight-css.mjs';
import {satinJS} from './parts/top-js.mjs';
import {document_, FONTS} from './parts/shell.mjs';
import {sheet} from './parts/page-parts.mjs';
import {withIntro} from './parts/intro.mjs';
import * as stream from './sections/stream.mjs';
import * as song from './sections/song.mjs';
import * as voice from './sections/voice.mjs';
import * as profile from './sections/profile.mjs';
import * as works from './sections/works.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

const entryLinks = entries.map(e => `<a class="entry" data-entry="${e.key}" href="#${e.hash}">${kurumi(e.key)}<span data-entry-label>${e.label}</span></a>`).join('');

// keep the second catch line from breaking inside a word on phones: split after 「まで」 (same text as facts.catch2)
const cut = facts.catch2.indexOf('まで') + 2;
const catch2Split = cut > 1 ? `<span class="nb">${facts.catch2.slice(0, cut)}</span><span class="nb">${facts.catch2.slice(cut)}</span>` : facts.catch2;
const cameoSlot = kvSlot({mode: 'duotone', crop: '70 -15 360 465', opts: {dark: '#4a1424', light: '#fbefe6', bg: '#e3bcb8'}, cls: 'portrait'});

const main = `
<main id="main">
<section id="top" class="hero" aria-labelledby="hero-name">
  <div class="hero-copy">
    <h1 id="hero-name" class="name"><span class="name-ja" data-overlap-ok>${facts.name}</span><span class="sign" aria-hidden="true" data-decor data-overlap-ok><span class="sign-in">${facts.roman}</span></span></h1>
    <p class="catch">${facts.catch}<br>${catch2Split}</p>
    <p class="actions"><a class="cta" href="${facts.x}" ${ext}>${xIcon()}<span>Xでフォローする</span></a><a class="lnk lnk-u" href="${facts.links}" ${ext}>リンク集</a></p>
  </div>
  <div class="stage">
    <div class="satin" aria-hidden="true" data-decor><canvas class="satin-gl"></canvas></div>
    <div class="cameo">
      <div class="lace"></div>
      ${cameoSlot}
      <svg class="stitch" viewBox="0 0 ${CW} ${CH}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><ellipse cx="${CW / 2}" cy="${CH / 2}" rx="${CW / 2 - 32}" ry="${CH / 2 - 32}" fill="none" stroke="${C.wine}" stroke-width="1.4" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
      ${heartTag({cls: 'cameo-tag'})}
    </div>
  </div>
  <nav class="entries" aria-label="こてつ">${entryLinks}</nav>
</section>

<section id="activity" class="activity">
  <div id="stream" class="act-sec as-stream" tabindex="-1">
    ${stream.marginHtml}
    <div class="wrap">
      <article class="card c-stream">
        <div class="card-in">
          <div class="photo ph-wide">${kvSlot({mode: 'duotone', crop: '-470 0 1000 562', opts: {dark: '#4a1424', light: '#fbefe6', bg: '#f6e6de'}})}</div>
          <div class="card-text">
            <div class="card-head"><h3>${E.stream.label}</h3>${sewn(E.stream.tag, 'sewn-b')}</div>
            ${stream.greetingHtml}
            <ul class="tags">${videoTags.map(t => `<li>${sewn(t)}</li>`).join('')}</ul>
          </div>
        </div>
      </article>
      ${sheet({blocks: stream.blocks})}
    </div>
  </div>
  <div id="song" class="act-sec as-song" tabindex="-1">
    ${song.marginHtml}
    <div class="wrap">
      <article class="card c-song">
        <div class="card-in">
          <div class="photo ph-tall">${kvSlot({mode: 'duotone', crop: '150 0 200 356', opts: {dark: '#4a1424', light: '#fbefe6', bg: '#ecd2cc'}})}</div>
          <div class="card-text">
            <div class="card-head"><h3>${E.song.label}</h3>${sewn(E.song.tag, 'sewn-b')}</div>
          </div>
        </div>
      </article>
      ${sheet({blocks: song.blocks})}
    </div>
  </div>
  <div id="voice" class="act-sec as-voice" tabindex="-1">
    ${voice.marginHtml}
    <div class="wrap">
      <article class="card c-voice">
        <div class="card-in">
          <div class="card-head"><h3>${E.voice.label}</h3>${sewn(E.voice.tag, 'sewn-b')}</div>
          <p class="quote">甘々で、可愛くて、<br>日常に寄り添う。</p>
        </div>
      </article>
      ${sheet({blocks: voice.blocks})}
    </div>
  </div>
</section>

<section id="profile" class="profile" tabindex="-1" aria-labelledby="profile-h">
  <div class="wrap prof-grid">
    <div class="prof-satin" aria-hidden="true" data-decor><span class="prof-seam"></span>${heartTag({cls: 'big-tag'})}</div>
    <div class="prof-body">
      <h2 id="profile-h" class="sh">こてつについて</h2>
      ${profile.rowsHtml}
    </div>
  </div>
  <div class="wrap prof-sheet">${sheet({blocks: profile.blocks})}</div>
  ${profile.marginHtml}
</section>

<section id="works" class="works" tabindex="-1" aria-labelledby="works-h">
  <div class="wrap works-in">
    <h2 id="works-h" class="sh sh-s">${pages.works.label}</h2>
  </div>
  <div class="wrap works-sheet">${sheet({blocks: works.blocks})}</div>
  ${works.marginHtml}
</section>
</main>`;

// ---------------------------------------------------------------- write the one page
const css = topCSS + sectionsCSS + stream.css + song.css + voice.css + profile.css + works.css + tightCSS;
const html = document_({
  title: 'こてつ｜子犬系VTuber', css, scripts: `<script>${satinJS}</script>\n`,
  bodyMain: main, skip: '#activity',
});
fs.writeFileSync(path.join(here, 'index.html'), withIntro(html)); // opening animation (OP): index.html only
fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({fonts: FONTS, onepage: true, maxHeight: {'1440': 8500, '390': 12500}}, null, 2));
console.log('WROTE index.html', Buffer.byteLength(html), 'bytes');
