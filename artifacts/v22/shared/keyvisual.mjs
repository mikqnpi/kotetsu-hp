// v22 key visual — a placeholder "cover" for songs / voice works (docs/v22-design-quality.md 1-6).
// Layers (bottom to top): mood ground (+ per-work hue / motif) → light → figure (kvSlot, waist crop; mirrored / bust per work) → scrim + cover lettering (hero and thumbs) → grain.
// Also exports titleHTML / titleStepCSS for the page title built from the same cover lines.
// Pages must also include kvScript (from ./kit.mjs) once, the Google Fonts (fontsQuery) and keyVisualCSS.
import {kvSlot, crops, figureDataURL, kvCSS} from './kit.mjs';

export const fontsQuery = 'family=Kiwi+Maru:wght@500&family=Shippori+Mincho+B1:wght@700';

const RATIOS = {'16:9': '16x9', '9:16': '9x16', '4:5': '4x5'};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// figure treatment per mood
const FIG = {
  sweet: {mode: 'sticker', opts: {border: 7, pad: 0.94, shadow: 'rgba(214,58,106,.38)'}},
  cool: {mode: 'mono', opts: {grain: 0.07, contrast: 1.35, vignette: 0.2, bg: '#6b7488'}},
  dark: {mode: 'screen', opts: {cell: 3.2, ink: '#12070a', paper: '#f3e6df', contrast: 1.35, angle: 45}},
};
// Cover lettering (hero only): every hand-set line is fitted on its own so that it spans the lettering box ("song-cover" typography).
// 16:9: horizontal lines, box = left 50% of the art (2.5% margin + 47.5% wide); sizes in cqh, per-line cap 20, floor 8, stack <= 72 (of the art height).
// 9:16: vertical columns, each spans the box height (86% of the art height); sizes in cqw, per-line cap 22, floor 8, stack of columns <= 34 (of the art width).
// 4:5 (thumbs, no lettering) keeps a horizontal box for completeness. aspect = art width / art height (cqw -> cqh).
const LETTER = {
  '16x9': {aspect: 16 / 9, box: 47.5, unit: 'cqh', cap: 20, floor: 8, stack: 72, vertical: false}, // box = width in cqw
  '4x5': {aspect: 4 / 5, box: 50, unit: 'cqh', cap: 12, floor: 5, stack: 46, vertical: false},
  '9x16': {aspect: 9 / 16, box: 86, unit: 'cqw', cap: 22, floor: 8, stack: 34, vertical: true}, // box = height in cqh
};
// Thumbs (size 'thumb') carry small lettering too. 16:9: left box ends at 48% of the width (2.5% margin + 45.5% wide), per-line cap 16 (of the art height);
// 9:16 / 4:5: horizontal lines in the bottom 30% (6% inner side margins = 88% wide), per-line cap 12, stack <= 26 (of the art height).
const LETTER_T = {
  '16x9': {aspect: 16 / 9, box: 45.5, unit: 'cqh', cap: 16, floor: 5, stack: 78, vertical: false},
  '4x5': {aspect: 4 / 5, box: 88, unit: 'cqh', cap: 12, floor: 4, stack: 26, vertical: false},
  '9x16': {aspect: 9 / 16, box: 88, unit: 'cqh', cap: 12, floor: 4, stack: 26, vertical: false},
};
const LS = {sweet: 0.03, cool: 0.18, dark: 0.06}; // letter-spacing in em (added to every glyph, as the browser does)
const GAP = 0.08; // gap between lines in em
const FILL = 0.97; // target share of the box width (leaves room for font-metric differences / stroke bleed)

// advance of one glyph in em: CJK and full-width punctuation (、。…♡！？) = 1, Latin / digits / ASCII = 0.58
const glyphEm = c => (c.charCodeAt(0) < 0x250 ? 0.58 : 1);
// Cover-lettering fit uses measured Kiwi Maru / Shippori Mincho Latin advances (Chrome, em without tracking): lowercase ~0.55-0.6, capitals ~0.71-0.8 (H 0.8, W/M 1.0), digits ~0.62.
// Conservative table so a mixed-case word like "HoneyWorks" is never under-measured (measured 6.6em; table 6.6em).
function coverGlyphEm(c) {
  const n = c.charCodeAt(0);
  if (n >= 0x250) return 1;
  if (c === ' ') return 0.3;
  if ('MWmw'.includes(c)) return c === 'm' || c === 'w' ? 0.9 : 1;
  if (n >= 65 && n <= 90) return 0.8;
  if (n >= 97 && n <= 122) return 0.6;
  if (n >= 48 && n <= 57) return 0.65;
  return 0.5;
}
// length of one line in em including tracking (subtracted from the fit)
const lineEm = (line, mood) => [...line].reduce((a, c) => a + coverGlyphEm(c) + LS[mood], 0);

