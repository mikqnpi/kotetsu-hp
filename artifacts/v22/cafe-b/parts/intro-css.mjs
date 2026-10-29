// OP（オープニング）の CSS。動きは transform / opacity / clip-path / stroke-dashoffset のみ。
// 時間軸（秒）：日よけ 0–.54 / 看板 .35–.75 落ちて .8–1.7 揺れて止まる / ベル .4–2.0（強く揺れるのは .4–1.0）
//   カップ .8–1.3 + 湯気 .8–2.4 / 黒板 1.1–1.5 / チョーク（クリップのワイプ）1.3–2.1 / シャッター 2.1–2.62 / 全体 2.62–2.68
export const introCSS = String.raw`
/* ---- 土台：初期値は display:none。head のスクリプトが html.intro-on を付けたときだけ出す ---- */
#intro{display:none;--e:cubic-bezier(.22,1,.36,1);--bw:clamp(84px,8.3vw,120px);--cw:clamp(130px,12.5vw,190px);--sc:calc(var(--sx,calc(55.8vw - 102px)) + 102px);--B:max(72vh,575px);position:fixed;inset:0;z-index:9000;overflow:hidden;pointer-events:auto;contain:layout paint;animation:io-out 60ms linear 2.62s both}
.intro-on #intro{display:grid}
.intro-hold #intro{animation-fill-mode:backwards}
#intro *,#intro *::before,#intro *::after{box-sizing:border-box}
#intro svg{display:block;overflow:visible}
#intro-skip{display:none;position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:9100;min-width:48px;min-height:48px;padding:0 22px;align-items:center;justify-content:center;border:2.5px solid #5a3a2c;border-radius:999px;background:#fff;color:#5a3a2c;font:700 17px/1 'Zen Kaku Gothic New',sans-serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 3px 0 rgba(90,58,44,.18);transition:transform 160ms var(--ease,cubic-bezier(.22,1,.36,1))}
.intro-on #intro-skip{display:inline-flex}
#intro-skip:hover{transform:translateY(-1px)}
#intro-skip:active{transform:scale(.96)}
#intro-skip:focus-visible{outline:3px solid #d8445b;outline-offset:3px}
@media (prefers-reduced-motion:reduce){#intro,#intro-skip{display:none!important}}

/* ---- 上の帯（ヘッダーと同じ見た目）と日よけ。ヒーローの日よけと同じ座標 ---- */
.i-strip{position:absolute;left:0;right:0;top:0;height:62px;background:#fff6ea;border-bottom:2.5px solid #5a3a2c;z-index:6}
.i-rail{position:absolute;left:0;top:62px;width:100%;height:18px;z-index:8}
.i-awn{position:absolute;left:0;top:76px;width:100%;height:78px;z-index:7;transform-origin:50% 0;filter:drop-shadow(0 5px 0 rgba(90,58,44,.15));animation:io-awn 540ms cubic-bezier(.33,1,.68,1) both}
.i-awn svg{width:100%;height:78px}

/* ---- 波板シャッター：横リブ・金属のつや・ガイドレール・下の持ち手。店先の絵がそのまま乗っていて、一緒に巻き上がる ---- */
.i-shop{position:absolute;left:0;right:0;top:76px;bottom:0;overflow:hidden;z-index:1;background:transparent}
.i-shutter{position:absolute;inset:0;overflow:hidden;background:repeating-linear-gradient(180deg,#fff8e8 0,#f6e7cb 5px,#e6cfab 14px,#cfb48c 19px,#5a3a2c 19px,#5a3a2c 22px);animation:io-shut 520ms cubic-bezier(.6,.02,.2,1) 2.1s both;will-change:transform}
.i-props{position:absolute;inset:0}
.i-glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 52%,rgba(255,214,120,.78),rgba(255,226,150,.3) 60%,rgba(255,226,150,.1));mix-blend-mode:multiply;animation:io-glow 640ms linear 1.45s both}
.i-ov{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 19px,rgba(90,58,44,.15) 19px 22px)}
.i-sheen{position:absolute;top:0;bottom:0;left:0;width:34%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);transform:translateX(-130%) skewX(-16deg);animation:io-sheen 1900ms ease-in-out .2s both}
.i-rl,.i-rr{position:absolute;top:0;bottom:0;width:14px;background:linear-gradient(90deg,#b99d78,#dcc39e 55%,#c9ae86);border:solid #5a3a2c;border-width:0}
.i-rl{left:0;border-right-width:2.5px}
.i-rr{right:0;border-left-width:2.5px}
.i-hem{position:absolute;left:0;right:0;bottom:0;height:26px;background:linear-gradient(#f6e7cb,#d9bf99);border-top:2.5px solid #5a3a2c}
.i-hem::after{content:"";position:absolute;left:50%;top:50%;width:84px;height:13px;margin:-6px 0 0 -42px;border:2.5px solid #5a3a2c;border-radius:7px;background:#c9a15a}

/* ---- 黒板：脚なしの壁掛け。字は u（盤面の 1/640）で決める。1440 では 62px、390 では 36px ---- */
.i-board{--u:calc(100cqw/640);position:absolute;left:3vw;top:104px;width:clamp(300px,calc(var(--sx,calc(55.8vw - 102px)) - 3vw - 26px),660px);aspect-ratio:640/244;container-type:inline-size;transform-origin:50% 0;animation:io-bpop 400ms var(--e) 1.1s both}
.i-board>svg{position:absolute;left:0;top:0;width:100%;height:100%}
.i-face{position:absolute;left:calc(24*var(--u));top:calc(22*var(--u));width:calc(592*var(--u));height:calc(200*var(--u));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f4f1ea}
.i-ic{width:calc(28*var(--u));height:calc(28*var(--u))}
.i-ic svg,.i-ul svg,.i-hr svg{width:100%;height:100%}
.i-line{position:relative;margin-top:calc(2*var(--u));display:inline-block}
.i-write{display:block;white-space:nowrap;font:400 calc(63*var(--u))/1.2 'Yomogi',cursive;letter-spacing:0;color:#f4f1ea;filter:url(#caf-chalk)}
.i-ul{width:calc(330*var(--u));height:calc(14*var(--u));margin-top:calc(2*var(--u))}
.i-hearts{display:flex;gap:calc(14*var(--u));margin-top:calc(8*var(--u))}
.i-hr{width:calc(30*var(--u));height:calc(30*var(--u))}
.i-wp{animation:io-wipe 160ms linear 1.3s both}
.i-write{animation:io-wipe 600ms steps(18) 1.36s both}
.i-wu{animation:io-wipe 130ms linear 1.96s both}
.i-hr:nth-child(1){animation:io-chpop 200ms var(--e) 1.92s both}
.i-hr:nth-child(2){animation:io-chpop 200ms var(--e) 1.98s both}
.i-hr:nth-child(3){animation:io-chpop 200ms var(--e) 2.04s both}
.i-run{position:absolute;inset:0;pointer-events:none;animation:io-run 600ms steps(18) 1.36s both}
.i-run::after{content:"";position:absolute;right:-4px;top:44%;width:calc(8*var(--u));height:calc(26*var(--u));border-radius:2px;background:#fff;transform:rotate(30deg);box-shadow:0 0 7px 2px rgba(255,255,255,.45);animation:io-stub 600ms linear 1.36s both}

/* ---- 大きなラテカップ（中央）と湯気 3 本。湯気は stroke-dashoffset で立ちのぼって消え、もう一度立つ ---- */
.i-cupw{position:absolute;left:var(--sc);bottom:calc(100vh - var(--B) - 16px);width:var(--cw);transform:translateX(-50%)}
.i-cupin{display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%;animation:io-cup 520ms var(--e) .8s both}
.i-steam{width:70%;height:auto;aspect-ratio:120/112;margin-bottom:-5%}
.i-cup{width:100%;height:auto;aspect-ratio:160/97}
.i-shelf{display:block;width:128%;height:16px;margin-top:-3px;border:2.5px solid #5a3a2c;border-radius:8px;background:linear-gradient(#f0dcbc,#d9bf99);box-shadow:0 5px 0 rgba(90,58,44,.15)}
.i-sc{fill:none;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:io-sdraw 800ms ease-in-out .8s 2 both}
.i-sw{stroke:#fff;stroke-width:8;stroke-opacity:.95}
.i-sk{stroke:#5a3a2c;stroke-width:2.6;stroke-opacity:.6}
.i-cl:nth-child(2) .i-sc{animation-delay:.9s}
.i-cl:nth-child(3) .i-sc{animation-delay:1s}

/* ---- きらめき（金の 4 点星）。チョークが走る間、カップと黒板のまわりで順にはじける ---- */
.i-spk{position:absolute;width:30px;height:30px;background:#e0b04a;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);pointer-events:none;opacity:0;animation:io-spk 480ms ease-out both}
.i-s1{left:-30%;top:46%;animation-delay:1.5s}
.i-s2{right:-30%;top:34%;animation-delay:1.64s}
.i-s3{left:92%;top:78%;width:22px;height:22px;animation-delay:1.78s}
.i-s4{right:-3%;top:-14%;animation-delay:1.86s}
.i-s5{left:-3%;bottom:-6%;width:24px;height:24px;animation-delay:1.98s}

/* ---- 大きなドアベル + 「カランコロン」（黒板色の札にチョーク白） ---- */
.i-bellw{position:absolute;left:84vw;top:70px;width:var(--bw);transform:translateX(-50%)}
.i-bell{transform-origin:50% 0;animation:io-bell 1600ms ease-in-out .4s both}
.i-chain{display:block;width:3px;height:22px;margin:0 auto;background:#5a3a2c;box-shadow:0 0 0 1px #c9a15a inset}
.i-bell svg{width:100%;height:auto;aspect-ratio:60/70}
.i-tagw{position:absolute;left:84vw;top:calc(104px + var(--bw)*1.167);transform:translateX(-50%)}
.i-tag{display:flex;gap:.12em;margin:0;padding:6px 16px 8px;white-space:nowrap;font:500 34px/1.1 'Kiwi Maru',serif;letter-spacing:.04em;color:#f4f1ea;background:#2f3a33;border:3px solid #8a5a3c;border-radius:14px;box-shadow:0 5px 0 rgba(90,58,44,.2);transform:rotate(-4deg)}
.i-tag span{display:block;animation:io-pop 520ms var(--e) .55s both}
.i-tag span+span{animation-delay:.78s}

/* ---- ドア（シャッターに描かれた店のドア） ---- */
.i-door{position:absolute;left:84vw;bottom:44px;width:min(12.6vw,182px,calc((100vh - 430px)*.588));aspect-ratio:200/340;transform:translateX(-50%);animation:io-door 360ms var(--e) .5s both}
.i-door>svg{position:absolute;inset:0;width:100%;height:100%}

/* ---- 吊り看板（ヒーローの看板と同じ位置・大きさ。位置は runtime が --sx/--sy/--sw に入れる） ---- */
.i-sign{position:absolute;left:var(--sx,calc(55.8% - 102px));top:var(--sy,106px);width:var(--sw,204px);z-index:5;animation:io-sdrop 400ms cubic-bezier(.22,1,.36,1) .35s both}
.i-sway{transform-origin:50% -40%;animation:io-sway 900ms ease-out .8s both}
.i-sway svg{width:100%;height:auto;aspect-ratio:204/254;filter:drop-shadow(0 6px 0 rgba(90,58,44,.12))}

/* ---- キーフレーム ---- */
@keyframes io-awn{0%{transform:scaleY(.04)}60%{transform:scaleY(1.06)}100%{transform:scaleY(1)}}
@keyframes io-sdrop{0%{opacity:0;transform:translateY(-70px)}35%{opacity:1}100%{opacity:1;transform:none}}
@keyframes io-sway{0%{transform:rotate(0)}16%{transform:rotate(6deg)}36%{transform:rotate(-4.2deg)}56%{transform:rotate(2.4deg)}76%{transform:rotate(-1deg)}100%{transform:rotate(0)}}
@keyframes io-bell{0%{transform:rotate(0)}6%{transform:rotate(30deg)}14%{transform:rotate(-26deg)}22%{transform:rotate(20deg)}30%{transform:rotate(-15deg)}38%{transform:rotate(10deg)}47%{transform:rotate(-6deg)}60%{transform:rotate(3.5deg)}78%{transform:rotate(-2deg)}100%{transform:rotate(0)}}
@keyframes io-pop{0%{opacity:0;transform:scale(.4) translateY(8px)}35%{opacity:1;transform:scale(1.22) translateY(-3px)}60%{transform:scale(.94)}100%{opacity:1;transform:scale(1)}}
@keyframes io-cup{0%{opacity:0;transform:scale(.5) translateY(16px)}55%{opacity:1;transform:scale(1.08) translateY(-3px)}100%{opacity:1;transform:none}}
@keyframes io-sdraw{0%{stroke-dashoffset:1;transform:translateY(6px)}45%{stroke-dashoffset:0;transform:none}70%{stroke-dashoffset:0;transform:none}100%{stroke-dashoffset:-1;transform:translateY(-8px)}}
@keyframes io-bpop{0%{opacity:0;transform:translateY(-26px) rotate(-3deg)}60%{opacity:1;transform:translateY(3px) rotate(1deg)}100%{opacity:1;transform:none}}
@keyframes io-door{0%{opacity:0;transform:translateX(-50%) translateY(18px)}100%{opacity:1;transform:translateX(-50%)}}
@keyframes io-wipe{from{clip-path:inset(-4px 100% -4px 0)}to{clip-path:inset(-4px -4px -4px 0)}}
@keyframes io-run{from{transform:translateX(-100%)}to{transform:translateX(0)}}
@keyframes io-stub{0%{opacity:0}5%{opacity:1}94%{opacity:1}100%{opacity:0}}
@keyframes io-chpop{0%{opacity:0;transform:scale(.3) rotate(-14deg)}100%{opacity:1;transform:none}}
@keyframes io-spk{0%{opacity:0;transform:scale(0) rotate(-40deg)}45%{opacity:1;transform:scale(1.25) rotate(10deg)}100%{opacity:0;transform:scale(.4) rotate(50deg)}}
@keyframes io-glow{from{opacity:0}to{opacity:1}}
@keyframes io-sheen{from{transform:translateX(-130%) skewX(-16deg)}to{transform:translateX(560%) skewX(-16deg)}}
@keyframes io-shut{0%{transform:translateY(0)}14%{transform:translateY(9px)}100%{transform:translateY(calc(-100% - 6px))}}
@keyframes io-out{from{opacity:1}to{opacity:0}}
`;

