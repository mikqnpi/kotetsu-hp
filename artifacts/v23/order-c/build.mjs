// v23 C「オーダー票」 — node artifacts/v23/order-c/build.mjs → index.html
//   本日のおすすめ = 黒板の前に並ぶ、同じ大きさのおすすめ 4 品（スマホは横にスワイプ）
//   作品アーカイブ = 左に黒板の品書き（全カテゴリーの目次・画面に付いてくる）＋右にキーワード検索と伝票の行。「すべて」は小カテゴリーごとに先頭 3 件
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, write, deco } from '../shared/base.mjs';
import { fontQuery } from '../../v22/cafe-c/parts/shell.mjs';
import { categories, groupsLimited, subMoreLink, featuredItems, thumb, illustArt, creditLine, icon, extIcon, esc, ext, aria, moreLink } from '../shared/archive-kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIMIT = 4; // 各小カテゴリーに出す数（残りは YouTube の「すべて見る」へ）

// ---------------------------------------------------------------- 本日のおすすめ（黒板の前の 4 品）
function pick() {
  const cards = featuredItems().map((it, i) => `<li class="op-it" data-flavor="${it.cat.flavor}"><a class="op-card" href="${it.href}" ${ext} aria-label="${esc(aria(it))}">
    <span class="op-ph">${thumb(it, { max: true })}</span>
    <span class="op-tx">
      <span class="op-cats"><span class="op-cat">${icon(it.cat.icon)}<span>${it.cat.short}</span></span><span class="op-sub">${it.sub.label}</span></span>
      <span class="op-t clamp2" data-work-title>${esc(it.title)}</span>
      <span class="op-lead clamp3">${esc(it.lead)}</span>
      <span class="op-go"><span>YouTubeで見る</span>${extIcon}</span>
    </span>
    ${i === 0 ? deco('caf-stamp-recommend', 'pick-stamp', { cls: 'op-stamp', rot: -14 }) : ''}
  </a></li>`).join('\n');
  return `<section id="pick" class="op">

<div class="cw">
<h2 class="op-h">${deco('caf-chalk-star', 'pick-chalk-l', { cls: 'op-hs' })}<span>PICK UP</span>${deco('caf-chalk-star', 'pick-chalk-r', { cls: 'op-hs' })}</h2>
<div class="op-row" data-scroller>
  <ul class="op-list" data-track tabindex="0" aria-label="PICK UP（おすすめ作品）">
${cards}
  </ul>
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------- 作品アーカイブ（品書き＋検索＋伝票）
function row(it) {
  const tags = (it.tags || []).filter((t) => t !== 'ショート').slice(0, 2).map((t) => `<span class="oc-tag">#${esc(t)}</span>`).join('');
  const chips = `<span class="oc-chips"><span class="oc-chip">${it.cat.short}</span><span class="oc-sub">${it.sub.label}</span>${tags}</span>`;
  if (it.illust) {
    return `<li class="oc-row oc-il" data-item data-q="${esc(it.q)}" data-flavor="${it.cat.flavor}"><div class="oc-a">
  <span class="oc-th">${illustArt(it)}</span>
  <span class="oc-tx">${chips}<span class="oc-t clamp2" data-work-title>${esc(it.title)}</span>${creditLine(it)}</span>
</div></li>`;
  }
  return `<li class="oc-row" data-item data-q="${esc(it.q)}" data-flavor="${it.cat.flavor}"><a class="oc-a" href="${it.href}" ${ext} aria-label="${esc(aria(it))}">
  <span class="oc-th">${thumb(it)}</span>
  <span class="oc-tx">${chips}<span class="oc-t clamp2" data-work-title>${esc(it.title)}</span><span class="oc-n clamp2">${esc(it.note)}</span></span>
  ${extIcon}
</a></li>`;
}