// per-line font sizes in the art's container unit (cqh for horizontal, cqw for vertical)
function fitCover(lines, mood, key, thumb = false) {
  const g = (thumb ? LETTER_T : LETTER)[key];
  const room = g.vertical ? g.box / g.aspect : g.box * g.aspect; // box length in the font unit: 47.5cqw -> cqh (x16/9); 86cqh -> cqw (x16/9 again, = 86/(9/16))
  // The width fit has priority over the floor: a line that would need < floor (e.g. 11 em at 16:9 -> 7.0) is shrunk to fit instead of overflowing the box.
  let fs = lines.map(l => Math.min(g.cap, room * FILL / lineEm(l, mood)));
  const total = fs.reduce((a, f, i) => a + f + (i ? GAP * f : 0), 0); // line height 1em + gap
  if (total > g.stack) fs = fs.map(f => f * g.stack / total);
  return {unit: g.unit, sizes: fs.map(f => Math.floor(f * 100) / 100)};
}
const coverLines = work => (Array.isArray(work.cover) && work.cover.length ? work.cover : [work.title]);

// Per-work deterministic variety: FNV-1a hash of work.id (odd -> mirrored); the other choices come from the avalanche-mixed hash.
export function workHash(work) {
  let h = 0x811c9dc5;
  for (const c of String(work.id ?? work.title)) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export function workVariant(work) {
  const h = workHash(work);
  let x = h; x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; x >>>= 0;
  return {ground: x % 3, motif: Math.floor(x / 3) % 3, mirror: (h & 1) === 1, bust: ((x >>> 20) & 1) === 1};
}

export function keyVisual({work, ratio = '16:9', mood = work.mood, size = 'hero', className = ''} = {}) {
  const key = RATIOS[ratio] || '16x9';
  const m = FIG[mood] ? mood : 'sweet';
  const v = workVariant(work);
  const cls = `kv kv--${m} kv--${key} kv--${size} kv--g${v.ground} kv--m${v.motif}${v.mirror ? ' kv--mir' : ''}${v.bust ? ' kv--bust' : ''} ${className}`.trim();
  const head = `<figure data-art aria-label="${esc(work.title)}" class="${cls}">`;
  if (work.art) return `${head}<img class="kv-photo" src="${esc(work.art)}" alt="" style="object-fit:cover"></figure>`;
  const fig = FIG[m];
  const slot = kvSlot({mode: fig.mode, crop: crops.waist, opts: fig.opts, cls: 'kv-fig-slot', label: `${work.title} のイラスト`, slot: 'kv-figure'});
  let html = `${head}<div class="kv-ground"></div><div class="kv-light"></div><div class="kv-fig">${slot}</div>`;
  const thumb = size === 'thumb';
  if (size === 'hero' || thumb) {
    const lines = coverLines(work);
    const {unit, sizes} = fitCover(lines, m, key, thumb);
    if (thumb) html += '<div class="kv-scrim"></div>';
    html += `<div class="kv-title" aria-hidden="true" data-kv-title>${lines.map((l, i) => `<span class="kv-line" style="font-size:${sizes[i]}${unit}">${esc(l)}</span>`).join('')}</div>`;
  }
  return `${html}<div class="kv-grain"></div></figure>`;
}

// ---- page title (h1 / h2 / p) built from the same cover lines ----
// step 1: <= 2 lines, longest <= 8 chars -> 72/64 (desktop) / 40 (390px); step 2: <= 3 lines, longest <= 12 -> 48 / 32; step 3: otherwise 40 / 28.
// Every hand-set line is nowrap at all widths. On small screens the title shrinks so the LONGEST line fits: the largest token of 40/32/28/24 px
// whose width (CJK / punctuation 1em, Latin 0.58em) fits 350px (390px viewport, class kv-tsp-N, <= 600px) and 280px (320px viewport, class kv-tsq-N, <= 389px).
export function titleStep(work) {
  const lines = coverLines(work), longest = Math.max(...lines.map(l => [...l].length));
  return lines.length <= 2 && longest <= 8 ? 1 : lines.length <= 3 && longest <= 12 ? 2 : 3;
}
export const TITLE_SCALES = [40, 32, 28, 24];
const longestEm = work => Math.max(...coverLines(work).map(l => [...l].reduce((a, c) => a + glyphEm(c), 0)));
// largest token <= the step's own mobile size (40 / 32 / 28) that fits contentPx; falls back to 24 (the smallest)
export function titleScale(work, contentPx) {
  const em = longestEm(work), top = [0, 40, 32, 28][titleStep(work)];
  return TITLE_SCALES.find(s => s <= top && em * s <= contentPx) ?? TITLE_SCALES[TITLE_SCALES.length - 1];
}
export function titleHTML(work, {as = 'h1', attrs = ''} = {}) {
  const tag = ['h1', 'h2', 'p'].includes(as) ? as : 'h1';
  const lines = coverLines(work), step = titleStep(work);
  const spans = lines.map(l => `<span style="display:block;white-space:nowrap">${esc(l)}</span>`).join('');
  return `<${tag} class="kv-tstep-${step} kv-tsp-${titleScale(work, 350)} kv-tsq-${titleScale(work, 280)}" data-work-title="${esc(work.title)}"${attrs ? ' ' + attrs.trim() : ''}>${spans}</${tag}>`;
}
export const titleStepCSS = `
.kv-tstep-1,.kv-tstep-2,.kv-tstep-3{margin:0;line-height:1.2;word-break:auto-phrase;text-wrap:balance}
.kv-tstep-1{font-size:40px}.kv-tstep-2{font-size:32px}.kv-tstep-3{font-size:28px}
@media (min-width:768px){.kv-tstep-1{font-size:64px}.kv-tstep-2{font-size:48px}.kv-tstep-3{font-size:40px}}
@media (min-width:1280px){.kv-tstep-1{font-size:72px}}
@media (max-width:600px){.kv-tsp-40{font-size:40px}.kv-tsp-32{font-size:32px}.kv-tsp-28{font-size:28px}.kv-tsp-24{font-size:24px}}
@media (max-width:389px){.kv-tsq-40{font-size:40px}.kv-tsq-32{font-size:32px}.kv-tsq-28{font-size:28px}.kv-tsq-24{font-size:24px}}
`;

const grainSVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  2.4 2.4 2.4 0 -1.7"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>`);

// motif tiles for the sweet ground (alpha masks tinted by the ground's dot colour): dot / tiny heart / star
const svgTile = body => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">${body}</svg>`)}")`;
const starPts = Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6; return `${(10 + r * Math.cos(a)).toFixed(2)},${(10 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
const TILE = {
  dot: svgTile('<circle cx="10" cy="10" r="2.6"/>'),
  heart: svgTile('<path d="M10 15.5C3 11 3.6 5 7 5c1.6 0 2.6 1 3 2.2C10.4 6 11.4 5 13 5c3.4 0 4 6-3 10.5z"/>'),
  star: svgTile(`<polygon points="${starPts}"/>`),
};
export const keyVisualCSS = kvCSS + `
.kv{--kv-bg1:#ffd9e2;--kv-bg2:#ffeef2;--kv-accent:#ff5c8a;--kv-edge:#d63a6a;--kv-ink:#7a2740;--kv-glow:rgba(255,255,255,.95);--kv-cx:72%;--kv-hr:0deg;
  position:relative;display:block;margin:0;width:100%;overflow:hidden;container-type:size;isolation:isolate;background:var(--kv-bg1)}
/* mood palettes; .kv--g0/1/2 = per-work ground hue variant (hash of work.id) */
.kv--sweet{--kv-bg1:#ffd9e2;--kv-bg2:#ffeef2;--kv-accent:#ff5c8a;--kv-edge:#d63a6a;--kv-dot:rgba(255,120,160,.30);--kv-glow:rgba(255,255,255,.95);--kv-scrim:color-mix(in srgb,var(--kv-edge) 52%,transparent)}
.kv--sweet.kv--g1{--kv-bg1:#ffe2cf;--kv-bg2:#fff2e8;--kv-accent:#ff8340;--kv-edge:#cf5418;--kv-dot:rgba(255,150,90,.34)}
.kv--sweet.kv--g2{--kv-bg1:#eadcff;--kv-bg2:#f6efff;--kv-accent:#8f68ee;--kv-edge:#6a42c8;--kv-dot:rgba(150,110,240,.30)}
.kv--cool{--kv-bg1:#13284d;--kv-bg2:#2f5fa8;--kv-accent:#6fa8ff;--kv-hr:185deg;--kv-glow:rgba(111,168,255,.6);--kv-scrim:color-mix(in srgb,var(--kv-bg1) 88%,transparent)}
.kv--cool.kv--g1{--kv-bg1:#0f3a46;--kv-bg2:#2a8a96;--kv-accent:#62d6d0;--kv-hr:142deg}
.kv--cool.kv--g2{--kv-bg1:#1d1f4f;--kv-bg2:#4b4fb8;--kv-accent:#9a9cff;--kv-hr:212deg}
.kv--dark{--kv-bg1:#0d0709;--kv-bg2:#4a0f1f;--kv-accent:#e0203c;--kv-hr:-28deg;--kv-glow:rgba(224,32,60,.6);--kv-scrim:color-mix(in srgb,var(--kv-bg1) 90%,transparent)}
.kv--dark.kv--g1{--kv-bg1:#120405;--kv-bg2:#5c0b14;--kv-accent:#ff3b2f;--kv-hr:-36deg}
.kv--dark.kv--g2{--kv-bg1:#0c060b;--kv-bg2:#3a0f33;--kv-accent:#d8389d;--kv-hr:-78deg}
.kv--16x9{aspect-ratio:16/9;--kv-top:25cqh;--kv-hs:80cqh;--kv-right:7cqw}
.kv--9x16{aspect-ratio:9/16;--kv-top:25cqh;--kv-hs:80cqh;--kv-right:-14cqw}
.kv--4x5{aspect-ratio:4/5;--kv-top:25cqh;--kv-hs:78cqh;--kv-right:-3cqw}
.kv--thumb{--kv-cx:50%}.kv--16x9.kv--thumb{--kv-cx:68%}
/* thumbs: head-to-waist crop fills ~95% of the height; 16:9 anchored right of centre (slot centre at 68% width), 9:16 / 4:5 centred */
.kv--thumb{--kv-top:2.5cqh;--kv-hs:95cqh;--kv-right:calc((100cqw - var(--kv-hs)*9/14)/2)}
.kv--sweet.kv--thumb{--kv-top:0cqh;--kv-hs:101cqh} /* sticker border + padding eat ~6% of the slot */
.kv--16x9.kv--thumb{--kv-right:calc(32cqw - var(--kv-hs)*9/28)}
.kv>*{position:absolute;inset:0}
.kv-photo{width:100%;height:100%;object-fit:cover;display:block}
/* 1 ground */
.kv-ground{z-index:0}
.kv-ground::before,.kv-ground::after{content:"";position:absolute;inset:0;pointer-events:none}
.kv--sweet .kv-ground{background:
  radial-gradient(circle at var(--kv-cx) 62%,rgba(255,255,255,.72) 0 30cqh,transparent 30.4cqh),
  linear-gradient(135deg,var(--kv-bg1),var(--kv-bg2))}
/* sweet motif m0 dots / m1 tiny hearts / m2 stars: tinted layer + a white layer offset by half a tile */
.kv--sweet{--kv-tile:${TILE.dot};--kv-ts:7cqmin}
.kv--sweet.kv--m1{--kv-tile:${TILE.heart};--kv-ts:8.5cqmin}
.kv--sweet.kv--m2{--kv-tile:${TILE.star};--kv-ts:8.5cqmin}
.kv--sweet .kv-ground::before,.kv--sweet .kv-ground::after{-webkit-mask:var(--kv-tile) 0 0/var(--kv-ts) var(--kv-ts);mask:var(--kv-tile) 0 0/var(--kv-ts) var(--kv-ts)}
.kv--sweet .kv-ground::before{background:var(--kv-dot)}
.kv--sweet .kv-ground::after{background:rgba(255,255,255,.75);-webkit-mask-position:calc(var(--kv-ts)/2) calc(var(--kv-ts)/2);mask-position:calc(var(--kv-ts)/2) calc(var(--kv-ts)/2)}
.kv--cool .kv-ground{background:
  radial-gradient(circle at var(--kv-cx) 55%,color-mix(in srgb,var(--kv-accent) 28%,transparent) 0 34cqh,transparent 34.5cqh),
  linear-gradient(160deg,var(--kv-bg1),var(--kv-bg2))}
/* cool motif m0 diagonal lines / m1 grid / m2 concentric circles */
.kv--cool.kv--m0 .kv-ground::before{background:repeating-linear-gradient(115deg,rgba(255,255,255,.08) 0 1px,transparent 1px 1.7cqmin)}
.kv--cool.kv--m1 .kv-ground::before{background:repeating-linear-gradient(0deg,rgba(255,255,255,.10) 0 1px,transparent 1px 6cqmin),repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 1px,transparent 1px 6cqmin)}
.kv--cool.kv--m2 .kv-ground::before{background:repeating-radial-gradient(circle at var(--kv-cx) 55%,transparent 0 5.5cqmin,rgba(255,255,255,.12) 5.5cqmin calc(5.5cqmin + 1.5px))}
.kv--dark .kv-ground{background:
  radial-gradient(circle at var(--kv-cx) 50%,transparent 0 33cqh,color-mix(in srgb,var(--kv-accent) 50%,transparent) 33.2cqh 33.8cqh,transparent 34cqh),
  radial-gradient(circle at var(--kv-cx) 50%,color-mix(in srgb,color-mix(in srgb,var(--kv-accent) 62%,#000) 55%,transparent) 0 32cqh,transparent 32.4cqh),
  linear-gradient(165deg,var(--kv-bg1),var(--kv-bg2))}
/* dark motif m0 halftone / m1 rain streaks / m2 rings */
.kv--dark.kv--m0 .kv-ground::before{background:radial-gradient(circle,rgba(0,0,0,.55) 0 .4cqmin,transparent .5cqmin) 0 0/1.9cqmin 1.9cqmin}
.kv--dark.kv--m1 .kv-ground::before{background:repeating-linear-gradient(104deg,rgba(255,255,255,.16) 0 1px,transparent 1px 2.6cqmin);
  -webkit-mask:repeating-linear-gradient(0deg,#000 0 5.5cqmin,transparent 5.5cqmin 9cqmin);mask:repeating-linear-gradient(0deg,#000 0 5.5cqmin,transparent 5.5cqmin 9cqmin)}
.kv--dark.kv--m2 .kv-ground::before{background:repeating-radial-gradient(circle at var(--kv-cx) 50%,transparent 0 4.5cqmin,color-mix(in srgb,var(--kv-accent) 40%,transparent) 4.5cqmin calc(4.5cqmin + 1.5px))}
/* 2 light */
.kv-light{z-index:1;pointer-events:none}
.kv--sweet .kv-light{background:radial-gradient(ellipse 70% 90% at 0% 0%,var(--kv-glow),transparent 62%)}
.kv--cool .kv-light{background:linear-gradient(270deg,color-mix(in srgb,var(--kv-accent) 55%,transparent),transparent 28%),radial-gradient(ellipse 60% 50% at 80% 0%,rgba(190,220,255,.3),transparent 70%),linear-gradient(180deg,transparent 60%,rgba(7,15,36,.55))}
.kv--dark .kv-light{background:radial-gradient(ellipse 38% 55% at var(--kv-cx) 34%,color-mix(in srgb,var(--kv-accent) 50%,transparent),transparent 70%),linear-gradient(0deg,rgba(0,0,0,.85),transparent 45%)}
/* 3 figure: wrapper is clipped to the art; the slot is taller than the visible part so the waist crop bleeds off the bottom */
.kv .kv-fig{z-index:2;inset:var(--kv-top) 0 0 0;overflow:hidden;pointer-events:none}
.kv .kv-fig .kv-fig-slot{position:absolute;top:0;right:var(--kv-right);height:var(--kv-hs);width:calc(var(--kv-hs)*9/14);overflow:visible}
.kv--cool .kv-fig,.kv--dark .kv-fig{overflow:hidden}
.kv--cool .kv-fig-slot,.kv--dark .kv-fig-slot{overflow:hidden;
  -webkit-mask:url("${figureDataURL}") 64.2857% 0/138.889% 178.571% no-repeat;mask:url("${figureDataURL}") 64.2857% 0/138.889% 178.571% no-repeat}
.kv--cool .kv-fig-slot canvas{filter:sepia(1) hue-rotate(var(--kv-hr)) saturate(2.4) brightness(.95)}
.kv--dark .kv-fig-slot canvas{filter:sepia(.7) hue-rotate(var(--kv-hr)) saturate(2.2) brightness(.82)}
.kv--sweet .kv-fig{filter:drop-shadow(0 .8cqh 1.6cqh color-mix(in srgb,var(--kv-edge) 25%,transparent))}
.kv--cool .kv-fig{filter:drop-shadow(0 0 1.6cqh color-mix(in srgb,var(--kv-accent) 75%,transparent))}
.kv--dark .kv-fig{filter:drop-shadow(0 0 2.4cqh color-mix(in srgb,var(--kv-accent) 60%,transparent))}
/* per-work variants: mirrored figure (odd hash) and bust crop (the same figure enlarged ~1.32x about the slot centre, so the face is larger and the waist is cut) */
.kv.kv--mir .kv-fig .kv-fig-slot{transform:scaleX(-1)}
.kv.kv--bust .kv-fig .kv-fig-slot{top:calc(var(--kv-hs)*-.04);height:calc(var(--kv-hs)*1.32);width:calc(var(--kv-hs)*1.32*9/14);right:calc(var(--kv-right) - var(--kv-hs)*.32*9/28)}
.kv--dark .kv-fig::after,.kv--cool .kv-fig::after{content:"";position:absolute;inset:auto 0 0 0;height:30%;background:linear-gradient(0deg,var(--kv-bg1),transparent)}
/* 4 cover lettering (hero + thumbs). Thumbs: soft mood scrim (left on 16:9, bottom on 9:16 / 4:5) and a smaller box */
.kv-scrim{z-index:3;pointer-events:none}
.kv--16x9 .kv-scrim{background:linear-gradient(90deg,var(--kv-scrim) 0,var(--kv-scrim) 28%,transparent 62%)}
.kv--9x16 .kv-scrim,.kv--4x5 .kv-scrim{background:linear-gradient(0deg,var(--kv-scrim) 0,var(--kv-scrim) 16%,transparent 40%)}
.kv--thumb.kv--16x9 .kv-title{left:2.5cqw;bottom:6cqh}
.kv--thumb.kv--9x16 .kv-title,.kv--thumb.kv--4x5 .kv-title{left:6cqw;right:6cqw;top:auto;bottom:3cqh;width:auto;writing-mode:horizontal-tb;text-align:center}
.kv-title{inset:auto;z-index:3;left:2.5cqw;bottom:8cqh;width:max-content;margin:0;
  pointer-events:none;font-feature-settings:"palt" 0}
.kv-line{display:block;white-space:nowrap;line-height:1}
.kv-line+.kv-line{margin-block-start:.08em}
.kv--4x5 .kv-title{left:5cqw}
.kv--9x16 .kv-title{left:1.5cqw;top:6cqh;bottom:auto;writing-mode:vertical-rl;text-orientation:mixed}
.kv--sweet .kv-line{font-family:"Kiwi Maru","Zen Kaku Gothic New",sans-serif;font-weight:500;letter-spacing:.03em;color:#fff;
  -webkit-text-stroke:.17em var(--kv-accent);paint-order:stroke fill;text-shadow:0 .08em 0 var(--kv-edge),0 .16em .3em color-mix(in srgb,var(--kv-edge) 35%,transparent)}
.kv--cool .kv-line{font-family:"Shippori Mincho B1","Yu Mincho",serif;font-weight:700;letter-spacing:.18em;color:#fff;
  text-shadow:0 0 .35em color-mix(in srgb,var(--kv-accent) 85%,transparent),0 .05em .2em rgba(5,12,30,.7)}
.kv--dark .kv-line{font-family:"Shippori Mincho B1","Yu Mincho",serif;font-weight:700;letter-spacing:.06em;color:var(--kv-accent);
  -webkit-text-stroke:.035em #fff;paint-order:stroke fill;text-shadow:0 .06em .25em rgba(0,0,0,.8)}
/* 5 grain */
.kv-grain{z-index:4;pointer-events:none;opacity:.04;background:url("${grainSVG}");background-size:220px 220px}
`;
