// sx-grid: v22 C 作品の節の土台（グリッド・文字の段階・余白の段階）。docs/v22-design-quality.md 1-1〜1-4。
//   .g      = 本文の枠。1440 で幅 1200（左右 120）、12 列、列間 24。≤1023 は左右 20、列間 16（1 列で積む）。
//   文字の段階（var）: --t-label 40／32／28、--t-title 32／28／24、--t-credit 17／16、--t-btn 17
//   余白の段階（var）: --s1 8 / --s2 16 / --s3 24 / --s4 40 / --s5 64 / --s6 96
//   作品名の組み方（1-4）: [data-work-title] は auto-phrase・balance
export const sxGrid = String.raw`
:root{
  --s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;
  --gutter:24px;--cw:min(1200px,calc(100% - 80px));
  --t-label:40px;--t-title:32px;--t-credit:17px;--t-btn:17px;
}
@media (max-width:1279px){:root{--t-title:28px}}
@media (max-width:1023px){:root{--gutter:16px;--cw:calc(100% - 40px);--t-label:32px;--t-title:28px;--t-credit:16px}}
@media (max-width:767px){:root{--t-label:28px;--t-title:24px}}
.g{width:var(--cw);margin-inline:auto}
[data-work-title]{word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.sx h1,.sx h2,.sx h3,.sx p,.sx ul{margin:0}
`;
