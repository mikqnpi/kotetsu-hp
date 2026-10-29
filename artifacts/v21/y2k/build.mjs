// v21 / 02 Y2K「プリクラとデコ」 — node artifacts/v21/y2k/build.mjs  →  index.html (one-page LP; no inner pages)
// Shell (header / menu / footer / CSS base / defs / scripts) lives in parts/shell*.mjs; the stream/song/voice/profile/works
// blocks that fill the TOP sections live in parts/pg-<key>.mjs (+ pg-css-<key>.mjs, pg-parts.mjs, pg-css-base.mjs).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {crops, kvSlot, videoTags} from '../shared/kit.mjs';
import {docHTML, headerHTML, skipLink, menuHTML, footerHTML, wordmark, stk, ext, facts, entries, catch2} from './parts/shell.mjs';
import {sealA, xIcon} from './parts/shell-parts.mjs';
import {INK} from './parts/shell-defs.mjs';
import {dc} from './parts/page-helpers.mjs';
import {heroBg, snsRow, sheetStamps, sheetCorners, logoBand, cellPens} from './parts/page-hero.mjs';
import {phone, strapsHTML} from './parts/page-phone.mjs';
import {act, prof, stickerAlbum, works as worksDeco} from './parts/page-sections.mjs';
import {topCSS} from './parts/top-css.mjs';
import {holoJS} from './parts/top-js.mjs';
import {PAGES} from './parts/shell.mjs';
import {blocksCSS} from './parts/pg-css-base.mjs';
import {streamPart} from './parts/pg-stream.mjs';
import {streamCSS} from './parts/pg-css-stream.mjs';
import {songPart} from './parts/pg-song.mjs';
import {songCSS} from './parts/pg-css-song.mjs';
import {voicePart} from './parts/pg-voice.mjs';
import {voiceCSS} from './parts/pg-css-voice.mjs';
import {profilePart} from './parts/pg-profile.mjs';
import {profileCSS} from './parts/pg-css-profile.mjs';
import {worksPart} from './parts/pg-works.mjs';
import {worksCSS} from './parts/pg-css-works.mjs';
import {onepageCSS} from './parts/onepage-css.mjs';
import {lenCSS} from './parts/len-css.mjs';
import {introHead, introHTML, introCSS, introJS} from './parts/intro.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- prikura sheet
const heartFrame = 'M125 232C28 160 38 90 90 84C112 82 125 98 125 108C125 98 138 82 160 84C212 90 222 160 125 232Z';
function frame(kind, corner) {
  const rect = '<rect x="9" y="9" width="232" height="292" rx="14"/>';
  const shape = kind === 'heart' ? `<path d="${heartFrame}"/>` : rect;
  const dots = `<g fill="none" stroke-linecap="round" stroke-dasharray="0.1 8">${kind === 'heart' ? `<g transform="translate(0 -4)"><g stroke="#ff4fa3" stroke-width="6.4">${shape}</g><g stroke="#fff" stroke-width="3.2">${shape}</g></g>` : `<g stroke="#ff4fa3" stroke-width="6.4">${shape}</g><g stroke="#fff" stroke-width="3.2">${shape}</g>`}</g>`;
  const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -12C1 -4 4 -1 12 0C4 1 1 4 0 12C-1 4 -4 1 -12 0C-4 -1 -1 -4 0 -12Z" fill="#fff" stroke="#ff4fa3" stroke-width="1.6" stroke-linejoin="round"/>`;
  const heart = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 -1 -11 -12 -5 -12C-2 -12 0 -9 0 -8C0 -9 2 -12 5 -12C11 -12 14 -1 0 9Z" fill="#ff4fa3" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>`;
  const deco = corner === 'tl' ? star(28, 30, 1.15) + star(222, 282, .7) + heart(220, 30, .9)
    : corner === 'tr' ? star(222, 30, 1.15) + star(28, 282, .7) + heart(30, 30, .9)
    : corner === 'bl' ? star(28, 282, 1.15) + star(222, 30, .7) + heart(222, 280, .9)
    : star(222, 282, 1.15) + star(28, 30, .7) + heart(30, 282, .9);
  return `<svg class="frame" viewBox="0 0 250 310" aria-hidden="true" focusable="false">${dots}${deco}</svg>`;
}
// cell 3 sits under the phone (left) -> its doodle goes right; cell 4 keeps the date stamp at the bottom right -> doodle goes left
const cellDefs = [
  {crop: crops.head, text: 'こてつ', kind: 'rect', corner: 'tl', bg: '#ffe6f1', tint: '#ffc4dd', pos: 'left:7%;bottom:6%', r: '-6deg'},
  {crop: crops.waist, text: 'おはよ〜', kind: 'heart', corner: 'tr', bg: '#e6f4ff', tint: '#bfe6ff', pos: 'right:6%;bottom:7%', r: '4deg'},
  {crop: crops.bust, text: 'わんとも♡', kind: 'rect', corner: 'bl', bg: '#efe6ff', tint: '#d9c9ff', pos: 'right:6%;bottom:6%', r: '3deg'},
  {crop: crops.patch, text: 'おやすみ', kind: 'heart', corner: 'br', bg: '#ffd0e6', tint: '#cbb8ff', lift: .74, bloom: .3, pos: 'left:6%;bottom:6%', r: '-4deg'},
];
const dateStamp = '<span class="datestamp" aria-hidden="true" data-decor data-name="date-stamp-9-14">9.14</span>';
const cells = cellDefs.map((c, n) => `<div class="cell${c.crop === crops.patch ? ' cell-patch' : ''}">${kvSlot({mode: 'digicam', crop: c.crop, opts: {bg: c.bg, tint: c.tint, lift: c.lift ?? .16, bloom: c.bloom ?? .2, pixel: 1.25}})}${frame(c.kind, c.corner)}${cellPens(n)}<span class="doodle" aria-hidden="true" data-decor data-name="doodle-${n + 1}" data-overlap-ok style="${c.pos};--r:${c.r}">${c.text}</span>${n === 3 ? dateStamp : ''}</div>`).join('');

