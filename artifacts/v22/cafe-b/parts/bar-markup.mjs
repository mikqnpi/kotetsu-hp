// B showcase markup: artwork slot, cinema piece (one per work), counter pick (bottle / glass).
//   work = an entry of shared/works.mjs (+ optional: label = short text for the bottle label, sub = line under the title)
import { kvSlot } from '../../shared/kit.mjs';
import { moods, moodOf, cropFor, rimFor } from './bar-mood.mjs';
import { ext } from './dom.mjs';

const deepDark = { bg: '#2c1a20', ink: '#0a0407', paper: '#f1ddd4', contrast: 1.2 }; // deep room: dark backdrop (big dots), bright paper for the lit figure
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** the inner picture: art/<id>.webp when works.mjs gives `art`, else the mood-treated placeholder (kvSlot, as a <div> so it nests in <figure data-art>) */
export function picture(w, ratio, side, deep = false) {
  if (w.art) return `<img class="art-img" src="${esc(w.art)}" alt="" decoding="async">`;
  const m = moods[moodOf(w)].kv;
  // deep room: the halftone reads the backdrop as DARK (big ink dots), so only the lit figure stays light
  const opts = deep && moodOf(w) === 'dark' ? { ...m.opts, ...deepDark } : m.opts;
  const crop = cropFor(ratio, side);
  const html = kvSlot({ mode: m.mode, crop, opts, label: 'こてつ', cls: 'art-kv' });
  const r = rimFor(crop); // rim light: a ring in the mood colour around the head (so the shape reads even in the dark rooms)
  const rim = `<i class="rim" aria-hidden="true" style="--hx:${r.hx}%;--hy:${r.hy}%;--rx:${r.rx}%;--ry:${r.ry}%"></i>`;
  return html.replace('<figure ', '<div ').replace(/<\/figure>$/, '</div>') + rim;
}

/** head position inside the frame (% of the frame) as CSS variables: the deep room clears its shadows around the figure with them (wide frames only) */
export function headVars(ratio, side) {
  const r = rimFor(cropFor(ratio === 'tall' ? 'tall' : 'wide', side));
  return `--hx:${r.hx}%;--hy:${r.hy}%;--rx:${r.rx}%;--ry:${r.ry}%`;
}

/** shelf label: a short word (or phrases). w.label = string | string[]; each phrase is kept whole (no break inside it), the label is 2 lines at most */
export function labelHTML(w) {
  const l = w.label || w.title;
  return (Array.isArray(l) ? l : [l]).map((t) => `<span class="ph">${t}</span>`).join('');
}

/** one cinema piece. ratio 'tall' (9:16 work, shown as a portrait inside the 16:9 frame) or 'wide' (16:9) */
export function piece(w, { ratio = 'wide', index = 0, action = 'YouTubeで聴く', deep = false } = {}) {
  const side = index % 2 ? 'r' : 'l'; // figure side in wide frames; the caption takes the other side
  const mood = moodOf(w);
  const art = ratio === 'tall' ? `<div class="portrait">${picture(w, ratio, side, deep)}</div>` : picture(w, ratio, side, deep);
  const sub = w.sub || w.credit || w.series || '';
  const long = w.title.length > 16 ? ' long' : '';
  return `<article id="work-${w.id}" class="piece" data-mood="${mood}" data-ratio="${ratio}" data-side="${side}">
  <figure class="cine" data-art aria-label="${esc(w.title)}" style="${headVars(ratio, side)}">${art}<i class="lt" aria-hidden="true"${mood === 'dark' ? ' data-ambient' : ''}></i><i class="vg" aria-hidden="true"></i></figure>
  <div class="cap">
    <h2 class="ttl${long}">${w.title}</h2>
    ${sub ? `<p class="by">${sub}</p>` : ''}
    <a class="act" href="${w.href}" ${ext}>${action}</a>
  </div>
</article>`;
}

/** one pick on the counter: a bottle (tall works) or a glass (wide works). The label is the work title; links to #work-<id>. */
export function pick(w, { shape = 'glass', current = false } = {}) {
  return `<li><a class="pick" data-shape="${shape}" data-mood="${moodOf(w)}" href="#work-${w.id}"${current ? ' aria-current="true"' : ''}><span class="lbl">${labelHTML(w)}</span></a></li>`;
}

/** a group on the counter (chalk heading + row of picks). first = the very first pick of the page gets aria-current */
export function group(g, startIndex) {
  const shape = g.ratio === 'tall' ? 'bottle' : 'glass';
  return `<div class="grp" data-shape="${shape}">
    <h3 class="gh">${g.heading}</h3>
    <ul class="shelf">${g.works.map((w, i) => pick(w, { shape, current: startIndex + i === 0 })).join('')}</ul>
  </div>`;
}
