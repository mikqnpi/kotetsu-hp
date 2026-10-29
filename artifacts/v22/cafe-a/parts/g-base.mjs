// v22 A 作品の節の土台：グリッドと文字・余白の段階（docs/v22-design-quality.md の 1-1〜1-4。節ごとの設計は cafe-a/parts/g-hero-css.mjs の冒頭）
//   .gx-wrap    12 列グリッド（1440：本文 1200・左右 120・列間 24。≤1023：左右 20・列間 16）。カード・看板・行は全部この列に揃える
//   --sp-1..7   余白の段階 8 16 24 40 64 96 128
//   文字の段階  看板 40／32／28、作品名 32／28／24、一覧の作品名 18、クレジット 17／16、リンク・ボタン 17
//   .t-title    作品名の組み方（auto-phrase・balance）。作品名の要素には data-work-title を付ける
export const gBaseCSS = String.raw`
:root{
  --gmax:1200px;--gm:48px;--gut:24px;--bleed:32px;
  --sp-1:8px;--sp-2:16px;--sp-3:24px;--sp-4:40px;--sp-5:64px;--sp-6:96px;--sp-7:128px;
  --fs-sign:40px;--fs-title:32px;--fs-item:18px;--fs-credit:17px;--fs-btn:17px;
}
@media (max-width:1279px){:root{--fs-title:28px}}
@media (max-width:1023px){:root{--gm:20px;--gut:16px;--bleed:12px;--fs-sign:32px;--fs-title:28px;--fs-credit:16px}}
@media (max-width:767px){:root{--fs-sign:28px;--fs-title:24px}}
.gx-wrap{width:min(var(--gmax),calc(100% - 2*var(--gm)));margin-inline:auto}
.t-title{word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
`;