// ---------------------------------------------------------------- activity / profile data
const E = Object.fromEntries(entries.map(e => [e.key, e]));

// the table rows come straight from shared/content.mjs (the hashtags, 年表, X handle, illustrator link live once, in their own blocks)
const profileRows = PAGES.profile.rows.map(([k, v]) => `<div class="row"><dt><span>${k}</span></dt><dd>${v}</dd></div>`).join('');

// ---------------------------------------------------------------- activity headers: the TOP's three summary containers
// (配信 card / 歌 card / ボイス bubble) now head #stream / #song / #voice and carry the section's lead sentence once.
const headStream = `<article class="card card-stream hd">
  ${act.stream}
  <div class="photo">${kvSlot({mode: 'digicam', crop: '-447 0 996 560', opts: {bg: '#e6f4ff', tint: '#bfe6ff', lift: .14, bloom: .16, pixel: 1.6}})}${stk('s-heart', 'corner c-tl')}${stk('s-star', 'corner c-br')}</div>
  <div class="card-body">
    <div class="card-head"><h3>${E.stream.label}</h3></div>
    ${PAGES.stream.lead ? `<p class="hd-lead">${PAGES.stream.lead}</p>` : ''}
  </div>
</article>`;
const headSong = `<article class="card card-song hd">
  ${act.song}
  <div class="photo photo-tall">${kvSlot({mode: 'digicam', crop: crops.bust, opts: {bg: '#efe6ff', tint: '#d9c9ff', lift: .14, bloom: .2, pixel: 1.6}})}${stk('s-gem', 'corner c-tl')}${act.songPhoto}</div>
  <div class="card-body">
    <div class="card-head"><h3>${E.song.label}</h3></div>
    ${PAGES.song.lead ? `<p class="hd-lead">${PAGES.song.lead}</p>` : ''}
  </div>
</article>`;
const headVoice = `<article class="bubble hd">
  ${act.voice}
  <div class="bubble-in">
    <div class="card-head"><h3>${E.voice.label}</h3></div>
    ${PAGES.voice.lead ? `<p class="quote">${PAGES.voice.lead.split(/(?<=、)/).map(s => `<span class="nw">${s}</span>`).join('')}</p>` : ''}
  </div>
</article>`;

