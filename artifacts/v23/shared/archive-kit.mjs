// v23 作品アーカイブの共通部品（A / B / C）。データは data.mjs だけ。各パターンはここの部品でカードと一覧を組む。
//   items / itemsOf(cat) / groupsOf(cat) / featuredItems()  … data.mjs を表示用に整えたもの（href・サムネイル・検索の文字）
//   thumb(it, {max})        … 16:9 のサムネイル（mqdefault 320×180、lazy）。max=true は代表作品用（maxres → hq）
//   illustArt(it)           … イラストの絵（img か見本の絵）＋「見本」の判
//   creditLine(it)          … 「イラスト：〇〇」（制作者へのリンク）
//   icon(name) / extIcon    … 線のアイコン
//   arcCSS                  … 紙と箔（[data-flavor]）・サムネイル・札・判などの土台
//   engineJS                … タブ／小カテゴリー／検索／直リンク #cat-sub ／「すべて見る」／横スクロールの矢印
import { categories, works, featured, channels, USE_PLAYLISTS } from './data.mjs';
import { figureDataURL } from '../../v22/shared/kit.mjs';
import fs from 'node:fs';

// 再生リストの本数（tools/collect-playlists.mjs が作る。無ければ本数は出さない）
const PL = (() => { try { const j = JSON.parse(fs.readFileSync(new URL('./playlists.json', import.meta.url), 'utf8')); return Object.fromEntries([...(j.main || []), ...(j.voice || [])].map((p) => [p.id, p])); } catch { return {}; } })();

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const ext = 'target="_blank" rel="noopener noreferrer"';
export { categories, channels };

const catOf = (k) => categories.find((c) => c.key === k);

// ---------------------------------------------------------------- データの検査と整形
const seen = new Set();
const counters = {};
export const items = works.map((w) => {
  const cat = catOf(w.cat);
  if (!cat) throw new Error(`data.mjs: unknown cat "${w.cat}" (${w.title})`);
  const sub = cat.subs.find((s) => s.key === w.sub);
  if (!sub) throw new Error(`data.mjs: unknown sub "${w.cat}/${w.sub}" (${w.title})`);
  if (!w.title) throw new Error('data.mjs: title is required');
  const illust = w.cat === 'illust';
  if (illust && !(w.credit && w.credit.name)) throw new Error(`data.mjs: illustration "${w.title}" needs credit.name`);
  if (!illust && !/^[\w-]{11}$/.test(w.id || '')) throw new Error(`data.mjs: "${w.title}" needs a YouTube id`);
  const n = (counters[w.cat + w.sub] = (counters[w.cat + w.sub] || 0) + 1);
  const key = illust ? `w-${w.cat}-${w.sub}-${n}` : `w-${w.cat}-${w.id}`;
  if (seen.has(key)) throw new Error(`data.mjs: duplicate ${key}`);
  seen.add(key);
  const href = illust ? (w.href || '') : (w.short ? `https://www.youtube.com/shorts/${w.id}` : `https://www.youtube.com/watch?v=${w.id}`);
  const q = [w.title, w.note, ...(w.tags || []), sub.label, cat.label, w.credit?.name].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
  return { ...w, key, illust, cat, sub, href, q, n };
});

export const itemsOf = (catKey) => items.filter((it) => it.cat.key === catKey);
export const groupsOf = (catKey) => catOf(catKey).subs.map((s) => ({ sub: s, items: items.filter((it) => it.cat.key === catKey && it.sub.key === s.key) })).filter((g) => g.items.length);
export const featuredItems = () => featured.map((f) => {
  const it = items.find((x) => x.id === f.id);
  if (!it) throw new Error(`data.mjs: featured ${f.id} is not in works`);
  return { ...it, lead: f.lead || it.note };
});
export const moreOf = (cat) => (cat.more ? channels[cat.more] : null);
/** 小カテゴリーの先頭 n 本だけ（残りは YouTube の「すべて見る」へ） */
export const groupsLimited = (catKey, n) => groupsOf(catKey).map((g) => ({ ...g, items: g.items.slice(0, n) }));
/** 小カテゴリーの「すべて見る」の行き先：再生リストなら本数つき、チャンネルのタブ・検索なら本数なし、無ければ null */
export function subMore(sub) {
  if (USE_PLAYLISTS && sub.list) { const p = PL[sub.list]; return { href: `https://www.youtube.com/playlist?list=${sub.list}`, count: p && Number.isFinite(p.count) ? p.count : null }; }
  if (sub.href) return { href: sub.href, count: null };
  return null;
}
/** 「〇〇をすべて見る（n本）↗」。YouTube へ（新しいタブ） */
export function subMoreLink(sub, cls = 'asm', { short = false } = {}) {
  const m = subMore(sub);
  if (!m) return '';
  return `<a class="${cls}" href="${esc(m.href)}" ${ext} data-sub-more>${icon('play-yt')}<span>${short ? '' : esc(sub.label) + 'を'}すべて見る${m.count ? `<span class="asm-n">（${m.count}本）</span>` : ''}</span>${extIcon}</a>`;
}

