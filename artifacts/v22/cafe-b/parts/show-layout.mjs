// v22 B「夜のカフェバー」— shared layout layer for the showcase pages (song / voice / drama).
// Everything here is shared: tokens (type + space scale of docs/v22-design-quality.md 1-2, 1-3), the 12-col grid `.g`,
// the section rhythm `.sh-sec`, mood colours. Tokens live on .night (the wrapper of every work section #song #voice #drama), so they never leak into the day TOP.
//   .g                 12 cols / max 1200 / 24 gutter  (SP < 768: 4 cols / 20 margin / 16 gutter)
//   .sh-sec            section with 96px (SP 64) top/bottom
//   [data-mood=…]      sets --mc (the mood colour) and --mc-soft
export const MOOD_COLOR = { sweet: '#ff7aa2', cool: '#6fa8ff', dark: '#e0203c' };

const moodVars = Object.entries(MOOD_COLOR)
  .map(([k, c]) => `[data-mood="${k}"]{--mc:${c}}`).join('');

export const cssShowLayout = String.raw`
/* ---- tokens ---- */
.night{
  --m:48px;
  --s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;--s7:128px;
  --t-title:72px;--t-page:40px;--t-h:24px;--t-li:20px;--t-cr:17px;--t-body:17px;--t-btn:18px;
  --sec:var(--s6);--gut:24px;
  --f-mincho:'Shippori Mincho B1','Yu Mincho','Hiragino Mincho ProN',serif;
  --ink:#fbeee6;--ink-2:#dcc7bd;--night:#120c10;--night-2:#1b1318;--gold:#e7c58a;
  --mc:#ff7aa2;
}
@media (min-width:768px) and (max-width:1279px){.night{--t-title:56px}}
@media (max-width:767px){
  .night{--m:20px;--gut:16px;--sec:var(--s5);--t-title:32px;--t-page:28px;--t-h:20px;--t-li:18px;--t-cr:16px;--t-body:16px;--t-btn:17px}
}
${moodVars}
/* ---- grid ---- */
.g{width:min(1200px,calc(100% - 2*var(--m)));margin-inline:auto;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut)}
@media (max-width:767px){.g{grid-template-columns:repeat(4,minmax(0,1fr))}}
.sh-sec{padding-block:var(--sec)}
.show{position:relative;color:var(--ink)}
.show h1,.show h2,.show h3{text-align:left;white-space:normal;letter-spacing:0}

`;
