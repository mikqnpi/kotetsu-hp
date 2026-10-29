// 1枚のメニューカード：表（全面のビジュアル＋作品名）と、その下の裏の帯（小さな肉球の印、シリーズ／クレジット、ハッシュタグ、行動のボタン）。
//   mood（sweet / cool / dark）は紙と箔で出す（data-mood → css-show-mood.mjs）。味の名前は書かない。
import { paw } from './_lib.mjs';
import { ext } from './dom.mjs';
import { artFigure, esc } from './show-art.mjs';

// 箔のメダル／封蝋（dark）。色は CSS 変数（--seal / --seal-ink）
const BLOB = 'M0 -28C10 -29 20 -25 25 -15C31 -5 29 8 24 17C18 27 6 30 -4 28C-16 27 -26 20 -28 8C-30 -4 -26 -18 -17 -24C-11 -28 -5 -28 0 -28Z';
export const seal = (mood) => `<svg class="sh-seal" viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">${mood === 'dark'
  ? `<path class="s-bg" d="${BLOB}"/><circle class="s-ring" r="19"/>`
  : `<circle class="s-bg" r="27"/><circle class="s-ring" r="20"/>`}<g class="s-paw">${paw(0, 2, 0.9, 'currentColor', false)}</g></svg>`;

const play = '<svg class="sh-play" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 3L17 10L5 17Z" fill="currentColor"/></svg>';

/** work: works.mjs の1件。opts: { ratio, current, cta, fallback } */
export function card(w, { ratio = 'wide', current = false, cta = 'YouTubeで聴く', fallback = false } = {}) {
  const tags = (w.full || '').match(/#[^\s#]+/g) || [];
  const info = [
    w.credit ? `<p class="sh-credit">${esc(w.credit)}</p>` : '',
    w.series ? `<p class="sh-series">${esc(w.series)}</p>` : '',
    tags.length ? `<ul class="sh-tags">${tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '',
  ].join('');
  return `<article class="sh-card${current ? ' is-cur' : ''}" id="work-${w.id}" data-mood="${w.mood}" data-ratio="${ratio}" tabindex="-1">
  <div class="sh-cover">${artFigure(w, { ratio, fallback })}<h2 class="sh-cap">${esc(w.title)}</h2></div>
  <div class="sh-back">
    ${seal(w.mood)}
    ${info ? `<div class="sh-info">${info}</div>` : ''}
    <a class="sh-go" href="${esc(w.href)}" ${ext}>${play}<span>${cta}</span></a>
  </div>
</article>`;
}

/** 扇形の1枚（作品の一覧）。href はリンクとして動く（JS なしでも #work-<id> に届く） */
export function mini(w, { ratio = 'wide', i = 0, n = 1, current = false } = {}) {
  return `<a class="sh-mini" href="#work-${w.id}" data-work="work-${w.id}" data-mood="${w.mood}" data-ratio="${ratio}" style="--i:${i};--n:${n}"${current ? ' aria-current="true"' : ''}><span class="sh-mt">${esc(w.title)}</span></a>`;
}
