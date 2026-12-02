// オープニング（#intro）の共通の土台。op-f7b.mjs（採用 2 案の F7b・お出迎え3 が同じものを使う）が使う。
// 設計は Fable 5.2（2026-11-30）。参考の分析は tools/references-op.md。
// 殻との約束：殻の JS は #intro の全アニメーションが終わったら intro-on を外して閉じる（infinite は使わない）。スキップ・Esc・クリックでも閉じる。
//   ?intro=hold はコマ送り用、?intro=0・# 付き・動きを減らす設定では #intro を出さない（殻のまま）。ただし plan.opReduce の案（採用 2 案）は動きを減らす設定でも出す（f5-wanko.mjs の f5Build）。
// ここが持つもの：舞台（OP の間は全画面。neko・nata と同じ）、待ち（絵と文字が届くか 1.2 秒たつまで全部止める）、#intro の既定の退場の上書き。
//   絵は loading="lazy" のまま（#intro が出ないときは読まない。出るときは画面の中なので、すぐ読まれる）。

/** p＝クラスと @keyframes の頭、S＝規則の頭（ページのクラス） */
export function opBase({ p, S, top = '0px' }) {
  return `
/* ===== オープニングの土台（op-common.mjs） ===== */
/* #intro 自身は殻の既定の退場（2.3〜2.62 秒）を上書きするだけ（すぐ終わる）。消すのは殻。退場の動きは舞台の中の箱に付ける（待ちで止まるように） */
${S} #intro{background:none;animation-name:${p}-end;animation-duration:40ms;animation-timing-function:linear;animation-delay:0s}
${S} .${p}{--sh:calc(100vh - ${top});--out:cubic-bezier(.23,1,.32,1);--io:cubic-bezier(.77,0,.175,1);position:absolute;left:0;right:0;top:${top};bottom:0;overflow:hidden}
/* スマホはツールバーの出入りで 100vh が画面より高くなるので、使えるときは実際に見えている高さ（dvh）を使う */
@supports (height:100dvh){${S} .${p}{--sh:calc(100dvh - ${top})}}
${S} .${p} img{display:block;max-width:none}
/* 絵と文字が届くまで（最大 1.2 秒）、全部止めて待つ。殻の JS は止まったアニメーションも数えて、終わりを待つ */
${S} .${p}-wait,${S} .${p}-wait *,${S} .${p}-wait *::before,${S} .${p}-wait *::after{animation-play-state:paused!important}
@keyframes ${p}-end{from{opacity:1}to{opacity:1}}
`;
}

/** 待ち：絵の decode と、使う文字（書体と文字列）の読み込みを待つ（最大 1.2 秒）。最初の画面が描かれてから動かす。fonts＝[[書体の指定, 文字列], …]
 *  css＝オープニングだけで使う書体の CSS の URL（文字を絞った Google Fonts）。OP を流すときだけ <link> を足して読む（?intro=0 では取りに行かない） */
export function opWait({ p, fonts, css = [] }) {
  return `(()=>{const root=document.documentElement,op=document.querySelector('.${p}');if(!op||!root.classList.contains('intro-on'))return;
const cl=${JSON.stringify(css)}.map(u=>new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href=u;l.onload=l.onerror=r;document.head.append(l)}));
// 閉じた帯や円（clip-path）の中の絵は、lazy のままだと見えるまで読まれない。OP を流すときだけ loading を外して、すぐ読ませる（?intro=0 では読まない）
// 待つのは最初の場面（.${p}-s1）の絵だけ。あとの場面の絵は、出るまでの 1 秒あまりで届く（全部を待つと、上限の 1.2 秒まで止まった絵が続く）
const ims=[...op.querySelectorAll('img')].map(i=>{i.removeAttribute('loading');return i.closest('.${p}-s1')&&i.decode?i.decode().catch(()=>0):0});
const fl=Promise.all(cl).then(()=>document.fonts&&document.fonts.load?Promise.all(${JSON.stringify(fonts)}.map(([f,t])=>document.fonts.load(f,t).catch(()=>0))):0);
const go=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>op.classList.remove('${p}-wait')));
Promise.race([Promise.all([...ims,fl]),new Promise(r=>setTimeout(r,1200))]).then(go)})();`;
}

/** 絵の sizes：狭い画面（幅 699 以下）と縦長の画面（3:4 より縦長）は narrow、それ以外は wide。sizes はカンマが区切りなので、条件を 1 つずつ書く */
export const sizes = (narrow, wide) => `(max-width:699px) ${narrow}, (max-aspect-ratio:3/4) ${narrow}, ${wide}`;

/** 縦書きの 1 字送り：文字ごとに span（--ct＝始まる時刻） */
export const chars = (s, t0, step) => [...s].map((ch, i) => `<span style="--ct:${t0 + i * step}ms">${ch}</span>`).join('');
