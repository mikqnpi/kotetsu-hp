// F10 案 B「とびつき」（tobitsuki）。設計は tools/ux-new2.md の B、ブリーフは tools/brief-new2/tobitsuki.md。
// 物語：店に入ったとたん、足もとからこてつが両手を広げて飛びついてくる。手のひらにハイタッチで応える。
// 最初の画面の構図：両手を広げた絵を中央に左右対称で。頭の後ろを横長の吊り札 1 枚が通り、札の左にロゴ・ひとこと・ボタン、右に行き先 6 つ。
//   こてつは札の手前に立ち、両手が札の下で左右に広がる。枠は吊り札 1 枚だけ（カウンター・窓枠・台所・アーチは置かない）。
// 場面の進み方：カメラが引いていく（胸から上で飛びつく → 全身で案内する → 小さな SD がお茶を運んで注文を聞く。見送りは共通のフッター）。
// 主役の層（外から）：.tobitsuki-who＝置き場所とマウスのずれ（translate）と画面を送ったときの沈み（transform）／.tobitsuki-hug＝ハイタッチの拡大（transform のトランジション）／.tobitsuki-fig＝自動の上下（transform のアニメーション）。
//   1 段に 1 役なので、連打の拡大（トランジション）が上下（アニメーション）に上書きされない。手のひらの印は .tobitsuki-hug の中（拡大と一緒に動く。自動の上下 6px には付いていかないが、押す的としては差し支えない）。
import { wallLayers, lightCSS, awnShadow, woodSheen, woodGrain } from '../light.mjs';

// 主役の絵の比（余白を落とした後 2807×2116）。高さは幅から決め、整数の px にそろえる（半端だとオープニングの写しと本物の縁が 1px ずれる）
const R = (2116 / 2807).toFixed(5);
const KOTE_SIZES = '(max-width:1199px) min(150vw,900px), min(66vw,1200px)';