// ---------------------------------------------------------------- 部品
const ICONS = {
  note: '<path d="M9 18V5.5l10-2v12.5"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="16" r="2.6"/>',
  live: '<rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/><path d="M10.2 8.4v4.7l4.1-2.35z" fill="currentColor"/><path d="M8.5 20.5h7"/>',
  film: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',
  brush: '<path d="M14.5 4.8l4.7 4.7-8.6 8.6-4.7-4.7z"/><path d="M5.9 13.4l-1.6 6.3 6.3-1.6"/><path d="M13 6.3l4.7 4.7"/>',
  star: '<path d="M12 3.4l2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6L3.4 9.6l6-.7z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20.5 20.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M14.5 5l-7 7 7 7"/>',
  right: '<path d="M9.5 5l7 7-7 7"/>',
  'play-yt': '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.6-2.8z" fill="currentColor"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
};
export const icon = (name, cls = '') => `<svg class="arc-ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
export const extIcon = '<svg class="arc-ext" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 4h9v9M16 4 5 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** 16:9 のサムネイル。下に作品名の下地（読めないとき・読み込み前に見える。読めた絵が上から覆う） */
export function thumb(it, { max = false, eager = false } = {}) {
  const kind = max ? 'maxresdefault' : 'mqdefault';
  const [w, h] = max ? [1280, 720] : [320, 180];
  const onerr = max
    ? `if(!this.dataset.f){this.dataset.f=1;this.src=this.src.replace('maxresdefault','hqdefault')}else{this.parentNode.classList.add('is-failed')}`
    : `this.parentNode.classList.add('is-failed')`;
  return `<span class="ath"><span class="ath-fb" aria-hidden="true">${esc(it.title)}</span><img src="https://i.ytimg.com/vi/${it.id}/${kind}.jpg" alt="" width="${w}" height="${h}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" onerror="${onerr}"></span>`;
}

/** イラストの絵。img があればそれ、無ければ見本の絵（顔なしの人物を紙の上に）。sample は「見本」の判 */
export function illustArt(it) {
  const inner = it.img
    ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">`
    : `<span class="aill-fig aill-${it.sub.key}" aria-hidden="true"></span>`;
  return `<span class="aill aill-n${((it.n - 1) % 3) + 1}" role="img" aria-label="${esc(it.title)}">${inner}${it.sample ? '<span class="asmp" aria-hidden="true">見本</span>' : ''}</span>`;
}

/** クレジット行（「イラスト：〇〇」）。制作者のリンクがあればリンク */
export function creditLine(it, cls = 'acr') {
  const c = it.credit;
  const name = c.href ? `<a href="${esc(c.href)}" ${ext}>${esc(c.name)}</a>` : `<span>${esc(c.name)}</span>`;
  return `<p class="${cls}"><span class="acr-k">イラスト</span>${name}</p>`;
}

/** 読み上げ名：作品名（YouTubeで開く） */
export const aria = (it) => `${it.full || it.title}（YouTubeで開く）`;

/** 「YouTube でもっと見る」 */
export const moreLink = (cat, cls = 'amore') => {
  const m = moreOf(cat);
  return m ? `<a class="${cls}" href="${m.href}" ${ext}><span>${esc(m.name)}でもっと見る</span>${extIcon}</a>` : '';
};

