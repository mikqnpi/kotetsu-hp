// F10 案「なでなで」（nadenade）。設計は tools/ux-new2.md の「A なでなで」、実装の指定は tools/brief-new2/nadenade.md。
// 物語：いちばん近い席で、看板犬のこてつが顔を寄せてくる。なでると喜び、おやつで目が輝く。
// 最初の画面の構図：顔のどアップ 1 枚を左に（頭が画面の高さの約 7 割）、右の壁に吊り札 1 枚と行き先 6 つ。カウンター・窓枠・奥の景色は置かない。
// 場面の進み方：同じ近さのまま、場面ごとに表情が変わる（鼻先 → 笑み → ウインク → どや！）。
// 絵は f10/nadenade.assets.json（立ち絵の上 30%。表情ごとに切り抜きの上の端をずらして、頭のてっぺんをそろえてある）。
import { wallLayers } from '../light.mjs';

// 主役の絵の sizes（店先とオープニングの写しで同じにする。同じファイルを読む）
const SZ = '(max-width:1099px) min(132vw,560px), 60vw';
// 店先で替える表情（最初のきっかけまで読まない）
const FACES = ['kote', 'nohohon', 'niko', 'odoroki', 'tere', 'kira', 'nii'];
// 行き先のアイコン：黒板のチョークの線（白・ぼかし）を、木札の上のココア色の線にする（字は不透明な木の地にココア色。チョークの質感は付けない）
//   「こてつについて」の肉球は共通のシンボル（白・ぼかし入り。直せない）を指すので、同じ形の塗りの肉球（D.pawGlyph）に置き換える
const icon = (svg, D) => {
  if (/<use href="#caf-chalk-paw"/.test(svg)) return D.pawGlyph.replace('<svg ', '<svg class="nadenade-i" aria-hidden="true" ');
  const out = svg.replace('class="d ri"', 'class="nadenade-i"').replace(/ style="color:#[0-9a-f]+"/i, '').replace(/ filter="url\(#caf-chalk\)"/g, '').replace(/stroke="#f4f1ea"/gi, 'stroke="currentColor"').replace(/fill="#f4f1ea"/gi, 'fill="currentColor"');
  if (/caf-chalk|#f4f1ea/i.test(out)) throw new Error('nadenade: 行き先のアイコンにチョークの色か質感が残っている');
  return out;
};

const scenes = {
  // オープニング：壁と同じ色の幕の上に、鼻先を中心に 2.2 倍のこてつ → くんくんと 2 回 → すっと引いて店先と同じ位置・大きさ → 幕ごと消える
  intro: (D) => `<div class="nadenade-op"><figure class="nadenade-ghost">${D.img('nadenade-kote', { sizes: SZ, alt: '' })}</figure></div>`,

  // 店先：顔のどアップ（左）と、右の壁の吊り札＋行き先 6 つ。押せる物は 顔（つつく）・なでる・おやつをあげる・動きを止める
  top: (D) => {
    const T = D.top;
    const h1 = T.h1.replace(/sizes="[^"]*"/, 'sizes="(max-width:1099px) min(264px,68vw), calc(min(29.6vw,38vw - 96px) - 54px)"');
    if (h1 === T.h1 || T.rows.some((r) => !r.icon.includes('class="d ri"'))) throw new Error('nadenade: ロゴの sizes／行き先のアイコンを取り出せない');
    const nav = `<nav class="nadenade-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="nadenade-row" data-entry="${r.entry}" href="${r.href}">${icon(r.icon, D)}<span class="nadenade-lab" data-entry-label>${r.label.replace(/<wbr>/g, '')}</span></a>`).join('')}</nav>`;
    // 表情ごとの src と srcset（img の src だけ替えても srcset が勝つので、両方を持つ）
    const faces = {};
    for (const k of FACES) {
      const h = D.img('nadenade-' + k, { sizes: SZ });
      const s = / src="([^"]+)"/.exec(h), ss = / srcset="([^"]+)"/.exec(h);
      if (!s || !ss) throw new Error('nadenade: 表情の絵の src／srcset を取り出せない ' + k);
      faces[k] = [s[1], ss[1]];
    }
    const paw = `<b>${D.pawGlyph}</b>`;
    return `${wallLayers('nadenade-lt')}${T.head}
<div class="nadenade-kv">
<figure class="nadenade-who" data-faces='${JSON.stringify(faces)}'>${D.img('nadenade-kote', { sizes: SZ, alt: '顔を寄せてほほえむこてつ', eager: true })}<i class="nadenade-paws" aria-hidden="true">${paw}${paw}${paw}</i></figure>
<button class="nadenade-poke" type="button" aria-label="こてつの顔をつつく"></button>
<button class="nadenade-pat nadenade-b" type="button"><i class="nadenade-pawi" aria-hidden="true">${D.pawGlyph}</i><span>なでる</span></button>
<div class="nadenade-col"><div class="nadenade-pop">${h1}${T.catchP}${T.ribbon}</div>${nav}</div>
<div class="nadenade-acts"><button class="nadenade-treat nadenade-b" type="button">${D.deco('nadenade-bone', 'o-bone', '52px')}<span>おやつをあげる</span></button><button class="nadenade-stop nadenade-b" type="button"><span>動きを止める</span></button></div>
<p class="nadenade-say" aria-live="polite"></p>
</div>
`;
  },

  // こてつについて：1 枚の紙。上の段＝ウインクのこてつ（左 4 割）と見出し・プロフィール 5 行（右 6 割）／下の段＝あゆみ 3 つ → タグ → ひとことと目標 → SNS
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は今の決まりのまま（2024年1月＝いまのモデルだけ裏づけあり。ほかの 2 つは時期を主張しないスタンプの絵）
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('nadenade: あゆみの数と絵の数が合わない');
    return `<div class="nadenade-paper nadenade-pro">
<div class="nadenade-pro-up">
<figure class="nadenade-pf">${D.img('nadenade-wink', { sizes: '(max-width:639px) 70vw, (max-width:1099px) 36vw, 480px', alt: 'ウインクするこてつ' })}${D.faceBtn(['nadenade-hood', 'nadenade-niko'])}</figure>
<div class="nadenade-pro-tx">${P.h2}
<dl class="nadenade-rows">${P.rows.map((r) => `<div class="nadenade-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl></div>
</div>
<div class="nadenade-pro-dn">
<ol class="nadenade-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li><span class="nadenade-ph" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:639px) 64px, 88px' })}</span><p class="nadenade-cap">${c.html}</p></li>`).join('')}</ol>
<ul class="nadenade-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}</ul>
<div class="nadenade-words"><p class="nadenade-fan">${P.fan}</p><div class="nadenade-goal"><p class="nadenade-gt">${P.goalT}</p><p class="nadenade-gn">${P.goalN}</p></div></div>
<ul class="nadenade-sns" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul>
</div>
</div>`;
  },

  // お仕事のご依頼：1 枚の紙。左 7 割に 見出し → 頼めること 3 つ → 頼み方 → DM のボタン。右下から得意顔のこてつ
  contact: (D) => {
    const C = D.contact;
    return `<div class="nadenade-ct">
<figure class="nadenade-doya">${D.img('nadenade-doya', { sizes: '(max-width:639px) 46vw, min(32vw,400px)', alt: '得意顔のこてつ' })}</figure>
<div class="nadenade-paper nadenade-order">${C.h2}
${D.phrase(`<ul class="nadenade-items">${C.items.map((t) => `<li><i class="nadenade-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="nadenade-how">${C.how}</p>`)}
<p class="nadenade-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
</div>
</div>`;
  },
};

const css = `
/* ===== 位置の正本：店先の主役と、オープニングの写しは、同じ変数で同じ所に置く =====
   --kh＝店先の入れ物の高さ（ヘッダーと日よけを引いた画面の高さ。最小 520px。右の列の中身が入る高さ）
   --w＝主役の幅。60vw まで。ただし絵の下 2 割を入れ物の下へ出したとき、上の端が日よけの下 14px より上に出ない幅まで（0.7411＝絵の高さの比 1297/1400 の 8 割）
   --y＝主役の上の端（入れ物の上から）。下からそろえる（絵の下 2 割が入れ物の外） */
.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--kh:max(520px,calc(100vh - var(--hd) - 104px));--w:min(60vw,calc((var(--kh) - 14px)/.7411));--y:calc(var(--kh) - var(--w)*.7411);--x:8.4vw;--aw:104px}
@supports (height:100svh){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--kh:max(520px,calc(100svh - var(--hd) - 104px))}}
@supports (width:round(1.5px,1px)){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:round(down,min(60vw,calc((var(--kh) - 14px)/.7411)),1px);--y:round(calc(var(--kh) - var(--w)*.7411),1px);--x:round(8.4vw,1px)}}
.p-nadenade .nadenade-who,.p-nadenade .nadenade-ghost{position:absolute;left:var(--x);width:var(--w);margin:0}
.p-nadenade .nadenade-who img,.p-nadenade .nadenade-ghost img{display:block;width:100%;height:auto;aspect-ratio:1400/1297;object-fit:cover;object-position:50% 0}

