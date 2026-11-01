// v23 A「メニューブック」 — node artifacts/v23/menu-a/build.mjs → index.html
//   本日のおすすめ = メニューの見開き（左に大きな 1 本、右に 3 本）
//   作品アーカイブ = 冊子のしおり（5 つの大カテゴリーのタブ）＋小カテゴリーの札＋カードの格子。「すべて」は小カテゴリーごとに先頭 4 件
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, write, heading, deco } from '../shared/base.mjs';
import { categories, groupsOf, itemsOf, featuredItems, thumb, illustArt, creditLine, icon, extIcon, esc, ext, aria, moreLink } from '../shared/archive-kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW = 4;

// ---------------------------------------------------------------- 本日のおすすめ
const catLine = (it) => `<p class="pk-cats"><span class="pk-cat">${icon(it.cat.icon)}<span>${it.cat.label}</span></span><span class="pk-sub">${it.sub.label}</span></p>`;

function pick() {
  const [main, ...rest] = featuredItems();
  const side = rest.map((it) => `<li data-flavor="${it.cat.flavor}"><a class="pk-s" href="${it.href}" ${ext} aria-label="${esc(aria(it))}">
    <span class="pk-s-ph">${thumb(it)}</span>
    <span class="pk-s-tx"><span class="pk-s-cat">${it.cat.short}</span><span class="pk-s-t clamp2" data-work-title>${esc(it.title)}</span><span class="pk-s-n clamp2">${esc(it.lead)}</span></span>
    ${extIcon}
  </a></li>`).join('\n');
  return `<section id="pick" class="pk">
<div class="cw">
${heading('本日のおすすめ')}
<div class="pk-book">
  <article class="pk-main" data-flavor="${main.cat.flavor}">
    <a class="pk-ph" href="${main.href}" ${ext} aria-label="${esc(aria(main))}" tabindex="-1">${thumb(main, { max: true })}</a>
    <div class="pk-tx">
      ${deco('caf-stamp-recommend', 'pick-stamp', { cls: 'pk-stamp', rot: -12 })}
      ${catLine(main)}
      <h3 class="pk-t" data-work-title>${esc(main.title)}</h3>
      <p class="pk-lead">${esc(main.lead)}</p>
      <a class="pk-btn" href="${main.href}" ${ext}><span>YouTubeで見る</span>${extIcon}</a>
    </div>
  </article>
  <ul class="pk-side" aria-label="ほかのおすすめ">
${side}
  </ul>
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------- 作品アーカイブ
function card(it) {
  if (it.illust) {
    return `<li class="ac ac-il" data-item data-q="${esc(it.q)}" data-flavor="${it.cat.flavor}"><div class="ac-a">
  <span class="ac-ph">${illustArt(it)}</span>
  <span class="ac-tx"><span class="ac-t clamp2" data-work-title>${esc(it.title)}</span>${creditLine(it)}</span>
</div></li>`;
  }
  return `<li class="ac" data-item data-q="${esc(it.q)}" data-flavor="${it.cat.flavor}"><a class="ac-a" href="${it.href}" ${ext} aria-label="${esc(aria(it))}">
  <span class="ac-ph">${thumb(it)}</span>
  <span class="ac-tx"><span class="ac-t clamp2" data-work-title>${esc(it.title)}</span><span class="ac-n clamp2">${esc(it.note)}</span></span>
  ${extIcon}
</a></li>`;
}

function panel(cat) {
  const groups = groupsOf(cat.key);
  const total = itemsOf(cat.key).length;
  const chips = [`<a class="ab-chip" href="#${cat.key}" data-go="${cat.key}">すべて<span class="ab-cn">${total}</span></a>`,
    ...groups.map((g) => `<a class="ab-chip" href="#${cat.key}-${g.sub.key}" data-go="${cat.key}-${g.sub.key}">${g.sub.label}<span class="ab-cn">${g.items.length}</span></a>`)].join('');
  const body = groups.map((g) => `<section class="ab-group" id="${cat.key}-${g.sub.key}" data-group="${cat.key}-${g.sub.key}" data-label="${g.sub.label}">
  <h4 class="ab-gh"><span>${g.sub.label}</span><span class="ab-gn">${g.items.length}件</span></h4>
  <ul class="ab-grid${cat.key === 'illust' ? ' is-il' : ''}">
${g.items.map(card).join('\n')}
  </ul>
  <p class="ab-more-w"><a class="ab-more" href="#${cat.key}-${g.sub.key}" data-go="${cat.key}-${g.sub.key}" data-more hidden><span>${g.sub.label}をすべて見る（${g.items.length}）</span>${icon('right')}</a></p>
</section>`).join('\n');
  return `<div class="ab-panel" id="${cat.key}" data-panel="${cat.key}" data-label="${cat.label}" data-flavor="${cat.flavor}">
  <div class="ab-head">
    <h3 class="ab-h">${icon(cat.icon)}<span>${cat.label}</span></h3>
    <p class="ab-total"><span data-count>${total}</span>件</p>
    ${moreLink(cat, 'amore ab-yt')}
  </div>
  <nav class="ab-chips" aria-label="${cat.label}の小カテゴリー">${chips}</nav>
${body}
</div>`;
}

function archive() {
  const tabs = categories.map((c) => `<a class="ab-tab" href="#${c.key}" data-go="${c.key}" data-flavor="${c.flavor}">${icon(c.icon)}<span class="ab-tl">${c.label}</span><span class="ab-ts">${c.short}</span></a>`).join('');
  return `<section id="archive" class="ab" data-arc='{"preview":${PREVIEW},"tabs":true}'>
<div class="cw">
${heading('作品アーカイブ')}
<div class="ab-book" data-arc-top>
  <nav class="ab-tabs" data-tablist="作品のカテゴリー">${tabs}</nav>
  <div class="ab-page">
    <p class="sr-only" data-live aria-live="polite"></p>
${categories.map(panel).join('\n')}
    ${deco('caf-fork', 'book-fork', { cls: 'ab-fork', rot: -24 })}
    ${deco('caf-spoon', 'book-spoon', { cls: 'ab-spoon', rot: 24 })}
  </div>
</div>
</div>
</section>`;
}

// ---------------------------------------------------------------- CSS
const css = String.raw`
/* ===== 本日のおすすめ（見開き） ===== */
.pk{position:relative;padding:96px 0 96px;background:radial-gradient(circle,rgba(90,58,44,.07) 2px,transparent 2.5px) 0 0/28px 28px,var(--cream)}
.pk .hd{margin-bottom:40px}
.pk-book{position:relative;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);background:#fffaf2;border:var(--line);border-radius:10px 10px 14px 14px;box-shadow:0 8px 0 rgba(90,58,44,.16)}
.pk-book::before{content:"";position:absolute;top:0;bottom:0;left:calc(700% / 12);width:40px;margin-left:-20px;background:linear-gradient(90deg,transparent,rgba(90,58,44,.13) 48%,rgba(90,58,44,.2) 50%,rgba(90,58,44,.13) 52%,transparent);pointer-events:none}
.pk-main{position:relative;padding:40px 40px 40px}
.pk-ph{display:block;padding:12px;background:var(--paper);border-radius:6px;box-shadow:inset 0 0 0 2px var(--foil),0 5px 0 rgba(90,58,44,.14)}
.pk-ph .ath{border-radius:3px}
.pk-stamp{right:0;top:-12px;width:104px;height:auto;z-index:3}
.pk-tx{position:relative;margin-top:24px;padding-right:112px}
.pk-cats{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.pk-sub{font:700 16px/1.5 var(--f-body);color:var(--ink)}
.pk-cat{display:inline-flex;align-items:center;gap:8px;padding:4px 14px 4px 10px;white-space:nowrap;border-radius:999px;background:var(--chip-bg);color:var(--chip-fg);font:700 16px/1.5 var(--f-body)}
.pk-cat .arc-ic{width:20px;height:20px}
.pk-dot{opacity:.8}
.pk-t{margin-top:16px;font:500 28px/1.5 var(--f-head);color:var(--cocoa)}
.pk-lead{margin-top:8px;font:500 17px/1.9 var(--f-body);color:#6b4a3c}
.pk-btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;margin-top:24px;padding:0 24px 0 28px;border:var(--line);border-radius:999px;background:var(--strawberry);color:#fff;font:700 17px/1 var(--f-body);text-decoration:none;box-shadow:0 4px 0 var(--cocoa);transition:transform 160ms var(--ease)}
.pk-btn:hover{transform:translateY(-2px)}
.pk-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--cocoa)}
.pk-side{list-style:none;margin:0;padding:40px 40px 40px 48px;display:flex;flex-direction:column}
.pk-side li+li{border-top:2.5px dotted rgba(90,58,44,.4)}
.pk-s{position:relative;display:grid;grid-template-columns:192px minmax(0,1fr);gap:16px;align-items:start;padding:20px 24px 20px 0;color:var(--cocoa);text-decoration:none}
.pk-side li:first-child .pk-s{padding-top:0}
.pk-side li:last-child .pk-s{padding-bottom:0}
.pk-s-ph{display:block;padding:6px;background:var(--paper);border-radius:5px;box-shadow:inset 0 0 0 1.5px var(--foil);transition:transform 200ms var(--ease)}
.pk-s:hover .pk-s-ph{transform:rotate(-1.5deg) translateY(-2px)}
.pk-s-tx{display:flex;flex-direction:column;gap:4px;min-width:0}
.pk-s-cat{align-self:flex-start;padding:0 10px;border-radius:999px;background:var(--chip-bg);color:var(--chip-fg);font:700 14px/1.8 var(--f-body)}
.pk-s-t{font:700 18px/1.5 var(--f-body)}
.pk-s-n{font:500 16px/1.6 var(--f-body);color:#6b4a3c}
.pk-s .arc-ext{position:absolute;right:0;top:4px;color:#8a6a58}
.pk-side li:first-child .pk-s .arc-ext{top:0}

/* ===== 作品アーカイブ（冊子としおり） ===== */
.ab{position:relative;padding:96px 0 112px;background:repeating-linear-gradient(90deg,rgba(216,68,91,.06) 0 40px,transparent 40px 80px),#fbf1e3}
.ab .hd{margin-bottom:24px}
.ab-book{position:relative;padding-top:8px}
.ab-tabs{position:relative;z-index:2;display:flex;gap:8px;padding:0 24px;margin-bottom:-2.5px}
.ab-tab{position:relative;display:flex;align-items:center;gap:8px;min-height:56px;padding:8px 20px 12px;border:var(--line);border-bottom:0;border-radius:14px 14px 0 0;background:var(--paper);color:var(--text);font:700 17px/1.3 var(--f-body);text-decoration:none;transform:translateY(8px);transition:transform 200ms var(--ease),background 200ms}
.ab-tab .arc-ic{color:var(--ink)}
.ab-tab:hover{transform:translateY(2px)}
.ab-tab::after{content:"";position:absolute;left:12px;right:12px;top:6px;height:4px;border-radius:2px;background:var(--chip-bg);opacity:.0;transition:opacity 200ms}
.ab-ts{display:none}
.arc-on .ab-tab[aria-selected="true"]{transform:none;background:#fffaf2;color:var(--cocoa);padding-bottom:16px;z-index:3}
.arc-on .ab-tab[aria-selected="true"] .arc-ic{color:var(--chip-bg)}
[data-flavor="choco"].ab-tab .arc-ic{color:var(--foil)}
.arc-on .ab-tab[aria-selected="true"]::after{opacity:1}
.ab-page{position:relative;z-index:1;padding:40px 40px 48px;background:#fffaf2;border:var(--line);border-radius:6px 16px 16px 16px;box-shadow:0 8px 0 rgba(90,58,44,.16),inset 0 0 0 8px #fffaf2,inset 0 0 0 9.5px rgba(201,161,90,.55)}
.ab-fork{right:-20px;bottom:40px;width:28px;height:auto}
.ab-spoon{right:-12px;bottom:120px;width:28px;height:auto}
.ab-panel{outline-offset:8px}
.ab-panel+.ab-panel{margin-top:64px}
.arc-on .ab-panel+.ab-panel{margin-top:0}
.ab-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;padding-bottom:16px;border-bottom:2.5px solid var(--cocoa)}
.ab-h{display:flex;align-items:center;gap:12px;font:500 32px/1.3 var(--f-head);color:var(--cocoa)}
.ab-h .arc-ic{width:36px;height:36px;padding:6px;border-radius:50%;background:var(--chip-bg);color:var(--chip-fg)}
.ab-total{font:700 17px/1 var(--f-body);color:#6b4a3c}
.ab-total span{font-size:24px;margin-right:2px;color:var(--cocoa)}
.ab-yt{margin-left:auto}
.ab-chips{display:flex;flex-wrap:wrap;gap:8px 8px;margin:24px 0 8px}
.ab-chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:2px solid var(--cocoa);border-radius:999px;background:#fff;color:var(--cocoa);font:700 16px/1.2 var(--f-body);text-decoration:none;transition:transform 160ms var(--ease),background 160ms}
.ab-chip:hover{transform:translateY(-2px)}
.ab-cn{display:inline-grid;place-items:center;min-width:26px;height:24px;padding:0 6px;border-radius:999px;background:var(--paper);color:var(--ink);font:700 14px/1 var(--f-body)}
.ab-chip[aria-current="true"]{background:var(--chip-bg);border-color:var(--chip-bg);color:var(--chip-fg)}
.ab-chip[aria-current="true"] .ab-cn{background:rgba(255,255,255,.92);color:#5a3a2c}
.ab-group{margin-top:40px}
.ab-gh{display:flex;align-items:baseline;gap:12px;margin:0 0 24px;font:700 20px/1.4 var(--f-body);color:var(--cocoa)}
.ab-gh::after{content:"";flex:1;order:1;border-bottom:3px dotted rgba(90,58,44,.35);transform:translateY(-6px)}
.ab-gn{order:2;font:700 16px/1 var(--f-body);color:#6b4a3c}
.is-solo .ab-gh{display:none}
.ab-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.ab-more-w{display:flex;justify-content:flex-end;margin-top:16px}
.ab-more{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 4px;color:var(--cocoa);font:700 17px/1.4 var(--f-body);text-underline-offset:4px}
.ab-more .arc-ic{width:20px;height:20px}
.ab-more:hover{color:#b8334b}
/* カード（季節のメニューカード：紙と箔） */
.ac{position:relative;min-width:0}
.ac-a{position:relative;display:flex;flex-direction:column;height:100%;padding:10px 10px 16px;border-radius:8px;background:var(--paper);color:var(--text);text-decoration:none;box-shadow:0 5px 0 rgba(90,58,44,.14);transition:transform 200ms var(--ease),box-shadow 200ms}
.ac-a::after{content:"";position:absolute;inset:5px;border:1.5px solid var(--foil);border-radius:5px;pointer-events:none;opacity:.9}
a.ac-a:hover{transform:translateY(-4px) rotate(-.6deg);box-shadow:0 9px 0 rgba(90,58,44,.14)}
.ac-ph{position:relative;z-index:1;display:block}
.ac-tx{position:relative;z-index:1;display:flex;flex-direction:column;gap:4px;padding:12px 6px 0}
.ac-sub{font:700 14px/1.5 var(--f-body);color:var(--ink);letter-spacing:.04em}
.ac-t{font:700 17px/1.55 var(--f-body)}
.ac-n{font:500 16px/1.6 var(--f-body);color:var(--text-2)}
.ac .arc-ext{position:absolute;z-index:1;right:14px;bottom:14px;color:var(--ink);opacity:.8}
.ac-a .ac-n{padding-right:16px}
.ac-il .acr{margin-top:4px}
.ab-grid.is-il{grid-template-columns:repeat(4,minmax(0,1fr))}

@media (max-width:1279px){
  .pk-s{grid-template-columns:152px minmax(0,1fr)}
}
@media (max-width:1023px){
  .pk,.ab{padding:72px 0}
  .pk-book{grid-template-columns:1fr}
  .pk-book::before{display:none}
  .pk-side{padding:0 40px 40px;border-top:0}
  .pk-side li:first-child .pk-s{padding-top:20px;border-top:2.5px dotted rgba(90,58,44,.4)}
  .ab-grid,.ab-grid.is-il{grid-template-columns:repeat(3,minmax(0,1fr))}
  .ab-tabs{overflow-x:auto;padding:0 16px;scrollbar-width:none}
  .ab-tabs::-webkit-scrollbar{display:none}
  .ab-tab{flex:none}
  .ab-tl{display:none}.ab-ts{display:inline}
}
@media (max-width:767px){
  .pk,.ab{padding:64px 0}
  .pk .hd,.ab .hd{margin-bottom:24px}
  .pk-main{padding:16px 16px 24px}
  .pk-ph{padding:8px}
  .pk-stamp{width:64px;right:-4px;top:-14px}.pk-tx{padding-right:0}.pk-cats{padding-right:64px}
  .pk-t{font-size:24px}
  .pk-lead{font-size:16px}
  .pk-btn{width:100%;justify-content:center}
  .pk-side{padding:0 16px 16px}
  .pk-s{grid-template-columns:128px minmax(0,1fr);gap:12px;padding:16px 20px 16px 0}
  .pk-s-n{display:none}
  .pk-s-t{font-size:17px}
  .ab-tabs{gap:6px;padding:0 8px}
  .ab-tab{min-height:52px;padding:8px 14px 10px;font-size:16px}
  .ab-page{padding:24px 16px 32px;border-radius:6px 6px 14px 14px}
  .ab-head{gap:8px 16px}
  .ab-h{font-size:24px}
  .ab-h .arc-ic{width:32px;height:32px}
  .ab-yt{margin-left:0}
  .ab-chips{flex-wrap:nowrap;overflow-x:auto;margin:16px -16px 0;padding:4px 16px 8px;scrollbar-width:none}
  .ab-chips::-webkit-scrollbar{display:none}
  .ab-chip{flex:none}
  .ab-group{margin-top:32px}
  .ab-gh{margin-bottom:16px;font-size:18px}
  .ab-grid{grid-template-columns:1fr;gap:16px}
  .ab-grid.is-il{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ab-grid:not(.is-il) .ac-a{display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;align-items:start;padding:8px 8px 12px}
  .ab-grid:not(.is-il) .ac-tx{padding:0 14px 0 0}.ac-t{font-size:16px}
  .ac .arc-ext{right:10px;bottom:10px}
  .ab-fork,.ab-spoon{display:none}
}
`;

const html = page({ pick: pick(), archive: archive(), css });
await write(here, html);
