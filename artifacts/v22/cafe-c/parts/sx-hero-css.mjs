// sx-hero-css: 開いたメニューブック（1〜12列）。左 1〜6列（588）＝キービジュアル、右 7〜12列（588）＝文字。
//   高さは絵に従う：16:9（588×331）は 331 + 上下 40 = 411、9:16（360×640、左ページの中央）は 640 + 上下 40 = 720（右ページの中身が多いときだけ伸びる）。
//   綴じ目の影は 6列目と7列目の間。ページ名 h1 は栞のリボンとして右ページの上端（7列目の左端）から下がる。
//   右ページは上から ページ名 → 24 → 作品名 → 24 → 箔の罫 → 24 → チップ → 40 → ボタン。
//   紙の外側 --bleed は box-shadow で足す（本文の列は動かさない）。
export const sxHeroCSS = String.raw`
.hero{padding-top:calc(var(--bleed) + var(--s3))}
.bk{position:relative;--pg:40px;--c8:calc(6 * ((100% - 11 * var(--gutter)) / 12 + var(--gutter)))}
.bk-w{display:grid;position:relative;background:var(--paper);color:var(--ink);scroll-margin-top:96px;
  grid-template-columns:repeat(var(--cols),minmax(0,1fr));column-gap:var(--gutter);align-items:stretch;--yt-ring:var(--rule);--yt-bg:var(--paper);--yt-fg:var(--ink);--yt-fb-bg:var(--paper);--yt-fb-fg:var(--ink);--yt-fb-line:var(--rule);
  box-shadow:0 0 0 var(--bleed) var(--paper),0 0 0 calc(var(--bleed) + 3px) var(--rule),0 14px 0 calc(var(--bleed) + 3px) rgba(90,58,44,.16)}
.bk-w::after{content:"";position:absolute;z-index:2;top:0;bottom:0;left:calc(var(--c8) - var(--gutter));width:var(--gutter);pointer-events:none;
  background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.16) 55%,rgba(255,255,255,.14))}

/* ページ名 = 栞のリボン */
.bk-page{position:absolute;z-index:3;top:0;left:var(--c8);margin:0;padding:var(--s1) var(--s4) var(--s1) var(--s2);background:#d8445b;color:#fff;
  font:500 var(--pg)/1.2 var(--f-head);letter-spacing:.08em;white-space:nowrap;text-align:left;
  clip-path:polygon(0 0,100% 0,calc(100% - 20px) 50%,100% 100%,0 100%)}

/* 左のページ：絵 + 上下 40。余白に置くのは箔の角だけ */
.bk-l{position:relative;grid-column:1/7;min-width:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));column-gap:var(--gutter);align-content:center;padding-block:var(--s4);box-sizing:border-box}
.bk-l .yt{grid-column:1/-1;grid-row:1}
/* 実サムネイルは紙に貼った写真：クリームの縁 + 箔の細い罫。切り取らず、文字も重ねない（縁は外側に出すので画像の大きさは変わらない） */
.bk-l .yt-art{box-shadow:0 0 0 6px #fffaf0,0 0 0 8px var(--rule),0 10px 0 8px rgba(90,58,44,.14)}
.bk-w[data-ratio="tall"] .bk-l .yt{grid-column:2/6} /* 4列 = 384×683：左のページ（6列）の真ん中で、左端も2列目の線に乗る */
.bk-l::before{content:"";position:absolute;z-index:1;top:3px;left:3px;width:28px;height:28px;border:solid transparent;border-width:4px 0 0 4px;border-image:var(--foil) 1;pointer-events:none}

/* 右のページ：ページ名の下から 24 / 24 / 24 / 40 で積む（ボタンまでの間を引き伸ばさない） */
.bk-r{grid-column:7/-1;min-width:0;box-sizing:border-box;container:bkr/inline-size;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:var(--s3);
  padding:calc(var(--pg) * 1.2 + var(--s1) * 2 + var(--s3)) 0 var(--s4)}
.bk-t{max-width:100%;font-family:var(--hf);font-weight:var(--hw);letter-spacing:var(--hls);color:var(--ink)}
.bk-r .kv-tstep-1{--cap:40px}.bk-r .kv-tstep-2{--cap:32px}.bk-r .kv-tstep-3{--cap:28px}
@media (min-width:768px){.bk-r .kv-tstep-1{--cap:64px}.bk-r .kv-tstep-2{--cap:48px}.bk-r .kv-tstep-3{--cap:40px}}
@media (min-width:1280px){.bk-r .kv-tstep-1{--cap:72px}}
/* ブックの高さ（絵 + 80）に収める：3行は 40 まで、チップがある 2行は 56 まで */
@media (min-width:1024px){.bk-w[data-ratio="wide"] .bk-r:has(.bk-chips) .kv-tstep-1[data-lines="2"]{--cap:48px}}
@media (min-width:601px){.bk-r [data-em]{font-size:min(24px,var(--cap))}} /* 600 以下は kv-tsp-N / kv-tsq-N（titleStepCSS） */
.bk-r .bk-t{line-height:1.45} /* 明朝・丸ゴの字の箱は 1.45em。全幅で箱のとおり（48px の3行でも行の箱が重ならない） */
.bk-r .sx-foil{width:100%}
.bk-chips{display:flex;flex-wrap:wrap;gap:var(--s1)}
@media (min-width:1024px){.bk-chips{max-height:36px;overflow:hidden}} /* 見開きの高さが絵に従うので、チップは1行（折り返した分は出さない） */
.bk-chips li{padding:4px var(--s2);border:1.5px solid var(--rule);border-radius:999px;color:var(--tag);font:500 var(--t-credit)/1.5 var(--f-body);overflow-wrap:anywhere}
.bk-chips .is-credit{font-weight:700;color:var(--ink)}
.bk-cta{margin-top:var(--s2);display:inline-flex;align-items:center;gap:var(--s1);min-height:48px;padding:0 var(--s3);border-radius:999px;background:var(--go);color:var(--go-ink);
  font:700 var(--t-cta)/1 var(--f-body);letter-spacing:.04em;text-decoration:none;box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--rule);transition:transform 160ms var(--ease)}
.bk-cta:hover{transform:translateY(-2px)}
.bk-cta:active{transform:scale(.97)}
.bk-play{width:16px;height:16px;flex:none}

/* 9:16 の作品：右のページの積み（作品名〜ボタン）を絵の縦の中央に置く。栞の分だけ上下を同じ高さ空ける */
@media (min-width:1024px){
  .bk-w[data-ratio="tall"] .bk-r{justify-content:center;padding-block:calc(var(--pg) * 1.2 + var(--s1) * 2 + var(--s3))}
}

/* 1023 以下：ページを縦に重ねる */
@media (max-width:1023px){
  .bk-w{display:flex;flex-direction:column;height:auto;align-items:stretch}
  .bk-w::after{display:none}
  .bk-page{position:relative;left:auto;width:max-content;margin:0 0 var(--s2) auto} /* 絵の上に重ねない：本の上に置く */
  .bk-l,.bk-w[data-ratio="tall"] .bk-l{display:block;padding:0}
  .bk-l::before{display:none}
  .bk-w[data-ratio="tall"] .bk-l .yt{width:min(320px,100%);margin-inline:auto}
  .bk-r{padding:var(--s3) 0}
}
@media (max-width:640px){
  .bk-w[data-ratio="tall"] .bk-l .yt{width:min(260px,100%)} /* 縦の画像：カードを重ねず、下に続ける */
  .bk-r{padding-top:var(--s2);gap:var(--s2)}
  .bk-chips{max-height:36px;overflow:hidden}
  .bk-w[data-ratio="tall"] .bk-cta{margin-top:var(--s1)}
  .bk-cta{min-height:52px}
  .hero{padding-top:var(--bleed)}
  .bk-page{padding:var(--s1) var(--s3) var(--s1) var(--s2)}
}
/* 検査外の幅（1024〜1279、360 未満）で長いページ名の栞がはみ出さない */
@media (min-width:1024px) and (max-width:1279px){.bk{--pg:28px}}
@media (max-width:640px){.bk{--pg:28px}}
@media (max-width:389px){.bk-r .bk-t{letter-spacing:0}} /* kv-tsq-N は字間なしの幅で 280 に収めた段 */
@media (max-width:359px){.bk{--pg:24px}.bk-page{letter-spacing:.04em}}
`;