/* ===== オープニング（2.0 秒）：幕（壁の色）の上で、鼻先を中心に 2.2 倍 → くんくん 2 回 → 1 倍へ引く → 幕と写しが一緒に消える ===== */
.p-nadenade #intro{background:none;animation:nadenade-out 60ms linear 1.95s both}
.p-nadenade .nadenade-op{position:absolute;left:0;right:0;top:var(--hd);bottom:0;overflow:hidden;background:#fbe3d6;animation:nadenade-fade 250ms linear 1.6s both}
.p-nadenade .nadenade-ghost{top:calc(var(--aw) + var(--y));transform-origin:50% 47%;animation:nadenade-zoom 900ms var(--out) .7s both}
.p-nadenade .nadenade-ghost img{animation:nadenade-sniff .5s ease-in-out .1s both}
@keyframes nadenade-zoom{from{transform:scale(2.2)}to{transform:none}}
@keyframes nadenade-sniff{0%,50%,100%{translate:0 0}25%,75%{translate:0 -6px}}
@keyframes nadenade-fade{from{opacity:1}to{opacity:0}}
@keyframes nadenade-out{from{opacity:1}to{opacity:0}}
@media (prefers-reduced-motion:reduce){.p-nadenade .nadenade-ghost,.p-nadenade .nadenade-ghost img{animation:none}}

/* ===== 店先：顔のどアップ（左）と、右の壁の吊り札と行き先 ===== */
.p-nadenade #top{isolation:isolate;padding-bottom:0}
/* 入れ物ごと自分の層にする（オープニングの幕がある間とない間で、字と絵のふちの描き方が変わらないように。tools/f5-intro.mjs の最後のコマの差） */
.p-nadenade .nadenade-kv{position:relative;z-index:5;height:var(--kh);overflow:hidden;touch-action:pan-y;will-change:transform}
.p-nadenade .nadenade-who{z-index:2;top:var(--y);transform-origin:50% 100%;transition:transform 250ms var(--out)}
.p-nadenade .nadenade-who img{transition:scale 120ms var(--out)}
.p-nadenade .nadenade-who.nadenade-press img{scale:.985;transition-duration:0s}
/* 何もしないとき：息づかいで 5px 上下（3.6 秒で 1 往復）。画面に 1 つだけの自動の動き。止めるスイッチ・reduced-motion・画面の外・タブが裏 では止まる（JS が .nadenade-on を外す） */
.p-nadenade .nadenade-on .nadenade-who img{animation:nadenade-bob 3.6s ease-in-out var(--wait,0s) infinite}
@keyframes nadenade-bob{0%,100%{translate:0 0}50%{translate:0 -5px}}
/* 喜んだときの肉球 3 つ（透明度だけ） */
.p-nadenade .nadenade-paws{position:absolute;inset:0;pointer-events:none}
.p-nadenade .nadenade-paws b{position:absolute;width:6%;color:var(--strawberry);opacity:0}
.p-nadenade .nadenade-paws b svg{display:block;width:100%;height:auto}
.p-nadenade .nadenade-paws b:nth-child(1){left:72%;top:9%;rotate:18deg}
.p-nadenade .nadenade-paws b:nth-child(2){left:80%;top:19%;rotate:32deg;width:4.6%}
.p-nadenade .nadenade-paws b:nth-child(3){left:20%;top:12%;rotate:-20deg;width:5%}
.p-nadenade .nadenade-joy .nadenade-paws b{animation:nadenade-paw 900ms ease-out both}
.p-nadenade .nadenade-joy .nadenade-paws b:nth-child(2){animation-delay:40ms}
.p-nadenade .nadenade-joy .nadenade-paws b:nth-child(3){animation-delay:80ms}
@keyframes nadenade-paw{0%{opacity:0}30%{opacity:.9}100%{opacity:0}}
/* 顔（つつく）：見えないボタンを顔の所に重ねる */
.p-nadenade .nadenade-poke{position:absolute;z-index:3;left:calc(var(--x) + var(--w)*.2);top:var(--y);width:calc(var(--w)*.6);height:calc(var(--w)*.62);padding:0;border:0;border-radius:40%;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.p-nadenade .nadenade-poke:focus-visible{outline:3px solid var(--strawberry);outline-offset:-6px}
/* 丸い札のボタン（なでる・おやつをあげる・動きを止める）。不透明な白の地。押した瞬間 0.96 倍 */
.p-nadenade .nadenade-b{position:relative;display:inline-flex;align-items:center;gap:var(--sp-8);min-height:48px;box-sizing:border-box;padding:0 var(--sp-24) 0 var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fff;color:var(--cocoa);font:700 16px/24px var(--f-body);box-shadow:2px 3px 0 rgba(90,58,44,.18);cursor:pointer;transition:scale 120ms var(--out);-webkit-tap-highlight-color:transparent}
.p-nadenade .nadenade-b:active{scale:.96}
.p-nadenade .nadenade-b:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
.p-nadenade .nadenade-b span{white-space:nowrap}
/* 「なでる」は耳の右上。右の札に当たらないように、札の左の端（62vw）の 136px 手前までで止める（1100〜1250px の幅で 2px 重なっていた） */
.p-nadenade .nadenade-pat{position:absolute;z-index:4;left:min(calc(var(--x) + var(--w)*.73),calc(62vw - 136px));top:calc(var(--y) + var(--w)*.12)}
.p-nadenade .nadenade-pawi{display:block;flex:none;width:22px;height:22px;color:#d8445b}
.p-nadenade .nadenade-pawi svg{display:block;width:100%;height:100%}
.p-nadenade .nadenade-acts{position:absolute;z-index:4;left:max(var(--gut),var(--x));bottom:22px;display:flex;align-items:center;gap:var(--sp-12)}
.p-nadenade .nadenade-treat{min-height:64px;padding:var(--sp-4) var(--sp-24) var(--sp-4) var(--sp-12);gap:var(--sp-4);font-size:15px}
.p-nadenade .nadenade-bone{position:relative;display:block;flex:none;width:52px;height:52px;pointer-events:none}
.p-nadenade .nadenade-bone img{display:block;width:100%;height:100%;object-fit:contain;rotate:-18deg}
.p-nadenade .nadenade-stop{min-height:44px;padding:0 var(--sp-16);background:#fffaf0;font-size:14px}
.p-nadenade .nadenade-stop::before{content:"";flex:none;width:10px;height:12px;border-inline:4px solid var(--cocoa);box-sizing:border-box}
.p-nadenade .nadenade-stop[data-off]::before{width:0;height:0;border-block:6px solid transparent;border-inline:0 solid transparent;border-left:10px solid var(--cocoa)}
@media (prefers-reduced-motion:reduce){.p-nadenade .nadenade-stop{display:none}.p-nadenade .nadenade-who,.p-nadenade .nadenade-who img,.p-nadenade .nadenade-b{transition:none}.p-nadenade .nadenade-paws{display:none}}
.p-nadenade .nadenade-say{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* 右の壁：ひもで吊った紙の札（ロゴ → ひとこと → リボン）と、その下の行き先 6 つ（2 列の木札） */
.p-nadenade .nadenade-col{position:absolute;z-index:3;left:62vw;top:7.5%;width:min(29.6vw,calc(38vw - var(--gut)));display:flex;flex-direction:column;gap:var(--sp-24)}
.p-nadenade .nadenade-pop{position:relative;display:flex;flex-direction:column;align-items:center;gap:var(--sp-12);box-sizing:border-box;padding:var(--sp-24) var(--sp-24) var(--sp-32);border:3px solid var(--cocoa);border-radius:24px;background-color:#fffaf0;background-image:var(--fib);box-shadow:5px 6px 0 rgba(90,58,44,.2);text-align:center}
.p-nadenade .nadenade-pop::before,.p-nadenade .nadenade-pop::after{content:"";position:absolute;bottom:100%;left:18%;width:3px;height:200px;background:var(--cocoa);opacity:.75}
.p-nadenade .nadenade-pop::after{left:auto;right:18%}
.p-nadenade .nadenade-pop .h1wrap{position:static;order:0;width:100%;max-width:none;margin:0;padding:0;translate:none;rotate:none;transform:none}
.p-nadenade .nadenade-pop .h1wrap>svg{display:none}
.p-nadenade .nadenade-pop .h1-logo{margin:0;width:100%}
.p-nadenade .nadenade-pop .h1-logo img{display:block;width:100%;height:auto}
.p-nadenade .nadenade-pop .catch{position:static;order:0;width:auto;max-width:none;margin:0;font-size:clamp(14px,1.1vw,20px);line-height:28px;font-weight:700;text-align:center}
.p-nadenade .nadenade-pop .catch>.nw:first-child{font-size:clamp(17px,1.45vw,26px);line-height:36px}
.p-nadenade .nadenade-pop .ribbon{position:relative;inset:auto;order:0;max-width:min(100%,340px);margin:var(--sp-4) 0 0}
.p-nadenade .nadenade-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-12)}
.p-nadenade .nadenade-row{display:flex;align-items:center;justify-content:center;gap:var(--sp-8);min-height:52px;box-sizing:border-box;padding:0 var(--sp-12);border:2px solid var(--cocoa);border-radius:14px;background:linear-gradient(var(--wood-a),var(--wood-b));box-shadow:2px 3px 0 rgba(90,58,44,.18);color:var(--cocoa);text-decoration:none;font:700 16px/24px var(--f-body);letter-spacing:.02em}
.p-nadenade .nadenade-lab{white-space:nowrap}
.p-nadenade .nadenade-i{position:static;display:block;flex:none;width:22px;height:22px;color:var(--cocoa);opacity:1;filter:none}
.p-nadenade .nadenade-i *{stroke-dasharray:none;opacity:1}
.p-nadenade .nadenade-row:is(:hover,:focus-visible) .nadenade-lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.p-nadenade .nadenade-row:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (min-width:1100px) and (max-width:1439px){.p-nadenade .nadenade-row{font-size:15px;padding:0 var(--sp-8)}.p-nadenade .nadenade-i{width:18px;height:18px}}
/* 背の低い画面：札の中を詰める */
@media (min-width:1100px) and (max-height:820px){.p-nadenade .nadenade-col{top:5%;gap:var(--sp-16)}.p-nadenade .nadenade-pop{gap:var(--sp-8);padding:var(--sp-16) var(--sp-24) var(--sp-24)}.p-nadenade .nadenade-pop .h1wrap{width:min(100%,40vh)}.p-nadenade .nadenade-nav{gap:var(--sp-8)}}
@media (min-width:1100px) and (max-height:740px){.p-nadenade .nadenade-col{top:var(--sp-16);gap:var(--sp-12)}.p-nadenade .nadenade-pop .h1wrap{width:min(100%,34vh)}.p-nadenade .nadenade-row{min-height:46px}.p-nadenade .nadenade-acts{bottom:var(--sp-12)}}

/* 1099 以下：積む形。上に主役（頭と肩まで）、その下の切れ目に札を 15vw 重ねる（札が手前）→ 行き先 2 列 → 動きを止める */
@media (max-width:1099px){
.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:min(132vw,560px);--h:min(calc(var(--w)*.788),62vh);--y:8px;--ov:15vw}
.p-nadenade .nadenade-kv{height:auto;padding-bottom:var(--sp-32)}
.p-nadenade .nadenade-who,.p-nadenade .nadenade-ghost{left:calc(50% - var(--w)/2);left:round(calc(50% - var(--w)/2),1px);height:var(--h)}
.p-nadenade .nadenade-who{position:relative;top:auto;margin-top:var(--y)}
.p-nadenade .nadenade-who img,.p-nadenade .nadenade-ghost img{height:100%;aspect-ratio:auto}
.p-nadenade .nadenade-poke{left:calc(50% - var(--w)*.3);height:calc(var(--h) - var(--ov))}
.p-nadenade .nadenade-pat{left:auto;right:max(var(--sp-12),calc(50% - var(--w)/2));top:var(--sp-16);min-height:44px;font-size:15px}
.p-nadenade .nadenade-acts{position:static;justify-content:flex-end;margin:var(--sp-16) var(--gut) 0}
.p-nadenade .nadenade-treat{position:absolute;z-index:4;left:max(var(--sp-12),calc(50% - var(--w)/2));top:calc(var(--y) + var(--h) - var(--ov) - 72px);min-height:56px;font-size:14px}
.p-nadenade .nadenade-bone{width:44px;height:44px}
.p-nadenade .nadenade-col{position:relative;z-index:3;left:auto;top:auto;width:auto;max-width:560px;margin:calc(-1*var(--ov)) auto 0;padding:0 var(--gut);gap:var(--sp-16)}
.p-nadenade .nadenade-pop{padding:var(--sp-16) var(--sp-16) var(--sp-24);gap:var(--sp-8);border-radius:20px}
.p-nadenade .nadenade-pop::before,.p-nadenade .nadenade-pop::after{display:none}
.p-nadenade .nadenade-pop .h1wrap{width:min(264px,68vw)}
.p-nadenade .nadenade-pop .catch{font-size:14px;line-height:24px}
.p-nadenade .nadenade-pop .catch>.nw:first-child{font-size:18px;line-height:28px}
.p-nadenade .nadenade-nav{gap:var(--sp-8)}
.p-nadenade .nadenade-row{justify-content:flex-start;min-height:48px;padding:0 var(--sp-12);font-size:15px}
}
@supports (height:100svh){@media (max-width:1099px){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--h:min(calc(var(--w)*.788),62svh)}}}
/* 幅・高さを整数の px に（半端な px だと、写しと本物で絵のふちが 1px ずれて描かれる） */
@supports (width:round(1.5px,1px)){@media (max-width:1099px){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:round(down,min(132vw,560px),1px);--h:round(min(calc(var(--w)*.788),62svh),1px)}}@media (min-width:640px) and (max-width:1099px){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:round(down,clamp(560px,92vw,720px),1px)}}}
@media (min-width:640px) and (max-width:1099px){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:clamp(560px,92vw,720px);--y:16px;--ov:64px}.p-nadenade .nadenade-col{max-width:max(560px,calc(var(--w)*.76 + 2*var(--gut)))}}
@supports (width:round(1.5px,1px)){@media (min-width:640px) and (max-width:1099px){.p-nadenade .nadenade-kv,.p-nadenade .nadenade-op{--w:round(down,clamp(560px,92vw,720px),1px)}}}
/* 999 以下は前の層の #top の上の余白（日よけの分）が 100px。写しもそれに合わせる */
@media (max-width:999px){.p-nadenade .nadenade-op{--aw:100px}}
/* 積む形のオープニング：引く途中に見える絵の下の切り口を、幕の色へなじませる（本物の店先では札が隠す所。写しだけに掛ける） */
@media (max-width:1099px){.p-nadenade .nadenade-ghost{-webkit-mask-image:linear-gradient(#000 74%,transparent 97%);mask-image:linear-gradient(#000 74%,transparent 97%)}}
@media (max-width:359px){.p-nadenade .nadenade-treat{min-height:48px;font-size:13px;padding:var(--sp-4) var(--sp-16) var(--sp-4) var(--sp-8)}.p-nadenade .nadenade-bone{width:36px;height:36px}.p-nadenade .nadenade-col{padding:0 var(--sp-8)}.p-nadenade .nadenade-pop{padding:var(--sp-16) var(--sp-8) var(--sp-24)}.p-nadenade .nadenade-row{padding:0 var(--sp-8);font-size:14px}.p-nadenade .nadenade-i{width:18px;height:18px}}

/* ===== こてつについて・お仕事のご依頼：同じ壁に、1 枚の紙 ===== */
.p-nadenade :is(#profile,#contact){background:#fbe8dc;padding:var(--sp-64) var(--gut)}
.p-nadenade #contact{padding-top:0}
.p-nadenade .nadenade-paper{position:relative;box-sizing:border-box;max-width:var(--ax);margin:0 auto;border:3px solid var(--cocoa);border-radius:24px;background-color:#fffaf0;background-image:var(--fib);box-shadow:5px 6px 0 rgba(90,58,44,.2);color:var(--cocoa)}
.p-nadenade .nadenade-pro{overflow:hidden}
.p-nadenade .nadenade-pro-up{display:grid;grid-template-columns:4fr 6fr;align-items:end;border-bottom:3px dashed rgba(90,58,44,.35)}
.p-nadenade .nadenade-pf{position:relative;align-self:end;margin:0;padding-top:var(--sp-32)}
.p-nadenade .nadenade-pf img{display:block;width:100%;height:auto;aspect-ratio:1400/1297;object-fit:cover}
.p-nadenade .nadenade-pf .x5-face{inset:var(--sp-32) 16% 24% 16%;width:auto;height:auto}
.p-nadenade .nadenade-pro-tx{align-self:center;padding:var(--sp-48) var(--sp-48) var(--sp-48) var(--sp-24)}
.p-nadenade #profile .hd{justify-content:flex-start;margin:0 0 var(--sp-24) calc(-1*var(--sp-8))}
.p-nadenade .nadenade-rows{display:grid;gap:var(--sp-12);margin:0}
.p-nadenade .nadenade-r{display:grid;grid-template-columns:8em 1fr;column-gap:var(--sp-16);align-items:baseline}
.p-nadenade .nadenade-r dt{font:700 15px/24px var(--f-body);color:#8e2337}
.p-nadenade .nadenade-r dd{margin:0;font:500 16px/28px var(--f-body)}
.p-nadenade .nadenade-pro-dn{display:grid;gap:var(--sp-32);padding:var(--sp-32) var(--sp-48) var(--sp-48)}
.p-nadenade .nadenade-tl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-16);margin:0;padding:0;list-style:none}
.p-nadenade .nadenade-tl li{display:flex;align-items:center;gap:var(--sp-12)}
.p-nadenade .nadenade-ph{flex:none;width:88px}
.p-nadenade .nadenade-ph img{display:block;width:100%;height:auto}
.p-nadenade .nadenade-cap{display:grid;margin:0}
.p-nadenade .nadenade-cap b{font:700 15px/24px var(--f-body);color:#8e2337}
.p-nadenade .nadenade-cap span{font:500 15px/24px var(--f-body)}
.p-nadenade .nadenade-tags{display:flex;flex-wrap:wrap;gap:var(--sp-8);margin:0;padding:0;list-style:none}
.p-nadenade .nadenade-tags li{display:flex;align-items:baseline;gap:var(--sp-8);padding:var(--sp-4) var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fff}
.p-nadenade .nadenade-tags b{font:700 15px/24px var(--f-body);color:#8e2337}
.p-nadenade .nadenade-tags span{font:500 14px/24px var(--f-body)}
.p-nadenade .nadenade-words{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--sp-24);align-items:start}
.p-nadenade .nadenade-fan{margin:0;font:500 16px/28px var(--f-body)}
.p-nadenade .nadenade-goal{padding:var(--sp-12) var(--sp-16);border-radius:14px;background:linear-gradient(var(--wood-a),var(--wood-b));border:2px solid var(--cocoa)}
.p-nadenade .nadenade-gt{margin:0;font:700 16px/24px var(--f-body)}
.p-nadenade .nadenade-gn{margin:0;font:500 14px/24px var(--f-body)}
.p-nadenade .nadenade-sns{display:flex;flex-wrap:wrap;gap:var(--sp-12);margin:0;padding:0;list-style:none}
.p-nadenade .nadenade-ct{position:relative;max-width:var(--ax);margin:0 auto}
/* 字は左 7 割まで（右 3 割は得意顔のこてつ。字と重ねない） */
.p-nadenade .nadenade-order{padding:var(--sp-48)}
.p-nadenade .nadenade-order>*{max-width:62%}
.p-nadenade #contact .hd{justify-content:flex-start;margin:0 0 var(--sp-24) calc(-1*var(--sp-8))}
.p-nadenade .nadenade-items{display:grid;gap:var(--sp-8);margin:0 0 var(--sp-16);padding:0;list-style:none}
.p-nadenade .nadenade-items li{display:flex;align-items:center;gap:var(--sp-12);font:700 17px/28px var(--f-body)}
.p-nadenade .nadenade-ok{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:50%;background:var(--strawberry);color:#fff}
.p-nadenade .nadenade-ok svg{display:block;width:16px;height:16px}
.p-nadenade .nadenade-how{margin:0 0 var(--sp-24);font:500 16px/28px var(--f-body)}
.p-nadenade .nadenade-act{margin:0}
.p-nadenade #contact .btn-dm{transition:scale 120ms var(--out)}
.p-nadenade #contact .btn-dm:active{scale:.96}
.p-nadenade .nadenade-doya{position:absolute;z-index:1;right:var(--sp-32);bottom:3px;width:32%;max-width:400px;margin:0;aspect-ratio:1400/1060;overflow:hidden;pointer-events:none}
.p-nadenade .nadenade-doya img{display:block;width:100%;height:auto}
@media (max-width:1099px){.p-nadenade .nadenade-r{grid-template-columns:1fr;row-gap:0}.p-nadenade .nadenade-pro-tx{padding:var(--sp-32) var(--sp-24) var(--sp-32) var(--sp-16)}.p-nadenade .nadenade-tl{grid-template-columns:1fr}.p-nadenade .nadenade-words{grid-template-columns:1fr}.p-nadenade .nadenade-pro-dn{padding:var(--sp-32) var(--sp-24) var(--sp-32)}.p-nadenade .nadenade-order{padding:var(--sp-32) var(--sp-24)}}
@media (max-width:639px){
.p-nadenade :is(#profile,#contact){padding:var(--sp-48) var(--gut)}
.p-nadenade #contact{padding-top:0}
.p-nadenade .nadenade-pro-up{grid-template-columns:1fr}
.p-nadenade .nadenade-pf{width:70vw;margin:0 auto;padding-top:var(--sp-16)}
.p-nadenade .nadenade-pf .x5-face{inset:var(--sp-16) 16% 20% 16%}
.p-nadenade .nadenade-pro-up{border-bottom:0}
.p-nadenade .nadenade-pro-tx{padding:var(--sp-24) var(--sp-16) 0}
.p-nadenade .nadenade-pf{border-bottom:3px dashed rgba(90,58,44,.35)}
.p-nadenade .nadenade-rows{gap:var(--sp-8)}
.p-nadenade .nadenade-pro-dn{gap:var(--sp-24);padding:var(--sp-24) var(--sp-16) var(--sp-32)}
.p-nadenade .nadenade-ph{width:64px}
.p-nadenade .nadenade-doya{position:relative;right:auto;bottom:auto;display:block;width:46vw;margin:0 var(--sp-16) 0 auto}
.p-nadenade .nadenade-order{padding:var(--sp-24) var(--sp-16) var(--sp-32)}
.p-nadenade .nadenade-order>*{max-width:none}
}
@media (max-width:359px){.p-nadenade .nadenade-pro-tx,.p-nadenade .nadenade-order{padding-left:var(--sp-8);padding-right:var(--sp-8)}.p-nadenade .nadenade-pro-dn{padding-left:var(--sp-8);padding-right:var(--sp-8)}.p-nadenade .nadenade-tags li{padding:var(--sp-4) var(--sp-12)}}
`;

// 店先の遊び。状態は 1 つ（rest・pet・joy・poke・shy・treat・yum・doze）。表情は主役の img の src と srcset を瞬時に替える（溶かさない）。
// 差分は最初のきっかけ（主役に入る・ボタンにフォーカス・タッチの開始）で読み始める。うとうと（12 秒）の待ちも、読み始めた後にだけ掛ける。
// 息づかい：.nadenade-on の間だけ動く（CSS）。止めるスイッチ・reduced-motion・画面の外・タブが裏・オープニングの間 は外す。最初に動き出すときだけ 4.5 秒待つ
//   （tools/f5-intro.mjs が、オープニングの最後のコマと ?intro=0 の店先を 3 秒後に比べるため。オープニングの後も同じ）
const js = `(()=>{var kv=document.querySelector('.nadenade-kv');if(!kv)return;
var fig=kv.querySelector('.nadenade-who'),img=fig&&fig.querySelector('img'),poke=kv.querySelector('.nadenade-poke'),pat=kv.querySelector('.nadenade-pat'),treat=kv.querySelector('.nadenade-treat'),bone=kv.querySelector('.nadenade-bone'),stop=kv.querySelector('.nadenade-stop'),say=kv.querySelector('.nadenade-say');
if(!img||!poke||!pat||!treat||!bone||!stop||!say)return;
var F=JSON.parse(fig.getAttribute('data-faces')),calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),root=document.documentElement,ready=document.readyState==='complete',first=true,off=false,vis=true;
function sync(){var on=ready&&!off&&!calm.matches&&vis&&!document.hidden&&!root.classList.contains('intro-on');if(on&&!kv.classList.contains('nadenade-on')){if(first)kv.style.setProperty('--wait','4.5s');else kv.style.removeProperty('--wait');first=false}kv.classList.toggle('nadenade-on',on);if(!on&&fig)fig.style.transform=''}
function still(){return off||calm.matches}
stop.addEventListener('click',function(){off=!off;stop.firstElementChild.textContent=off?'動かす':'動きを止める';off?stop.setAttribute('data-off',''):stop.removeAttribute('data-off');sync();if(off)sway(0)});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()}).observe(kv);
document.addEventListener('visibilitychange',sync);
if(root.classList.contains('intro-on')&&'MutationObserver' in window){var mo=new MutationObserver(function(){if(!root.classList.contains('intro-on')){mo.disconnect();sync()}});mo.observe(root,{attributes:true,attributeFilter:['class']})}
try{calm.addEventListener('change',sync)}catch(e){}
if(ready)sync();else addEventListener('load',function(){ready=true;sync()});
/* 差分を読み始める（1 回だけ）。同じ sizes の img を作れば、主役と同じ幅のファイルを読む */
var warm=false,pre=[];
function wake(){if(warm)return;warm=true;for(var k in F){if(k==='kote')continue;var i=new Image();i.sizes=img.sizes;i.srcset=F[k][1];i.src=F[k][0];pre.push(i)}idle()}
var state='rest',face='kote',seq=0,tIdle=0,legs=0,taps=0;
function setFace(k){if(face===k)return;face=k;img.srcset=F[k][1];img.src=F[k][0]}
function tell(t){say.textContent='';setTimeout(function(){say.textContent=t},30)}
function clear(){clearTimeout(seq);clearTimeout(tIdle);seq=0;tIdle=0}
function go(s,k){state=s;setFace(k)}
function rest(){clear();go('rest','kote');sway(0);legs=0;taps=0;travel=0;idle()}
/* 何もしない時間：pet・joy は 2.5 秒で戻る。rest は 12 秒でうとうと（差分を読み始めた後だけ） */
function idle(){clearTimeout(tIdle);if(state==='pet'||state==='joy')tIdle=setTimeout(rest,2500);else if(state==='rest'&&warm)tIdle=setTimeout(function(){go('doze','nohohon')},12000)}
function sway(v){if(still()||!fine.matches&&v){fig.style.transform='';return}fig.style.transform=v?'translateX('+(v*4).toFixed(1)+'px) rotate('+v.toFixed(2)+'deg)':''}
function paws(){if(still())return;kv.classList.remove('nadenade-joy');void kv.offsetWidth;kv.classList.add('nadenade-joy')}
/* なでる：1 回目で のほほん、さらに 3 往復（6 なで）か、ボタン 3 回目で ニコニコ */
function petStep(){wake();clearTimeout(seq);seq=0;if(state==='joy'){idle();return}if(state!=='pet'){go('pet','nohohon');legs=0;tell('こてつがよろこんでいる')}else if(legs>=6){go('joy','niko');paws()}idle()}
/* つつく：驚き → 600ms → 照れ → 1.6 秒 → 戻る */
function doPoke(){wake();clear();go('poke','odoroki');tell('こてつがびっくりした');sway(0);
if(!still()){fig.classList.add('nadenade-press');requestAnimationFrame(function(){requestAnimationFrame(function(){fig.classList.remove('nadenade-press')})})}
seq=setTimeout(function(){go('shy','tere');seq=setTimeout(rest,1600)},600)}
/* おやつ：骨がボタンから口もとへ（420ms・transform だけ）→ キラキラ → 1.4 秒 → ニッ → 1 秒 → 戻る */
/* 骨の着地は seq と別のタイマー（途中で別のきっかけが来ても、骨は必ずボタンへ戻す。食べるのは、おやつの状態のままのときだけ） */
var flying=false,tBone=0;
function eat(){go('treat','kira');tell('こてつがおやつを食べた');seq=setTimeout(function(){go('yum','nii');seq=setTimeout(rest,1000)},1400)}
function land(){bone.style.transition='none';bone.style.transform='scale(0)';void bone.offsetWidth;bone.style.transition='transform 300ms var(--spring)';bone.style.transform='';flying=false;if(state==='treat'&&face!=='kira')eat()}
function doTreat(){if(flying)return;wake();clear();sway(0);state='treat';
if(still()){eat();return}
var b=bone.getBoundingClientRect(),f=img.getBoundingClientRect(),dx=f.left+f.width*.5-(b.left+b.width/2),dy=f.top+f.width*.398-(b.top+b.height/2);
flying=true;bone.style.transition='transform 420ms var(--out)';bone.style.transform='translate('+dx.toFixed(0)+'px,'+dy.toFixed(0)+'px) rotate(30deg) scale(.7)';
tBone=setTimeout(land,420)}
pat.addEventListener('click',function(){taps++;if(state!=='pet'&&state!=='joy')taps=1;legs=taps>=3?6:legs;sway(taps%2?.6:-.6);petStep()});
treat.addEventListener('click',doTreat);
/* 顔：マウスとペンは押した瞬間。キーボードは click（detail 0）。タッチは離したときに、動きが小さければ つつく */
poke.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch'&&e.button===0)doPoke()});
poke.addEventListener('click',function(e){if(e.detail===0)doPoke()});
/* うとうと中に主役に入る／ボタンにフォーカス → 驚いて起きる（500ms）→ 笑み */
function rouse(){wake();if(state!=='doze')return;clear();go('poke','odoroki');seq=setTimeout(rest,500)}
[poke,pat,treat,stop].forEach(function(x){x.addEventListener('focus',rouse)});
poke.addEventListener('pointerenter',rouse);fig.addEventListener('pointerenter',rouse);
/* マウスでなでる：頭の上（主役の上 45%）で左右に動かす。なでた道のりが 120px で のほほん、向きが 6 回替わると ニコニコ。頭が手の横位置について 4px・1 度ゆれる */
var lx=null,dir=0,run=0,travel=0;
kv.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!fine.matches)return;var r=img.getBoundingClientRect();
if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.top+r.height*.45){lx=null;return}
wake();if(state==='doze'){rouse();return}
if(lx===null){lx=e.clientX;return}var dx=e.clientX-lx;lx=e.clientX;if(!dx)return;var d=dx>0?1:-1;
if(d!==dir){if(run>=30)legs++;dir=d;run=0}run+=Math.abs(dx);travel+=Math.abs(dx);
if(state==='poke'||state==='shy'||state==='treat'||state==='yum')return;
if(state==='pet'||state==='joy'||travel>=120){travel=state==='pet'||state==='joy'?travel:0;sway(Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2))));petStep()}});
kv.addEventListener('pointerleave',function(){lx=null;travel=0;if(state!=='pet'&&state!=='joy')sway(0)});
/* タッチ：横に 40px なぞると なでる（縦のスクロールは止めない。touch-action:pan-y） */
var tx=null,ty=0,tmv=0,tlx=0,tdir=0,trun=0;
kv.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;wake();var r=img.getBoundingClientRect();if(e.clientY>r.bottom||e.clientY<r.top){tx=null;return}tx=e.clientX;ty=e.clientY;tlx=e.clientX;tmv=0;tdir=0;trun=0});
kv.addEventListener('pointermove',function(e){if(e.pointerType!=='touch'||tx===null)return;var dx=e.clientX-tlx;tlx=e.clientX;tmv=Math.max(tmv,Math.abs(e.clientX-tx),Math.abs(e.clientY-ty));if(!dx)return;var d=dx>0?1:-1;if(d!==tdir){if(trun>=24)legs++;tdir=d;trun=0}trun+=Math.abs(dx);
if(Math.abs(e.clientX-tx)>=40&&Math.abs(e.clientX-tx)>Math.abs(e.clientY-ty)&&!(state==='poke'||state==='shy'||state==='treat'||state==='yum'))petStep()});
kv.addEventListener('pointerup',function(e){if(e.pointerType!=='touch'||tx===null)return;var hit=e.target===poke;var small=tmv<10;tx=null;if(hit&&small)doPoke()});
kv.addEventListener('pointercancel',function(){tx=null});
})();`;

export const plan = { id: 'nadenade', name: 'なでなで', scenes, css, js };
