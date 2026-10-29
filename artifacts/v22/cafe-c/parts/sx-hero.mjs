// sx-hero: 開いたメニューブックの1見開き（節の代表の1本）。左のページの絵（YouTube の実サムネイル。切り取らず、文字を重ねない）が再生枠（押すと youtube-nocookie の動画に替わる）、ボタンは YouTube への直接のリンク。
//   panel(work, { ratio:'16:9'|'9:16', cta }) → <article class="bk-w" id="work-<id>">
//     左のページ .bk-l : thumbArt（maxresdefault / oar2。紙の写真のように縁取る）（左のページ 1〜6列 = 588。16:9 は 588×331、9:16 は 384×683 を 2〜5列に = 真ん中）。ブックの高さは絵 + 上下 40 ずつ。飾りは箔の角（::before）だけ
//     右のページ .bk-r : 作品名(h2, data-hero-title) → 箔の罫 → チップ（クレジット・シリーズ・ハッシュタグ）→ ボタン(data-hero-cta)
import { titleHTML } from '../../shared/keyvisual.mjs';
import { playFrame, thumbArt } from '../../shared/player.mjs';
import { paw } from './_lib.mjs';
import { ext } from './dom.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const play = '<svg class="bk-play" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 3L17 10L5 17Z" fill="currentColor"/></svg>';
const BLOB = 'M0 -28C10 -29 20 -25 25 -15C31 -5 29 8 24 17C18 27 6 30 -4 28C-16 27 -26 20 -28 8C-30 -4 -26 -18 -17 -24C-11 -28 -5 -28 0 -28Z';
export const seal = (mood, name) => `<svg class="sx-seal" viewBox="-32 -32 64 64" data-decor data-name="${name}" aria-hidden="true" focusable="false">${mood === 'dark'
  ? `<path class="s-bg" d="${BLOB}"/><circle class="s-ring" r="19"/>` : `<circle class="s-bg" r="27"/><circle class="s-ring" r="20"/>`}<g class="s-paw">${paw(0, 2, 0.9, 'currentColor', false)}</g></svg>`;

const LS = { sweet: 0.02, cool: 0.04, dark: 0.04 }; // sx-mood の --hls
const emOf = (s, ls) => [...s].reduce((a, c) => a + (c.charCodeAt(0) < 0x250 ? 0.58 : 1) + ls, 0);
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
/** 作品名（右のページの h2）。段階は keyvisual.mjs の titleHTML に任せる。
 *  右のページは 5列（486px）しかないので、CSS（titleFitCSS）が箱の幅から、段階の上限以下で行が収まる文字サイズを選ぶ。
 *    data-em : 折らない行のいちばん長い幅（em、0.1 刻み）。全幅で使う（390 では折る行は折る）。
 *    data-ea : 全ての行の幅（12em まで）。1024 以上では折る行も1行に収まる大きさまで下げる（40px なら 11 字が 440px）。 */
export function heroTitle(w) {
  const raw = titleHTML(w, { as: 'h2', attrs: 'data-hero-title' });
  const ls = LS[w.mood] ?? 0.02;
  const nw = Math.max(0, ...[...raw.matchAll(/white-space:nowrap">([^<]*)</g)].map((m) => emOf(unesc(m[1]), ls)));
  const all = Math.max(0, ...[...raw.matchAll(/white-space:[^"]*">([^<]*)</g)].map((m) => emOf(unesc(m[1]), ls)));
  const attr = (nw > 0 ? ` data-em="${Math.ceil(nw * 10)}"` : '') + (all > 0 && all <= 12 ? ` data-ea="${Math.ceil(all * 10)}"` : '');
  const n = Math.min(3, (w.cover || [w.title]).length);
  const long = (w.cover || []).length > 2 || [...w.title].length > 16 ? ' data-title-long' : '';
  return raw.replace(/^<h2 class="/, `<h2${attr} data-lines="${n}"${long} class="bk-t `);
}
const FIT_SIZES = [24, 28, 32, 40, 48, 56, 64, 72];
/** main に出てくる data-em / data-ea だけ、箱（.bk-r）の幅ごとの文字サイズの規則を作る（上限は --cap = titleStepCSS と同じ段階の最大）。 */
export function titleFitCSS(main) {
  const rules = (name, wrap) => [...new Set([...main.matchAll(new RegExp(`${name}="(\\d+)"`, 'g'))].map((m) => +m[1]))].sort((a, b) => a - b)
    .map((t) => FIT_SIZES.map((s) => `${wrap[0]}@container bkr (min-width:${Math.ceil((t / 10) * s)}px){.bk-r [${name}="${t}"]{font-size:min(${s}px,var(--cap))}}${wrap[1]}`).join('\n')).join('\n');
  // 600 以下は keyvisual.mjs の kv-tsp-N / kv-tsq-N（最長行が 350 / 280 に収まる段）に任せる。ここは 601 以上だけ
  const body = rules('data-em', ['', '']) + '\n' + rules('data-ea', ['@media (min-width:1024px){', '}']);
  return `@media (min-width:601px){\n${body}\n}`;
}

/** チップ：クレジット、シリーズ、ハッシュタグ（題名・クレジットと同じ語は出さない） */
export function chips(w) {
  const same = new Set([w.title, w.credit].filter(Boolean).map((s) => s.replace(/^#/, '')));
  const tags = ((w.full || '').match(/#[^\s#]+/g) || []).filter((t) => !same.has(t.slice(1)));
  const li = [
    w.credit ? `<li class="is-credit">${esc(w.credit)}</li>` : '',
    (w.series || w.kind) ? `<li>${esc(w.series || w.kind)}</li>` : '',
    ...tags.map((t) => `<li>${esc(t)}</li>`),
  ].join('');
  return li ? `<ul class="bk-chips">${li}</ul>` : '';
}

export function panel(w, { ratio = '16:9', cta = 'YouTubeで聴く' } = {}) {
  const tall = ratio === '9:16';
  const kv = playFrame(thumbArt(w, ratio), w);
  return `<article class="bk-w" id="work-${w.id}" data-mood="${w.mood}" data-ratio="${tall ? 'tall' : 'wide'}" data-spread>
  <div class="bk-l">
    ${kv}
  </div>
  <div class="bk-r">
    ${heroTitle(w)}
    <i class="sx-foil" aria-hidden="true"></i>
    ${chips(w)}
    <a class="bk-cta" data-hero-cta href="${esc(w.href)}" ${ext}>${play}<span>${cta}</span></a>
  </div>
</article>`;
}