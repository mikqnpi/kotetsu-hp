// #activity（#stream）／#profile（こてつについて）／#works（お仕事）
import { facts, entries, crops, kvSlot } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';
import { streamSub } from './page-stream.mjs';
import { profileExtra } from './page-profile.mjs';
import { worksExtra, worksLead } from './page-works.mjs';
import { pages } from '../../shared/content.mjs';

const E = (k) => entries.find((e) => e.key === k);
const nw1 = (s) => `<span class="nw">${s}</span>`;
const heading = (txt) => `<h2 class="hd">${deco('caf-paw', 'title-paw-l', { cls: 'hdp', rot: -14 })}<span class="hdt">${txt}</span>${deco('caf-paw', 'title-paw-r', { cls: 'hdp', rot: 14 })}</h2>`;

// ---------------------------------------------------------------- #activity
// #stream の頭は zoneHead（日よけの帯＋木の看板）。歌・ボイス・朗読は作品の節（#song #voice #drama、shared/integrate.mjs）で、ここには案内を重ねない。
export function activity() {
  return `<section id="activity">
  <svg class="bgl" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-gingham)"/></svg>
  <div id="stream" class="zone zone-stream" tabindex="-1">
${streamSub()}
  </div>
</section>`;
}

// ---------------------------------------------------------------- #profile
// プロフィールの表は1つだけ（content.mjs の行。なまえは h1 と同じなので出さない）
const rowVal = {
  'しゅるい': (v) => v.replace('仔犬系VTuber', nw1('仔犬系VTuber')).replace('（わんこVTuber）', nw1('（わんこVTuber）')),
  'たんじょうび': nw1,
  'すきなもの': (v) => v.split('、').map((s) => (s.length > 4 ? nw1(s) : s)).join('、'),
  'ママ＆パパ': () => `<a class="lk" href="${facts.illustratorX}" ${ext}>${facts.illustrator}</a>`,
};
const rowsP = [];
for (const [k, v] of pages.profile.rows) {
  if (k === 'なまえ' || k === 'ファンマーク') continue;
  rowsP.push([k, k === 'ファンネーム' ? `${nw1(v)} ${facts.fanMark}` : (rowVal[k] || ((x) => x))(v)]);
}

export function profile() {
  return `<section id="profile">
  <svg class="wain" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="104"><rect width="100%" height="104" fill="url(#caf-pat-gingham)"/><path d="M0 1.25H4000" stroke="#5a3a2c" stroke-width="2.5"/></svg>
  ${deco('caf-lamp', 'wall-lamp-1', { cls: 'pf-lamp l1', rot: 2 })}
  ${deco('caf-lamp', 'wall-lamp-2', { cls: 'pf-lamp l2', rot: -2 })}
  ${heading(pages.profile.title)}
  <div class="wall">
    <div class="fr-col">
      <div class="frame">
        ${deco('caf-frame-wood', 'wood-frame', { cls: 'fr-bg' })}
        <div class="fr-slot">${kvSlot({ mode: 'sticker', crop: crops.bust, opts: { border: 9, pad: 0.9 }, label: 'こてつ' })}</div>
      </div>
      <div class="brass onsvg">${deco('caf-brass-plate', 'brass-plate', { cls: 'br-bg' })}<span data-overlap-ok>${facts.name}</span></div>
    </div>
    <div class="card">
      ${deco('caf-staff-card', 'staff-card', { cls: 'cd-bg', none: true })}
      ${deco('caf-washi-tape', 'washi-tape', { cls: 'cd-washi', rot: -10 })}
      ${deco('caf-cup-ring', 'cup-ring', { cls: 'cd-ring', rot: 12 })}
      <div class="cd-in onsvg" data-overlap-ok>
        <dl class="cd-rows">${rowsP.map(([k, v]) => `<div class="cd-r"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </div>
    </div>
  </div>
${profileExtra()}
  ${deco('caf-shelf', 'wall-shelf', { cls: 'pf-shelf' })}
  ${deco('caf-plant', 'potted-plant', { cls: 'pf-plant' })}
  <div class="prow">
    ${deco('caf-paw', 'paw-a', { rot: -12 })}${deco('caf-bone', 'bone-a', { rot: 8 })}${deco('caf-strawberry', 'strawberry-c', { rot: -6 })}${deco('caf-coffee-bean', 'bean-d', { rot: 30 })}${deco('caf-paw', 'paw-b', { rot: 16 })}
  </div>
</section>`;
}

// ---------------------------------------------------------------- #works
export function works() {
  return `<section id="works">
  ${heading(pages.works.title)}
  <div class="resv">
    ${worksLead ? `<div class="ticket">
      ${deco('caf-reservation-ticket', 'reservation-ticket', { cls: 'tk-bg', none: true })}
      <div class="tk-in onsvg" data-overlap-ok>
        <p class="tk-p">${worksLead.replace('XのDM', '<span class="nw">XのDM</span>')}</p>
      </div>
    </div>` : ''}
    <div class="bellbox">
      ${deco('caf-coaster', 'bell-coaster', { cls: 'bl-co' })}
      ${deco('caf-bell', 'service-bell', { cls: 'bl-bell', rot: -4 })}
      ${deco('caf-paw', 'paw-w', { cls: 'bl-paw', rot: 14 })}
      ${deco('caf-bone', 'bone-w', { cls: 'bl-bone', rot: -10 })}
      ${deco('caf-strawberry', 'strawberry-w', { cls: 'bl-st', rot: 10 })}
    </div>
  </div>
${worksExtra()}
</section>`;
}