// 行き先のアイコン：黒板のチョークの線（白・ぼかし）を、木札の上のココア色の線にする（白のままだと木の地でほとんど見えない）。「こてつについて」の肉球は共通のシンボル（白）なので、塗りの肉球に置き換える
const icon = (svg, D) => {
  if (/<use href="#caf-chalk-paw"/.test(svg)) return D.pawGlyph.replace('<svg ', '<svg class="tobitsuki-i" aria-hidden="true" ');
  const out = svg.replace('class="d ri"', 'class="tobitsuki-i"').replace(/ style="color:#[0-9a-f]+"/i, '').replace(/ filter="url\(#caf-chalk\)"/g, '').replace(/stroke="#f4f1ea"/gi, 'stroke="currentColor"').replace(/fill="#f4f1ea"/gi, 'fill="currentColor"');
  if (/caf-chalk|#f4f1ea/i.test(out)) throw new Error('tobitsuki: 行き先のアイコンにチョークの色か質感が残っている');
  return out;
};

const scenes = {
  // オープニング：壁と床だけの店先（幕）→ 足もとから耳と頭が 2 回のぞく → 大きく跳ねて定位置へ → 幕が消える。
  // 幕は店先の入れ物（.tobitsuki-kv）と同じ位置・同じ高さ。壁は本物の #top と同じ柄（finish で .e2 #top の背景を写す）・同じ光の層
  intro: (D) => `<div class="tobitsuki-op" aria-hidden="true"><div class="tobitsuki-op-wall">${wallLayers('tobitsuki-lt')}</div><i class="tobitsuki-floor"></i><div class="tobitsuki-stage"><div class="tobitsuki-who"><div class="tobitsuki-op-fig">${D.img('tobitsuki-kote', { sizes: KOTE_SIZES, alt: '' })}</div></div></div></div>`,

  // 店先：奥から 床の帯 → 横長の吊り札（ロゴ・ひとこと・リボン｜行き先 6 つ）→ こてつ（両手を広げる）→ 手のひらの印
  top: (D) => {
    const T = D.top;
    const h1 = T.h1.replace(/sizes="[^"]*"/, 'sizes="(max-width:1199px) min(264px,68vw), clamp(200px,19vw,360px)"');
    if (h1 === T.h1 || T.rows.some((r) => !r.icon.includes('class="d ri"'))) throw new Error('tobitsuki: ロゴの sizes／行き先のアイコンを取り出せない');
    const nav = `<nav class="tobitsuki-nav" aria-label="${T.boardLabel}">${T.rows.map((r) => `<a class="tobitsuki-row" data-entry="${r.entry}" href="${r.href}">${icon(r.icon, D)}<span class="tobitsuki-lab" data-entry-label>${r.label.replace(/<wbr>/g, '')}</span></a>`).join('')}</nav>`;
    const hi = (side, label) => `<button class="tobitsuki-hi tobitsuki-hi-${side}" type="button" aria-label="${label}"><i class="tobitsuki-hi-g" aria-hidden="true">${D.pawGlyph}</i><i class="tobitsuki-stamp" aria-hidden="true">${D.pawGlyph}</i></button>`;
    return `${wallLayers('tobitsuki-lt')}${T.head}
<div class="tobitsuki-kv">
<i class="tobitsuki-floor" aria-hidden="true"></i>
<div class="tobitsuki-board"><div class="tobitsuki-pop">${h1}${T.catchP}${T.ribbon}</div>${nav}</div>
<div class="tobitsuki-stage">
<div class="tobitsuki-who"><div class="tobitsuki-hug"><div class="tobitsuki-fig">${D.img('tobitsuki-kote', { sizes: KOTE_SIZES, alt: '両手を広げて飛びついてくるこてつ', eager: true })}</div>${hi('l', '右手にハイタッチ')}${hi('r', '左手にハイタッチ')}</div></div>
<div class="tobitsuki-ui"><span class="tobitsuki-jump" aria-hidden="true"><template>${D.img('p-jump', { sizes: '72px', alt: '' })}</template></span><p class="tobitsuki-hint" aria-live="polite">手のひらにタッチ</p><button class="tobitsuki-stop" type="button"><span>動きを止める</span></button></div>
</div>
</div>
`;
  },

  // こてつについて：1 枚の紙。上の段＝見出しとプロフィール 5 行（左 6 割）と、片手を上げた全身のこてつ（右 4 割）。下の段＝あゆみ → タグ → 推しマーク・目標 → SNS
  profile: (D) => {
    const P = D.profile;
    // あゆみの絵は F5 と同じ（2024年1月＝いまのモデルだけ裏づけあり。ほかの 2 つは時期を主張しないスタンプの絵）
    const pics = ['st-hajime', 'tl-model', 'st-kiss'];
    if (P.caps.length !== pics.length) throw new Error('tobitsuki: あゆみの数と絵の数が合わない');
    return `<div class="tobitsuki-paper tobitsuki-pf">
<div class="tobitsuki-pf-top">${P.h2}
<figure class="tobitsuki-guide">${D.img('tobitsuki-guide', { sizes: '(max-width:639px) 44vw, 320px', alt: '片手を上げて跳ねるこてつ' })}</figure>
<dl class="tobitsuki-rows">${P.rows.map((r) => `<div class="tobitsuki-r"><dt>${r.dt}</dt><dd>${r.dd}</dd></div>`).join('')}</dl>
<ol class="tobitsuki-tl" aria-label="これまでのあゆみ">${P.caps.map((c, i) => `<li class="tobitsuki-ev"><span class="tobitsuki-ph" aria-hidden="true">${D.img(pics[i], { sizes: '(max-width:639px) 64px, 80px' })}</span><p class="tobitsuki-cap">${c.html}</p></li>`).join('')}</ol>
</div>
<ul class="tobitsuki-tags" aria-label="ハッシュタグ">${P.tags.map((t) => `<li>${t.html}</li>`).join('')}</ul>
<div class="tobitsuki-foot"><div class="tobitsuki-goal"><p class="tobitsuki-fan">${P.fan}</p><p class="tobitsuki-gt">${P.goalT}</p><p class="tobitsuki-gn">${P.goalN}</p></div>
<ul class="tobitsuki-sns" aria-label="SNS のリンク">${P.sns.map((l) => `<li>${D.ext('x5-lk', l.href, `${D.seal(l.href)}<span class="x5-ll">${l.label}</span>`)}</li>`).join('')}</ul></div>
</div>`;
  },

  // お仕事のご依頼：1 枚の紙。見出し → 頼めること 3 つ → 頼み方 → XのDMで連絡する。紙の右下に、お盆でお茶を運ぶ SD（注文を聞きに来た役）
  contact: (D) => {
    const C = D.contact;
    return `<div class="tobitsuki-paper tobitsuki-ct">
<div class="tobitsuki-ct-txt">${C.h2}
${D.phrase(`<ul class="tobitsuki-items">${C.items.map((t) => `<li><i class="tobitsuki-ok" aria-hidden="true">${D.pawGlyph}</i><span>${t}</span></li>`).join('')}</ul>
<p class="tobitsuki-how">${C.how}</p>`)}
<p class="tobitsuki-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="tobitsuki-sub"><a class="x5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p>
</div>
${D.deco('tobitsuki-order', 'tobitsuki-order', '(max-width:639px) 150px, 240px')}
</div>`;
  },
};

const css = `
/* ===== 店先の入れ物（本物とオープニングの幕で同じ式）。1200 以上＝画面の高さいっぱい・こてつは中央で下からそろえる／1199 以下＝こてつの下に札を積む ===== */
.p-tobitsuki #top{isolation:isolate;padding:104px 0 0}
.p-tobitsuki .tobitsuki-kv{--mx:0;--my:0;position:relative;z-index:5;height:clamp(520px,calc(100vh - var(--hd) - 104px),1000px);container-type:size}
@supports (height:100svh){.p-tobitsuki .tobitsuki-kv{height:clamp(520px,calc(100svh - var(--hd) - 104px),1000px)}}
/* 主役の幅：66vw。ただし背の低い画面では、頭のてっぺんが入れ物の上から 8px 下に来るまで縮める（日よけに当てない） */
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op){--w:min(66vw,calc((100cqh - 8px)*2807/2116))}
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op) .tobitsuki-stage{position:absolute;z-index:2;inset:0;overflow:hidden;overflow:clip;pointer-events:none}
/* clip はスクロールの入れ物にならない（hidden だと、画面を送ったときの沈みの view() がこの箱を基準にして動かない） */
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op) .tobitsuki-who{position:absolute;bottom:0;left:calc((100% - var(--w))/2);width:var(--w);height:calc(var(--w)*${R});margin:0}
@supports (width:round(1.5px,1px)){.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op) .tobitsuki-who{left:round(calc((100% - var(--w))/2),1px);width:round(var(--w),1px);height:round(down,calc(var(--w)*${R}),1px)}}
.p-tobitsuki .tobitsuki-who img{display:block;width:100%;height:100%;max-width:none}
.p-tobitsuki .tobitsuki-kv .tobitsuki-who{pointer-events:none;translate:calc(var(--mx)*8px) calc(var(--my)*8px);transition:translate .4s var(--out)}
.p-tobitsuki .tobitsuki-hug{position:absolute;inset:0;transition:transform .4s var(--spring)}
.p-tobitsuki .tobitsuki-hug.tobitsuki-hit{transform:scale(1.035);transition:transform .12s var(--out)}
/* 絵は自分の層に置く（オープニングの幕が重なっていた後と、最初から店先を開いたときで、絵の描き方を同じにする） */
.p-tobitsuki .tobitsuki-fig{position:absolute;inset:0;will-change:transform}
/* 床の帯（下 27%。木の色、上に線 1 本） */
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op) .tobitsuki-floor{position:absolute;z-index:0;left:0;right:0;bottom:0;height:27%;border-top:3px solid var(--cocoa);background:${woodSheen},repeating-linear-gradient(90deg,transparent 0 158px,rgba(90,58,44,.1) 158px 160px),${woodGrain},linear-gradient(#f3d9b0,#e9c592)}

/* ===== 横長の吊り札（枠はこれ 1 枚）。左にロゴ・ひとこと・リボン、右に行き先 6 つ。まん中（こてつの頭が重なる所）には字を置かない ===== */
.p-tobitsuki .tobitsuki-board{position:absolute;z-index:1;left:max(8.4vw,var(--gut));right:max(8.4vw,var(--gut));top:44px;min-height:41%;display:flex;justify-content:space-between;align-items:center;box-sizing:border-box;padding:var(--sp-16) 2.4vw;border:3px solid var(--cocoa);border-radius:24px;background-color:#fffaf0;background-image:var(--fib);box-shadow:5px 6px 0 rgba(90,58,44,.2);translate:calc(var(--mx)*-3px) calc(var(--my)*-3px);transition:translate .4s var(--out)}
/* ひも 2 本（日よけの下の端から札の上の縁まで） */
.p-tobitsuki .tobitsuki-board::before,.p-tobitsuki .tobitsuki-board::after{content:"";position:absolute;bottom:100%;left:8%;width:3px;height:56px;background:var(--cocoa)}
.p-tobitsuki .tobitsuki-board::after{left:auto;right:8%}
.p-tobitsuki .tobitsuki-pop{flex:none;width:21.5vw;display:flex;flex-direction:column;align-items:center;text-align:center}
.p-tobitsuki .tobitsuki-pop .h1wrap{max-width:none;width:clamp(200px,min(19vw,40cqh),360px);padding:0;margin:0}
.p-tobitsuki .tobitsuki-pop .h1-logo img{width:100%;height:auto}
.p-tobitsuki .tobitsuki-pop .catch{max-width:none;margin:var(--sp-8) 0 var(--sp-12);font-size:clamp(14px,1.05vw,19px)}
.p-tobitsuki .tobitsuki-pop .catch>.nw:first-child{font-size:clamp(17px,1.4vw,26px)}
.p-tobitsuki .tobitsuki-pop .ribbon{max-width:clamp(260px,19vw,340px);margin:0 auto}
.p-tobitsuki .tobitsuki-nav{flex:none;width:22.5vw;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-12)}
.p-tobitsuki .tobitsuki-row{display:flex;align-items:center;justify-content:center;gap:var(--sp-8);min-height:52px;box-sizing:border-box;padding:0 var(--sp-8);border:2px solid var(--cocoa);border-radius:14px;background:linear-gradient(var(--wood-a),var(--wood-b));box-shadow:inset 0 2px 0 rgba(255,255,255,.55),2px 3px 0 rgba(90,58,44,.18);color:var(--cocoa);text-decoration:none;font:700 15px/20px var(--f-body);transition:transform .12s var(--out)}
.p-tobitsuki .tobitsuki-row:active{transform:scale(.96)}
.p-tobitsuki .tobitsuki-lab{white-space:nowrap}
.p-tobitsuki .tobitsuki-i{position:static;display:block;flex:none;width:18px;height:18px;color:var(--cocoa);opacity:1;filter:none}
.p-tobitsuki .tobitsuki-i *{stroke-dasharray:none;opacity:1}
.p-tobitsuki .tobitsuki-row:is(:hover,:focus-visible) .tobitsuki-lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.p-tobitsuki .tobitsuki-row:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (max-width:1439px){.p-tobitsuki .tobitsuki-row{font-size:14px;gap:var(--sp-4)}.p-tobitsuki .tobitsuki-i{width:16px;height:16px}}

/* ===== 主役の前：手のひらの印（押せるのはこれだけ）・下の中央の札・右下の「動きを止める」 ===== */
.p-tobitsuki .tobitsuki-hi{position:absolute;z-index:2;width:92px;height:92px;margin:-46px 0 0 -46px;padding:0;display:grid;place-items:center;border:2px dashed rgba(216,68,91,.6);border-radius:50%;background:rgba(255,255,255,.34);color:rgba(216,68,91,.85);cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;transition:transform .12s var(--out),background-color .25s var(--out)}
.p-tobitsuki .tobitsuki-hi:active{transform:scale(.96)}
.p-tobitsuki .tobitsuki-hi:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
@media (hover:hover) and (pointer:fine){.p-tobitsuki .tobitsuki-hi:hover{background:rgba(255,255,255,.55)}}
.p-tobitsuki .tobitsuki-hi-l{left:19%;top:78%}
.p-tobitsuki .tobitsuki-hi-r{left:82%;top:68%}
.p-tobitsuki .tobitsuki-hi i{grid-area:1/1;display:block;width:40%;height:40%}
.p-tobitsuki .tobitsuki-hi svg{display:block;width:100%;height:100%}
/* ハイタッチの印：濃い肉球。出るのは 120ms、消えるのは 250ms（JS が 1.2 秒で data-on を外す） */
.p-tobitsuki .tobitsuki-stamp{color:var(--strawberry);opacity:0;scale:1.2;transition:opacity .25s var(--out),scale .25s var(--out)}
.p-tobitsuki .tobitsuki-hi[data-on] .tobitsuki-stamp{opacity:1;scale:1.5;transition-duration:.12s}
.p-tobitsuki .tobitsuki-hi[data-on] .tobitsuki-hi-g{opacity:0}
.p-tobitsuki .tobitsuki-ui{position:absolute;inset:0;z-index:3;pointer-events:none}
.p-tobitsuki .tobitsuki-hint{position:absolute;left:50%;bottom:20px;translate:-50% 0;margin:0;padding:var(--sp-8) var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fffaf0;color:var(--cocoa);font:700 15px/24px var(--f-body);white-space:nowrap}
/* SD は札の上に乗って跳ねる */
.p-tobitsuki .tobitsuki-jump{position:absolute;left:50%;bottom:58px;width:72px;margin-left:-36px;opacity:0}
.p-tobitsuki .tobitsuki-jump img{display:block;width:100%;height:auto}
.p-tobitsuki .tobitsuki-jump.tobitsuki-go{animation:tobitsuki-hop 2s var(--out) both}
@keyframes tobitsuki-hop{0%{opacity:0;transform:translateY(16px)}12%{opacity:1;transform:none}30%{transform:translateY(-36px)}48%{transform:none}58%{transform:translateY(-8px)}68%{transform:none}85%{opacity:1}100%{opacity:0;transform:none}}
.p-tobitsuki .tobitsuki-stop{position:absolute;right:max(8.4vw,var(--gut));bottom:20px;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 var(--sp-16);border:2px solid var(--cocoa);border-radius:999px;background:#fffaf0;color:var(--cocoa);font:700 14px/20px var(--f-body);cursor:pointer;pointer-events:auto}
.p-tobitsuki .tobitsuki-stop::before{content:"";flex:none;width:10px;height:12px;margin-right:var(--sp-8);border-inline:4px solid var(--cocoa);box-sizing:border-box}
.p-tobitsuki .tobitsuki-stop span{white-space:nowrap}
.p-tobitsuki .tobitsuki-stop[data-off]::before{width:0;height:0;border-block:6px solid transparent;border-inline:0 solid transparent;border-left:10px solid var(--cocoa)}
.p-tobitsuki .tobitsuki-stop:focus-visible{outline:3px solid var(--strawberry);outline-offset:3px}
/* 何もしないとき：身を乗り出すように 6px 上下（4 秒で 1 往復）。止めるスイッチ・reduced-motion・画面の外・タブが裏 では JS が .tobitsuki-on を外す */
.p-tobitsuki .tobitsuki-on .tobitsuki-fig{animation:tobitsuki-bob 4s ease-in-out var(--wait,0s) infinite}
@keyframes tobitsuki-bob{0%,100%{transform:none}50%{transform:translateY(-6px)}}
/* 画面を送る：こてつが 24px 沈みながら去る（効くブラウザーだけ） */
@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference){.p-tobitsuki .tobitsuki-kv .tobitsuki-who{animation:tobitsuki-sink linear both;animation-timeline:view();animation-range:exit 0% exit 100%}}}
@keyframes tobitsuki-sink{from{transform:none}to{transform:translateY(24px)}}
@media (prefers-reduced-motion:reduce){.p-tobitsuki .tobitsuki-stop{display:none}.p-tobitsuki .tobitsuki-hug.tobitsuki-hit{transform:none}.p-tobitsuki .tobitsuki-fig{animation:none}.p-tobitsuki .tobitsuki-jump.tobitsuki-go{animation-name:tobitsuki-blink}}
@keyframes tobitsuki-blink{0%,100%{opacity:0}10%,85%{opacity:1}}

/* ===== 1199 以下：こてつ（幅 150vw・上限 900px）の下に札を積む。札はこてつの下の端に 7vw 重ね、指先が札の後ろに隠れる ===== */
@media (max-width:1199px){
.p-tobitsuki .tobitsuki-kv{height:auto;container-type:normal;display:flex;flex-direction:column}
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op){--w:min(150vw,900px)}
.p-tobitsuki .tobitsuki-kv .tobitsuki-stage{position:relative;inset:auto;order:0;margin-top:var(--sp-16);height:calc(var(--w)*${R})}
@supports (width:round(1.5px,1px)){.p-tobitsuki .tobitsuki-kv .tobitsuki-stage{height:round(down,calc(var(--w)*${R}),1px)}}
.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op) .tobitsuki-floor{display:none}
.p-tobitsuki .tobitsuki-board{position:relative;z-index:2;order:1;left:auto;right:auto;top:auto;min-height:0;flex-direction:column;justify-content:flex-start;margin:-7vw var(--gut) var(--sp-32);padding:var(--sp-24) var(--sp-16);row-gap:var(--sp-16);translate:none}
.p-tobitsuki .tobitsuki-board::before,.p-tobitsuki .tobitsuki-board::after{content:none}
.p-tobitsuki .tobitsuki-pop{width:100%}
.p-tobitsuki .tobitsuki-pop .h1wrap{width:min(264px,68vw)}
.p-tobitsuki .tobitsuki-pop .catch{font-size:clamp(14px,3.6vw,17px)}
.p-tobitsuki .tobitsuki-pop .catch>.nw:first-child{font-size:clamp(18px,4.8vw,22px)}
.p-tobitsuki .tobitsuki-pop .ribbon{max-width:300px}
.p-tobitsuki .tobitsuki-nav{width:100%;max-width:520px;gap:var(--sp-8) var(--sp-12)}
.p-tobitsuki .tobitsuki-row{justify-content:flex-start;padding:0 var(--sp-8) 0 var(--sp-12)}
.p-tobitsuki .tobitsuki-hi{width:64px;height:64px;margin:-32px 0 0 -32px}
.p-tobitsuki .tobitsuki-hint{bottom:calc(7vw + 8px);padding:var(--sp-4) var(--sp-12);font-size:14px}
.p-tobitsuki .tobitsuki-jump{bottom:calc(7vw + 42px);width:60px;margin-left:-30px}
.p-tobitsuki .tobitsuki-stop{right:var(--gut);bottom:calc(7vw + 8px);justify-content:center;width:44px;padding:0}
.p-tobitsuki .tobitsuki-stop::before{margin-right:0}
.p-tobitsuki .tobitsuki-stop span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
}
/* 横長のタブレット（1024×768 など）：こてつを画面の高さで縮め、最初の画面に札の上（ロゴ）が入るようにする */
@media (min-width:700px) and (max-width:1199px){.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op){--w:min(150vw,900px,max(560px,calc((100vh - var(--hd) - 104px - 140px)*2807/2116)))}}
@supports (height:100svh){@media (min-width:700px) and (max-width:1199px){.p-tobitsuki :is(.tobitsuki-kv,.tobitsuki-op){--w:min(150vw,900px,max(560px,calc((100svh - var(--hd) - 104px - 140px)*2807/2116)))}}}
/* 639 以下は絵の左右が画面の外に出るので、手のひらの印を内へ寄せて、画面の中に 44px 以上を残す */
@media (max-width:639px){.p-tobitsuki .tobitsuki-hi-l{left:21%;top:76%}.p-tobitsuki .tobitsuki-hi-r{left:79%;top:66%}}
@media (max-width:359px){.p-tobitsuki .tobitsuki-board{margin-inline:var(--sp-8);padding-inline:var(--sp-12)}.p-tobitsuki .tobitsuki-i{display:none}}

/* ===== オープニング（1.9 秒）：幕（壁と床）の下から、こてつの写しが 2 回のぞいて、大きく跳ねて定位置へ。幕と写しは親 1 つの透明度で一緒に消える ===== */
.p-tobitsuki #intro{background:none;animation:tobitsuki-out 60ms linear 1.85s both}
.p-tobitsuki .tobitsuki-op{position:absolute;left:0;right:0;top:calc(var(--hd) + 104px);height:clamp(520px,calc(100vh - var(--hd) - 104px),1000px);container-type:size;animation:tobitsuki-fade 250ms linear 1.5s both}
@supports (height:100svh){.p-tobitsuki .tobitsuki-op{height:clamp(520px,calc(100svh - var(--hd) - 104px),1000px)}}
/* 壁：#top の上の端（ヘッダーのすぐ下）から始まる箱にして、柄と光の位置を本物とそろえる。日よけの所は幕の外（本物が見える） */
.p-tobitsuki .tobitsuki-op-wall{position:absolute;left:0;right:0;top:-104px;bottom:0;background:__TOBITSUKI_WALL__}
.p-tobitsuki .tobitsuki-op{overflow:hidden}
.p-tobitsuki .tobitsuki-op .tobitsuki-op-fig{position:absolute;inset:0;transform-origin:50% 100%;animation:tobitsuki-peek 1470ms both}
/* 着地の行きすぎは、上へずらさず、足もとを軸に 2% 伸ばす（上へ 2% ずらすと、絵の下の切り口が床の上に浮いて見えた） */
@keyframes tobitsuki-peek{
0%,10.2%{transform:translateY(100%) scale(1);animation-timing-function:cubic-bezier(.2,.8,.2,1)}
18.4%{transform:translateY(86%) scale(1);animation-timing-function:cubic-bezier(.5,0,.8,.4)}
26.5%,37.4%{transform:translateY(100%) scale(1);animation-timing-function:cubic-bezier(.2,.8,.2,1)}
45.6%{transform:translateY(78%) scale(1);animation-timing-function:cubic-bezier(.5,0,.8,.4)}
53.7%,64.6%{transform:translateY(100%) scale(1);animation-timing-function:cubic-bezier(.16,.9,.3,1)}
88%{transform:translateY(0) scale(1.02);animation-timing-function:cubic-bezier(.4,0,.4,1)}
100%{transform:translateY(0) scale(1)}}
@keyframes tobitsuki-fade{from{opacity:1}to{opacity:0}}
@keyframes tobitsuki-out{from{visibility:visible}to{visibility:hidden}}
@media (max-width:1199px){
.p-tobitsuki .tobitsuki-op{height:auto;bottom:0;container-type:normal}
.p-tobitsuki .tobitsuki-op .tobitsuki-stage{inset:auto;left:0;right:0;top:var(--sp-16);height:calc(var(--w)*${R})}
@supports (width:round(1.5px,1px)){.p-tobitsuki .tobitsuki-op .tobitsuki-stage{height:round(down,calc(var(--w)*${R}),1px)}}
/* 積む形の幕：札の来る所（こてつの下の端の 7vw 上から下）を床の帯にして、こてつはその後ろからのぞく（四角い切れ目を見せない）。幕が消えると本物の札が現れる */
.p-tobitsuki .tobitsuki-op .tobitsuki-floor{display:block;z-index:3;top:calc(var(--sp-16) + var(--w)*${R} - 7vw);bottom:0;height:auto}
}
@media (prefers-reduced-motion:reduce){.p-tobitsuki .tobitsuki-op .tobitsuki-op-fig{animation:none}}

/* ===== こてつについて（全身で案内）・お仕事のご依頼（小さな SD が注文を聞く）：どちらも 1 枚の紙 ===== */
.p-tobitsuki #profile{padding:var(--sp-64) var(--gut) var(--sp-48);background:linear-gradient(#fff3e2,#ffeae4)}
.p-tobitsuki #contact{padding:var(--sp-48) var(--gut) var(--sp-64);background:linear-gradient(#ffeae4,#fde3c4)}
.p-tobitsuki .tobitsuki-paper{position:relative;box-sizing:border-box;max-width:var(--ax);margin:0 auto;padding:var(--sp-48) var(--sp-48);background-color:#fffdf8;background-image:var(--fib);border:3px solid var(--cocoa);border-radius:var(--r-l);box-shadow:var(--sh-rest) rgba(90,58,44,.3)}
.p-tobitsuki :is(#profile,#contact) .hd{justify-content:flex-start;margin:0 0 var(--sp-24);text-align:left}
.p-tobitsuki .tobitsuki-pf-top{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,4fr);grid-template-areas:"h fig" "rows fig" "tl fig";grid-template-rows:auto auto 1fr;column-gap:var(--sp-48)}
.p-tobitsuki .tobitsuki-pf-top>.hd{grid-area:h}
.p-tobitsuki :is(#profile,#contact) .hd .hdt{overflow-wrap:normal}
.p-tobitsuki #contact .tobitsuki-ct-txt>.hd{margin-bottom:var(--sp-32)}
.p-tobitsuki .tobitsuki-guide{grid-area:fig;margin:0;display:flex;justify-content:center;align-items:flex-start}
.p-tobitsuki .tobitsuki-guide img{display:block;width:320px;height:auto}
.p-tobitsuki .tobitsuki-rows{grid-area:rows;align-self:start;margin:var(--sp-16) 0 0}
.p-tobitsuki .tobitsuki-r{display:grid;grid-template-columns:7em minmax(0,1fr);column-gap:var(--sp-16);padding:var(--sp-12) 0;border-bottom:2px dashed rgba(90,58,44,.25)}
.p-tobitsuki .tobitsuki-r:last-child{border-bottom:0}
.p-tobitsuki .tobitsuki-r dt{font:700 15px/24px var(--f-body);color:#b8334b}
.p-tobitsuki .tobitsuki-r dd{margin:0;font:500 16px/28px var(--f-body);color:var(--cocoa)}
.p-tobitsuki .tobitsuki-tl{grid-area:tl;align-self:end;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-16);margin:var(--sp-24) 0 0;padding:var(--sp-24) 0 0;border-top:3px solid var(--cocoa);list-style:none}
.p-tobitsuki .tobitsuki-ev{display:flex;flex-direction:column;align-items:center;row-gap:var(--sp-8);text-align:center}
.p-tobitsuki .tobitsuki-ph{flex:none;display:flex;align-items:flex-end;justify-content:center;width:80px;height:96px}
.p-tobitsuki .tobitsuki-ph img{display:block;width:auto;max-width:100%;height:auto;max-height:100%}
.p-tobitsuki .tobitsuki-cap{display:grid;margin:0;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-tobitsuki .tobitsuki-cap b{font-weight:700;color:#8e2337}
.p-tobitsuki .tobitsuki-tags{display:flex;flex-wrap:wrap;gap:var(--sp-8) var(--sp-12);margin:var(--sp-32) 0 0;padding-top:var(--sp-24);border-top:2px dashed rgba(90,58,44,.3);padding-inline:0;padding-bottom:0;list-style:none}
.p-tobitsuki .tobitsuki-tags li{padding:var(--sp-4) var(--sp-12);border:2px solid var(--cocoa);border-radius:999px;background:#fff3e6;font:700 14px/24px var(--f-body);color:var(--cocoa);display:flex;align-items:baseline;column-gap:var(--sp-8)}
.p-tobitsuki .tobitsuki-tags b{color:#8e2337}
.p-tobitsuki .tobitsuki-tags span{font-weight:500}
.p-tobitsuki .tobitsuki-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-16) var(--sp-32);margin-top:var(--sp-24);padding-top:var(--sp-24);border-top:2px dashed rgba(90,58,44,.3)}
.p-tobitsuki .tobitsuki-goal{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-4) var(--sp-16)}
.p-tobitsuki .tobitsuki-goal p{margin:0;font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-tobitsuki .tobitsuki-goal .tobitsuki-gt{font-weight:700}
.p-tobitsuki .tobitsuki-sns{display:flex;flex-wrap:wrap;gap:var(--sp-12);margin:0;padding:0;list-style:none}
.p-tobitsuki .tobitsuki-ct{display:flex;align-items:flex-end;justify-content:space-between;column-gap:var(--sp-32);padding-bottom:0;overflow:hidden}
.p-tobitsuki .tobitsuki-ct-txt{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"h h" "items how" "items act" "items sub";grid-template-rows:auto auto auto 1fr;column-gap:var(--sp-48);padding-bottom:var(--sp-48)}
.p-tobitsuki .tobitsuki-ct-txt>.hd{grid-area:h}
.p-tobitsuki .tobitsuki-items{grid-area:items}
.p-tobitsuki .tobitsuki-how{grid-area:how}
.p-tobitsuki .tobitsuki-act{grid-area:act}
.p-tobitsuki .tobitsuki-sub{grid-area:sub}
.p-tobitsuki .tobitsuki-items{display:grid;align-content:start;row-gap:var(--sp-12);margin:0;padding:0;list-style:none}
.p-tobitsuki .tobitsuki-items li{display:flex;align-items:flex-start;column-gap:var(--sp-12);padding-bottom:var(--sp-12);border-bottom:2px dashed rgba(90,58,44,.25);font:700 18px/28px var(--f-body);color:var(--cocoa)}
.p-tobitsuki .tobitsuki-ok{flex:none;display:block;width:20px;height:20px;margin-top:var(--sp-4);color:var(--strawberry)}
.p-tobitsuki .tobitsuki-ok svg{display:block;width:100%;height:100%}
.p-tobitsuki .tobitsuki-how{margin:0 0 var(--sp-24);font:500 15px/24px var(--f-body);color:var(--cocoa)}
.p-tobitsuki .tobitsuki-act{margin:0}
.p-tobitsuki .tobitsuki-sub{margin:var(--sp-16) 0 0}
/* SD：紙の右下の角に寄せ、下と右の切り口は紙の縁で隠す。左の切り口（髪）は紙の地へ薄れさせる */
.p-tobitsuki .tobitsuki-order{position:relative;flex:none;width:240px;margin-right:calc(-1*var(--sp-48));pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%);mask-image:linear-gradient(90deg,transparent,#000 22%)}
.p-tobitsuki .tobitsuki-order img{display:block;width:100%;height:auto}
/* 1199 以下：あゆみは紙の幅いっぱい（左の 6 割では字が割れる）。ご依頼は 1 列 */
@media (max-width:1199px){
.p-tobitsuki .tobitsuki-pf-top{grid-template-areas:"h fig" "rows fig" "tl tl";grid-template-rows:auto 1fr auto}
.p-tobitsuki .tobitsuki-guide img{width:min(100%,280px)}
.p-tobitsuki .tobitsuki-ct-txt{grid-template-columns:minmax(0,1fr);grid-template-areas:"h" "items" "how" "act" "sub";grid-template-rows:none}
.p-tobitsuki .tobitsuki-how{margin-top:var(--sp-16)}
}
@media (max-width:639px){
.p-tobitsuki #profile{padding:var(--sp-48) var(--gut) var(--sp-32)}
.p-tobitsuki #contact{padding:var(--sp-32) var(--gut) var(--sp-48)}
.p-tobitsuki .tobitsuki-paper{padding:var(--sp-24) var(--sp-16)}
.p-tobitsuki .tobitsuki-pf-top{grid-template-columns:minmax(0,1fr) 44vw;grid-template-areas:"h fig" "rows rows" "tl tl";grid-template-rows:auto auto auto;column-gap:var(--sp-8)}
.p-tobitsuki .tobitsuki-guide img{width:100%}
.p-tobitsuki .tobitsuki-pf-top>.hd{align-self:center;margin:0;font-size:24px}
.p-tobitsuki .tobitsuki-pf-top>.hd .hdp{display:none}
.p-tobitsuki .tobitsuki-rows{margin-top:var(--sp-8)}
.p-tobitsuki .tobitsuki-r{grid-template-columns:minmax(0,1fr);padding:var(--sp-8) 0}
.p-tobitsuki .tobitsuki-tl{grid-template-columns:minmax(0,1fr);gap:var(--sp-12);margin-top:var(--sp-24);padding-top:var(--sp-16)}
.p-tobitsuki .tobitsuki-ev{flex-direction:row;column-gap:var(--sp-12);text-align:left}
.p-tobitsuki .tobitsuki-ph{width:64px;height:80px}
.p-tobitsuki .tobitsuki-ct{flex-direction:column;align-items:stretch;padding-bottom:0}
.p-tobitsuki .tobitsuki-ct-txt{grid-template-columns:minmax(0,1fr);grid-template-areas:"h" "items" "how" "act" "sub";grid-template-rows:none;padding-bottom:0}
.p-tobitsuki .tobitsuki-how{margin-top:var(--sp-16)}
.p-tobitsuki .tobitsuki-order{align-self:flex-end;width:150px;margin:var(--sp-8) calc(-1*var(--sp-16)) 0 0}
}
`;

// 店先の動き：.tobitsuki-on が付いている間だけ上下とマウスのずれ（omukae3 の sync と同じ作り）。止めるスイッチ・reduced-motion・画面の外・タブが裏・オープニングの間 は外す。
// 最初の 1 回だけ（オープニングなしで開いたときも、オープニングの後も）、4.5 秒待ってから動く（跳ねて着いた直後は止まって見せる。tools/f5-intro.mjs が最後のコマと店先を 3 秒後に比べるため）。スイッチで戻したときは、すぐ動く。
// ハイタッチ：マウス・ペンは pointerdown、指は click（画面を送るために置いた指で数えない）、キーボードは click の detail が 0（押し続けの繰り返しは数えない）で、その手のひらを中心に 1.035 倍 → ばねで戻る。肉球の印が 1.2 秒。札の字を回数に替える。5 回目で p-jump（1 回目に読み始める）
const js = `(()=>{var kv=document.querySelector('.tobitsuki-kv');if(!kv)return;
var b=kv.querySelector('.tobitsuki-stop'),hug=kv.querySelector('.tobitsuki-hug'),hint=kv.querySelector('.tobitsuki-hint'),jump=kv.querySelector('.tobitsuki-jump'),calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),root=document.documentElement,ready=document.readyState==='complete',first=true,off=false,vis=true,raf=0,n=0,ht=0,jt=0;
function rest(){kv.style.removeProperty('--mx');kv.style.removeProperty('--my')}
function sync(){var on=ready&&!off&&!calm.matches&&vis&&!document.hidden&&!root.classList.contains('intro-on');if(on&&!kv.classList.contains('tobitsuki-on')){if(first)kv.style.setProperty('--wait','4.5s');else kv.style.removeProperty('--wait');first=false}kv.classList.toggle('tobitsuki-on',on);if(!on)rest()}
if(b)b.addEventListener('click',function(){off=!off;b.firstElementChild.textContent=off?'動かす':'動きを止める';off?b.setAttribute('data-off',''):b.removeAttribute('data-off');sync()});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()}).observe(kv);
document.addEventListener('visibilitychange',sync);
if(root.classList.contains('intro-on')&&'MutationObserver' in window){var mo=new MutationObserver(function(){if(!root.classList.contains('intro-on')){mo.disconnect();sync()}});mo.observe(root,{attributes:true,attributeFilter:['class']})}
try{calm.addEventListener('change',sync)}catch(e){}
var px=0,py=0;
kv.addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY;if(raf||!fine.matches||!kv.classList.contains('tobitsuki-on'))return;raf=requestAnimationFrame(function(){raf=0;if(!kv.classList.contains('tobitsuki-on'))return;var r=kv.getBoundingClientRect();kv.style.setProperty('--mx',((px-r.left)/r.width*2-1).toFixed(3));kv.style.setProperty('--my',((py-r.top)/r.height*2-1).toFixed(3))})});
kv.addEventListener('pointerleave',rest);
function hit(h){var cs=getComputedStyle(h);hug.style.transformOrigin=cs.left+' '+cs.top;hug.classList.add('tobitsuki-hit');clearTimeout(ht);ht=setTimeout(function(){hug.classList.remove('tobitsuki-hit')},120);
h.setAttribute('data-on','');clearTimeout(h._t);h._t=setTimeout(function(){h.removeAttribute('data-on')},1200);
n++;hint.textContent='ハイタッチ '+n+' 回';
if(n===1){var t=jump.querySelector('template');if(t)jump.replaceChildren(t.content.cloneNode(true))}
if(n===5){jump.classList.remove('tobitsuki-go');void jump.offsetWidth;jump.classList.add('tobitsuki-go');clearTimeout(jt);jt=setTimeout(function(){jump.classList.remove('tobitsuki-go')},2000)}}
kv.querySelectorAll('.tobitsuki-hi').forEach(function(h){var touch=false,rep=false;h.addEventListener('keydown',function(e){rep=e.repeat});h.addEventListener('pointerdown',function(e){touch=e.pointerType==='touch';if(e.button||touch)return;hit(h)});h.addEventListener('click',function(e){if(e.detail===0?!rep:touch)hit(h)})});
if(ready)sync();else addEventListener('load',function(){ready=true;sync()})})();`;

// 壁と日よけの光（お出迎え2 と同じ層）。本物の #top と、オープニングの幕の両方に掛ける
const light = lightCSS('.p-tobitsuki #top', 'tobitsuki-lt') + lightCSS('.p-tobitsuki #intro', 'tobitsuki-lt');

// finish：幕の壁に、本物の #top と同じ背景（build.mjs の .e2 #top。正本はそちら）を写す
const finish = (h) => {
  const m = /\.e2 #top\{background:([^;}]*)[;}]/.exec(h);
  if (!m) throw new Error('tobitsuki: .e2 #top の背景が見つからない（幕の壁を店先とそろえられない）');
  if (!h.includes('__TOBITSUKI_WALL__')) throw new Error('tobitsuki: 幕の壁の置き場が見つからない');
  return h.replace('__TOBITSUKI_WALL__', m[1]);
};

export const plan = { id: 'tobitsuki', name: 'とびつき', scenes, css: css + light, js, finish };
