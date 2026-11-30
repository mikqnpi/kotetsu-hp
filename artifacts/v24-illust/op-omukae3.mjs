// お出迎え3 のオープニング「おやすみ → おはよう！」（4.8 秒。2 拍と退場）。設計は Fable 5.2（2026-11-30）、組み直し（5 場面 6.4 秒 → 2 拍 4.8 秒）は利用者の「速すぎる・長い」への対応。5 場面版は artifacts/_bak/op-5scene-20261130/。参考は tools/references-op.md と nata。
// コンセプト：寝顔にゆっくり寄る → まばたき 1 回 → 空へ飛び出す → 台所の窓から店先へ。夜は明朝（Shippori Mincho B1 800）、朝はポップ（Mochiy Pop One）。
// 場面（秒）：B1 おやすみ 0〜1.5（暗。文字は 1 字 0.5 秒をずらして出し、寝顔は linear で寄る）→ 1.3〜1.88 まぶた（閉じ 0.2・黒 0.08・開き 0.3。全画面の切り替えはここ 1 回だけ）
//   → 1.54 に B4 おはよう！へカット（こてつが 0.85 秒の ease-out で入り、入りと同時に 3.72 秒まで linear でゆっくり寄る。「おはよう」は 1 字 0.5 秒をずらして出す。止めの印象は約 1.3 秒）
//   → 3.8 に B5 台所へカット（丸い窓が 0.45 秒で開き、こてつ・ロゴ・タグラインが出る）→ 4.3〜4.8 に丸い窓が広がり、こてつとロゴが店先の位置と大きさまで動く（店先を測って合わせる。下の js）→ 4.55〜4.8 に OP ごと透かして店先へ溶ける（クリームは重ねない）
// 場面の出入りは steps(1,start) の 1ms（steps(1) だと再生後に from の値へ戻って暗い面だけになる）。粒状の質感・周辺の暗がり・隅の KOTETSU は動かさない。
// 絵は f10/omukae3.assets.json の omukae3-op-*（sleep・am・jump。dawn・room・noho・odoroki・niko は 2 拍にして使わない）と、全案共通の bg-stars・logo、店先と同じ omukae3-kitchen・omukae3-kote。
// 動かすのは transform（translate・rotate・scale）・opacity・clip-path だけ。1 つの登場の動きは 0.45 秒以上（まばたきだけ 0.2〜0.3 秒）。
// 殻の規則：クラスは omukae3- で、規則は .p-omukae3 で、@keyframes は omukae3- で始める（f10/shell.mjs）。
import { opBase, opWait, chars, sizes } from './op-common.mjs';

const p = 'omukae3-op';
const S = '.p-omukae3';
const c = (n) => n.split(' ').map((t) => `${p}-${t}`).join(' ');
const NARROW = '(max-width:699px),(max-aspect-ratio:3/4)';
const MINCHO = 'おやすみKOTETSU';
// オープニングだけで使う書体（使う文字だけに絞る）。OP を流すときだけ opWait が読む（?intro=0 では取りに行かない）
const MINCHO_CSS = `https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@800&display=swap&text=${encodeURIComponent(MINCHO)}`;
const POP = 'おはようからおやすみまで寄り添う子犬系VTuberKOTETSU';

