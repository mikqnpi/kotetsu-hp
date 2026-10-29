// sx-mood: mood（sweet / cool / dark）= 紙 + 箔。ヒーローと一覧の両方が読む変数だけ。
//   箔の罫：sweet = 金、cool = 銀、dark = 赤。文字色は紙に対して 4.5:1 以上。
export const sxMood = String.raw`
[data-mood="sweet"]{--paper:#ffe6ec;--ink:#5a3a2c;--tag:#7a4a3a;--rule:#c9a15a;--foil:linear-gradient(90deg,#e9c46a,#c9a15a 40%,#f8e6b4 62%,#b98a3a);--go:#b8324a;--go-ink:#fff;--seal:#e3bd68;--seal-line:#5a3a2c;--seal-ink:#8a5b1e;--hf:var(--f-head);--hw:500;--hls:.02em}
[data-mood="cool"]{--paper:#dff2ee;--ink:#16263f;--tag:#35507a;--rule:#9aa8b8;--foil:linear-gradient(90deg,#f4f7fa,#a9b4c1 40%,#eef2f6 62%,#8c99a8);--go:#1f3b66;--go-ink:#fff;--seal:#c4ccd6;--seal-line:#16263f;--seal-ink:#35507a;--hf:var(--f-mincho);--hw:700;--hls:.04em}
[data-mood="dark"]{--paper:#33201b;--ink:#f7eadf;--tag:#e8d2bd;--rule:#c8324a;--foil:linear-gradient(90deg,#7a1020,#e0203c 50%,#7a1020);--go:#a3202f;--go-ink:#fff;--seal:#a3202f;--seal-line:#5a0f18;--seal-ink:#6f1220;--hf:var(--f-mincho);--hw:700;--hls:.04em}
.sx-seal{width:64px;height:64px;flex:none;filter:drop-shadow(0 2px 0 rgba(0,0,0,.22))}
.sx-seal .s-bg{fill:var(--seal);stroke:var(--seal-line);stroke-width:2.5;stroke-linejoin:round}
.sx-seal .s-ring{fill:none;stroke:var(--seal-line);stroke-width:1.5;stroke-opacity:.6}
.sx-seal .s-paw{color:var(--seal-ink)}
.sx-foil{display:block;height:4px;border-radius:2px;background:var(--foil)}
`;
