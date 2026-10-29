// sx-grid: v22 作品ページ共通の土台（グリッド・文字の段階・余白の段階）。voice / drama もこれを使う。
//   docs/v22-design-quality.md 1-1〜1-4。
//   .g      = 本文の枠。1440 で幅 1200（左右 120）、12 列、列間 24。390 は左右 20、4 列、列間 16。
//   .cols   = 枠の中で同じ列を作り直す（幅は親いっぱい）。
//   .gc     = 列の範囲。style="--c:1/8;--m:1/-1"（--c = PC、--m = 640px 以下）
//   文字の段階（var）: --t-hero / --t-hero-s / --t-page / --t-h2 / --t-item / --t-credit / --t-body / --t-cta
//   余白の段階（var）: --s1 8 / --s2 16 / --s3 24 / --s4 40 / --s5 64 / --s6 96 / --s7 128、--sec = section の上下
export const sxGrid = String.raw`
:root{
  --s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;--s7:128px;
  --cols:12;--gutter:24px;--cw:min(1200px,calc(100% - 80px));--sec:var(--s6);--bleed:24px;
  --t-hero:64px;--t-hero-s:56px;--t-page:40px;--t-h2:24px;--t-item:18px;--t-credit:16px;--t-body:17px;--t-cta:17px;
  --f-mincho:'Shippori Mincho B1','Yu Mincho',serif;
}
@media (max-width:1439px){:root{--t-hero:56px;--t-hero-s:48px}}
@media (max-width:640px){
  :root{--cols:4;--gutter:16px;--cw:calc(100% - 40px);--sec:var(--s5);--bleed:16px;
    --t-hero:40px;--t-hero-s:32px;--t-page:28px;--t-h2:20px;--t-item:17px}
}
.g{width:var(--cw);margin-inline:auto;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));column-gap:var(--gutter)}
.cols{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));column-gap:var(--gutter)}
.gc{grid-column:var(--c,1/-1);min-width:0}
@media (max-width:640px){.gc{grid-column:var(--m,1/-1)}}

/* 作品名の組み方（1-4） */
[data-work-title]{word-break:auto-phrase;text-wrap:balance;overflow-wrap:break-word;line-break:strict;font-feature-settings:"palt" 0}

/* ページの骨組み */
.sx{color:var(--ink,#5a3a2c);font:500 var(--t-body)/1.7 var(--f-body);overflow-x:clip}
.sx h1,.sx h2,.sx h3,.sx p,.sx ul{margin:0}
.sx ul{padding:0;list-style:none}
.sx-sec{padding-block:var(--sec)}
.sx-h2{font:700 var(--t-h2)/1.4 var(--f-body);letter-spacing:.04em}
.sx .sx-h2{margin:0 0 var(--s3)}
`;
