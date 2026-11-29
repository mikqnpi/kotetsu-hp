// F6 わんこのおみせ（F5 の磨き直し）。F5 の案（f5Plan）に、場面の差し替えと CSS の上書きを重ねる（F5b と同じ作り）。
// f5-wanko.mjs・f10/shell.mjs は変えない。F5・F5b・f10-* の出力は変わらない。CSS はすべて .f5.f6 から始める（.f5 … の規則に必ず勝つ）。
//
// 直す考え方：置いてある物それぞれについて「これは何で、なぜここにあるのか」を 1 行で言えること。言えない物は外すか、言える場所へ移す。
//   店先   … 床の上の肉球の札（玄関マットを真上から見た絵。何か分からない）を外す。電球のガーランドは床の高さから、ひさしのすぐ下へ（ひさしに吊るす物）。
//             立て看板の黒板は脚を床に着ける。窓は床から離して壁に付ける。窓のこてつを大きくし、「いらっしゃいませ！」は顔に重ならない左へ。
//             丸い看板とロゴの間を空ける。狭い画面では、黒板を壁掛けの横長の品書きにする（立て看板 1 枚で 1 画面を使っていた）。
//   PICK UP … SD は黒板の枠をまたがず、見出しの行の中に座る。
//   こてつについて … 節の上の端から下がる左右のランプ（照らす物がない）を外す。プロフィールの 2 列は下の線をそろえる。
//   ご依頼 … 白紙の札を持つ SD は、札の代わりに注文票そのものを持つ（札の中の白は切り落とし、手を注文票の上の辺に掛ける）。
//             注文票は幅 1200 の中央だけを使っていたので、左に頼めること・右に連絡のしかた の 2 つに分ける。
import { f5Plan } from './f5-wanko.mjs';

const pick = (html, re, what) => { const m = re.exec(html); if (!m) throw new Error('f6 見つからない: ' + what); return m; };
const cut = (html, re, what) => { pick(html, re, what); return html.replace(re, ''); };

// 店先：F5 の店先を土台に、ガーランドをひさしの下へ移し、床の札を外し、窓の中を組み直す
const topScene = (D) => {
  let h = f5Plan.scenes.top(D);
  const gar = pick(h, /<svg class="garland"[\s\S]*?<\/svg>/, 'ガーランド')[0];
  h = h.replace(gar, '');
  h = cut(h, /\s*<svg class="d fl f-mat"[\s\S]*?<\/svg>/, '床の札');
  h = cut(h, /\s*<div class="floor-in">\s*<\/div>/, '床の中身の入れ物');
  if (/f-mat|floor-in|class="garland"/.test(h)) throw new Error('f6 床の札・ガーランドが残っている');
  h = h.replace('<div class="s5">', () => `${gar.replace('class="garland"', 'class="garland s6-gar"')}\n<div class="s5">`);
  if ((h.match(/class="garland s6-gar"/g) || []).length !== 1) throw new Error('f6 ガーランドを、ひさしの下へ移せていない');
  // 窓の中：こてつを大きく（幅 352 → 404）。棚とランプは左へ寄せ、こてつの後ろに隠れるランプ 1 つは外す
  const sw = (from, to, what) => { if (!h.includes(from)) throw new Error('f6 窓の中: ' + what); h = h.replace(from, to); };
  sw('--x:214;--y:62;--w:352;--h:374', '--x:180;--y:3;--w:404;--h:433', 'こてつ');
  sw('--x:58;--y:128;--w:220', '--x:40;--y:168;--w:168', '棚');
  sw('--x:292;--y:56;--w:46', '--x:102;--y:56;--w:42', 'ランプ');
  h = cut(h, /\s*<svg class="d wp lamp"[^>]*data-name="pendant-lamp-2"[\s\S]*?<\/svg>/, '2 つ目のランプ');
  sw("sizes=\"(max-width:699px) 60vw, 360px\"", 'sizes="(max-width:699px) 66vw, 360px"', '絵の sizes');
  return h;
};

