// F7b のオープニング「灯がともって、いらっしゃいませ！」（6.3 秒・2 拍と退場）。設計は Fable 5.2（2026-11-30）。参考の分析は tools/references-op.md。5 場面版（6.2 秒）は _bak/op-5scene-20261130/ に退避。
// 手本 nata の組み方に合わせ、全画面の切り替えは 1 回だけ。登場の動きは 0.65〜1.2 秒、主役は最後まで linear でゆっくり寄る。文字は 1 字 0.65 秒で 100ms ずつずらす（利用者の「まだ速い」を受けて、4.6 秒版から全体をゆっくりにした）。
// 筋（秒）：A1 看板 0〜2.4（暗い店。チョーク体の WANKO CAFE が 1.1 秒かけて左から書かれ、灯が 2 つともる。1.4〜2.4 は止めて読ませる）
//   → 2.4〜3.5 切り替え：コーヒーの液面からココア色の円で閉じ（0.5 秒）、2.7 から同じ中心の円が 0.8 秒で開く
//   → A4 山場 2.9〜5.5：両手を広げたこてつが 1.2 秒の ease-out で入り、5.5 まで linear で 1.04 倍へ寄る。縦 1 柱「いらっしゃいませ！」（右端に 1 列。2 列に分けると読む順が崩れる）は 3.2 から 1 字 0.65 秒・100ms ずつ。4.0 に帯「元気でちょっぴり甘えん坊！」
//     ケーキ・カップ・SD・表情は奥と手前の層で、小さく漂う（移動は小さく、ぼかしで奥行き）
//   → 退場 5.5〜6.3：文字と帯が消え、OP のこてつが 0.25 秒で消えながら、こてつの顔（広い画面 50% 33%・390 は 50% 40%）から円が 0.8 秒で開いてページが見える。イラストに看板を重ねない（利用者の指示）
// 明暗の切り替えは 2.4 の 1 回だけ。粒状・暗がり・隅のラベルは動かさない。動かすのは transform（translate・rotate・scale の個別プロパティ含む）・opacity・clip-path だけ。
// 大きさはすべて舞台の高さ（--sh）基準。幅 699 以下と縦長の画面（縦横比 3:4 より縦長）は 390 の組み方。infinite は使わない（全部 6.3 秒以内に終わる）。
// イラスト入れA（F7b＝f7-wanko.mjs）と B（お出迎え3＝f10/omukae3.mjs）の両方が使う（利用者の指示 2026-12-01）。クラスの頭 p と規則の頭 S はページごとに渡す（B の殻は omukae3- と .p-omukae3 を求める）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { opBase, opWait, sizes, chars } from './op-common.mjs';

const NARROW = '(max-width:699px),(max-aspect-ratio:3/4)';

// 時刻（ms）。場面の切り替えはここに集める
// 1.4〜2.4 は WANKO CAFE が書き終わって止まり、読む時間（利用者の「切り替えが早い。もう 1 秒ゆっくり読ませて」2026-12-01。5.3 秒 → 6.3 秒）
const T = { disc: 2400, open4: 2700, in4: 2900, tx: 3200, cp: 4000, hole: 5500, end: 6300 };

// Dela Gothic One は、使う文字だけを読む。OP を流すときだけ opWait が読む（?intro=0 では取りに行かない）
const DELA = [...new Set('元気でちょっぴり甘えん坊！いらっしゃいませ！')].join('');
const DELA_CSS = `https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=${encodeURIComponent(DELA)}`;

// 最後の円：OP のこてつの顔（広い画面 50% 33%・390 は 50% 40%）から開いて、ページが見える。穴あきの多角形（evenodd）。頂点の数は始めと終わりで同じ
const hole = (r, x, y) => {
  const ring = Array.from({ length: 49 }, (_, i) => { const a = (Math.PI * 2 * i) / 48; return `calc(${x}% + ${(r * Math.cos(a)).toFixed(2)}vmax) calc(${y}% + ${(r * Math.sin(a)).toFixed(2)}vmax)`; });
  return `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${ring.join(',')},0 0)`;
};

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.1 -.1'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")`;

