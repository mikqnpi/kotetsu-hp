// ヒーローの CSS（g-hero.mjs の DOM 用）。≥1024：12 列／≤1023：4 列で「銘板 → 額」の順
export const gHeroCSS = String.raw`
/* ---- 代表の 1 点 ---- */
.gx-work{padding-block:72px 48px;row-gap:var(--sp-2);align-content:start;color:var(--ink)}

/* ---- 額：実サムネイルは 360×640（9:16・oar2）／912×513（16:9・maxresdefault）。切り取らず、枠は画像の外側に重ねる（列の線に画像の左端が乗る）。照明の光は画像の可読性のためごく淡く ---- */
.gx-fr{position:relative;grid-row:1;--yt-fb-bg:#3a2a1c;--yt-fb-fg:#fff6ea;--yt-fb-line:rgba(233,196,106,.5)}
.gx-fr .yt-art{box-shadow:0 0 0 8px var(--mat),0 0 0 20px var(--fr),0 0 0 23px var(--fr-edge),0 22px 0 23px rgba(0,0,0,.16)}
.gx-work[data-ratio="9x16"] .gx-fr{width:min(100%,360px)}
.gx-cord{left:22%;top:-60px;width:56%;height:36px}
.gx-cone{position:absolute;inset:0;z-index:2;pointer-events:none;clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);background:linear-gradient(rgba(var(--glow),.14),rgba(var(--glow),0) 70%);mix-blend-mode:screen}
.gx-light{left:50%;top:-44px;width:160px;height:auto;transform:translateX(-50%);z-index:3}

/* ---- 銘板：真鍮の罫 → ページ名 → 作品名 → クレジット → ボタン ---- */
.gx-pl{grid-row:1;display:flex;flex-direction:column;gap:var(--sp-3)}
.gx-pg{display:flex;flex-direction:column;gap:var(--sp-1);align-items:flex-start}
.gx-rule{display:block;width:96px;height:3px;background:linear-gradient(90deg,var(--rule),transparent)}
.gx .gx-h1{margin:0;font:500 var(--fs-page)/1.3 var(--f-head);letter-spacing:.06em;white-space:normal;text-align:left;color:var(--brass);position:static}
.gx-tt{display:flex;flex-direction:column;align-items:flex-start;gap:var(--sp-2);min-width:0}
/* 作品名は shared の titleHTML（class="kv-tstep-N"）。大きさの段は titleStepCSS。ここでは書体と、検査の下限に合わせた上書きだけ */
.gx-tt [data-hero-title]{font-family:var(--f-mincho);font-weight:700;max-width:100%;color:var(--ink)}
.gx-work[data-mood="sweet"] .gx-tt [data-hero-title]{font-family:var(--f-head);font-weight:500}
@media (max-width:767px){.gx-tt .kv-tstep-3{font-size:32px}}
@media (min-width:1024px){.gx-tt .kv-tstep-2,.gx-tt .kv-tstep-3{font-size:var(--fs-work-w)}}
.gx-credit{margin:0;color:var(--ink)}
.gx-act{display:flex}
/* 16:9（ボイス・朗読）：作品名の直下に、左端をそろえて 作品名 →16→ シリーズ／クレジット →24→ ボタン（全幅） */
.gx-work[data-ratio="16x9"] .gx-tt{gap:0}
.gx-work[data-ratio="16x9"] .gx-credit{margin-top:var(--sp-2)}
.gx-work[data-ratio="16x9"] .gx-act{margin-top:var(--sp-3)}
.gx-cta{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 var(--sp-3);border:2.5px solid #5a3a2c;border-radius:999px;background:var(--go-bg);color:var(--go-fg);text-decoration:none;box-shadow:0 4px 0 rgba(0,0,0,.25);transition:transform 160ms var(--ease)}
.gx-cta:hover{transform:translateY(-2px)}
.gx-cta:active{transform:scale(.97)}

/* ---- 飾り：縦に 1 本の積み。9:16 は 2 列目に（幅は列の 78 以下）、16:9 は 11–12 列の中心に。上端は額の上端、間は 40 で等間隔 ---- */
.gx-deco{grid-row:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:var(--sp-4);min-width:0;pointer-events:none}
.gx-deco .d{position:static;height:auto;flex:none}
.gx-deco .gd1{width:78px}.gx-deco .gd2{width:56px}.gx-deco .gd3{width:64px}

@media (min-width:1024px){
  .gx-work[data-ratio="9x16"] .gx-deco{grid-column:2/3;align-self:start}
  .gx-work[data-ratio="9x16"] .gx-fr{grid-column:5/9}
  .gx-work[data-ratio="9x16"] .gx-pl{grid-column:9/13;align-self:end;margin-bottom:-23px}
  .gx-work[data-ratio="9x16"] .gx-tt .kv-tstep-2,.gx-work[data-ratio="9x16"] .gx-tt .kv-tstep-3{font-size:40px}
  .gx-work[data-ratio="16x9"] .gx-fr{grid-column:1/10;width:calc(100% + 18px)}
  .gx-work[data-ratio="16x9"] .gx-deco{grid-column:11/13;align-self:start}
  .gx-work[data-ratio="16x9"] .gx-pl{grid-column:1/13;grid-row:2;display:grid;grid-template-columns:subgrid;column-gap:var(--gut);margin-top:var(--sp-1)}
  .gx-work[data-ratio="16x9"] .gx-pg{grid-column:1/4}
  /* 額の下：1–3 列にページ名、4 列から作品名 → シリーズ／クレジット（間 16）→ ボタン（間 24）。どれも作品名の左端（4 列）にそろえる */
  .gx-work[data-ratio="16x9"] .gx-tt{grid-column:4/13;display:grid;grid-template-columns:subgrid;grid-template-rows:auto auto auto;column-gap:var(--gut);row-gap:0;align-items:start}
  .gx-work[data-ratio="16x9"] .gx-tt [data-hero-title]{grid-column:1/-1;grid-row:1}
  /* 1 画面目に（絵 513 の下に、作品名・メタ・ボタンが 900 に収まる）：句ごとの行（nowrap の span）を flex で横に並べ、幅に入らない所だけ句の切れ目で折る。上の余白も詰める */
  .gx-work[data-ratio="16x9"] .gx-tt [data-hero-title]{display:flex;flex-wrap:wrap;align-items:baseline}
  .gx-work[data-ratio="16x9"] .gx-tt .kv-tstep-1{font-size:var(--fs-work-w)}
  .gx-work[data-ratio="16x9"]{padding-top:24px}
  .gx-work[data-ratio="16x9"] .gx-pl{margin-top:0}
  .gx-work[data-ratio="16x9"] .gx-credit{grid-column:1/8;grid-row:2}
  .gx-work[data-ratio="16x9"] .gx-act{grid-column:1/8;grid-row:3}
  .gx-work[data-ratio="16x9"] .gx-cta{white-space:nowrap;padding:0 var(--sp-2)}
}
@media (max-width:1023px){
  .gx-work{padding-block:16px 40px;row-gap:var(--sp-2)}
  .gx-deco,.gx-cord{display:none}
  .gx-pl{grid-column:1/-1;gap:var(--sp-1)}
  .gx-work[data-ratio="9x16"] .gx-tt{gap:var(--sp-1)}
  .gx-pg{flex-direction:row;align-items:center;gap:var(--sp-2)}
  .gx-rule{width:40px}
  .gx-fr{grid-column:1/-1;grid-row:2;margin-top:var(--sp-1)}
  .gx-work[data-ratio="9x16"] .gx-fr{width:min(100%,260px)}
  .gx-fr .yt-art{box-shadow:0 0 0 4px var(--mat),0 0 0 10px var(--fr),0 0 0 12px var(--fr-edge),0 14px 0 12px rgba(0,0,0,.16)}
  .gx-light{width:120px;top:-36px}
}
@keyframes gx-flick{0%,100%{filter:brightness(1)}30%{filter:brightness(1.18)}55%{filter:brightness(.92)}80%{filter:brightness(1.1)}}
@media (prefers-reduced-motion:no-preference){.gx-deco .candle{animation:gx-flick 9s ease-in-out infinite}}
`;