function panel(cat) {
  const groups = groupsLimited(cat.key, LIMIT);
  const body = groups.map((g) => `<section class="oc-group" id="${cat.key}-${g.sub.key}" data-group="${cat.key}-${g.sub.key}" data-label="${g.sub.label}">
  <h4 class="oc-gh"><span>${g.sub.label}</span></h4>
  <ol class="oc-list">
${g.items.map(row).join('\n')}
  </ol>
  ${subMoreLink(g.sub) ? `<p class="oc-more-w">${subMoreLink(g.sub)}</p>` : ''}
</section>`).join('\n');
  return `<div class="oc-panel" id="${cat.key}" data-panel="${cat.key}" data-label="${cat.label}" data-flavor="${cat.flavor}">
  <h3 class="oc-ph">${icon(cat.icon)}<span>${cat.label}</span></h3>
  <nav class="oc-mchips" aria-label="${cat.label}の小カテゴリー"><a class="oc-mc" href="#${cat.key}" data-go="${cat.key}">すべて</a>${groups.map((g) => `<a class="oc-mc" href="#${cat.key}-${g.sub.key}" data-go="${cat.key}-${g.sub.key}">${g.sub.label}</a>`).join('')}</nav>
${body}
  <p class="oc-yt">${moreLink(cat)}</p>
</div>`;
}

function board() {
  const list = categories.map((c) => {
    const subs = groupsLimited(c.key, LIMIT).map((g) => `<li><a class="oc-sl" href="#${c.key}-${g.sub.key}" data-go="${c.key}-${g.sub.key}"><span>${g.sub.label}</span></a></li>`).join('');
    return `<li class="oc-c" data-flavor="${c.flavor}"><a class="oc-cl" href="#${c.key}" data-go="${c.key}">${icon(c.icon)}<span class="oc-cll">${c.label}</span><span class="oc-cls">${c.short}</span></a>
      <ul class="oc-subs">${subs}</ul></li>`;
  }).join('\n');
  return `<aside class="oc-side">
  <div class="oc-board">
    <p class="oc-bt" aria-hidden="true">おしながき</p>
    <nav aria-label="作品のカテゴリー"><ul class="oc-cats">
${list}
    </ul></nav>
    ${deco('caf-chalk-cup', 'board-cup', { cls: 'oc-bcup' })}
  </div>
</aside>`;
}