// ---------------------------------------------------------------- TOP page
const body = `
${introHTML}
${skipLink()}
${headerHTML()}
<div id="page"><main>
<section id="top" class="hero" aria-label="トップ">
  <canvas class="holo" aria-hidden="true" data-decor data-name="holo-glow"></canvas>
  ${heroBg()}
  <div class="hero-inner">
    <div class="hero-copy">
      <h1 class="logo">${wordmark('hero')}</h1>
      <p class="catch">${facts.catch}<br>${catch2}</p>
      ${snsRow()}
      <p class="actions"><a class="pill" href="${facts.x}" ${ext}><span class="pill-in">${xIcon}<span>Xでフォローする</span></span></a><a class="lnk lnk-u" href="${facts.links}" ${ext}>リンク集</a></p>
    </div>
    <div class="hero-sheet" style="--rot:3deg">
      <div class="sheet">${logoBand()}${sheetCorners()}<div class="cells">${cells}</div>${sheetStamps()}</div>
      <div class="phone-rig">${phone({subject: facts.morning, body: 'きょうも<br>ゆるふぁい♡'})}${strapsHTML()}</div>
    </div>
    <nav class="seals">${entries.map(e => sealA(e, {entry: true})).join('')}</nav>
  </div>
</section>

<section id="activity" class="activity rv">
  <div id="stream" class="sub sub-stream" tabindex="-1"><div class="wrap">${streamPart(headStream)}</div></div>
  <div id="song" class="sub sub-song" tabindex="-1"><div class="wrap">${songPart(headSong)}</div></div>
  <div id="voice" class="sub sub-voice" tabindex="-1"><div class="wrap">${voicePart(headVoice)}</div></div>
</section>

<section id="profile" class="profile rv" tabindex="-1" aria-labelledby="profile-h">
  <div class="wrap profile-grid">
    <div class="profile-side">
      <h2 id="profile-h" class="sh"><span>${E.profile.label}</span></h2>
      <div class="idphoto">${kvSlot({mode: 'digicam', crop: crops.head, opts: {bg: '#fff6c6', tint: '#ffe9a0', lift: .15, bloom: .18, pixel: 1.6}})}${stk('s-star', 'corner c-tr')}</div>
    </div>
    <div class="profcard">
      ${prof.laceTop}${prof.laceBottom}${prof.corners}
      <span class="holes" aria-hidden="true" data-decor data-name="binder-holes"></span>
      <dl>${profileRows}</dl>
    </div>
    ${stickerAlbum()}
  </div>
  <div class="wrap pf-flow">${profilePart()}</div>
</section>

<section id="works" class="works rv" tabindex="-1" aria-labelledby="works-h">
  <div class="wrap works-in">
    <div class="works-card">
      ${stk('s-heart', 'corner c-tl')}${worksDeco}
      <h2 id="works-h" class="sh"><span>お仕事</span></h2>
      ${PAGES.works.lead ? `<p class="works-t">${PAGES.works.lead}</p>` : ''}
    </div>
  </div>
  <div class="wrap wk-flow">${worksPart()}</div>
</section>
</main>
${footerHTML()}
</div>

${menuHTML()}`;

const html = docHTML({title: 'こてつ｜子犬系VTuber', body, css: [topCSS, blocksCSS, streamCSS, songCSS, voiceCSS, profileCSS, worksCSS, onepageCSS, lenCSS, introCSS].join('\n'), scripts: [introJS, holoJS], head: introHead});
fs.writeFileSync(path.join(here, 'index.html'), html);
fs.writeFileSync(path.join(here, 'check.config.json'), JSON.stringify({fonts: ['Mochiy Pop One', 'Hachi Maru Pop', 'M PLUS Rounded 1c'], decorMin: {top: 18, activity: 10, profile: 8, works: 4, footer: 5}, onepage: true, maxHeight: {1440: 8500, 390: 12500}}, null, 2));
console.log('WROTE', path.join(here, 'index.html'), Buffer.byteLength(html), 'bytes');
