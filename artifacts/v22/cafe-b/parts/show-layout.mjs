// v22 B「緑の黒板」— 作品の節（#song #voice #drama）の土台：トークン・12 列のグリッド・文字と余白の段階（docs/v22-design-quality.md 1-1〜1-4）。
//   トークンは節の枠 .show の中だけ（トップに漏れない）。色はトップの黒板（--chalk の緑・--chalk-white・--latte の木枠）と、配信欄と同じギンガム・日よけをそのまま使う。
//   .sh-wrap  本文の枠。1440：幅 1200（左右 120）・列間 24。≤1023：左右 20・列間 16。黒板は --bleed だけ枠の外へ出て、中身の列は枠の列に乗る
//   文字の段階  ラベル 40／32／28、作品名 32／28／24、タブ 20／18、クレジット 17／16、リンク・ボタン 17
export const cssShowLayout = String.raw`
.show{
  --gmax:1200px;--gm:48px;--gut:24px;--bleed:48px;
  --s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;
  --t-label:40px;--t-title:32px;--t-tab:20px;--t-cr:17px;--t-btn:17px;
  position:relative;isolation:isolate;color:var(--chalk-white);padding-block:calc(30px + var(--s4)) var(--s6);scroll-margin-top:84px;overflow-x:clip;
}
@media (max-width:1279px){.show{--t-title:28px}}
@media (min-width:1024px){.show{padding-block:calc(30px + var(--s3)) var(--s5);scroll-margin-top:16px}}
@media (max-width:1023px){.show{--gm:20px;--gut:16px;--bleed:16px;--t-label:32px;--t-title:28px;--t-cr:16px;--t-tab:18px;padding-block:calc(30px + var(--s3)) var(--s5)}}
@media (max-width:767px){.show{--t-label:28px;--t-title:24px}}
.sh-wrap{width:min(var(--gmax),calc(100% - 2*var(--gm)));margin-inline:auto}
.show h2,.show h3,.show p{margin:0}
/* 配信欄と同じギンガムの地と日よけの帯 */
.sh-bg,.sh-awn{position:absolute;left:0;width:100%;display:block;pointer-events:none}
.sh-bg{top:0;height:100%;z-index:-1}
.sh-awn{top:0;z-index:0}
`;
