// OP（オープニング）：シャッターの壁に描かれた店先の物語 → シャッターが上がってヒーローへ。
//   introHead   … <head> の同期スクリプト（html.intro-on を付けるか決める）
//   introCSS    … intro-css.mjs
//   introHTML   … #intro 本体（aria-hidden）
//   introSkip   … #intro-skip（#intro の外）
//   introJS     … 本体のスクリプト（終了・スキップ・inert・フォーカス）
//   applyIntro(html) … build.mjs が出来上がった HTML に差し込む
import { facts } from '../../shared/kit.mjs';
import { VB } from './dom.mjs';
import { paw, C } from './_lib.mjs';
import { introCSS, introCSSsp } from './intro-css.mjs';

const KEY = 'kotetsu-intro-cafe';

export const introHead = `<script>(function(){try{var d=document.documentElement,m=/[?&]intro=([^&#]*)/.exec(location.search),v=m?m[1]:'';
if(v==='0'||location.hash||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
var k='${KEY}',seen=false;try{seen=!!sessionStorage.getItem(k)}catch(e){}
if(seen&&v!=='1'&&v!=='hold')return;
try{sessionStorage.setItem(k,'1')}catch(e){}
d.classList.add('intro-on');if(v==='hold')d.classList.add('intro-hold')}catch(e){}})()</script>`;

/** symbol を <svg><use> として使う（data-decor は付けない） */
const sv = (id, attrs = '') => {
  const v = VB[id];
  if (!v) throw new Error('unknown symbol ' + id);
  const [x, y, w, h] = v;
  return `<svg viewBox="${x} ${y} ${w} ${h}" ${attrs} aria-hidden="true" focusable="false"><use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/></svg>`;
};