// ---------------------------------------------------------------- CSS（土台）
const FLAVOR = {
  berry: '--paper:#ffe4e8;--paper-2:#ffd0d8;--ink:#9c2a3e;--text:#5a3a2c;--text-2:#6b4a3c;--foil:#c9a15a;--chip-bg:#b8334b;--chip-fg:#fff',
  mint: '--paper:#def2ea;--paper-2:#c4e6d9;--ink:#1f5c4c;--text:#33463f;--text-2:#40574e;--foil:#9fb7b0;--chip-bg:#1f6b58;--chip-fg:#fff',
  custard: '--paper:#fff0c6;--paper-2:#ffe29a;--ink:#6e4a06;--text:#5a3a2c;--text-2:#6b4a3c;--foil:#c9a15a;--chip-bg:#7a5208;--chip-fg:#fff',
  blueberry: '--paper:#ece5f7;--paper-2:#dcd0f1;--ink:#4d3a7a;--text:#3e3456;--text-2:#4f4466;--foil:#b3a7cf;--chip-bg:#5a4590;--chip-fg:#fff',
  choco: '--paper:#3b2722;--paper-2:#2b1c18;--ink:#f3d7a6;--text:#fff6ea;--text-2:#ecd6b8;--foil:#c9a15a;--chip-bg:#c9a15a;--chip-fg:#2b1c18',
};
export const flavorCSS = Object.entries(FLAVOR).map(([k, v]) => `[data-flavor="${k}"]{${v}}`).join('\n');

export const arcCSS = String.raw`
${flavorCSS}
:root{--s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:64px;--s6:96px;--cw:min(1200px,calc(100% - 80px))}
@media (max-width:1023px){:root{--cw:calc(100% - 40px)}}
.cw{width:var(--cw);margin-inline:auto}
#archive h3,#archive h4,#pick h3{margin:0}
#pick,#archive,#contact,[data-panel],[data-group]{scroll-margin-top:16px}
[data-arc] [hidden],[data-arc] .is-over{display:none!important}
[data-panel]:focus{outline:none}[data-panel]:focus-visible{outline:2px dashed rgba(90,58,44,.35);outline-offset:6px}
.arc-ic{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.arc-ext{width:16px;height:16px;flex:none}
[data-work-title]{word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict}
.clamp2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.clamp3{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
/* サムネイル 16:9（切り取らない：mqdefault は 16:9。hq の黒帯だけ cover で落ちる） */
.ath{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;background:var(--paper-2,#ecd6b8);border-radius:4px}
.ath img{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;object-fit:cover}
.ath-fb{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;font:700 16px/1.5 var(--f-body);color:var(--ink,#5a3a2c);word-break:auto-phrase}
.ath.is-failed img{display:none}
/* イラスト（1:1）。見本の絵は紙の模様の上に顔なしの人物 */
.aill{position:relative;display:block;aspect-ratio:1;overflow:hidden;border-radius:4px;background:var(--paper-2)}
.aill>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.aill-fig{position:absolute;inset:0;background:url("${figureDataURL}") no-repeat}
.aill-n1{background:radial-gradient(circle,rgba(255,255,255,.7) 2px,transparent 2.5px) 0 0/18px 18px,var(--paper-2)}
.aill-n2{background:repeating-linear-gradient(45deg,rgba(255,255,255,.55) 0 8px,transparent 8px 18px),var(--paper-2)}
.aill-n3{background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.75),transparent 60%),var(--paper-2)}
.aill-single{background-size:120% auto;background-position:50% 8%}
.aill-sd{background-size:auto 92%;background-position:50% 70%;filter:saturate(1.1)}
.aill-season{background-size:150% auto;background-position:50% 4%}
.asmp{position:absolute;right:10px;top:10px;z-index:2;display:grid;place-items:center;width:52px;height:52px;border:2.5px solid #b8334b;border-radius:50%;color:#b8334b;background:rgba(255,255,255,.82);font:700 14px/1 var(--f-body);letter-spacing:.08em;transform:rotate(-12deg)}
.oc-th .asmp,.ab-grid .asmp{width:44px;height:44px;right:6px;top:6px;font-size:14px;border-width:2px}
.acr{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin:0;font:500 16px/1.6 var(--f-body);color:var(--text-2)}
.acr-k{font-size:14px;letter-spacing:.06em;opacity:.95}
[data-item] .kw{white-space:normal}
.acr a{color:inherit;font-weight:700;text-underline-offset:3px;min-height:24px}
.amore{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 4px;color:var(--cocoa);font:700 17px/1.4 var(--f-body);text-underline-offset:4px}
.amore:hover{color:#b8334b}
.asm{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 4px;color:var(--cocoa);font:700 17px/1.4 var(--f-body);text-underline-offset:4px}
.asm .arc-ic{width:22px;height:22px;color:#c8364f}
.asm-n{font-weight:500;color:#6b4a3c}
.asm:hover{color:#b8334b}
@media (prefers-reduced-motion:reduce){[data-arc] *,#pick *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;

// ---------------------------------------------------------------- JS（タブ・小カテゴリー・検索・直リンク・横スクロール）
// root = [data-arc='{"preview":4,"subMode":"filter","tabs":true}']
//   [data-panel="music" id="music" data-label]  > [data-group="music-cover" id="music-cover" data-label] > [data-item data-q]
//   [data-go="music" | "music-cover"]  押すと切り替わる（タブ・札・目次・「すべて見る」）。[data-tablist] の中の data-go はタブになる
//   [data-more]（data-go 付き）  「すべて表示」の先頭 N 件のあとに出す。[data-q] 検索欄、[data-q-clear]、[data-count]、[data-empty]、[data-live]、[data-cur]
//   [data-scroller] > [data-track] + [data-dir="-1|1"]  横スクロールの矢印（どこでも）
export const engineJS = String.raw`(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const beh=reduce?'auto':'smooth';
/* ---- 横スクロールの矢印 ---- */
const scrollers=[...document.querySelectorAll('[data-scroller]')].map(s=>{const tr=s.querySelector('[data-track]');if(!tr)return null;
  const btns=[...s.querySelectorAll('[data-dir]')].filter(b=>b.closest('[data-scroller]')===s);
  const upd=()=>{const max=tr.scrollWidth-tr.clientWidth-2;btns.forEach(b=>{const d=+b.dataset.dir;b.disabled=max<=0||(d<0?tr.scrollLeft<=2:tr.scrollLeft>=max)})};
  btns.forEach(b=>b.addEventListener('click',()=>{tr.scrollBy({left:+b.dataset.dir*Math.max(240,tr.clientWidth*.85),behavior:beh})}));
  tr.addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});return upd}).filter(Boolean);