const html = (D) => {
  const img = (key, sz, cls) => D.img(key, { sizes: sz }).replace('<img', `<img class="${c(cls)}"`);
  const grain = `<i class="${c('grain')}"></i>`;
  const lab = `<i class="${c('lab')} ${c('min')}">KOTETSU</i>`;
  return `<div class="${p} ${c('wait')} ${c('r')}">
<div class="${c('sc')} ${c('s1')}"><div class="${c('z')}">${img('bg-stars', '100vw', 'full sky')}
 <svg class="${c('con')}" viewBox="0 0 300 120" focusable="false"><polyline points="8,90 70,40 150,62 214,18 290,44" fill="none" stroke="rgba(255,241,196,.5)" stroke-width=".7"/><g fill="#fff1c4"><circle cx="8" cy="90" r="2"/><circle cx="70" cy="40" r="2.6"/><circle cx="150" cy="62" r="1.8"/><circle cx="214" cy="18" r="3"/><circle cx="290" cy="44" r="2"/></g></svg>
 <div class="${c('fw')}">${img('omukae3-op-sleep', sizes('90vh', 'calc(100vh * 1.32)'), 'face')}</div><i class="${c('blue')}"></i><i class="${c('rim')}"></i>
 <i class="${c('bar')} ${c('bv')}"></i><i class="${c('bar')} ${c('bh')}"></i><i class="${c('moon')}"></i>
 <p class="${c('ty')} ${c('min')}">${chars('おやすみ', 150, 230)}</p>
 <i class="${c('vig')}"></i>${grain}${lab}</div></div>
<div class="${c('lids')}"><i class="${c('lt')}"></i><i class="${c('lb')}"></i></div>
<div class="${c('sc')} ${c('s4')}">${img('omukae3-op-am', sizes('140vh', 'max(100vw, calc(100vh * 1.78))'), 'full sky')}<i class="${c('sun')}"></i><i class="${c('ray')}"></i>
 <i class="${c('cl')}" style="left:-6%;top:58%;width:52vh;height:15vh"></i><i class="${c('cl')}" style="left:22%;top:66%;width:40vh;height:12vh;opacity:.8"></i>
 <p class="${c('big')} ${c('pop')}">KOTETSU KOTETSU</p>
 <p class="${c('ty')} ${c('pop')}"><span class="${c('rw')}">${chars('おは', 1700, 130)}</span><span class="${c('rw')}">${chars('よう', 1960, 130)}</span></p>
 ${img('omukae3-op-jump', sizes('66vh', 'calc(100vh * .98)'), 'jump')}
 <p class="${c('sub')} ${c('pop')}">おはようから おやすみまで</p>
 <i class="${c('cl')} ${c('fgc')}" style="right:-12%;bottom:-12%;width:70vh;height:30vh"></i><i class="${c('cl')} ${c('fgc')}" style="left:-14%;bottom:-16%;width:60vh;height:28vh"></i>
 <i class="${c('vig')}"></i>${grain}</div>
<div class="${c('sc')} ${c('s5')}">${img('omukae3-op-am', sizes('140vh', 'max(100vw, calc(100vh * 1.78))'), 'full sky')}<i class="${c('ray')}"></i><p class="${c('big')} ${c('pop')}">KOTETSU</p>
 <div class="${c('port')}">${img('omukae3-kitchen', sizes('max(100vw, calc(100vh * 1.42))', 'max(140vw, calc(100vh * 1.42))'), 'kit')}<i class="${c('glow')}"></i></div><i class="${c('ring')}"></i>
 ${img('omukae3-kote', sizes('min(110vw, 80vh)', 'calc(100vh * 1.16)'), 'kote')}
 ${img('logo', sizes('52vw', 'calc(100vh * .72)'), 'logo')}
 <p class="${c('cp')} ${c('pop')}">おはようから おやすみまで<br><b>寄り添う子犬系VTuber</b></p>
 <i class="${c('vig')}"></i>${grain}</div>

</div>`;
};

