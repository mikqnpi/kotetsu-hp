// v23 B「ショーケース」 — node artifacts/v23/case-b/build.mjs → index.html
//   本日のおすすめ = 季節の特別メニューのポスター（1 枚ずつ大きく。矢印・点・スワイプ。自動では送らない）
//   作品アーカイブ = 下がった値札（大カテゴリーのタブ）＋ガラスのショーケース。小カテゴリーごとの棚を横にスクロールして眺める
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, write, heading, deco } from '../shared/base.mjs';
import { categories, groupsOf, itemsOf, featuredItems, thumb, illustArt, creditLine, icon, extIcon, esc, ext, aria, moreLink } from '../shared/archive-kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- 本日のおすすめ（ポスター）
function pick() {
  const list = featuredItems();
  const slides = list.map((it, i) => `<article class="sp-slide" id="pick-${i + 1}" data-flavor="${it.cat.flavor}" aria-label="${i + 1} / ${list.length}">
    <a class="sp-ph" href="${it.href}" ${ext} aria-label="${esc(aria(it))}" tabindex="-1">${thumb(it, { max: true })}</a>
    <div class="sp-card">
      <p class="sp-no" aria-hidden="true">No.${i + 1}</p>
      <p class="sp-cats"><span class="sp-cat">${icon(it.cat.icon)}<span>${it.cat.label}</span></span><span class="sp-sub">${it.sub.label}</span></p>
      <h3 class="sp-t" data-work-title>${esc(it.title)}</h3>
      <p class="sp-lead">${esc(it.lead)}</p>
      <a class="sp-btn" href="${it.href}" ${ext}><span>YouTubeで見る</span>${extIcon}</a>
    </div>
  </article>`).join('\n');
  const dots = list.map((it, i) => `<a class="sp-dot" href="#pick-${i + 1}" data-slide="${i}" aria-label="${i + 1}番目：${esc(it.title)}"><span></span></a>`).join('');
  return `<section id="pick" class="sp">
<svg class="sp-bg" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-gingham)"/></svg>
<div class="cw">
${heading('本日のおすすめ')}
<div class="sp-frame">
  <div class="sp-car" data-scroller data-car>
    <div class="sp-track" data-track tabindex="0" role="region" aria-roledescription="カルーセル" aria-label="本日のおすすめ">
${slides}
    </div>
    <div class="sp-ctl">
      <button class="sp-arr js-only" type="button" data-dir="-1" aria-label="前のおすすめ">${icon('left')}</button>
      <nav class="sp-dots" aria-label="おすすめの番号">${dots}</nav>
      <button class="sp-arr js-only" type="button" data-dir="1" aria-label="次のおすすめ">${icon('right')}</button>
    </div>
  </div>
  ${deco('caf-latte-cup', 'pick-cup', { cls: 'sp-cup' })}
  ${deco('caf-strawberry-cake', 'pick-cake', { cls: 'sp-cake' })}
</div>
</div>
</section>`;
}

const carJS = String.raw`(()=>{document.querySelectorAll('[data-car]').forEach(c=>{const tr=c.querySelector('[data-track]');const dots=[...c.querySelectorAll('[data-slide]')];const slides=[...tr.children];
const cur=()=>Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));
const upd=()=>{const i=cur();dots.forEach((d,j)=>{if(i===j)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})};
tr.addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});
const to=i=>{tr.scrollTo({left:i*tr.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
dots.forEach((d,j)=>d.addEventListener('click',e=>{e.preventDefault();to(j)}));
tr.addEventListener('keydown',e=>{if(e.target!==tr)return;if(e.key==='ArrowRight'){e.preventDefault();to(Math.min(slides.length-1,cur()+1))}else if(e.key==='ArrowLeft'){e.preventDefault();to(Math.max(0,cur()-1))}});
upd()})})();`;