// こてつについて：節の上の端から下がるランプを外す（ほかは F5 のまま）
const profileScene = (D) => {
  const bg = D.profile.bg.replace(/\s*<svg class="d pf-lamp[\s\S]*?<\/svg>/g, '');
  if (/pf-lamp/.test(bg) || bg === D.profile.bg) throw new Error('f6 ランプを外せていない');
  return f5Plan.scenes.profile({ ...D, profile: { ...D.profile, bg } });
};

// お仕事のご依頼：注文票 1 枚を 2 つに分ける。左＝頼めること、右＝連絡のしかた → 主ボタン → 実績へ。SD は注文票の上の辺に手を掛ける
const contactScene = (D) => {
  const C = D.contact;
  return `
  ${C.h2}
<div class="c5">${D.deco('c5-sd', 'p-sign', '112px')}
<div class="c5-slip">
<div class="c6-what">${D.phrase(`<ul class="c5-items">${C.items.map((t) => `<li><i class="c5-ok" aria-hidden="true">${D.pawGlyph}</i><span class="c5-n">${t}</span></li>`).join('')}</ul>`)}</div>
<div class="c6-how">${D.phrase(`<p class="c5-p">${C.how}</p>`)}
<p class="c5-act">${D.ext('btn-dm', C.dm, `${D.seal(C.dm)}${C.dmLabel}`)}</p>
<p class="c5-sub"><a class="c5-link" href="${C.career.href}"><span>${C.career.label}</span></a></p></div>
</div>
</div>`;
};

const f6CSS = `
/* ===== F6 店先 ===== */
/* ガーランドは、ひさしに吊るす（ひさしの波形のすぐ下。ひさしの後ろから出る） */
.f5.f6 .s6-gar{position:absolute;left:0;top:84px;z-index:2;height:max(44px,2.85vw);pointer-events:none}
/* 床：立て看板の脚が載る。窓は床から離す（壁に付いた窓） */
.f5.f6 .s5{z-index:3;grid-template-columns:minmax(0,1fr) 320px 304px;padding-top:32px}
.f5.f6 .s5-win{margin-bottom:64px}
.f5.f6 .s5-side{align-self:end;margin-bottom:64px;padding-top:96px}
.f5.f6 .s5-sign{width:96px}
.f5.f6 .floor{z-index:1;height:76px;margin-top:-36px}
.f5.f6 .floor-bg{height:100%}
/* 壁と床の境目に巾木（木の細い帯）。床がどこから始まるかを線で示す */
.f5.f6 .floor::before{content:"";position:absolute;left:0;right:0;top:0;z-index:1;height:10px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-block:2px solid var(--cocoa)}
/* 窓の帯の「いらっしゃいませ！」は左へ（こてつの頭に重ねない） */
.f5.f6 .greet{left:calc(30*var(--u));width:calc(292*var(--u));font-size:max(17px,calc(29*var(--u)))}
.f5.f6 .fig .x5-face{inset:4% 16% 0 16%}
@media (max-width:1199px){
.f5.f6 .s5{grid-template-columns:minmax(0,1fr) minmax(0,40%);row-gap:32px;padding-top:36px}
.f5.f6 .s5-win,.f5.f6 .s5-side{margin-bottom:0}
.f5.f6 .s5-side{align-self:center;padding-top:96px}
.f5.f6 .floor{height:56px;margin-top:32px}
/* 黒板は壁掛けの横長の品書きに（木のふち＋黒板の面。行は 3 列） */
.f5.f6 .s5-menu{width:auto;margin:0}
.f5.f6 .s5-menu .board{--u:1px;container-type:normal;aspect-ratio:auto;box-sizing:border-box;padding:8px;background:linear-gradient(var(--wood-a),var(--wood-b));border:3px solid var(--cocoa);border-radius:20px;box-shadow:4px 5px 0 rgba(90,58,44,.3)}
.f5.f6 .s5-menu :is(.bd-bg,.ru,.rd,.lab wbr){display:none}
.f5.f6 .s5-menu .face{position:static;width:auto;height:auto;background:var(--chalk);border:2px solid var(--cocoa);border-radius:12px;box-shadow:inset 0 0 0 4px var(--chalk),inset 0 0 0 6px rgba(244,241,234,.35)}
.f5.f6 .s5-menu .rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px 8px}
.f5.f6 .s5-menu .row{flex:none;justify-content:center;gap:8px;min-height:56px;padding:0 8px}
.f5.f6 .s5-menu .ri{width:28px}
.f5.f6 .s5-menu .lab{font-size:20px;line-height:28px;white-space:nowrap}
.f5.f6 .s5-menu .row:is(:hover,:focus-visible) .lab{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
}
@media (max-width:699px){
.f5.f6 .s5{padding:48px 16px 0}
.f5.f6 .s5-sign{left:auto;right:24px;top:-22px;width:56px;margin:0}
.f5.f6 .s5-side{padding-top:8px}
.f5.f6 .s5-menu{width:100%;margin:28px 0 0}
.f5.f6 .s5-menu .rows{grid-template-columns:repeat(2,minmax(0,1fr));padding:4px}
.f5.f6 .s5-menu .row{justify-content:flex-start;gap:6px;min-height:48px;padding:0 2px 0 6px}
.f5.f6 .s5-menu .ri{width:24px}
.f5.f6 .s5-menu .lab{font-size:16px;line-height:24px}
.f5.f6 .floor{height:44px;margin-top:28px}
}
/* 389px 以下は、2 列だと 7 字の行（活動・案件実績）が入りきらないので 1 列 */
@media (max-width:389px){.f5.f6 .s5-menu .rows{grid-template-columns:minmax(0,1fr);padding:4px 12px}.f5.f6 .s5-menu .row{min-height:44px}.f5.f6 .s5-menu .lab{font-size:17px}}
@media (max-width:359px){.f5.f6 .s5{padding-top:64px}}

/* ===== F6 PICK UP：SD は黒板の枠をまたがず、見出しの行の中に座る ===== */
.f5.f6 .e-pick{top:-32px;width:80px;transform:none}
@media (max-width:767px){.f5.f6 .e-pick{top:-10px;right:-10px;width:44px}}
@media (max-width:419px){.f5.f6 .e-pick{top:-10px;right:-10px;width:40px}}
@media (max-width:359px){.f5.f6 .e-pick{display:none}}

/* こてつについての下の端のギンガムは腰壁。上に見切りの木の帯を付けて、壁の一部だと分かるようにする（店先の巾木と同じ帯） */
.f5.f6 #profile::after{content:"";position:absolute;left:0;right:0;bottom:92px;z-index:0;height:10px;box-sizing:border-box;background:linear-gradient(var(--wood-a),var(--wood-b));border-block:2px solid var(--cocoa)}
@media (max-width:600px){.f5.f6 #profile::after{bottom:56px}}
/* ===== F6 こてつについて：プロフィールの 2 列は、上と下の線をそろえる（左 3 行・右 2 行。右の行を高くする） ===== */
@media (min-width:1440px){
.f5.f6 .p5-rows{grid-template-rows:repeat(6,minmax(36px,auto))}
.f5.f6 .p5-r{min-height:0}
.f5.f6 .p5-r:nth-child(odd){grid-column:1;grid-row:span 2}
.f5.f6 .p5-r:nth-child(even){grid-column:2;grid-row:span 3}
.f5.f6 .p5-r:nth-last-child(-n+2){border-bottom:0}
}

/* ===== F6 お仕事のご依頼：注文票を左右 2 つに。SD は札の代わりに注文票を持つ ===== */
/* 余白は間隔の段（64）に乗せ、SD の方を上へずらして札の上の辺を注文票の上の辺に合わせる */
.f5.f6 .c5{padding-top:var(--sp-64)}
/* 札の白い面は切り落とし、頭と、札をつかむ両手だけを残す。札の上の辺＝注文票の上の辺 */
.f5.f6 .c5-sd{left:144px;top:-18px;translate:0 0}
/* 切り抜きは絵そのものに掛ける（カーソルが近づくと絵が動くので、切り口も一緒に動かす）。近づいたときは傾けず、札の上の辺を軸に少し大きくするだけ（切り口の線が注文票の辺からずれない） */
.f5.f6 .c5-sd img{clip-path:polygon(-10% -10%,110% -10%,110% 73.5%,76% 73.5%,76% 56.9%,24% 56.9%,24% 73.5%,-10% 73.5%);transform-origin:50% 57%}
.f5.f6 .c5-sd.is-near img{transform:scale(1.06)}
.f5.f6 .c5-slip{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;padding:var(--sp-48)}
.f5.f6 .c6-what{padding-right:var(--sp-48)}
.f5.f6 .c6-how{padding-left:var(--sp-48);border-left:2px dashed rgba(90,58,44,.4)}
.f5.f6 .c5-items{max-width:none;padding:var(--sp-16) 0;gap:var(--sp-8) var(--sp-32)}
.f5.f6 .c5-n{font-size:22px;line-height:32px}
.f5.f6 .c5-p{margin-top:0}
@media (max-width:1199px){
.f5.f6 .c5-sd{left:50%;translate:-50% 0}
.f5.f6 .c5-slip{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-24);padding:var(--sp-48) var(--sp-32) var(--sp-24)}
.f5.f6 .c6-what{padding-right:0}
.f5.f6 .c6-how{padding-left:0;border-left:0}
}
@media (max-width:639px){
.f5.f6 .c5-sd{top:-6px}
.f5.f6 .c5-slip{row-gap:var(--sp-16);padding:var(--sp-32) var(--sp-16) var(--sp-16)}
.f5.f6 .c5-items{padding:var(--sp-8) 0;column-gap:var(--sp-16)}
.f5.f6 .c5-n{font-size:16px;line-height:24px}
}
`;

export const f6Plan = { ...f5Plan, scenes: { ...f5Plan.scenes, top: topScene, profile: profileScene, contact: contactScene }, css: f5Plan.css + f6CSS };

// ===== F6b：F6 の試作。店先の SVG の絵を、素材の絵でまかなう（F6 の出力は変わらない） =====
//   窓の中   … 壁・カウンター・棚・ランプ（SVG）をやめ、素材の台所の絵（背景まとめ\バレンタインイラスト_背景.png → f6b-kitchen）を窓の中いっぱいに入れる。
//               わんこの形のマフィンの天板と、ギンガムのミトンに寄せて切る（電子レンジとかごは切り口が半端になるので、その下で切る）。
//               窓枠・赤い帯（いらっしゃいませ！）・窓台は SVG のまま。絵は帯の後ろへ入れるので、帯の波形の谷には絵が見える。
//   丸い看板 … 枠と「わんこカフェ」の字は SVG のまま、中のカップだけ素材の絵（コーヒー o-coffee）に替える。肉球は字の下へ小さく移し、カップの場所を広げる。
//   替えない物 … 日よけ・窓枠・黒板・リボンのボタン・ガーランド・床・壁紙。
// 最初の画面の絵なので lazy にはしない。ただし先読み（fetchpriority=high）は主役の絵とロゴの 2 枚のまま
const firstView = (tag) => { if (!tag.includes(' loading="lazy"')) throw new Error('f6b 絵の loading を外せない'); return tag.replace(' loading="lazy"', ''); };

// ---- 丸い看板のカップ（F6b と、お出迎え f10/omukae.mjs で共用） ----
/** 看板の SVG に重ねる、素材のカップ。看板の入れ物（position が static でないこと）の中、SVG のすぐ後ろに置く */
export const signCup = (D, sizes) => `<span class="sg-cup" aria-hidden="true">${firstView(D.img('o-coffee', { sizes }))}</span>`;
/** 看板の中の位置（204×254 の絵に対する割合）。白いカップが白い地に溶けるので、細い茶色の線でふちを取る（F のベクターの線と同じ役目） */
export const signCupCSS = (sign) => `
${sign} .sg-cup{position:absolute;left:22%;top:30%;width:56%;pointer-events:none}
${sign} .sg-cup img{display:block;width:100%;height:auto;filter:drop-shadow(0 0 .7px rgba(90,58,44,.85)) drop-shadow(0 0 .7px rgba(90,58,44,.6)) drop-shadow(1px 2px 0 rgba(90,58,44,.25))}
`;
/** できあがった HTML の看板のシンボルから、SVG のカップだけを抜く（シンボルは F と共有なので、その出力の HTML の中だけで直す）。肉球は字の下へ小さく移す */
export function signFinish(html) {
  const sym = pick(html, /<symbol id="caf-hanging-sign"[\s\S]*?<\/symbol>/, '看板のシンボル')[0];
  if ((html.match(/href="#caf-hanging-sign"/g) || []).length !== 1 || (html.match(/class="sg-cup"/g) || []).length !== 1) throw new Error('看板のシンボルと素材のカップは、1 か所ずつの前提');
  const a = sym.indexOf('<g transform="translate(102 140)">'), b = sym.indexOf('<text x="102" y="198"');
  if (a < 0 || b < a) throw new Error('看板のカップが見つからない');
  const cup = sym.slice(a, b);
  if ((cup.match(/<g[ >]/g) || []).length !== (cup.match(/<\/g>/g) || []).length) throw new Error('看板のカップの切り口が、<g> の途中にある');
  const PAW = '<g transform="translate(102 93) scale(.92)">';
  if (!sym.includes(PAW)) throw new Error('看板の肉球が見つからない');
  const out = (sym.slice(0, a) + sym.slice(b)).replace(PAW, '<g transform="translate(102 214) scale(.46)">');
  if (out.includes('fg-cocoa') || !out.includes('わんこカフェ')) throw new Error('看板：カップが残っているか、字が消えた');
  return html.replace(sym, () => out);
}

// ---- 窓：枠と窓台（後ろ）／台所の絵／赤い帯と内側の線（前）の 3 枚に分ける。形は f-wanko.mjs の caf-window と同じ ----
const SCALLOP = Array.from({ length: 26 }, (_, i) => `A10 10 0 0 1 ${534 - i * 20} 60`).join(' ');
const winBack = `<svg class="d win-bg" viewBox="0 0 588 466" data-decor data-name="shop-window" aria-hidden="true" focusable="false"><rect x="14" y="4" width="560" height="440" rx="38" fill="url(#fg-wood)" stroke="#a26f4b" stroke-width="2"/><rect x="34" y="24" width="520" height="400" rx="24" fill="url(#fg-milk)"/><rect x="4" y="440" width="580" height="22" rx="7" fill="url(#fg-wood)" stroke="#a26f4b" stroke-width="2"/><path d="M10 454H578V458H10Z" fill="#a04a5c" fill-opacity=".2"/><path d="M60 13H150M180 13H212M390 13H500M24 120V210M24 250V280M564 90V170M564 300V360" fill="none" stroke="#a26f4b" stroke-opacity=".32" stroke-width="1.6" stroke-linecap="round"/><path d="M26 44C26 30 34 22 48 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-opacity="0.75"/><path d="M20 449H120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity="0.6"/><circle cx="134" cy="449" r="1.6" fill="#fff" fill-opacity="0.6"/></svg>`;
const winFront = `<svg class="d win-bg s6b-front" viewBox="0 0 588 466" data-decor data-name="window-band" aria-hidden="true" focusable="false"><path d="M34 62H554V68 ${SCALLOP.replaceAll(' 60', ' 68')}Z" fill="#5a3a2c" fill-opacity=".16"/><path d="M34 48A24 24 0 0 1 58 24H530A24 24 0 0 1 554 48V60 ${SCALLOP}Z" fill="url(#fg-berry)" stroke="#84243b" stroke-width="2" stroke-linejoin="round"/><path d="M40 26H548V31H38Z" fill="#a04a5c" fill-opacity=".2"/><rect x="34" y="24" width="520" height="400" rx="24" fill="none" stroke="#8a5644" stroke-width="2.4"/></svg>`;

const topSceneB = (D) => {
  let h = topScene(D);
  h = cut(h, /\s*<svg class="d wp"[^>]*data-name="shelf"[\s\S]*?<\/svg>/, '棚');
  h = cut(h, /\s*<svg class="d wp lamp"[\s\S]*?<\/svg>/, 'ランプ');
  const win = pick(h, /<svg class="d win-bg"[^>]*>\s*<use href="#caf-window"[^>]*\/>\s*<\/svg>/, '窓')[0];
  // 絵の幅：窓は、広い画面で約 505px・中くらいで画面の約 55%・狭い画面で画面の約 90%。その 520/588
  const kit = firstView(D.img('f6b-kitchen', { sizes: '(max-width:699px) 80vw, (max-width:1199px) 50vw, 450px', cls: 's6b-kit' }));
  h = h.replace(win, () => `${winBack}\n  ${kit}\n  ${winFront}`);
  if (/caf-shelf|caf-lamp|caf-window/.test(h)) throw new Error('f6b 窓の中に SVG の壁・棚・ランプが残っている');
  // 看板：カップの絵を、SVG の看板に重ねる（SVG の中のカップは signFinish が抜く）
  const sign = pick(h, /(<div class="s5-sign"><svg[^>]*data-name="hanging-sign"[\s\S]*?<\/svg>)(<\/div>)/, '看板');
  if (sign[0].includes('s5-win')) throw new Error('f6b 看板の切り出しが、窓まで届いている');
  h = h.replace(sign[0], () => `${sign[1]}${signCup(D, '(max-width:699px) 42px, 52px')}${sign[2]}`);
  return h;
};

const f6bCSS = `
/* ===== F6b 店先：窓の中は素材の台所の絵（窓のガラスの面 520×380。上の端は赤い帯の後ろ） ===== */
.f5.f6b .win .s6b-kit{position:absolute;left:calc(34*var(--u));top:calc(44*var(--u));width:calc(520*var(--u));height:calc(380*var(--u));max-width:none;object-fit:cover;border-radius:0 0 calc(23*var(--u)) calc(23*var(--u));pointer-events:none}
${signCupCSS('.f5.f6b .s5-sign')}
/* 狭い画面：看板 56px ではカップが読めないので、看板を少し大きくして右へ寄せる（窓枠との間は F6 と同じ） */
@media (max-width:699px){.f5.f6b .s5-sign{right:10px;top:-40px;width:74px}}
`;

export const f6bPlan = { ...f6Plan, scenes: { ...f6Plan.scenes, top: topSceneB }, css: f6Plan.css + f6bCSS };
/** F6b の仕上げ（build.mjs が、組み上がった HTML に掛ける） */
export const f6bFinish = signFinish;