// オープニングの絵（f7b-op-*）は img/dims-f7b.json にある（build.mjs は --only で組む案の dims しか読まないので、ここで読む）。../img/ は両方の出力の場所から届く
const opImg = (key, { sizes }) => {
  const d = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'img', 'dims-f7b.json'), 'utf8'))[key];
  if (!d) throw new Error(`オープニングの絵（${key}）が img/dims-f7b.json にない`);
  const big = d.files[d.files.length - 1], mid = d.files[Math.min(1, d.files.length - 1)];
  return `<img src="../img/${mid.file}" srcset="${d.files.map((f) => `../img/${f.file} ${f.w}w`).join(', ')}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="" loading="lazy" decoding="async">`;
};

const html = (p) => (D) => {
  const c = (n) => `${p}-${n}`;
  const cls = (s) => s.split(' ').map((x) => (x.startsWith(`${p}-`) ? x : c(x))).join(' ');
  const img = (key, sz, k, style = '') => (key.startsWith('f7b-op-') ? opImg(key, { sizes: sz }) : D.img(key, { sizes: sz })).replace('<img', `<img class="${cls(k)}"${style ? ` style="${style}"` : ''}`);
  const H = (s) => s.replace(/class="([^"]+)"/g, (_, v) => `class="${cls(v)}"`);
  const bub = (key, k) => `<div class="bub ${k} dr">${img(key, sizes('30vh', '30vh'), 'im bf')}</div>`;
  return `<div class="${p} ${c('wait')}"><div class="${c('cl')}">
${H(`<div class="sc s1"><div class="bgw">${img('f7b-op-cafe', sizes('430vw', '115vw'), 'im bg')}</div><i class="tint"></i><i class="lamp l1"></i><i class="lamp l2"></i>
 <div class="big"><span>WANKO</span><span class="b2">CAFE</span></div><i class="rule"></i><div class="sub jp">わんこカフェ</div>
 ${img('o-coffee', '60vh', 'im fg1')}${img('o-cake', '60vh', 'im fg2')}
 <div class="lab" style="left:3%;top:5%">MENU</div><div class="lab" style="right:3%;top:5%">PICK UP</div><i class="dc"></i></div>`)}
${H(`<div class="sc s4"><div class="bgw4">${img('f7b-op-cafe', sizes('430vw', '115vw'), 'im bg4')}</div><i class="warm"></i><i class="halo"></i><i class="shaft"></i>
 <div class="side sl">WANKO</div><div class="side sr">CAFE</div>
 <div class="back">${img('f7b-op-cake', sizes('45vh', '70vh'), 'im dr cake4')}${img('f7b-op-tea', sizes('90vw', '60vh'), 'im dr tea4')}${img('f7b-op-coffee', sizes('90vw', '60vh'), 'im dr cof4')}${img('o-bowl', '30vh', 'im dr bowl4')}${img('o-bone', '20vh', 'im dr bone4')}${img('s-welcome', '40vh', 'im dr sd4')}
 ${bub('f7b-op-kira', 'q1')}${bub('f7b-op-wink', 'q2')}</div>
 <div class="kw"><div class="ke"><div class="ks">${img('f7b-op-open', sizes('130vh', '150vh'), 'im ko')}</div></div></div>
 <div class="g4"><div class="ty ty1">${chars('いらっしゃい', T.tx, 100)}<b class="y">${chars('ませ！', T.tx + 6 * 100 + 100, 100)}</b></div></div>
 <div class="kw kh"><div class="ke"><div class="ks">${img('f7b-op-open', sizes('130vh', '150vh'), 'im hl')}${img('f7b-op-open', sizes('130vh', '150vh'), 'im hr')}</div></div></div>
 <div class="front">${img('o-coffee', '60vh', 'im dr fgc')}${img('o-cake', '60vh', 'im dr fgk')}${img('o-bones', '40vh', 'im dr fb')}</div>
 <div class="g4b"><i class="bk b1"></i><i class="bk b2"></i><i class="bk b3"></i><i class="bk b4"></i>
 <div class="lab2 jp">わんこカフェ</div></div>
 <div class="cp">元気でちょっぴり甘えん坊！</div></div>`)}
<i class="${c('vig')}"></i><i class="${c('grain')}"></i></div></div>`;
};