// 1 行 1 規則で書く。行頭の .§名 を .p-omukae3 から始め、§ をクラスの頭（omukae3-op-）に替える（殻の検査の規則）
const rules = (text) => text.split('\n').map((l) => {
  const m = /^(\s*)(\.§[^{]*)\{(.*)$/.exec(l);
  return m ? `${m[1]}${m[2].split(',').map((s) => `${S} ${s.trim()}`).join(',')}{${m[3]}` : l;
}).join('\n').replaceAll('§', `${p}-`);

const css = opBase({ p, S, top: '0px' }) + rules(`
/* ===== お出迎え3 のオープニング「おやすみ → おはよう！」（op-omukae3.mjs） ===== */
.§r{--night:#12103a;--moon:#fff1c4;--dawn:#ff8a4c;--aqua:#3fd2de;--berry:#e23d5e;--cream:#fff7e8;--ma:calc(var(--sh) * .02);color:var(--moon);font-family:'Zen Kaku Gothic New',sans-serif;background:var(--night);animation:§fade 250ms linear 4550ms forwards}
.§sc{position:absolute;inset:0;overflow:hidden}
.§sc img{position:absolute;height:auto}
.§sc p,.§sc i{margin:0}
.§sc p,.§sc i,.§sc div{position:absolute}
.§min,.§lab{font-family:'Shippori Mincho B1',serif;font-weight:800}
.§pop{font-family:'Mochiy Pop One',sans-serif;font-weight:400}
.§grain{inset:0;pointer-events:none;opacity:.2;mix-blend-mode:overlay;z-index:20;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.1 -.1'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")}
.§vig{inset:0;pointer-events:none;z-index:19}
.§lab{z-index:21;right:4%;top:5%;font-style:normal;font-size:calc(var(--sh) * .02);letter-spacing:.5em;color:var(--moon)}
.§full{left:50%;top:50%;width:max(100vw,calc(var(--sh) * 1.78));transform:translate(-50%,-50%)}
/* 場面の出入り：始まる時刻に 1 コマで現れ、終わる時刻に消える（最初の場面は初めから見え、最後の場面は消えない） */
.§s1{z-index:1;animation:§hide 1ms steps(1,start) 1540ms forwards}
.§s4{z-index:2;opacity:0;background:var(--aqua);animation:§show 1ms steps(1,start) 1540ms forwards}
.§s5{z-index:3;opacity:0;background:var(--aqua);animation:§show 1ms steps(1,start) 3800ms forwards}
/* ---------- B1 おやすみ（寄り） ---------- */
.§z{inset:0;transform-origin:62% 46%;animation:§z1 1500ms linear forwards}
.§s1 .§sky{transform:translate(-50%,-50%) scale(1.25)}
.§s1 .§fw{inset:0;animation:§bob 1500ms var(--io) forwards}
.§s1 .§face{right:-4%;top:6%;width:calc(var(--sh) * 1.32);transform:rotate(3deg);-webkit-mask:linear-gradient(180deg,#000 70%,transparent 97%),linear-gradient(90deg,#000 78%,transparent 98%);-webkit-mask-composite:source-in;mask:linear-gradient(180deg,#000 70%,transparent 97%),linear-gradient(90deg,#000 78%,transparent 98%);mask-composite:intersect;filter:brightness(.9) saturate(.82) contrast(1.04)}
.§s1 .§blue{inset:0;background:linear-gradient(200deg,rgba(60,70,190,.22),rgba(20,16,80,.7) 70%);mix-blend-mode:multiply;z-index:3}
.§s1 .§rim{z-index:4;right:-12%;top:-45%;width:calc(var(--sh) * 1.5);height:calc(var(--sh) * 1.5);border-radius:50%;background:radial-gradient(circle,rgba(255,241,196,.42),rgba(160,170,255,.14) 42%,transparent 66%);mix-blend-mode:screen}
.§s1 .§bar{z-index:5;background:#07061c;filter:blur(calc(var(--sh) * .012));opacity:.92}
.§s1 .§bv{left:31%;top:-5%;bottom:-5%;width:calc(var(--sh) * .045)}
.§s1 .§bh{left:-5%;right:-5%;top:86%;height:calc(var(--sh) * .05)}
.§s1 .§ty{z-index:6;left:7%;top:7%;writing-mode:vertical-rl;font-size:calc(var(--sh) * .2);line-height:1;letter-spacing:.02em;color:var(--moon);text-shadow:0 0 calc(var(--sh) * .04) rgba(255,241,196,.5)}
.§s1 .§ty span{opacity:0;animation:§fi 500ms linear var(--ct) forwards}
.§s1 .§moon{z-index:6;left:21%;top:9%;width:calc(var(--sh) * .12);height:calc(var(--sh) * .12);border-radius:50%;box-shadow:inset calc(var(--sh) * -.03) calc(var(--sh) * .012) 0 0 var(--moon);transform:rotate(-20deg)}
.§s1 .§con{z-index:2;left:36%;top:4%;width:calc(var(--sh) * .9);clip-path:inset(0 100% 0 0);animation:§draw 700ms linear 300ms forwards}
.§s1 .§vig{background:radial-gradient(ellipse at 62% 46%,transparent 40%,rgba(5,4,26,.78) 100%)}
/* 黒いまぶた：1.3 秒に上下から閉じ（200ms）、1.5〜1.58 秒は黒、1.58〜1.88 秒に開く。黒の間（1.54 秒）に B4 へ替わる */
.§lids{position:absolute;inset:0;z-index:5;pointer-events:none;animation:§hide 1ms steps(1,start) 1880ms forwards}
.§lids i{position:absolute;left:0;right:0;height:51%;background:#04030f;scale:1 0}
.§lt{top:0;transform-origin:50% 0;animation:§lid 200ms var(--out) 1300ms forwards,§lidr 300ms var(--io) 1580ms forwards}
.§lb{bottom:0;transform-origin:50% 100%;animation:§lid 200ms var(--out) 1300ms forwards,§lidr 300ms var(--io) 1580ms forwards}
/* ---------- B4 おはよう！（山場） ---------- */
.§s4 .§sky{transform:translate(-50%,-50%) scale(1.1)}
.§s4 .§ray{left:calc(78% - 150vmax);top:calc(8% - 150vmax);width:300vmax;height:300vmax;background:repeating-conic-gradient(from 4deg,rgba(255,255,255,.3) 0 6deg,transparent 6deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 42%);mask:radial-gradient(circle,#000 0,transparent 42%);animation:§rot 2100ms linear 1580ms forwards}
.§s4 .§sun{left:78%;top:8%;width:calc(var(--sh) * 1.3);height:calc(var(--sh) * 1.3);margin:calc(var(--sh) * -.65) 0 0 calc(var(--sh) * -.65);border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,246,190,.95) 16%,rgba(255,226,120,.4) 36%,transparent 62%)}
.§cl{background:#fff;border-radius:50%;filter:blur(calc(var(--sh) * .02))}
.§s4 .§ty{z-index:3;left:5%;top:6%;font-size:calc(var(--sh) * .26);line-height:1.02;color:#fff;letter-spacing:-.03em;transform:rotate(-6deg);text-shadow:calc(var(--sh) * .012) calc(var(--sh) * .012) 0 var(--berry),calc(var(--sh) * .026) calc(var(--sh) * .026) 0 #1b6f8f;white-space:nowrap}
.§s4 .§rw{position:static;display:block}
.§s4 .§rw + .§rw{margin-left:-.04em;color:#fff3a8}
.§s4 .§rw span{display:inline-block;opacity:0;scale:.6;animation:§pc 500ms var(--out) var(--ct) forwards}
.§s4 .§jump{--jr:7deg;z-index:4;right:-1%;top:3%;width:calc(var(--sh) * .98);translate:-14% 22%;filter:drop-shadow(calc(var(--sh) * -.012) calc(var(--sh) * .02) 0 rgba(255,255,255,.95)) drop-shadow(0 calc(var(--sh) * .04) calc(var(--sh) * .05) rgba(20,90,130,.35));animation:§jp 850ms var(--out) 1620ms forwards,§jz 2100ms linear 1620ms forwards}
.§s4 .§sub{z-index:7;left:7.5%;bottom:5%;font-size:calc(var(--sh) * .046);background:var(--berry);color:#fff;padding:.25em .9em;border-radius:99px;transform:rotate(-6deg);letter-spacing:.12em;white-space:nowrap;opacity:0;animation:§pp 450ms var(--out) 2300ms forwards}
.§s4 .§fgc{z-index:6;opacity:.92}
.§s4 .§big{z-index:2;left:-1%;right:0;bottom:-7%;font-size:calc(var(--sh) * .3);white-space:nowrap;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.75);letter-spacing:.02em;animation:§flow 2100ms linear 1580ms forwards}
.§s4 .§vig{background:radial-gradient(ellipse at 60% 40%,transparent 55%,rgba(10,100,150,.38) 100%)}
/* ---------- B5 台所へ（着地） ---------- */
.§s5{--cx:67%;--cy:50%;--pr:calc(var(--sh) * .52)}
.§s5 .§sky{transform:translate(-50%,-50%) scale(1.1)}
.§s5 .§ray{left:calc(var(--cx) - 150vmax);top:calc(var(--cy) - 150vmax);width:300vmax;height:300vmax;background:repeating-conic-gradient(from 4deg,rgba(255,255,255,.34) 0 6deg,transparent 6deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 46%);mask:radial-gradient(circle,#000 0,transparent 46%)}
.§s5 .§port{inset:0;clip-path:circle(0 at var(--cx) var(--cy));background:#fbeedd;animation:§pin 450ms var(--out) 3800ms forwards,§pout 500ms var(--io) 4300ms forwards}
.§s5 .§kit{left:var(--cx);top:50%;width:max(140vw,calc(var(--sh) * 1.42));transform:translate(-50%,-50%)}
.§s5 .§glow{inset:0;background:radial-gradient(circle at 67% 40%,rgba(255,255,255,.7),transparent 40%);mix-blend-mode:screen}
.§s5 .§ring{left:var(--cx);top:var(--cy);width:calc(var(--pr) * 2);height:calc(var(--pr) * 2);margin:calc(var(--pr) * -1) 0 0 calc(var(--pr) * -1);border-radius:50%;box-shadow:0 0 0 calc(var(--sh) * .014) #fff,0 0 0 calc(var(--sh) * .022) var(--berry),0 0 calc(var(--sh) * .12) calc(var(--sh) * .03) rgba(255,255,255,.8);z-index:3;scale:0;animation:§rin 450ms var(--out) 3800ms forwards,§rout 500ms var(--io) 4300ms forwards}
.§s5 .§kote{z-index:4;left:var(--cx);bottom:-3%;width:calc(var(--sh) * 1.16);transform:translateX(-46%);filter:drop-shadow(0 calc(var(--sh) * .03) calc(var(--sh) * .04) rgba(60,40,30,.3));opacity:0;translate:0 12%;animation:§ki 450ms var(--out) 3880ms forwards,§kfly 450ms var(--io) 4300ms forwards}
.§s5 .§big{z-index:1;left:2.5%;top:16%;font-size:calc(var(--sh) * .2);color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.8);letter-spacing:.02em}
.§s5 .§logo{z-index:5;left:5%;top:30%;width:calc(var(--sh) * .72);rotate:-4deg;filter:drop-shadow(0 calc(var(--sh) * .02) calc(var(--sh) * .03) rgba(20,90,130,.35));opacity:0;scale:1.15;animation:§lg 450ms var(--out) 3900ms forwards,§lfly 450ms var(--io) 4300ms forwards}
.§s5 .§cp{z-index:5;left:6%;top:71%;font-size:calc(var(--sh) * .036);line-height:1.7;color:#fff;letter-spacing:.14em;text-shadow:0 2px 0 #1b8fae;white-space:nowrap;opacity:0;animation:§fi 300ms linear 4050ms forwards}
.§s5 .§cp b{display:inline-block;font-weight:400;background:#fff;color:var(--berry);padding:0 .6em;border-radius:99px;text-shadow:none}
.§s5 .§vig{background:radial-gradient(ellipse at 50% 50%,transparent 60%,rgba(10,100,150,.34) 100%)}
@keyframes §fade{from{opacity:1}to{opacity:0}}
@keyframes §show{from{opacity:0}to{opacity:1}}
@keyframes §hide{from{opacity:1}to{opacity:0}}
@keyframes §fi{from{opacity:0}to{opacity:1}}
@keyframes §z1{from{scale:1}to{scale:1.08}}
@keyframes §bob{0%,100%{translate:0 -.6%}50%{translate:0 .6%}}
@keyframes §draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes §lid{from{scale:1 0}to{scale:1 1}}
@keyframes §lidr{from{scale:1 1}to{scale:1 0}}
@keyframes §jz{from{scale:1}to{scale:1.07}}
@keyframes §rot{from{rotate:0deg}to{rotate:6deg}}
@keyframes §pc{from{opacity:0;scale:.6}to{opacity:1;scale:1}}
@keyframes §jp{from{translate:-14% 22%;rotate:0deg}to{translate:0 0;rotate:var(--jr)}}
@keyframes §pp{from{opacity:0;scale:.8}to{opacity:1;scale:1}}
@keyframes §flow{from{translate:0 0}to{translate:-12% 0}}
@keyframes §pin{from{clip-path:circle(0 at var(--cx) var(--cy))}to{clip-path:circle(var(--pr) at var(--cx) var(--cy))}}
@keyframes §pout{from{clip-path:circle(var(--pr) at var(--cx) var(--cy))}to{clip-path:circle(calc(var(--pr) * 3.4) at var(--cx) var(--cy))}}
@keyframes §rin{from{scale:0}to{scale:1}}
@keyframes §rout{from{scale:1}to{scale:3.4}}
@keyframes §ki{from{opacity:0;translate:0 12%}to{opacity:1;translate:0 0}}
@keyframes §kfly{from{translate:0 0;scale:1}to{translate:var(--kdx,0px) var(--kdy,0px);scale:var(--ks,1)}}
@keyframes §lfly{from{translate:0 0;scale:1;rotate:-4deg}to{translate:var(--ldx,0px) var(--ldy,0px);scale:var(--ls,1);rotate:var(--lr,0deg)}}
@keyframes §lg{from{opacity:0;scale:1.15}to{opacity:1;scale:1}}
@media ${NARROW}{
.§lab{font-size:calc(var(--sh) * .014)}
.§s1 .§face{width:calc(var(--sh) * .86);right:-58%;top:29%;transform:rotate(-6deg)}
.§s1 .§ty{font-size:calc(var(--sh) * .085);left:7%;top:6%}
.§s1 .§moon{left:62%;top:9%;width:calc(var(--sh) * .09);height:calc(var(--sh) * .09)}
.§s1 .§bv{left:84%}
.§s1 .§bh{top:92%}
.§s1 .§con{left:30%;top:20%;width:calc(var(--sh) * .34)}
.§s1 .§vig{background:radial-gradient(ellipse at 60% 62%,transparent 36%,rgba(5,4,26,.8) 100%)}
.§s4 .§ty{font-size:calc(var(--sh) * .165);left:5%;top:4%}
.§s4 .§rw + .§rw{margin-left:.1em}
.§s4 .§jump{--jr:5deg;width:calc(var(--sh) * .66);right:-14%;top:38%}
.§s4 .§sub{font-size:calc(var(--sh) * .022);left:5%;bottom:5%}
.§s4 .§big{font-size:calc(var(--sh) * .12);bottom:-2%}
.§s4 .§ray{left:calc(84% - 150vmax);top:calc(30% - 150vmax)}
.§s4 .§sun{left:84%;top:30%}
.§s5{--cx:50%;--cy:46%;--pr:min(46vw,calc(var(--sh) * .3));--kw:max(148vw,calc(var(--sh) * .68))}
.§s5 .§glow{background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.7),transparent 40%)}
.§s5 .§kote{width:var(--kw);bottom:auto;top:calc(var(--cy) - var(--kw) * .286);transform:translateX(-39.5%);-webkit-mask:linear-gradient(180deg,#000 82%,transparent);mask:linear-gradient(180deg,#000 82%,transparent)}
.§s5 .§big{font-size:calc(var(--sh) * .12);top:18%}
.§s5 .§logo{left:10%;top:calc(var(--cy) + var(--pr) + 1vh);width:80vw}
.§s5 .§cp{left:6%;top:auto;bottom:78px;font-size:calc(var(--sh) * .021);text-shadow:0 0 6px #1b8fae,0 2px 0 #1b8fae}
}
`);

const js = opWait({ p, css: [MINCHO_CSS], fonts: [['800 1em "Shippori Mincho B1"', MINCHO], ['400 1em "Mochiy Pop One"', POP]] }) + `
// 最後の飛び込み先：店先のこてつ・ロゴの位置と大きさを測り、B5 の同じ絵がそこへ動く量（中心の移動と拡大率）を --kdx など（px）で渡す。測るのは OP の中の絵の配置（offset*＝動きを含まない）と店先の見た目の矩形
(()=>{const op=document.querySelector('.${p}');if(!op||!document.documentElement.classList.contains('intro-on'))return;
const put=(cls,tgt,k)=>{const e=op.querySelector('.${p}-'+cls),t=document.querySelector(tgt);if(!e||!t)return;const r=t.getBoundingClientRect();if(!r.width)return;const W=e.offsetWidth,s=t.offsetWidth/W,tr=getComputedStyle(e).transform,tx=tr==='none'?0:new DOMMatrix(tr).m41;
op.style.setProperty('--'+k+'dx',(r.x+r.width/2-(e.offsetLeft+W/2+s*tx))+'px');op.style.setProperty('--'+k+'dy',(r.y+r.height/2-(e.offsetTop+e.offsetHeight/2))+'px');op.style.setProperty('--'+k+'s',s);
// 店先のロゴは親ごと傾いている（幅 900 以上の .h1wrap は rotate:-3deg）。傾きの和を --lr で渡す。拡大率も傾いた外接矩形ではなく、元の幅（offsetWidth）で取る
let a=0;for(let n=t;n&&n!==document.body;n=n.parentElement){const v=parseFloat(getComputedStyle(n).rotate);if(v)a+=v}op.style.setProperty('--'+k+'r',a+'deg')};
const fit=()=>{put('kote','.omukae3-who img','k');put('logo','h1 img','l')};fit();addEventListener('load',fit);addEventListener('resize',fit);
// load が飛ぶ途中より遅れても行き先が跳ばないよう、飛び始め（translate:0 の時点）でも測り直す
op.addEventListener('animationstart',e=>{if(e.animationName==='omukae3-op-kfly')fit()})})();`;

export const opOmukae3 = { html, css, js };
