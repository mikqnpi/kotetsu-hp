// v22 B「緑の黒板」— 作品の節（#song #voice #drama）の土台：トークン・12 列のグリッド・文字と余白の段階（docs/v22-design-quality.md 1-1〜1-4）。
//   トークンは節の枠 .show の中だけ（トップに漏れない）。色はトップの黒板（--chalk の緑・--chalk-white・--latte の木枠）をそのまま使う。
//   .sh-wrap  本文の枠。1440：幅 1200（左右 120）・列間 24。≤1023：左右 20・列間 16。黒板は --bleed だけ枠の外へ出て、中身の列は枠の列に乗る
//   文字の段階  ラベル 40／32／28、作品名 32／28／24、一覧の作品名 18、クレジット 17／16、リンク・ボタン 17
export const cssShowLayout = String.raw`
.show{
  --gmax:1200px;--gm:48px;--gut:24px;--bleed:48px;
  --s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;
  --t-label:40px;--t-title:32px;--t-item:18px;--t-cr:17px;--t-btn:17px;
  position:relative;color:var(--chalk-white);padding-block:var(--s4) var(--s6);overflow-x:clip;
}
@media (max-width:1279px){.show{--t-title:28px}}
@media (max-width:1023px){.show{--gm:20px;--gut:16px;--bleed:16px;--t-label:32px;--t-title:28px;--t-cr:16px;padding-block:var(--s3) var(--s5)}}
@media (max-width:767px){.show{--t-label:28px;--t-title:24px}}
.sh-wrap{width:min(var(--gmax),calc(100% - 2*var(--gm)));margin-inline:auto}
.show h1,.show h2,.show h3,.show p{margin:0}
`;