const raw = `
$ {--berry:#de3355;--cream:#fff4df;--cocoa:#24100f;--butter:#ffd166;--amber:#ffb057;--cx:14%;--cy:86%;font-family:"Kiwi Maru",serif;color:var(--cream)}
$ .cl{position:absolute;inset:0;overflow:hidden;background:var(--cocoa);animation:kf-hole ${T.end - T.hole}ms cubic-bezier(.3,.15,.7,.85) ${T.hole}ms both}
$ .sc{position:absolute;inset:0;overflow:hidden}
$ .im{position:absolute;display:block;max-width:none;height:auto}
$ .lab{position:absolute;font-family:"Fredericka the Great",serif;letter-spacing:.14em;font-size:calc(var(--sh)*.024);color:var(--cream)}
$ .jp{font-family:"Kiwi Maru",serif}
$ .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 45%,rgba(20,4,6,.62) 100%)}
$ .grain{position:absolute;inset:0;pointer-events:none;opacity:.22;mix-blend-mode:overlay;background:@GRAIN@}
@keyframes kf-fade{from{opacity:0}to{opacity:1}}
@keyframes kf-fade8{from{opacity:0}to{opacity:.8}}
@keyframes kf-out{from{opacity:1}to{opacity:0}}
@keyframes kf-hole{from{clip-path:@HOLE0@}to{clip-path:@HOLE1@}}
@keyframes kf-holen{from{clip-path:@HOLE0N@}to{clip-path:@HOLE1N@}}

/* ---------- A1 看板：灯のともる前の店 ---------- */
/* 背景の絵を包む箱（.bgw・.bgw4）は overflow:hidden で画面の大きさに切る。絵は画面の 4 倍近い幅があり、切らないと拡大縮小の合成レイヤーが絵の幅ごと作られる。
   スマホ（dpr 3）では 1 枚 50〜70MB の見込みで、GPU が抱えきれず一瞬抜けて後ろのページが透ける、の有力な原因として減らす（利用者の報告 2026-12-02。PC の Chrome では再現せず、原因は未確定）。
   箱は 1 倍以上に拡大するので、見た目は同じ。円が開くまで .s4 を visibility:hidden にする案は、開く瞬間に描画が 60ms 止まったので見送り */
$ .s1 .bgw{position:absolute;inset:0;overflow:hidden;animation:kf-z1 ${T.disc}ms linear both}
@keyframes kf-z1{from{scale:1.08}to{scale:1.04}}
$ .s1 .bg{left:50%;top:50%;width:max(100vw,calc(var(--sh)*1.78));transform:translate(-50%,-50%);filter:saturate(.8) brightness(.55)}
$ .s1 .tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,10,30,.55),rgba(36,16,15,.2) 50%,rgba(36,16,15,.75));mix-blend-mode:multiply}
$ .s1 .lamp{position:absolute;width:calc(var(--sh)*.9);height:calc(var(--sh)*.9);border-radius:50%;background:radial-gradient(circle,rgba(255,190,110,.75),rgba(255,160,80,.18) 38%,transparent 66%);mix-blend-mode:screen}
$ .s1 .l1{left:58%;top:-38%;animation:kf-fade 650ms linear 650ms both}
$ .s1 .l2{left:80%;top:-40%;animation:kf-fade8 650ms linear 900ms both}
$ .s1 .big{position:absolute;left:0;right:0;top:27%;text-align:center;font-family:"Fredericka the Great",serif;font-size:calc(var(--sh)*.3);line-height:.86;color:var(--cream);letter-spacing:.01em;text-shadow:0 0 calc(var(--sh)*.05) rgba(255,176,87,.45)}
$ .s1 .big span{display:block;animation:kf-wipe 1100ms var(--io) 0ms both}
$ .s1 .big .b2{color:transparent;-webkit-text-stroke:2px var(--cream);opacity:.9;animation-delay:300ms}
@keyframes kf-wipe{from{clip-path:inset(-20% 100% -20% -10%)}to{clip-path:inset(-20% -10% -20% -10%)}}
$ .s1 .sub{position:absolute;left:0;right:0;top:83%;text-align:center;font-size:calc(var(--sh)*.034);letter-spacing:.6em;color:var(--butter);animation:kf-fade 600ms linear 900ms both}
$ .s1 .rule{position:absolute;left:28%;right:28%;top:80.5%;height:2px;background:linear-gradient(90deg,transparent,var(--butter) 20%,var(--butter) 80%,transparent);animation:kf-rule 700ms var(--io) 750ms both}
@keyframes kf-rule{from{scale:0 1}to{scale:1 1}}
$ .s1 .fg1{left:-9%;bottom:-30%;width:calc(var(--sh)*.62);filter:blur(calc(var(--sh)*.014)) brightness(.5)}
$ .s1 .fg2{right:-9%;bottom:-27%;width:calc(var(--sh)*.56);filter:blur(calc(var(--sh)*.018)) brightness(.45);transform:rotate(14deg)}
$ .s1 .dc{position:absolute;inset:0;background:var(--cocoa);animation:kf-dc 500ms var(--io) ${T.disc}ms both}
@keyframes kf-dc{from{clip-path:circle(0 at var(--cx) var(--cy))}to{clip-path:circle(150% at var(--cx) var(--cy))}}

/* ---------- A4 いらっしゃいませ！（山場）と退場 ---------- */
$ .s4{animation:kf-open4 800ms cubic-bezier(.2,.55,.3,1) ${T.open4}ms both}
@keyframes kf-open4{from{clip-path:circle(0 at var(--cx) var(--cy))}to{clip-path:circle(150% at var(--cx) var(--cy))}}
$ .s4 .bgw4{position:absolute;inset:0;overflow:hidden;animation:kf-z4 ${T.hole - T.open4}ms linear ${T.open4}ms both}
@keyframes kf-z4{from{scale:1.12}to{scale:1}}
$ .s4 .bg4{left:50%;top:50%;width:max(112vw,calc(var(--sh)*2));transform:translate(-50%,-50%);filter:saturate(1.15) brightness(.92)}
$ .s4 .warm{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,140,90,.28),rgba(222,51,85,.35));mix-blend-mode:soft-light}
$ .s4 .halo{position:absolute;left:50%;top:34%;width:calc(var(--sh)*1.5);height:calc(var(--sh)*1.5);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,226,170,.95),rgba(255,176,87,.5) 30%,rgba(255,150,80,0) 64%);mix-blend-mode:screen}
$ .s4 .shaft{position:absolute;left:-20%;top:-40%;width:90%;height:200%;transform:rotate(24deg);background:linear-gradient(90deg,transparent,rgba(255,236,190,.34) 30%,rgba(255,236,190,.1) 55%,transparent 70%);mix-blend-mode:screen;animation:kf-shaft 1300ms linear ${T.in4 + 500}ms both}
@keyframes kf-shaft{from{opacity:0;translate:-30% 0}30%{opacity:1}to{opacity:0;translate:70% 0}}
$ .s4 .kw{--kw:1.8;position:absolute;z-index:3;left:50%;bottom:-7%;width:calc(var(--sh)*var(--kw));margin-left:calc(var(--sh)*var(--kw)*-.5);aspect-ratio:3780/2126;transform-origin:50% 100%;animation:kf-push ${T.hole - T.in4}ms linear ${T.in4}ms both,kf-out 250ms linear ${T.hole}ms forwards}
@keyframes kf-push{from{scale:1}to{scale:1.04}}
$ .s4 .kh{z-index:5}
$ .s4 .ke,$ .s4 .ks{position:absolute;inset:0;transform-origin:50% 100%}
$ .s4 .ke{animation:kf-ke 1200ms var(--out) ${T.in4}ms both}
@keyframes kf-ke{from{scale:.9;translate:0 6%}to{scale:1;translate:0 0}}
$ .s4 .im.ko,$ .s4 .im.hl,$ .s4 .im.hr{left:0;top:0;width:100%;height:100%}
$ .s4 .ko{filter:drop-shadow(0 0 calc(var(--sh)*.03) rgba(255,190,120,.55))}
$ .s4 .hl{clip-path:inset(52% 57% 0 20%)}
$ .s4 .hr{clip-path:inset(50% 5% 0 66%)}
$ .s4 .g4{position:absolute;inset:0;z-index:7;animation:kf-out 300ms linear ${T.hole}ms forwards}
$ .s4 .g4b{position:absolute;inset:0;z-index:6;animation:kf-out 300ms linear ${T.hole}ms forwards}
$ .s4 .ty{position:absolute;white-space:nowrap;font-family:"Dela Gothic One",sans-serif;writing-mode:vertical-rl;line-height:1;color:var(--cream);transform:rotate(-5deg);text-shadow:calc(var(--sh)*.012) calc(var(--sh)*.012) 0 var(--berry),calc(var(--sh)*.024) calc(var(--sh)*.024) 0 var(--cocoa)}
$ .s4 .ty span{display:inline-block;animation:kf-ch 650ms var(--out) var(--ct) both}
@keyframes kf-ch{from{opacity:0;translate:0 -60%}to{opacity:1;translate:0 0}}
$ .s4 .ty1{top:3%;right:8%;font-size:calc(var(--sh)*.088);letter-spacing:-.02em}
$ .s4 .ty1 .y{font-weight:inherit;color:var(--butter)}
$ .s4 .bk{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,220,160,.85),rgba(255,190,110,.35) 60%,transparent 72%);mix-blend-mode:screen;filter:blur(calc(var(--sh)*.008))}
$ .s4 .b1{left:8%;top:16%;width:calc(var(--sh)*.11);height:calc(var(--sh)*.11)}
$ .s4 .b2{left:17%;top:58%;width:calc(var(--sh)*.06);height:calc(var(--sh)*.06)}
$ .s4 .b3{right:14%;top:48%;width:calc(var(--sh)*.15);height:calc(var(--sh)*.15);opacity:.7}
$ .s4 .b4{right:26%;top:9%;width:calc(var(--sh)*.05);height:calc(var(--sh)*.05)}
$ .s4 .lab2{position:absolute;left:3%;bottom:5%;letter-spacing:.5em;font-size:calc(var(--sh)*.026);color:var(--butter)}
$ .s4 .side{position:absolute;z-index:2;top:22%;font-family:"Fredericka the Great",serif;font-size:calc(var(--sh)*.15);writing-mode:vertical-rl;color:transparent;-webkit-text-stroke:1.5px rgba(255,244,223,.6);line-height:1;animation:kf-fade 700ms linear ${T.in4 + 400}ms both,kf-out 300ms linear ${T.hole}ms forwards}
$ .s4 .sl{left:2.5%}
$ .s4 .sr{right:2.5%}
$ .s4 .cp{position:absolute;z-index:7;left:-2%;right:-2%;bottom:5%;height:calc(var(--sh)*.085);display:flex;align-items:center;justify-content:center;background:var(--berry);font-family:"Dela Gothic One",sans-serif;font-size:min(calc(var(--sh)*.046),6.6vw);color:var(--cream);transform:rotate(-2deg);box-shadow:0 calc(var(--sh)*.012) calc(var(--sh)*.03) rgba(40,8,14,.4);animation:kf-cp 700ms var(--out) ${T.cp}ms both,kf-out 300ms linear ${T.hole}ms forwards}
@keyframes kf-cp{from{translate:0 260%}to{translate:0 0}}
/* 奥と手前の層：ゆっくり漂う（移動は小さく、ぼかしと大きさで奥行き）。出るのは 0.6 秒かけて、動きは円が開く手前まで */
$ .s4 .back,$ .s4 .front{position:absolute;inset:0;pointer-events:none}
$ .s4 .back{z-index:2}
$ .s4 .front{z-index:6}
$ .s4 .dr{animation:kf-fade 800ms linear var(--d) both,kf-dr calc(${T.hole}ms - var(--d)) linear var(--d) both}
@keyframes kf-dr{from{translate:0 0}to{translate:var(--dx) var(--dy)}}
$ .s4 .back .im{filter:blur(calc(var(--sh)*.005)) drop-shadow(0 calc(var(--sh)*.02) calc(var(--sh)*.03) rgba(60,15,20,.35))}
$ .s4 .cake4{left:1%;bottom:4%;width:calc(var(--sh)*.3);rotate:-10deg;--d:${T.in4 + 100}ms;--dx:1.4vh;--dy:-1.6vh}
$ .s4 .tea4{right:1%;bottom:5%;width:calc(var(--sh)*.26);rotate:12deg;--d:${T.in4 + 200}ms;--dx:-1.2vh;--dy:-1.4vh}
$ .s4 .cof4{left:14%;top:46%;width:calc(var(--sh)*.16);rotate:-14deg;--d:${T.in4 + 300}ms;--dx:1vh;--dy:1.2vh}
$ .s4 .bowl4{left:25%;bottom:3%;width:calc(var(--sh)*.12);rotate:8deg;--d:${T.in4 + 400}ms;--dx:1.2vh;--dy:-1vh}
$ .s4 .bone4{right:17%;top:40%;width:calc(var(--sh)*.08);rotate:-25deg;--d:${T.in4 + 500}ms;--dx:-1vh;--dy:1.4vh}
$ .s4 .sd4{right:3%;top:44%;width:calc(var(--sh)*.14);rotate:6deg;--d:${T.in4 + 600}ms;--dx:-.8vh;--dy:-1.2vh}
$ .s4 .bub{position:absolute;width:calc(var(--sh)*.15);height:calc(var(--sh)*.15);border-radius:50%;overflow:hidden;background:var(--berry);box-shadow:0 0 0 calc(var(--sh)*.006) var(--cream);--dx:1vh;--dy:-1vh}
/* ワイプの中は顔を真ん中に：--fx・--fy は表情の絵（900×592）の中の顔の中心（目と口のあいだ）。絵の幅は顔が丸の半分強になり、絵の下端が丸の中に入らない大きさ */
$ .s4 .bub .bf{--bw:calc(var(--sh)*.32);left:calc(50% - var(--fx)*var(--bw));top:calc(50% - var(--fy)*var(--bw)*.6578);width:var(--bw);filter:none}
$ .s4 .q1.bub{left:20%;top:9%;--d:${T.in4 + 150}ms;--fx:.51;--fy:.6}
$ .s4 .q2.bub{right:22%;top:12%;--d:${T.in4 + 250}ms;--dx:-1vh;--fx:.56;--fy:.64}
$ .s4 .fgc{left:-9%;bottom:-30%;width:calc(var(--sh)*.62);filter:blur(calc(var(--sh)*.014));--d:${T.in4}ms;--dx:1vh;--dy:-1.2vh}
$ .s4 .fgk{right:-9%;bottom:-27%;width:calc(var(--sh)*.56);filter:blur(calc(var(--sh)*.018));rotate:14deg;--d:${T.in4}ms;--dx:-1vh;--dy:-1vh}
$ .s4 .fb{right:-8%;top:-20%;width:calc(var(--sh)*.4);filter:blur(calc(var(--sh)*.022));rotate:-24deg;--d:${T.in4 + 150}ms;--dx:-1vh;--dy:1vh}

/* ---------- 390（縦長）：組み替え ---------- */
@media ${NARROW}{
 $ {--cx:45%;--cy:88%}
 $ .cl{animation-name:kf-holen}
 $ .s1 .big{font-size:min(calc(var(--sh)*.15),24vw);top:30%;white-space:nowrap}
 $ .s1 .rule{left:12%;right:12%}
 $ .s4 .kw{--kw:1.45;bottom:-3%}
 $ .s4 .ty{writing-mode:horizontal-tb;transform:rotate(-6deg)}
 $ .s4 .ty1{font-size:10.4vw;top:9%;left:3%;right:auto;letter-spacing:-.04em;text-shadow:.05em .05em 0 var(--berry),.1em .1em 0 var(--cocoa)}
 $ .s4 .halo{top:46%}
 /* 下の帯と小さな文字は、右下のスキップ（高さ 48px・下から max(16px, セーフエリア)）より上に出す */
 $ .s4 .cp{bottom:calc(max(16px,env(safe-area-inset-bottom)) + 60px)}
 $ .s4 .lab2{left:0;right:0;text-align:center;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 68px + var(--sh)*.085)}
 $ .s4 .side{display:none}
 $ .s4 .cake4{width:calc(var(--sh)*.2);left:2%;bottom:6%}
 $ .s4 .tea4{width:calc(var(--sh)*.2);right:2%;bottom:7%}
 $ .s4 .cof4,$ .s4 .bowl4,$ .s4 .bone4,$ .s4 .sd4{display:none}
 $ .s4 .bub{display:none}
 $ .lab{font-size:calc(var(--sh)*.016)}
}
`;

/** p＝クラスと @keyframes の頭、S＝規則の頭（ページのクラス） */
export function opWanko({ p, S }) {
  const cssBody = raw
    .replace(/\.(?=[a-z])/g, `.${p}-`)
    .replace(/\bkf-/g, `${p}-`)
    .replace(/\$/g, `${S} .${p}`)
    .replace('@GRAIN@', GRAIN)
    .replace('@HOLE0@', hole(0, 50, 33))
    .replace('@HOLE1@', hole(90, 50, 33))
    .replace('@HOLE0N@', hole(0, 50, 40))
    .replace('@HOLE1N@', hole(90, 50, 40));
  // OP の間はヘッダーの上まで全画面にする（neko・nata と同じ。Fable の判定 2026-11-30）
  const css = opBase({ p, S, top: '0px' }) + `
/* ===== わんこカフェのオープニング「灯がともって、いらっしゃいませ！」（op-f7b.mjs） ===== */
${cssBody}`;
  const js = opWait({ p, css: [DELA_CSS], fonts: [['1em "Dela Gothic One"', DELA], ['1em "Fredericka the Great"', 'WANKO CAFE MENU PICK UP'], ['500 1em "Kiwi Maru"', 'わんこカフェ']] });
  return { html: html(p), css, js };
}
