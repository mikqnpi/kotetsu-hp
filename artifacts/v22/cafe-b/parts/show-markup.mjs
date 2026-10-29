// Markup of the showcase sections (B): the hero piece (one work per section). The other works are YouTube link rows (shared/player.mjs moreRows).
//   work = shared/showcase.mjs sectionData().hero  { id, href, title, sub, mood, ratio: '9:16' | '16:9', action, cover }
import { titleHTML, titleStep } from '../../shared/keyvisual.mjs';
import { playFrame, thumbArt } from '../../shared/player.mjs';
import { moodOf } from './bar-mood.mjs';
import { ext } from './dom.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The hero piece: the bar's screen (the real YouTube thumbnail, whole, no text on it; tap to play in place) and, on its own ground beside / under it,
 * the title, the credit and the direct YouTube link (so it stays visible while the video plays).
 *   wide (16:9) → the screen on cols 1–12, the text under it.   tall (9:16, oar2) → the portrait screen on cols 9–12, the text on cols 1–8.
 */
export function heroPiece(w) {
  const mood = moodOf(w), tall = w.ratio === '9:16';
  return `<article id="work-${w.id}" class="sh-piece" data-piece data-mood="${mood}" data-ratio="${tall ? 'tall' : 'wide'}">
  <div class="g sh-stage">
    <div class="sh-screen">${playFrame(thumbArt(w), w)}</div>
    <div class="sh-text">
      ${titleHTML(w, { as: 'h2', attrs: `data-hero-title${titleStep(w) > 1 && ([...w.title].length > 16 || (w.cover || []).length > 2) ? ' data-title-long' : ''}` })}
      ${w.sub ? `<p class="sh-by">${esc(w.sub)}</p>` : ''}
      <a class="sh-cta" data-hero-cta href="${esc(w.href)}" ${ext}>${w.action}</a>
    </div>
  </div>
</article>`;
}