export const introCSSsp = String.raw`
/* ---- 〜900px：縦に積む。ベルは左、札は右（2 行）、黒板は全幅、カップは中央、ドアは右下 ---- */
@media (max-width:900px){
  #intro{--bw:clamp(72px,26vw,120px);--cw:clamp(120px,42vw,190px);--sc:calc(var(--sx,calc(50vw - 70px)) + 70px);--bd:min(94vw,520px);--B:max(78vh,calc(310px + var(--bd)*.381 + var(--cw)*1.26))}
  .i-rl,.i-rr{width:10px}
  .i-board{left:0;right:0;margin:0 auto;top:max(224px,calc(104px + var(--bw)*1.167 + 12px));width:var(--bd)}
  .i-bellw{left:max(3vw,10px);transform:none}
  .i-tagw{left:auto;right:2vw;top:92px;transform:none}
  .i-tag{flex-direction:column;align-items:center;gap:0;font-size:32px;padding:4px 8px 6px;border-width:2.5px;transform:rotate(-3deg)}
  .i-door{left:auto;right:3vw;width:clamp(66px,20vw,100px);transform:none;animation-name:io-door2}
}
@media (max-width:340px){.i-door{display:none}}
@keyframes io-door2{0%{opacity:0;transform:translateY(18px)}100%{opacity:1;transform:none}}
`;