// ---------------------------------------------------------------- 作品アーカイブ（値札とショーケース）
function card(it) {
  if (it.illust) {
    return `<li class="bc-it bc-il" data-item data-q="${esc(it.q)}"><div class="bc-card">
  <span class="bc-ph">${illustArt(it)}</span>
  <span class="bc-tx"><span class="bc-t clamp2" data-work-title>${esc(it.title)}</span>${creditLine(it)}</span>
</div></li>`;
  }
  return `<li class="bc-it" data-item data-q="${esc(it.q)}"><a class="bc-card" href="${it.href}" ${ext} aria-label="${esc(aria(it))}">
  <span class="bc-ph">${thumb(it)}</span>
  <span class="bc-tx"><span class="bc-t clamp2" data-work-title>${esc(it.title)}</span><span class="bc-n clamp2">${esc(it.note)}</span></span>
  ${extIcon}
</a></li>`;
}

function panel(cat) {
  const groups = groupsOf(cat.key);
  const total = itemsOf(cat.key).length;
  const jumps = groups.map((g) => `<a class="bc-jump" href="#${cat.key}-${g.sub.key}" data-go="${cat.key}-${g.sub.key}" data-scroll>${g.sub.label}<span>${g.items.length}</span></a>`).join('');
  const shelves = groups.map((g) => `<section class="bc-shelf" id="${cat.key}-${g.sub.key}" data-group="${cat.key}-${g.sub.key}" data-label="${g.sub.label}" data-scroller>
  <div class="bc-sh-head">
    <h4 class="bc-sh-t"><span class="bc-plate">${g.sub.label}</span><span class="bc-sh-n">${g.items.length}件</span></h4>
    <div class="bc-arrows js-only"><button class="bc-arr" type="button" data-dir="-1" aria-label="${g.sub.label}の前へ">${icon('left')}</button><button class="bc-arr" type="button" data-dir="1" aria-label="${g.sub.label}の次へ">${icon('right')}</button></div>
  </div>
  <ul class="bc-track${cat.key === 'illust' ? ' is-il' : ''}" data-track tabindex="0" aria-label="${g.sub.label}">
${g.items.map(card).join('\n')}
  </ul>
  <div class="bc-board" aria-hidden="true"></div>
</section>`).join('\n');
  return `<div class="bc-panel" id="${cat.key}" data-panel="${cat.key}" data-label="${cat.label}" data-flavor="${cat.flavor}">
  <div class="bc-head">
    <h3 class="bc-h">${icon(cat.icon)}<span>${cat.label}</span><span class="bc-total"><span data-count>${total}</span>件</span></h3>
    <nav class="bc-jumps" aria-label="${cat.label}の棚">${jumps}</nav>
  </div>
${shelves}
  <p class="bc-more">${moreLink(cat)}</p>
</div>`;
}

