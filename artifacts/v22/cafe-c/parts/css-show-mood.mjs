// css-show-mood: アートの枠と mood（カードの「味」＝紙と箔）。
//   mood を足す／変えるときは、[data-mood] の変数ブロックと .sh-art[data-mood] の ::before（色の光）・::after（ビネット）だけを触る。
//   仮の絵は立ち絵の顔（wide = crops.head / tall = crops.bust）を枠いっぱいに敷き、mood の処理（duotone / mono / screen）＋ビネットで「ポートレート」に見せる。
export const cssShowMood = String.raw`
/* ---- mood = paper + foil (variables used by .sh-card and .sh-mini) ---- */
[data-mood="sweet"]{--paper:#ffe6ec;--ink:#5a3a2c;--tag:#7a4a3a;--rule:#c9a15a;--foil:linear-gradient(90deg,#f3d58c,#c9a15a 40%,#f8e6b4 62%,#b98a3a);--go:#b8324a;--go-ink:#fff;--seal:#e3bd68;--seal-line:#5a3a2c;--seal-ink:#8a5b1e}
[data-mood="cool"]{--paper:#dff2ee;--ink:#16263f;--tag:#35507a;--rule:#9aa8b8;--foil:linear-gradient(90deg,#f4f7fa,#a9b4c1 40%,#eef2f6 62%,#8c99a8);--go:#1f3b66;--go-ink:#fff;--seal:#c4ccd6;--seal-line:#16263f;--seal-ink:#35507a}
[data-mood="dark"]{--paper:#33201b;--ink:#f7eadf;--tag:#e8d2bd;--rule:#c9a15a;--foil:linear-gradient(90deg,#8a6a2c,#c9a15a 45%,#8a6a2c);--go:#a3202f;--go-ink:#fff;--seal:#a3202f;--seal-line:#5a0f18;--seal-ink:#6f1220}

/* ---- the art slot: the whole cover face (z: bg 0 / figure 1 / light 2 / vignette 3) ---- */
.sh-art{position:relative;margin:0;overflow:hidden;width:100%;aspect-ratio:16/9;background:#f6d4dc;isolation:isolate}
.sh-art[data-ratio="tall"]{aspect-ratio:3/2}
.sh-art::before,.sh-art::after{content:"";position:absolute;inset:0;pointer-events:none}
.sh-art::before{z-index:2}
.sh-art::after{z-index:3}
.sh-art canvas{position:absolute;z-index:1;display:block;top:0;height:100%}
.sh-art[data-ratio="wide"] canvas{left:0;width:100%}
.sh-art[data-ratio="tall"] canvas.sh-main{left:50%;width:auto;aspect-ratio:9/16;transform:translateX(-50%)}
.sh-art canvas.sh-bgc{z-index:0;left:0;width:100%;filter:blur(16px) brightness(.78) saturate(1.1);transform:scale(1.12)}
.sh-art [data-kv-fallback]{position:absolute;z-index:1;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.sh-art [data-kv-fallback][hidden]{display:none}
/* real artwork (works.mjs art): wide fills the frame, tall sits in the middle over a blurred copy of itself */
.sh-art .sh-img{position:absolute;z-index:1;top:0;height:100%;display:block;object-fit:cover}
.sh-art[data-ratio="wide"] .sh-img{left:0;width:100%}
.sh-art[data-ratio="tall"] .sh-img{left:50%;width:auto;aspect-ratio:9/16;transform:translateX(-50%)}
.sh-art .sh-ext{position:absolute;z-index:0;inset:-8%;width:116%;height:116%;max-width:none;object-fit:cover;filter:blur(26px) saturate(1.1);opacity:.8}
.sh-art[data-real]::before,.sh-art[data-real]::after{display:none}

/* sweet: milk-pink duotone portrait, soft white glow, rose vignette */
.sh-art[data-mood="sweet"]::before{background:radial-gradient(ellipse 60% 70% at 50% 34%,rgba(255,255,255,.34),transparent 70%),radial-gradient(circle,rgba(255,255,255,.34) 0 7px,transparent 8px) 0 0/46px 46px}
.sh-art[data-mood="sweet"]::after{background:radial-gradient(ellipse 78% 88% at 50% 46%,transparent 52%,rgba(156,42,74,.42) 100%),linear-gradient(0deg,rgba(156,42,74,.24),transparent 28%)}

/* cool: mono portrait, blue light from the left, deep navy vignette, fine scanlines */
.sh-art[data-mood="cool"]::before{background:linear-gradient(100deg,rgba(70,140,255,.46),rgba(70,140,255,0) 64%),repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px);mix-blend-mode:screen}
.sh-art[data-mood="cool"]::after{background:radial-gradient(ellipse 78% 88% at 50% 46%,transparent 46%,rgba(6,18,44,.74) 100%)}

/* dark: screen-tone portrait, wine shadow, slow flicker (ambient, 9s) */
.sh-art[data-mood="dark"]::before{background:radial-gradient(ellipse 60% 70% at 50% 44%,rgba(163,32,47,.2),transparent 70%);mix-blend-mode:screen}
.sh-art[data-mood="dark"]::after{background:radial-gradient(ellipse 76% 88% at 50% 46%,rgba(0,0,0,0) 30%,rgba(60,2,18,.9) 100%);animation:sh-flick 9s ease-in-out infinite alternate}
@keyframes sh-flick{0%{opacity:.82}45%{opacity:1}62%{opacity:.9}100%{opacity:1}}

/* mobile: the art fills the card's width; tall works fill a 9:16 frame */
@media (max-width:719px){
  .sh-card[data-ratio="tall"] .sh-art{aspect-ratio:9/16}
  .sh-art[data-ratio="tall"] canvas.sh-main{left:0;width:100%;aspect-ratio:auto;transform:none}
  .sh-art[data-ratio="tall"] canvas.sh-bgc{display:none}
}
`;
