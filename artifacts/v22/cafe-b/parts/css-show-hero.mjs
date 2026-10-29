// Hero of the showcase sections (B): the chalk plate (h1) on top, then the bar's screen = the REAL YouTube thumbnail (never cropped, no text on it; the only thing on it is the quiet play button)
// in a dark bezel with a mood glow. The title, credit and the direct YouTube link sit on their own dark ground, NOT on the picture.
//   >= 1400: 16:9 work → the screen on cols 1-7 (690x388), the text on cols 8-12 beside it (first screen: title, picture and link all in view). 1024-1399: the screen on cols 1-12, the text under it.
//   9:16 work (>= 1024) → the portrait screen on cols 9-12 (384x683), the text on cols 1-8. < 1024: screen, then text (the portrait screen is 340 / 260 wide).
//   The bezel is drawn OUTSIDE the picture (box-shadow), so the picture sits exactly on the grid lines and is never cropped.
export const cssShowHero = String.raw`
.sh-hero{position:relative;background:radial-gradient(ellipse 70% 40% at 50% 34%,color-mix(in srgb,var(--mc) 15%,transparent),transparent 72%),#0d0709;isolation:isolate}
.sh-top{position:relative;z-index:1;padding-top:var(--s4)}
.sh-plate{grid-column:1/-1;justify-self:start;margin:0;padding:8px var(--s3);
  font:400 var(--t-page)/1.2 var(--f-chalk);color:var(--chalk-white);background:#26302b;
  border:2px solid rgba(244,241,234,.8);border-radius:6px;box-shadow:0 0 0 4px #26302b,0 10px 24px rgba(0,0,0,.45)}
.sh-piece{display:block;--yt-ring:var(--mc);--yt-bg:#fff6ea;--yt-fg:#2a1a1f;--yt-fb-bg:#1b1318;--yt-fb-fg:#fbeee6;--yt-fb-line:var(--mc)}
.sh-stage{position:relative;row-gap:var(--s4);padding-block:var(--s4) var(--s5)}
/* the screen: a dark bezel with a thin gold line and the mood glow; the picture inside is the whole thumbnail */
.sh-screen{grid-column:1/-1;grid-row:1;min-width:0;background:#0d0709;border-radius:4px;
  box-shadow:0 0 0 4px #0d0709,0 0 0 6px #4a2c35,0 0 0 7px rgba(231,197,138,.45),0 0 56px 4px color-mix(in srgb,var(--mc) 32%,transparent),0 24px 48px rgba(0,0,0,.5)}
.sh-screen .yt-art{border-radius:4px}
.sh-text{grid-column:1/-1;grid-row:2;min-width:0;display:flex;flex-direction:column;align-items:flex-start}
.sh-piece[data-ratio="tall"] .sh-screen{grid-column:9/13}
.sh-piece[data-ratio="tall"] .sh-text{grid-column:1/8;grid-row:1;align-self:center}
/* lint floor: hero title >= 48 (step 2) / 40 (step 3) from 1024 (titleStepCSS gives those) and >= 32 below */
@media (max-width:767px){.sh-text>.kv-tstep-3{font-size:32px}}
@media (min-width:1024px) and (max-width:1279px){.sh-piece[data-ratio="tall"] .sh-text{grid-column:1/9}}
@media (min-width:1400px){
  .sh-piece[data-ratio="wide"] .sh-screen{grid-column:1/8}
  .sh-piece[data-ratio="wide"] .sh-text{grid-column:8/13;grid-row:1;align-self:center}
  .sh-piece[data-ratio="wide"] .sh-text>[data-hero-title]{letter-spacing:0} /* 5 columns = 486: 10 characters at 48px (480) */
}
/* hero title = titleHTML(work): size by step (kv-tstep-1/2/3 from titleStepCSS), one block per hand-set line */
.sh-text>[data-hero-title]{margin:0 0 var(--s2);font-family:var(--f-mincho);font-weight:700;line-height:1.45;letter-spacing:.02em;color:#fff}
.sh-piece[data-mood="sweet"] .sh-text>[data-hero-title]{font-family:'Kiwi Maru',var(--f-mincho);font-weight:500}
.sh-by{margin:0;font:500 var(--t-cr)/1.6 var(--f-body);color:rgba(255,255,255,.88)}
/* the one direct YouTube link, always visible (also while the video plays) */
.sh-cta{margin-top:var(--s3);display:inline-flex;align-items:center;gap:var(--s2);min-height:56px;padding:0 var(--s4) 0 var(--s3);border-radius:999px;
  background:#fff6ea;color:#2a1a1f;text-decoration:none;font:700 var(--t-btn)/1.2 var(--f-body);
  box-shadow:0 0 0 3px var(--mc),0 10px 28px rgba(0,0,0,.45);transition:transform 160ms var(--ease)}
.sh-cta::before{content:"";flex:none;width:0;height:0;border-left:12px solid var(--mc);border-top:8px solid transparent;border-bottom:8px solid transparent}
.sh-cta:hover{transform:translateY(-2px)}
.sh-cta:active{transform:scale(.97)}
@media (max-width:1023px){
  .sh-piece[data-ratio="tall"] .sh-screen{grid-column:1/-1;width:min(340px,100%);justify-self:start}
  .sh-piece[data-ratio="tall"] .sh-text{grid-column:1/-1;grid-row:2;align-self:start}
}
@media (max-width:767px){
  .sh-top{padding-top:var(--s2)}
  .sh-screen{box-shadow:0 0 0 3px #0d0709,0 0 0 4px #4a2c35,0 0 0 5px rgba(231,197,138,.45),0 0 32px 2px color-mix(in srgb,var(--mc) 30%,transparent),0 16px 32px rgba(0,0,0,.5)}
  .sh-stage{row-gap:var(--s3);padding-block:var(--s3) var(--s4)}
  .sh-piece[data-ratio="tall"] .sh-screen{width:min(260px,100%)}
}
`;