function archive() {
  return `<section id="archive" class="oc" data-arc='{"subMode":"filter","tabs":false}'>
<div class="cw">
<h2 class="oc-h">${deco('caf-paw', 'title-paw-l', { cls: 'hdp', rot: -14 })}<span>作品アーカイブ</span>${deco('caf-paw', 'title-paw-r', { cls: 'hdp', rot: 14 })}</h2>
<div class="oc-wrap" data-arc-top>
${board()}
  <div class="oc-main">
    <form class="oc-search" role="search" action="#archive">
      <label class="sr-only" for="oc-q">作品をさがす</label>
      ${icon('search', 'oc-qi')}
      <input id="oc-q" type="search" data-q placeholder="曲名・ゲーム名・企業名などでさがす" autocomplete="off" enterkeyhint="search">
      <button class="oc-qx" type="button" data-q-clear hidden aria-label="検索をやめる">${icon('close')}</button>
    </form>
    <div class="oc-status"><p class="oc-cur"><span data-cur>${categories[0].label}</span></p></div>
    <p class="sr-only" data-live aria-live="polite"></p>
    <div class="oc-empty" data-empty hidden><p>このページには見つかりませんでした。</p><div class="oc-empty-b"><a class="asm" data-yt-q href="https://www.youtube.com/channel/UCJQTNIuyS_7TRgxDt84FkRQ/search" target="_blank" rel="noopener noreferrer">${icon('play-yt')}<span>YouTubeのチャンネル内でさがす</span>${extIcon}</a><button class="oc-reset" type="button" data-q-clear>検索をやめる</button></div></div>
    <div class="oc-slip">
${categories.map(panel).join('\n')}
    </div>
  </div>
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------- CSS
const css = String.raw`
/* ===== 本日のおすすめ（黒板の前） ===== */
.op{position:relative;padding:88px 0 96px;isolation:isolate;color:var(--chalk-white)}
.op-bg{position:absolute;inset:0;z-index:-1;display:block;width:100%;height:100%;pointer-events:none}
.op{background:radial-gradient(ellipse at 30% 20%,rgba(244,241,234,.08),transparent 55%),radial-gradient(ellipse at 80% 90%,rgba(244,241,234,.06),transparent 50%),#2f3a33}
.op::before,.op::after{content:"";position:absolute;left:0;right:0;height:14px;background:linear-gradient(180deg,#b88b55,#8e6037);border-block:2.5px solid var(--cocoa)}
.op::before{top:0}.op::after{bottom:0}
.op-h{display:flex;align-items:center;justify-content:center;gap:16px;margin:0 0 40px;font:400 48px/1.3 'Fredericka the Great',var(--f-chalk);color:var(--chalk-white);letter-spacing:.14em;text-shadow:0 0 1px rgba(244,241,234,.9),1.5px 1px 0 rgba(244,241,234,.28),-1px 0 2px rgba(244,241,234,.35)}
.op-hs{position:static;width:32px;height:32px;flex:none}
.op-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.op-it{min-width:0}
.op-card{position:relative;display:flex;flex-direction:column;height:100%;padding:10px 10px 20px;background:var(--paper);color:var(--text);border-radius:8px;text-decoration:none;box-shadow:0 6px 0 rgba(0,0,0,.28);transition:transform 220ms var(--ease)}
.op-card::after{content:"";position:absolute;inset:5px;border:1.5px solid var(--foil);border-radius:5px;pointer-events:none}
.op-card:hover{transform:translateY(-6px) rotate(-.6deg)}
.op-ph{position:relative;z-index:1;display:block}
.op-tx{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;gap:8px;padding:16px 8px 0}
.op-cats{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.op-cat{display:inline-flex;align-items:center;gap:6px;padding:2px 12px 2px 8px;border-radius:999px;background:var(--chip-bg);color:var(--chip-fg);font:700 14px/1.6 var(--f-body);white-space:nowrap}
.op-cat .arc-ic{width:18px;height:18px}
.op-sub{font:700 14px/1.6 var(--f-body);color:var(--ink)}
.op-t{font:500 20px/1.5 var(--f-head)}
.op-lead{font:500 16px/1.7 var(--f-body);color:var(--text-2)}
.op-go{display:inline-flex;align-items:center;gap:6px;margin-top:auto;padding-top:8px;font:700 16px/1.4 var(--f-body);color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.op-stamp{right:10px;bottom:8px;width:72px;height:auto;z-index:3}

/* ===== 作品アーカイブ ===== */
.oc{position:relative;padding:96px 0 112px;background:radial-gradient(circle,rgba(90,58,44,.08) 2px,transparent 2.5px) 0 0/26px 26px,#fbf1e3}
.oc-h{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 0 40px;font:500 clamp(28px,3.2vw,38px)/1.3 var(--f-head);color:var(--cocoa)}
.oc-h .d{position:static;flex:none;width:34px;height:34px}
.oc-wrap{display:grid;grid-template-columns:282px minmax(0,1fr);gap:40px;align-items:start}
.oc-side{position:sticky;top:16px;z-index:5}
.oc-board{position:relative;padding:24px 12px 56px;background:var(--chalk);color:var(--chalk-white);border:10px solid #9a6a45;border-radius:12px;box-shadow:inset 0 0 0 2px var(--cocoa),0 0 0 2.5px var(--cocoa),0 8px 0 rgba(90,58,44,.2);max-height:calc(100vh - 32px);overflow:auto;scrollbar-width:thin}
.oc-bt{margin:0 0 12px;text-align:center;font:400 28px/1.3 var(--f-chalk);letter-spacing:.12em}
.oc-cats,.oc-subs{list-style:none;margin:0;padding:0}
.oc-cats{position:relative}
.oc-mchips{display:none}
.oc-mc{display:inline-flex;align-items:center;flex:none;min-height:44px;padding:0 16px;border:2px solid var(--cocoa);border-radius:999px;background:#fff;color:var(--cocoa);font:700 16px/1.2 var(--f-body);text-decoration:none}
.oc-mc[aria-current="true"]{background:var(--chip-bg);border-color:var(--chip-bg);color:var(--chip-fg)}
.oc-c+.oc-c{border-top:2px dashed rgba(244,241,234,.28)}
.oc-cl{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 8px;border-radius:8px;color:var(--chalk-white);text-decoration:none;font:400 18px/1.3 var(--f-chalk)}
.oc-cl .arc-ic{width:22px;height:22px}
.oc-cls{display:none}
.oc-n2{margin-left:auto;font:700 14px/1 var(--f-body);opacity:.85}
.oc-cl:hover,.oc-sl:hover{background:rgba(244,241,234,.08)}
.oc-cl.is-in{color:#fff}
.oc-cl.is-in .arc-ic{color:var(--paper)}
[data-flavor="choco"] .oc-cl.is-in .arc-ic{color:var(--foil)}
.oc-cl[aria-current="true"]{background:rgba(244,241,234,.14);box-shadow:inset 3px 0 0 var(--paper)}
.oc-subs{padding:0 0 8px 32px}
.arc-on:not(.is-search) .oc-c:not(:has(> .oc-cl.is-in)) .oc-subs,.arc-on.is-search .oc-subs{display:none}
.oc-sub{display:none}.is-search .oc-sub{display:inline}
.oc-sl{display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 8px;border-radius:6px;color:rgba(244,241,234,.92);text-decoration:none;font:500 16px/1.4 var(--f-body)}
.oc-sl[aria-current="true"]{background:var(--paper);color:var(--ink);font-weight:700}
[data-flavor="choco"] .oc-sl[aria-current="true"]{background:#c9a15a;color:#2b1c18}
.oc-bcup{right:12px;bottom:8px;width:40px;height:40px;opacity:.8}
.oc-main{min-width:0}
.oc-search{display:none;align-items:center;gap:8px;min-height:56px;padding:0 8px 0 16px;background:#fff;border:var(--line);border-radius:999px;box-shadow:0 4px 0 rgba(90,58,44,.14)}
.js .oc-search{display:flex}
.oc-search:focus-within{outline:3px solid var(--strawberry);outline-offset:3px}
.oc-qi{color:#8a6a58}
.oc-search input{flex:1;min-width:0;height:52px;border:0;background:none;color:var(--cocoa);font:500 17px/1.4 var(--f-body);outline:none}
.oc-search input::placeholder{color:#9a7b69}
.oc-search input::-webkit-search-cancel-button{display:none}
.oc-qx{display:inline-grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:#f3e3cf;color:var(--cocoa);cursor:pointer}
.oc-status{display:none;margin:24px 0 8px}
.arc-on .oc-status{display:block}
.oc-cur{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;font:500 28px/1.4 var(--f-head);color:var(--cocoa)}
.oc-cnt{font:700 17px/1 var(--f-body);color:#6b4a3c}
.oc-cnt span{font-size:24px;color:var(--cocoa);margin-right:2px}
.oc-empty{margin-top:24px;padding:40px 24px;text-align:center;background:#fff;border:2.5px dashed rgba(90,58,44,.4);border-radius:12px;font:500 17px/1.8 var(--f-body)}
.oc-empty-b{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 24px;margin-top:16px}
.oc-reset{min-height:48px;padding:0 24px;border:var(--line);border-radius:999px;background:var(--strawberry);color:#fff;font:700 17px/1 var(--f-body);cursor:pointer;box-shadow:0 4px 0 var(--cocoa)}
.oc-panel+.oc-panel{margin-top:64px}
.arc-on:not(.is-search) .oc-panel+.oc-panel{margin-top:0}
.oc-ph{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding-bottom:12px;border-bottom:2.5px solid var(--cocoa);font:500 28px/1.4 var(--f-head);color:var(--cocoa)}
.oc-ph .arc-ic{width:36px;height:36px;padding:6px;border-radius:50%;background:var(--chip-bg);color:var(--chip-fg)}
.oc-pn{font:700 16px/1 var(--f-body);color:#6b4a3c}
.arc-on:not(.is-search) .oc-ph{display:none}
.is-search .oc-pn{display:none}
.oc-group{margin-top:24px}
.oc-gh{display:flex;align-items:baseline;gap:12px;margin:0 0 12px;font:700 20px/1.4 var(--f-body);color:var(--cocoa)}
.oc-gh::after{content:"";flex:1;order:1;border-bottom:3px dotted rgba(90,58,44,.35);transform:translateY(-6px)}
.oc-gn{order:2;font:700 16px/1 var(--f-body);color:#6b4a3c}
.is-solo .oc-gh{display:none}
.oc-list{list-style:none;margin:0;padding:0;background:#fffdf8;border:2px solid rgba(90,58,44,.55);border-radius:10px;box-shadow:0 5px 0 rgba(90,58,44,.12)}
.oc-row{position:relative}
.oc-row+.oc-row::before{content:"";position:absolute;left:16px;right:16px;top:0;border-top:2.5px dashed rgba(90,58,44,.3)}
.oc-a{position:relative;display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:center;padding:16px 56px 16px 16px;color:var(--cocoa);text-decoration:none;transition:background 160ms}
.oc-a::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:5px;border-radius:0 4px 4px 0;background:var(--chip-bg)}
a.oc-a:hover{background:var(--paper)}
a.oc-a:hover .oc-t{color:#b8334b}
[data-flavor="choco"] a.oc-a:hover{background:#f3e5d3}
[data-flavor="choco"] a.oc-a:hover .oc-t{color:#5a3a2c}
.oc-th{display:block}
.oc-il .oc-a{grid-template-columns:112px minmax(0,1fr)}
.oc-tx{display:flex;flex-direction:column;gap:4px;min-width:0}
.oc-chips{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}
.oc-chip{display:none;padding:0 10px;border-radius:999px;background:var(--chip-bg);color:var(--chip-fg);font:700 14px/1.7 var(--f-body)}
.is-search .oc-chip{display:inline-block}
.oc-sub{font:700 14px/1.7 var(--f-body);color:#9c2a3e}
[data-flavor="mint"] .oc-sub{color:#1f5c4c}[data-flavor="custard"] .oc-sub{color:#6e4a06}[data-flavor="blueberry"] .oc-sub{color:#4d3a7a}[data-flavor="choco"] .oc-sub{color:#7a5208}
.oc-tag{font:500 14px/1.7 var(--f-body);color:#7a5e50}
.oc-t{font:700 18px/1.55 var(--f-body)}
.oc-n{font:500 16px/1.6 var(--f-body);color:#6b4a3c}
.oc-row .acr{color:#6b4a3c}
.oc-a>.arc-ext{position:absolute;right:20px;top:50%;width:20px;height:20px;margin-top:-10px;color:#8a6a58}
.oc-more-w{display:flex;justify-content:flex-end;margin-top:8px}
.oc-more{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 4px;color:var(--cocoa);font:700 17px/1.4 var(--f-body);text-underline-offset:4px}
.oc-more .arc-ic{width:20px;height:20px}
.oc-yt{display:flex;justify-content:flex-end;margin-top:16px}
.is-search .oc-yt{display:none}
@media (max-width:1279px){
  .op-list{grid-template-columns:repeat(2,minmax(0,1fr))}
  .oc-wrap{grid-template-columns:256px minmax(0,1fr);gap:24px}
  .oc-a{grid-template-columns:168px minmax(0,1fr);gap:16px}
}
@media (max-width:1023px){
  .op,.oc{padding:72px 0}
  .oc-wrap{display:block}
  .oc-side{position:sticky;top:0;margin:0 -20px 24px}
  .oc-board{max-height:none;overflow:visible;padding:8px 0 4px;border-width:6px 0;border-radius:0;box-shadow:inset 0 2px 0 var(--cocoa),inset 0 -2px 0 var(--cocoa),0 6px 0 rgba(90,58,44,.18)}
  .oc-bt,.oc-bcup{display:none}
  .oc-cats{display:flex;gap:4px;overflow-x:auto;padding:0 12px;scrollbar-width:none}
  .oc-cats::-webkit-scrollbar{display:none}
  .oc-c+.oc-c{border-top:0}
  .oc-c{flex:none}
  .oc-cl{min-height:48px;padding:4px 12px;font-size:18px;white-space:nowrap}
  .oc-cll{display:none}.oc-cls{display:inline}
  .oc-cl .oc-n2{margin-left:4px}
  .oc-cl[aria-current="true"],.oc-cl.is-in{background:rgba(244,241,234,.16);box-shadow:inset 0 -3px 0 var(--paper)}
  .oc-subs{display:none}
  .oc-search{margin-top:0}
  .oc-mchips{display:flex;gap:8px;overflow-x:auto;margin:16px -20px 0;padding:4px 20px 8px;scrollbar-width:none}
  .oc-mchips::-webkit-scrollbar{display:none}
  .is-search .oc-mchips{display:none}
}
@media (max-width:767px){
  .op,.oc{padding:64px 0}
  .op-h{font-size:32px;margin-bottom:24px}
  .op-row{margin:0 -20px}
  .op-list{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 20px 16px;scroll-padding:20px;scrollbar-width:none}
  .op-list::-webkit-scrollbar{display:none}
  .op-it{flex:0 0 82%;scroll-snap-align:start}
  .op-stamp{width:60px}
  .oc-h{margin-bottom:24px}
  .oc-search{min-height:52px}
  .oc-search input{height:48px;font-size:16px}
  .oc-cur{font-size:24px}
  .oc-a{grid-template-columns:120px minmax(0,1fr);gap:12px;align-items:start;padding:12px 32px 12px 14px}
  .oc-il .oc-a{grid-template-columns:96px minmax(0,1fr)}
  .oc-a>.arc-ext{right:10px;top:auto;bottom:12px;margin:0;width:16px;height:16px}
  .oc-t{font-size:16px}
  .oc-n{display:none}
  .oc-tag{display:none}
  .oc-ph{font-size:24px}
}
`;

// スマホ：上に付いてくる帯の中で、選んだ大カテゴリーを見える位置に寄せる
const js = String.raw`(()=>{const ul=document.querySelector('.oc-cats');if(!ul)return;const f=()=>{const on=ul.querySelector('.oc-cl.is-in');if(on&&ul.scrollWidth>ul.clientWidth+2){const li=on.parentElement;ul.scrollLeft=li.offsetLeft-(ul.clientWidth-li.offsetWidth)/2}};
new MutationObserver(f).observe(ul,{subtree:true,attributes:true,attributeFilter:['class']});f();
const q=document.querySelector('[data-q]'),a=document.querySelector('[data-yt-q]');if(q&&a){const base=a.href;q.addEventListener('input',()=>{a.href=base+(q.value.trim()?'?query='+encodeURIComponent(q.value.trim()):'')})}})();`;

const html = page({ pick: pick(), archive: archive(), css, js, pickLabel: 'PICK UP', fonts: fontQuery + '&family=Fredericka+the+Great' });
await write(here, html);
