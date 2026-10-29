// 店内ギャラリーの壁：mood トークン・壁紙（ギンガム／紺の縦じま／ダマスク）・ピクチャーレール・腰板（全幅）
//   [data-mood] は .gx（壁）／.gx-work（主役）／.gx-mini（一覧の額）に付く。色は全部ここ。
//   --wall 壁の地／--ink 文字／--brass 真鍮の文字／--rule 真鍮の罫／--fr 額の木／--fr-edge 額の縁／--mat マット／--go-* ボタン／--glow 光（r,g,b）
export const gWallHTML = `<div class="gx-wall" data-decor="bg" aria-hidden="true"><i class="gx-wp gx-wp-sweet"></i><i class="gx-wp gx-wp-cool"></i><i class="gx-wp gx-wp-dark"></i><i class="gx-wains"></i></div>`;

export const gWallCSS = String.raw`
[data-mood="sweet"]{--wall:#fff6ea;--ink:#5a3a2c;--brass:#8a6418;--rule:#c9a15a;--fr:#ffffff;--fr-edge:#5a3a2c;--mat:#fff6ea;--go-bg:#c0344c;--go-fg:#ffffff;--glow:255,226,196}
[data-mood="cool"]{--wall:#18274a;--ink:#f4efe4;--brass:#e8c982;--rule:#c9a15a;--fr:#c9a15a;--fr-edge:#3c2a10;--mat:#16233f;--go-bg:#e8c982;--go-fg:#16233f;--glow:140,185,255}
[data-mood="dark"]{--wall:#120a0c;--ink:#f4e8e4;--brass:#e8c982;--rule:#c9a15a;--fr:#5a1424;--fr-edge:#1d0409;--mat:#0e0708;--go-bg:#a82444;--go-fg:#ffffff;--glow:255,176,96}

.gx{position:relative;isolation:isolate;overflow:clip;background-color:var(--wall);color:var(--ink);transition:background-color 400ms ease,color 400ms ease}
.gx-wall{position:absolute;inset:0;z-index:-1;pointer-events:none}
.gx-wp{position:absolute;inset:0;opacity:0;transition:opacity 400ms ease}
.gx-wp-sweet{background-color:#fff6ea;background-image:repeating-linear-gradient(0deg,rgba(216,68,91,.17) 0 24px,transparent 24px 48px),repeating-linear-gradient(90deg,rgba(216,68,91,.17) 0 24px,transparent 24px 48px)}
.gx-wp-cool{background-color:#18274a;background-image:repeating-linear-gradient(90deg,transparent 0 34px,rgba(120,150,210,.26) 34px 37px,transparent 37px 44px),linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,0,0,.2))}
.gx-wp-dark{background-color:#120a0c;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='104' viewBox='0 0 84 104'%3E%3Cg fill='none' stroke='rgb(74,24,38)' stroke-width='2'%3E%3Cpath d='M42 6C56 24 56 42 42 54C28 42 28 24 42 6Z'/%3E%3Cpath d='M42 54C56 70 56 86 42 100C28 86 28 70 42 54Z'/%3E%3Cpath d='M0 54C14 54 22 62 26 70M84 54C70 54 62 62 58 70M0 2C14 2 22 10 26 18M84 2C70 2 62 10 58 18'/%3E%3Ccircle cx='42' cy='54' r='5'/%3E%3C/g%3E%3C/svg%3E"),radial-gradient(ellipse at 50% 30%,rgba(120,20,44,.22),transparent 70%)}
.gx[data-mood="sweet"] .gx-wp-sweet,.gx[data-mood="cool"] .gx-wp-cool,.gx[data-mood="dark"] .gx-wp-dark{opacity:1}
/* 腰板：1 列目から 12 列目の外まで、全幅に通す。戻る札が乗る高さ */
.gx-wains{position:absolute;left:0;right:0;bottom:0;height:160px;background-color:var(--wn);background-image:linear-gradient(90deg,var(--wl) 0 3px,transparent 3px),linear-gradient(var(--wl) 0 3px,transparent 3px);background-size:120px 100%,100% 100%;background-position:0 12px;border-top:12px solid var(--wr);box-shadow:inset 0 5px 0 rgba(0,0,0,.18);transition:background-color 400ms ease,border-color 400ms ease}
.gx[data-mood="sweet"]{--wn:#ecd6b8;--wl:rgba(90,58,44,.28);--wr:#fff6ea}
.gx[data-mood="cool"]{--wn:#0e1a36;--wl:rgba(201,161,90,.4);--wr:#c9a15a}
.gx[data-mood="dark"]{--wn:#1b0a10;--wl:rgba(140,43,63,.55);--wr:#5a1424}
/* ピクチャーレール（ヒーローの上端、全幅）。額はひもでここから掛かる */
.gx-stage{position:relative}
.gx-stage::before{content:"";position:absolute;left:0;right:0;top:0;height:12px;background:linear-gradient(#ecd48f,#c9a15a 55%,#8f6d2e);border-bottom:2.5px solid #5a3a2c;box-shadow:0 5px 0 rgba(0,0,0,.18);pointer-events:none}
@media (prefers-reduced-motion:reduce){.gx,.gx-wp,.gx-wains{transition:none}}
`;
