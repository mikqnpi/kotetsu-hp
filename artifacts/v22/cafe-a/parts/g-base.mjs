// v22 共通レイアウト（作品ページ song / voice / drama で使い回す）：docs/v22-design-quality.md の 1-1〜1-4
//   .g          12 列グリッド（1440：本文 1200・左右 120・列間 24。SP ≤1023：4 列・左右 20・列間 16）
//   .gs         section の上下（96／SP 64）
//   .t-*        文字の段階（作品名 t-work／ページ名 t-page／見出し t-head／一覧の作品名 t-item／クレジット t-credit／本文 t-body／ボタン t-btn）
//   --sp-1..7   余白の段階 8 16 24 40 64 96 128
//   .t-title    作品名の組み方（auto-phrase・balance）。作品名の要素には data-work-title を付ける
export const gBaseCSS = String.raw`
:root{
  --gmax:1200px;--gm:48px;--gut:24px;
  --sp-1:8px;--sp-2:16px;--sp-3:24px;--sp-4:40px;--sp-5:64px;--sp-6:96px;--sp-7:128px;
  --fs-work:64px;--fs-work-w:56px;--fs-page:40px;--fs-head:24px;--fs-item:18px;--fs-credit:17px;--fs-body:17px;--fs-btn:18px;
  --f-mincho:'Shippori Mincho B1','Yu Mincho',serif;
}
@media (max-width:1023px){
  :root{--gm:20px;--gut:16px;--fs-work:32px;--fs-work-w:32px;--fs-page:28px;--fs-head:20px;--fs-item:17px;--fs-credit:16px;--fs-body:16px;--fs-btn:17px}
}
.g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:var(--gut);width:min(var(--gmax),calc(100% - 2*var(--gm)));margin-inline:auto}
@media (max-width:1023px){.g{grid-template-columns:repeat(4,minmax(0,1fr))}}
.gs{padding-block:var(--sp-6)}
@media (max-width:1023px){.gs{padding-block:var(--sp-5)}}

.t-work{font-size:var(--fs-work);line-height:1.25}
.t-page{font-size:var(--fs-page);line-height:1.3}
.t-head{font:700 var(--fs-head)/1.4 var(--f-body)}
.t-item{font:700 var(--fs-item)/1.3 var(--f-body)}
.t-credit{font:500 var(--fs-credit)/1.5 var(--f-body)}
.t-body{font:500 var(--fs-body)/1.8 var(--f-body)}
.t-btn{font:700 var(--fs-btn)/1.2 var(--f-body)}
/* 作品名の組み方（1-4） */
.t-title{word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.t-clamp{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;text-overflow:ellipsis}
`;