const updScrollers=()=>scrollers.forEach(f=>f());
addEventListener('resize',updScrollers);addEventListener('load',updScrollers);updScrollers();
/* ---- アーカイブ ---- */
const root=document.querySelector('[data-arc]');if(!root)return;
const opt=Object.assign({preview:0,subMode:'filter',tabs:true},JSON.parse(root.getAttribute('data-arc')||'{}'));
const panels=[...root.querySelectorAll('[data-panel]')];
const cats=panels.map(p=>p.dataset.panel);
const subsOf={};panels.forEach(p=>{subsOf[p.dataset.panel]=[...p.querySelectorAll('[data-group]')].map(g=>g.dataset.group.slice(p.dataset.panel.length+1))});
const parse=k=>{if(!k)return null;k=decodeURIComponent(k);const i=k.indexOf('-');const c=i<0?k:k.slice(0,i),s=i<0?'':k.slice(i+1);if(!cats.includes(c))return null;if(s&&!subsOf[c].includes(s))return null;return{cat:c,sub:s}};
const norm=s=>(s||'').normalize('NFKC').toLowerCase().trim();
const st={cat:cats[0],sub:'',q:''};
const qi=root.querySelector('[data-q]');
root.classList.add('arc-on');
const tablist=root.querySelector('[data-tablist]');
const tabs=tablist?[...tablist.querySelectorAll('[data-go]')]:[];
if(opt.tabs&&tablist){tablist.setAttribute('role','tablist');tablist.setAttribute('aria-label',tablist.dataset.tablist||'カテゴリー');
  tabs.forEach(t=>{const c=t.dataset.go,p=root.querySelector('[data-panel="'+c+'"]');t.setAttribute('role','tab');if(!t.id)t.id='tab-'+c;t.setAttribute('aria-controls',p.id);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',t.id);p.tabIndex=0});
  tablist.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;let n=-1;
    if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;
    if(n<0)return;e.preventDefault();tabs[n].focus();go(tabs[n].dataset.go,{push:true});tabs[n].scrollIntoView({block:'nearest',inline:'nearest'})});
}else panels.forEach(p=>{p.tabIndex=-1});
const live=root.querySelector('[data-live]');let first=true;
function render(){
  const q=norm(st.q);let total=0;
  panels.forEach(p=>{const c=p.dataset.panel;let pc=0;
    p.querySelectorAll('[data-group]').forEach(g=>{const s=g.dataset.group.slice(c.length+1);
      const its=[...g.querySelectorAll('[data-item]')];let n=0;
      its.forEach(it=>{const m=!q||it.dataset.q.includes(q);it.hidden=!m;if(m)n++});
      const lim=(!q&&!st.sub&&opt.preview&&c===st.cat)?opt.preview:0;let k=0;
      its.forEach(it=>{if(it.hidden){it.classList.remove('is-over');return}k++;it.classList.toggle('is-over',!!lim&&k>lim)});
      g.querySelectorAll('[data-more]').forEach(m=>{m.hidden=!(lim&&n>lim)});
      const subF=opt.subMode==='filter';const show=n>0&&(q||!subF||!st.sub||st.sub===s||c!==st.cat);g.hidden=!show;if(show)pc+=n;
      g.classList.toggle('is-solo',subF&&!q&&st.sub===s&&c===st.cat)});
    const vis=q?pc>0:c===st.cat;p.hidden=!vis;if(vis)total+=pc;p.classList.toggle('is-current',!q&&c===st.cat)});
  root.querySelectorAll('[data-go]').forEach(b=>{if(b.hasAttribute('data-more'))return;const r=parse(b.dataset.go);if(!r)return;
    const inCat=!q&&r.cat===st.cat,exact=inCat&&r.sub===st.sub;b.classList.toggle('is-in',inCat);b.classList.toggle('is-on',exact);
    if(opt.tabs&&tabs.includes(b)){b.setAttribute('aria-selected',String(inCat));b.tabIndex=inCat?0:-1}
    else if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(exact));
    else{if(exact)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}});
  root.querySelectorAll('[data-count]').forEach(e=>{e.textContent=total});
  root.querySelectorAll('[data-empty]').forEach(e=>{e.hidden=!(q&&total===0)});
  root.querySelectorAll('[data-q-clear]').forEach(e=>{e.hidden=!q});
  const pl=root.querySelector('[data-panel="'+st.cat+'"]'),gl=st.sub&&root.querySelector('[data-group="'+st.cat+'-'+st.sub+'"]');
  const label=q?'「'+st.q.trim()+'」':(pl?pl.dataset.label:'')+(gl?'・'+gl.dataset.label:'');
  root.querySelectorAll('[data-cur]').forEach(e=>{e.textContent=label});
  root.dataset.cat=st.cat;root.dataset.sub=st.sub;root.classList.toggle('is-search',!!q);
  if(live&&!first)live.textContent=q?label+' '+total+'件':label;first=false;
  if(tablist){const on=tabs.find(t=>t.classList.contains('is-in'));if(on&&tablist.scrollWidth>tablist.clientWidth+2){tablist.scrollLeft=on.offsetLeft-(tablist.clientWidth-on.offsetWidth)/2}}
  updScrollers();
}
function go(k,o={}){const r=parse(k);if(!r)return false;st.cat=r.cat;st.sub=r.sub;
  if(st.q){st.q='';if(qi)qi.value=''}
  render();
  if(o.push)history.replaceState(null,'','#'+r.cat+(r.sub?'-'+r.sub:''));
  if(o.scroll){const t=(opt.subMode==='scroll'&&r.sub&&root.querySelector('[data-group="'+r.cat+'-'+r.sub+'"]'))||root.querySelector('[data-arc-top]')||root;t.scrollIntoView({behavior:beh,block:'start'})}
  if(o.focus){const p=root.querySelector('[data-panel="'+r.cat+'"]');if(p)p.focus({preventScroll:true})}
  return true}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go]');
  if(b&&root.contains(b)){e.preventDefault();const more=b.hasAttribute('data-more');const k=b.dataset.go;
    go(k,{push:true,scroll:more||b.hasAttribute('data-scroll')});
    if(more){const g=root.querySelector('[data-group="'+k+'"]');const it=g&&g.querySelector('[data-item]:not([hidden]) a, [data-item]:not([hidden])');if(it&&it.focus)it.focus({preventScroll:true})}
    return}
  const a=e.target.closest('a[href^="#"]');if(!a)return;const k=a.getAttribute('href').slice(1);
  if(parse(k)){e.preventDefault();go(k,{push:true,scroll:true})}
});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(parse(k))go(k,{scroll:true})});
if(qi){let t;const run=()=>{st.q=qi.value;if(norm(st.q))st.sub='';render()};
  qi.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,140)});
  qi.addEventListener('keydown',e=>{if(e.key==='Escape'&&qi.value){qi.value='';run()}});
  if(qi.form)qi.form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(t);run()})}
root.querySelectorAll('[data-q-clear]').forEach(b=>b.addEventListener('click',()=>{st.q='';if(qi){qi.value='';qi.focus()}render()}));
const k0=location.hash.slice(1);
if(parse(k0)){go(k0,{});addEventListener('load',()=>{go(k0,{scroll:true});const a=document.activeElement;if(a&&a.matches&&a.matches('[data-panel],[data-group]'))a.blur()})}else render();
window.arcGo=go;
})();`;