const K = C.cocoa;
const ln = `stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

// ---- 日よけ・レール（ヒーローと同じパターン。id だけ別） ----
const rail = `<svg class="i-rail" width="100%" height="18" aria-hidden="true" focusable="false"><defs><pattern id="irail-tile" width="96" height="18" patternUnits="userSpaceOnUse"><use href="#caf-awning-rail" width="96" height="18"/></pattern></defs><rect width="100%" height="18" fill="url(#irail-tile)"/></svg>`;
const awning = `<div class="i-awn"><svg width="100%" height="78" aria-hidden="true" focusable="false"><defs><pattern id="iawn-tile" width="96" height="76" patternUnits="userSpaceOnUse"><use href="#caf-awning-unit" width="96" height="76"/></pattern></defs><rect y="1" width="100%" height="76" fill="url(#iawn-tile)"/></svg></div>`;

// ---- 大きなラテカップ + 湯気 3 本（stroke-dashoffset で立ちのぼる）+ 棚 ----
const curl = (d) => `<g class="i-cl"><path class="i-sc i-sw" pathLength="1" d="${d}"/><path class="i-sc i-sk" pathLength="1" d="${d}"/></g>`;
const steam = `<svg class="i-steam" viewBox="0 0 120 112" aria-hidden="true" focusable="false">${curl('M26 108C6 90 46 76 26 56C10 40 40 28 27 6')}${curl('M60 110C40 92 80 78 60 56C44 40 74 26 61 4')}${curl('M94 108C74 90 114 76 94 56C78 40 108 28 95 8')}</svg>`;
const spk = (c) => `<i class="i-spk ${c}"></i>`;
const cupw = `<div class="i-cupw"><div class="i-cupin">${steam}${sv('caf-latte-cup', 'class="i-cup"')}<i class="i-shelf"></i></div>${spk('i-s1')}${spk('i-s2')}${spk('i-s3')}</div>`;

// ---- 黒板：大きな「いらっしゃいませ！」をチョークのワイプで書く ----
const boardSvg = `<svg viewBox="0 0 640 244" aria-hidden="true" focusable="false">
<ellipse cx="320" cy="238" rx="290" ry="8" fill="${K}" fill-opacity=".16"/>
<g filter="url(#caf-wood)"><rect x="3" y="3" width="634" height="234" rx="16" fill="#c99a63" ${ln}/></g>
<rect x="18" y="18" width="604" height="204" rx="8" fill="${C.chalk}" ${ln}/>
<path d="M22 22H618V34H22Z" fill="#fff" fill-opacity=".05"/>
<ellipse cx="330" cy="130" rx="250" ry="62" fill="#fff" fill-opacity=".05"/>
<circle cx="11" cy="11" r="3.4" fill="${C.gold}" ${ln}/><circle cx="629" cy="11" r="3.4" fill="${C.gold}" ${ln}/><circle cx="11" cy="229" r="3.4" fill="${C.gold}" ${ln}/><circle cx="629" cy="229" r="3.4" fill="${C.gold}" ${ln}/>
</svg>`;
const board = `<div class="i-board">${boardSvg}
<div class="i-face">
<div class="i-ic i-wp">${sv('caf-chalk-paw')}</div>
<div class="i-line"><span class="i-write">${facts.greeting}</span><i class="i-run"></i></div>
<div class="i-ul i-wu">${sv('caf-chalk-underline', 'preserveAspectRatio="none"')}</div>
<div class="i-hearts"><div class="i-hr">${sv('caf-chalk-heart')}</div><div class="i-hr">${sv('caf-chalk-star')}</div><div class="i-hr">${sv('caf-chalk-heart')}</div></div>
</div>
${spk('i-s4')}${spk('i-s5')}
</div>`;

// ---- 大きなドアベルと「カランコロン」 ----
const bellSvg = `<svg viewBox="0 0 60 70" aria-hidden="true" focusable="false">
<circle cx="30" cy="4" r="3.6" fill="none" ${ln}/>
<path d="M30 8L24 14H36Z" fill="${C.strawberry}" ${ln}/>
<path d="M10 52C10 28 19 16 30 16S50 28 50 52Z" fill="${C.gold}" ${ln}/>
<path d="M40 20C47 26 50 38 50 52H42C43 40 42 28 40 20Z" fill="${K}" fill-opacity=".15"/>
<path d="M18 46C19 36 23 28 29 23" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".9"/>
<rect x="6" y="50" width="48" height="9" rx="4.5" fill="${C.gold}" ${ln}/>
<circle cx="30" cy="63" r="4.6" fill="${K}"/>
</svg>`;
const bell = `<div class="i-bellw"><div class="i-bell"><i class="i-chain"></i>${bellSvg}</div></div>`;
const tag = `<div class="i-tagw"><p class="i-tag"><span>カラン</span><span>コロン</span></p></div>`;

// ---- ドア（シャッターに描かれたもの） ----
const doorSvg = `<svg viewBox="0 0 200 340" aria-hidden="true" focusable="false">
<g filter="url(#caf-wood)"><rect x="2" y="2" width="196" height="336" rx="10" fill="${C.latte}" ${ln}/></g>
<rect x="16" y="16" width="168" height="322" rx="6" fill="${C.pistachio}" ${ln}/>
<path d="M18 18H182V30H18Z" fill="${K}" fill-opacity=".15"/>
<rect x="36" y="36" width="128" height="150" rx="10" fill="#fffaf2" ${ln}/>
<path d="M54 172L96 54M76 174L110 80" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".95"/>
${paw(100, 120, 1.5, C.strawberry)}
<rect x="36" y="206" width="128" height="104" rx="6" fill="${C.pistachio}" ${ln}/>
<path d="M38 208H162V222H38Z" fill="${K}" fill-opacity=".15"/>
<rect x="16" y="316" width="168" height="22" rx="3" fill="${C.gold}" ${ln}/>
<circle cx="168" cy="196" r="6.5" fill="${C.gold}" ${ln}/>
</svg>`;
const door = `<div class="i-door">${doorSvg}</div>`;

// ---- シャッター：波板（横リブ）に店先が描かれていて、そのまま巻き上がる ----
const shop = `<div class="i-shop">
<div class="i-shutter">
<i class="i-glow"></i>
<div class="i-props">${board}${cupw}${bell}${tag}${door}</div>
<i class="i-ov"></i><i class="i-sheen"></i><i class="i-rl"></i><i class="i-rr"></i><i class="i-hem"></i>
</div>
</div>`;
const sign = `<div class="i-sign"><div class="i-sway">${sv('caf-hanging-sign')}</div></div>`;

export const introHTML = `<div id="intro" aria-hidden="true"><i class="i-strip"></i>${shop}${sign}${awning}${rail}</div>`;
export const introSkip = `<button id="intro-skip" type="button" >スキップ</button>`;
export { introCSS, introCSSsp };

export const introJS = String.raw`(()=>{
const root=document.documentElement,intro=document.getElementById('intro'),page=document.getElementById('page'),skip=document.getElementById('intro-skip');
if(!intro||!skip||!root.classList.contains('intro-on'))return;
const hold=root.classList.contains('intro-hold'),mq=matchMedia('(prefers-reduced-motion: reduce)');
let done=false;
if(page)page.inert=true;
try{const a=document.querySelector('#top .sign-art');if(a){const r=a.getBoundingClientRect();if(r.width){intro.style.setProperty('--sx',r.left+'px');intro.style.setProperty('--sy',r.top+'px');intro.style.setProperty('--sw',r.width+'px')}}}catch(e){}
function finish(){
  if(done)return;done=true;
  root.classList.remove('intro-on','intro-hold');
  if(page)page.inert=false;
  document.removeEventListener('click',finish,true);document.removeEventListener('keydown',onKey,true);
  try{mq.removeEventListener('change',onMq)}catch(e){}
  const b=document.body;b.setAttribute('tabindex','-1');b.focus({preventScroll:true});
  b.addEventListener('blur',()=>b.removeAttribute('tabindex'),{once:true});
}
function onKey(e){if(e.key==='Escape'){e.preventDefault();finish()}}
function onMq(e){if(e.matches)finish()}
document.addEventListener('click',finish,true);
document.addEventListener('keydown',onKey,true);
try{mq.addEventListener('change',onMq)}catch(e){}
if(!hold){
  const anims=intro.getAnimations({subtree:true});
  if(!anims.length)finish();
  else Promise.all(anims.map(a=>a.finished.catch(()=>0))).then(finish);
}
})();`;

/** 出来上がった index.html に OP を差し込む（本文テキストの後処理 protect() の後に呼ぶ） */
export function applyIntro(html) {
  const css = introCSS + introCSSsp;
  const rep = (s, from, to) => {
    if (!s.includes(from)) throw new Error('applyIntro: marker not found: ' + from);
    return s.replace(from, () => to);
  };
  let out = html;
  // Web フォントの CSS で最初の描画が止まらないようにする（OP が白い画面のあとに始まらないように）
  out = out.replace(/<link href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)" rel="stylesheet">/, (m, href) =>
    `<link href="${href}" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="${href}" rel="stylesheet"></noscript>`);
  out = rep(out, '<script>document.documentElement.classList.add(\'js\')</script>', `<script>document.documentElement.classList.add('js')</script>\n${introHead}`);
  out = rep(out, '</style></head>', `\n${css}</style></head>`);
  out = rep(out, '<body>\n', `<body>\n${introHTML}\n${introSkip}\n`);
  out = rep(out, '</body></html>', `<script>${introJS}</script>\n</body></html>`);
  return out;
}