function archive() {
  const tags = categories.map((c, i) => `<a class="bc-tag" href="#${c.key}" data-go="${c.key}" data-flavor="${c.flavor}" style="--r:${[-3, 2, -2, 3, -1][i]}deg"><span class="bc-tag-in">${icon(c.icon)}<span class="bc-tl">${c.label}</span><span class="bc-ts">${c.short}</span><span class="bc-tn">${itemsOf(c.key).length}</span></span></a>`).join('');
  return `<section id="archive" class="bc" data-arc='{"preview":0,"subMode":"scroll","tabs":true}'>
<div class="cw">
${heading('作品アーカイブ')}
<div class="bc-rail" aria-hidden="true"></div>
<nav class="bc-tags" data-tablist="作品のカテゴリー">${tags}</nav>
<div class="bc-case" data-arc-top>
  <p class="sr-only" data-live aria-live="polite"></p>
${categories.map(panel).join('\n')}
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------- CSS
const css = String.raw`
/* ===== 本日のおすすめ（ポスター） ===== */
.sp{position:relative;padding:96px 0 104px;isolation:isolate}
.sp-bg{position:absolute;inset:0;z-index:-1;display:block;width:100%;height:100%;pointer-events:none}
.sp .hd{margin-bottom:40px;padding:8px 28px;width:max-content;max-width:100%;background:var(--cream);border:var(--line);border-radius:999px}
.sp-frame{position:relative;padding:40px 40px 32px;background:#fffaf2;border:12px solid #9a6a45;border-radius:20px;box-shadow:inset 0 0 0 2.5px var(--cocoa),0 0 0 2.5px var(--cocoa),0 10px 0 rgba(90,58,44,.25)}
.sp-cup{left:-36px;bottom:-26px;width:104px;height:auto;z-index:2}
.sp-cake{right:-30px;bottom:-22px;width:96px;height:auto;z-index:2}
.sp-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;border-radius:10px}
.sp-track::-webkit-scrollbar{display:none}
.sp-track:focus-visible{outline:3px solid var(--strawberry);outline-offset:4px}
.sp-slide{position:relative;flex:0 0 100%;scroll-snap-align:start;display:grid;grid-template-columns:minmax(0,640fr) minmax(0,480fr);align-items:center;min-width:0}
.sp-ph{position:relative;z-index:1;display:block;padding:10px;background:var(--cocoa);border-radius:10px;box-shadow:0 8px 0 rgba(90,58,44,.2)}
.sp-ph .ath{border-radius:4px}
.sp-card{position:relative;z-index:2;margin-left:-10px;padding:40px 40px 40px;background:var(--paper);color:var(--text);border-radius:10px;box-shadow:0 8px 0 rgba(90,58,44,.18),inset 0 0 0 8px var(--paper),inset 0 0 0 10px var(--foil)}
.sp-no{position:absolute;right:28px;top:20px;font:500 24px/1 var(--f-head);color:var(--ink);opacity:.55;letter-spacing:.06em}
.sp-cats{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.sp-cat{display:inline-flex;align-items:center;gap:8px;padding:4px 14px 4px 10px;border-radius:999px;background:var(--chip-bg);color:var(--chip-fg);font:700 16px/1.5 var(--f-body);white-space:nowrap}
.sp-cat .arc-ic{width:20px;height:20px}
.sp-sub{font:700 16px/1.5 var(--f-body);color:var(--ink)}
.sp-t{margin-top:16px;font:500 28px/1.5 var(--f-head)}
.sp-lead{margin-top:8px;font:500 17px/1.9 var(--f-body);color:var(--text-2)}
.sp-btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;margin-top:24px;padding:0 24px 0 28px;border:var(--line);border-radius:999px;background:var(--strawberry);color:#fff;font:700 17px/1 var(--f-body);text-decoration:none;box-shadow:0 4px 0 var(--cocoa);transition:transform 160ms var(--ease)}
.sp-btn:hover{transform:translateY(-2px)}
[data-flavor="choco"] .sp-btn{border-color:#fff6ea;box-shadow:0 4px 0 #1c110e}
.sp-ctl{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:24px}
.sp-arr,.bc-arr{display:inline-grid;place-items:center;width:48px;height:48px;padding:0;border:var(--line);border-radius:50%;background:#fff;color:var(--cocoa);cursor:pointer;transition:transform 160ms var(--ease)}
.sp-arr:hover:not(:disabled),.bc-arr:hover:not(:disabled){transform:translateY(-2px)}
.sp-arr:disabled,.bc-arr:disabled{opacity:.35;cursor:default}
.js .sp-arr{display:inline-grid}
.sp-dots{display:flex;gap:4px}
.sp-dot{display:grid;place-items:center;width:44px;height:44px}
.sp-dot span{display:block;width:14px;height:14px;border:2.5px solid var(--cocoa);border-radius:50%;background:#fff;transition:transform 200ms var(--ease),background 200ms}
.sp-dot[aria-current="true"] span{background:var(--strawberry);transform:scale(1.25)}

/* ===== 作品アーカイブ（値札とショーケース） ===== */
.bc{position:relative;padding:96px 0 112px;background:linear-gradient(180deg,#fbf1e3 0,#f6e6d0 100%)}
.bc .hd{margin-bottom:24px}
.bc-rail{height:10px;margin:0 24px;border-radius:5px;background:linear-gradient(180deg,#d8b27a,#b88b55);box-shadow:inset 0 0 0 2px var(--cocoa)}
.bc-tags{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:0 12px;padding:0 16px 0;margin-top:-2px}
.bc-tag{position:relative;display:block;padding-top:32px;color:var(--text);text-decoration:none;transform-origin:50% 0;transform:rotate(var(--r));transition:transform 260ms var(--ease)}
.bc-tag::before{content:"";position:absolute;left:50%;top:0;width:2.5px;height:36px;margin-left:-1px;background:var(--cocoa)}
.bc-tag-in{position:relative;display:flex;align-items:center;gap:8px;min-height:56px;padding:20px 16px 12px;white-space:nowrap;background:var(--paper);border:var(--line);border-radius:8px 8px 14px 14px;font:700 17px/1.3 var(--f-body);box-shadow:0 5px 0 rgba(90,58,44,.15)}
.bc-tag-in::before{content:"";position:absolute;left:50%;top:6px;width:10px;height:10px;margin-left:-5px;border:2.5px solid var(--cocoa);border-radius:50%;background:#fbf1e3}
.bc-tag .arc-ic{color:var(--ink)}
[data-flavor="choco"].bc-tag .arc-ic{color:var(--foil)}
.bc-tn{display:inline-grid;place-items:center;min-width:28px;height:24px;padding:0 6px;border-radius:999px;background:rgba(255,255,255,.85);color:#5a3a2c;font:700 14px/1 var(--f-body)}
.bc-ts{display:none}
.bc-tag:hover{transform:rotate(0deg) translateY(2px)}
.arc-on .bc-tag[aria-selected="true"]{transform:rotate(0deg) translateY(10px)}
.arc-on .bc-tag[aria-selected="true"] .bc-tag-in{background:var(--chip-bg);color:var(--chip-fg);box-shadow:0 8px 0 rgba(90,58,44,.2)}
.arc-on .bc-tag[aria-selected="true"] .arc-ic{color:currentColor}
.arc-on .bc-tag[aria-selected="true"]::before{height:46px}
.bc-case{position:relative;margin-top:40px;padding:40px 40px 32px;border:var(--line);border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,250,242,.95));box-shadow:inset 0 0 0 10px #fff,inset 0 0 0 12px rgba(90,58,44,.18),0 10px 0 rgba(90,58,44,.18);overflow:hidden}
.bc-case::before{content:"";position:absolute;top:-30%;left:62%;width:120px;height:160%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);transform:rotate(18deg);pointer-events:none}
.bc-panel{position:relative}
.bc-panel+.bc-panel{margin-top:64px;padding-top:40px;border-top:2.5px dashed rgba(90,58,44,.3)}
.arc-on .bc-panel+.bc-panel{margin-top:0;padding-top:0;border-top:0}
.bc-head{display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;margin-bottom:8px}
.bc-h{display:flex;align-items:center;gap:12px;font:500 32px/1.3 var(--f-head);color:var(--cocoa)}
.bc-h>.arc-ic{width:40px;height:40px;padding:7px;border-radius:50%;background:var(--chip-bg);color:var(--chip-fg)}
.bc-total{margin-left:4px;font:700 17px/1 var(--f-body);color:#6b4a3c}
.bc-total span{font-size:24px;color:var(--cocoa)}
.bc-jumps{display:flex;flex-wrap:wrap;gap:8px;margin-left:auto}
.bc-jump{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:2px solid var(--cocoa);border-radius:999px;background:#fff;color:var(--cocoa);font:700 16px/1.2 var(--f-body);text-decoration:none;transition:transform 160ms var(--ease)}
.bc-jump span{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 6px;border-radius:999px;background:var(--paper);color:var(--ink);font:700 14px/1 var(--f-body)}
[data-flavor="choco"] .bc-jump span{background:#3b2722;color:#f3d7a6}
.bc-jump:hover{transform:translateY(-2px)}
.bc-shelf{position:relative;margin-top:40px}
.bc-sh-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}
.bc-sh-t{display:flex;align-items:center;gap:12px;font:700 20px/1.4 var(--f-body)}
.bc-plate{display:inline-block;padding:6px 18px;border:2px solid var(--cocoa);border-radius:6px;background:linear-gradient(180deg,#e7c98f,#c9a15a);color:#3b2722;box-shadow:0 3px 0 rgba(90,58,44,.25)}
.bc-sh-n{font:700 16px/1 var(--f-body);color:#6b4a3c}
.bc-arrows{gap:8px}
.js .bc-arrows{display:flex}
.bc-track{list-style:none;margin:0 -8px;padding:8px 8px 20px;display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding:8px;scrollbar-width:thin;scrollbar-color:rgba(90,58,44,.35) transparent}
.bc-track:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}
.bc-board{position:relative;height:16px;margin:-12px -8px 0;border:2px solid var(--cocoa);border-radius:4px;background:linear-gradient(180deg,#d8b27a,#b0814c);box-shadow:0 6px 0 rgba(90,58,44,.18)}
.bc-it{flex:0 0 272px;scroll-snap-align:start;min-width:0}
.bc-track.is-il .bc-it{flex-basis:232px}
.bc-card{position:relative;display:flex;flex-direction:column;height:100%;background:#fff;border:2px solid var(--cocoa);border-radius:10px;color:var(--cocoa);text-decoration:none;overflow:hidden;transition:transform 220ms var(--ease),box-shadow 220ms;box-shadow:0 4px 0 rgba(90,58,44,.14)}
a.bc-card:hover{transform:translateY(-6px);box-shadow:0 10px 0 rgba(90,58,44,.14)}
.bc-ph{display:block;padding:8px 8px 0}
.bc-tx{position:relative;flex:1;display:flex;flex-direction:column;gap:4px;margin-top:10px;padding:12px 16px 16px 28px;background:var(--paper);color:var(--text);border-top:2px dashed rgba(90,58,44,.35)}
.bc-tx::before{content:"";position:absolute;left:10px;top:16px;width:9px;height:9px;border:2px solid var(--cocoa);border-radius:50%;background:#fff}
.bc-t{font:700 17px/1.55 var(--f-body)}
.bc-n{font:500 16px/1.6 var(--f-body);color:var(--text-2);padding-right:12px}
.bc-card>.arc-ext{position:absolute;right:10px;bottom:12px;color:var(--ink)}
.bc-il .acr{margin-top:2px}
.bc-more{display:flex;justify-content:flex-end;margin-top:24px}
@media (max-width:1279px){
  .sp-slide{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .sp-t{font-size:24px}
}
@media (max-width:1023px){
  .sp,.bc{padding:72px 0}
  .sp-frame{padding:24px 24px 16px}
  .sp-slide{grid-template-columns:1fr;align-items:start}
  .sp-card{margin:-10px 16px 0;padding:32px 24px 28px}
  .bc-tags{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;padding:0 8px 16px;scrollbar-width:none}
  .bc-tags::-webkit-scrollbar{display:none}
  .bc-tag{flex:none}
  .bc-tl{display:none}.bc-ts{display:inline}
  .bc-rail{margin:0 8px}
  .bc-jumps{margin-left:0}
}
@media (max-width:767px){
  .sp,.bc{padding:64px 0}
  .sp .hd{margin-bottom:24px;padding:6px 18px}
  .sp-frame{padding:12px 12px 8px;border-width:8px}
  .sp-ph{padding:6px}
  .sp-card{margin:-6px 8px 0;padding:28px 18px 24px}
  .sp-no{right:16px;top:14px;font-size:20px}
  .sp-t{font-size:24px}
  .sp-lead{font-size:16px}
  .sp-btn{width:100%;justify-content:center}
  .sp-ctl{gap:4px;margin-top:12px}
  .sp-arr{display:none!important}
  .sp-cup,.sp-cake{display:none}
  .bc-tags{gap:10px}
  .bc-tag-in{min-height:52px;padding:18px 14px 10px;font-size:16px}
  .bc-case{margin-top:32px;padding:24px 16px 24px;border-radius:16px;box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 7.5px rgba(90,58,44,.18),0 8px 0 rgba(90,58,44,.18)}
  .bc-h{font-size:24px}
  .bc-h>.arc-ic{width:34px;height:34px}
  .bc-jumps{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px;padding:4px 16px 8px;scrollbar-width:none}
  .bc-jumps::-webkit-scrollbar{display:none}
  .bc-jump{flex:none}
  .bc-shelf{margin-top:32px}
  .bc-arrows{display:none!important}
  .bc-sh-t{font-size:18px}
  .bc-track{gap:16px;margin:0 -16px;padding:8px 16px 20px;scroll-padding:16px;scrollbar-width:none}
  .bc-board{margin:-12px -16px 0;border-left:0;border-right:0;border-radius:0}
  .bc-it{flex-basis:232px}
  .bc-track.is-il .bc-it{flex-basis:180px}
}
`;

const html = page({ pick: pick(), archive: archive(), css, js: carJS });
await write(here, html);
