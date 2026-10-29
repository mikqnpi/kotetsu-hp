// B showcase page builder.
//   barPage({ groups })  →  { main, page }  to pass to shell({ title, main, page })
//   groups = [{ heading: '歌ってみた', ratio: 'tall' | 'wide', works: [works.mjs entries], action?: 'YouTubeで聴く' }, ...]
//   The first work of the first group is the opening piece. Every work gets #work-<id> (works without JS via :target).
import { facts } from '../../shared/kit.mjs';
import { deco } from './dom.mjs';
import { piece, group } from './bar-markup.mjs';
import { moodOf } from './bar-mood.mjs';
import { cssBar1 } from './css-bar-1.mjs';
import { cssBar2 } from './css-bar-2.mjs';
import { cssBar3 } from './css-bar-3.mjs';
import { cssBar4 } from './css-bar-4.mjs';
import { barJS } from './bar-js.mjs';

// 窓の外（3つの景色が溶け合う）と、畳んだ日よけ、黒板「夜の部」
const outside = `<div class="outside" aria-hidden="true">
  <i class="v v-sweet"></i><i class="v v-cool"></i><i class="v v-dark"><i class="rain" data-ambient></i></i>
  <i class="panes"></i>
  <i class="awn-roll"></i>
</div>`;
const nightboard = (text) => `<div class="nightboard"><h1><span class="sr-only">${facts.name}</span><span class="chalk"><span class="tx">${text}</span></span></h1></div>`;
// 黒板の端に静かに置く索引（リンクではない文字だけの並び）
const seriesIndex = (s) => `<aside class="series" aria-label="${s.heading}">
    <h3 class="gh">${s.heading}</h3>
    <ul>${s.items.map((t) => `<li>${t}</li>`).join('')}</ul>
  </aside>`;

/**
 * barPage({ groups, index?, board?, deep? })
 *   index = { heading, items: [text] }  quiet theme index under the counter (e.g. the voice series)
 *   board = text of the chalkboard in the window (default 夜の部)
 *   deep  = true → the serious room: darker window, heavier rain, wine light (drama.html)
 */
export function barPage({ groups, index = null, board = '夜の部', deep = false }) {
  const all = groups.flatMap((g) => g.works.map((w, i) => ({ w, g, i })));
  const pieces = all.map(({ w, g }, k) => piece(w, { ratio: g.ratio, index: k, action: g.action, deep })).join('\n');
  let n = 0;
  const shelves = groups.map((g) => { const html = group(g, n); n += g.works.length; return html; }).join('\n');
  const first = moodOf(all[0].w);
  const main = `<div class="bar${deep ? ' deep' : ''}" data-mood="${first}">
  <div class="bar-top">${outside}${nightboard(board)}</div>
  <section class="reel">
${pieces}
  </section>
  <nav class="counter" aria-label="作品">
${shelves}
  </nav>
  ${index ? seriesIndex(index) : ''}
  <div class="exit"><a class="ribbon onsvg" href="index.html">${deco('caf-ribbon-button', 'ribbon-back', { cls: 'rb-bg' })}<span data-overlap-ok>メニューに戻る</span></a></div>
</div>`;
  return { main, page: { css: [cssBar1, cssBar2, cssBar3, cssBar4].join('\n'), js: barJS, cls: 'night' } };
}
