// 採用 2 案（A＝f7b-wanko・B＝f10-omukae3）の「作品アーカイブ › イラスト」を、タグで絞り込む形にし、MiqEdit で編集できるようにする（利用者の指示 2026-12-02）。
//   ・カードは全部 HTML に書いておき、表示だけを切り替える（sashimi-hp の works-filter.js と同じ考え）。「すべて」と、タグごとのボタン
//   ・MiqEdit の宣言（<script type="application/json" data-miq-fields>。HP_edit_web/docs/design.md §5.5.1）で、カードのタグをボタンの中から選び直せる。
//     ボタンを複製すれば新しいタグになる。カードを複製・削除し、絵を差し替え、題を書き換えられる
//   ・絵は sashimi-hp と同じ置き方（利用者の指示 2026-12-02「画像関係のアップロードとかは sashimi の方式と全部一緒にして」。tools/works-seed.mjs）：
//     カードは <a class="gw-b" href="../assets/works/hp-…webp" data-zoom><img src="../assets/works/hp-…-s.webp"></a>。押すとリンク先の絵を大きく見せる
//     （sashimi の zoom.js と同じ。スクリプトが動かなくても絵は開く）。srcset は持たない（MiqEdit は、同じ絵へのリンクのある img を「小さい絵＋大きい絵」で差し替え、
//     新しい絵は assets/works/ に hp-<16進>-s.webp と hp-<16進>.webp で入り、リンク先も一緒に書き換わる）
//   ・MiqEdit が書き換えるのは、カードの data-tag と見えるタグの文字、絵（img の src・width・height と、リンク先 href）、題の文字だけ。
//     ほかに題と絵を写していた所（data-title、読み上げの文、検索用の data-q、縦横比）は持たず、見るときにその場で読む
//   ・MiqEdit で直したあとの index.html が正本になる。作り直し（build.mjs）では、前の出力に宣言があれば、そのイラストの段をそのまま引き継ぐ（keepIllust）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PANEL = /<div class="oc-panel" id="illust"[\s\S]*?(?=<div class="oc-panel" id="career")/;
const DECL = /<script type="application\/json" data-miq-fields>[\s\S]*?<\/script>/;

const FIELDS = [{ item: 'li.gw-it', label: 'タグ', attr: 'data-tag', text: '.gw-tag', options: { from: 'button', attr: 'data-tag-btn', except: ['all'] } }];
const declaration = `<script type="application/json" data-miq-fields>${JSON.stringify(FIELDS)}</script>`;

/** 作ったイラストの段（小カテゴリーごとの段）を、タグ付きの 1 つの並びにする */
function tagPanel(panel) {
  const head = /^<div class="oc-panel" id="illust"[^>]*>\s*<h3 class="oc-ph">[\s\S]*?<\/h3>/.exec(panel);
  if (!head) throw new Error('illust-tags: イラストの段の見出しが読めない');
  const groups = [...panel.matchAll(/<section class="oc-group" id="illust-([a-z]+)" data-group="illust-\1" data-label="([^"]+)">([\s\S]*?)<\/section>/g)];
  if (!groups.length) throw new Error('illust-tags: 小カテゴリーの段がない');
  const tags = groups.map((g) => ({ key: g[1], label: g[2] }));
  const seed = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'tools', 'works-seed.json'), 'utf8'));
  const cards = groups.flatMap((g) => [...g[3].matchAll(/<li class="gw-it" data-item data-q="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => {
    let li = m[2];
    // ボタン（data-full と srcset の img）を、sashimi と同じリンク（大きい絵へ）と 1 つの img（小さい絵）にする。絵のキーは data-full のファイル名（<キー>-<幅>.webp）から読む
    const b = /^\s*<button type="button" class="gw-b" data-full="\.\.\/img\/([\w-]+)-\d+\.webp" data-title="[^"]+" style="aspect-ratio:[\d.]+"( data-alpha)?><img [^>]*>/.exec(li);
    if (!b || !seed[b[1]]) throw new Error('illust-tags: カードの絵が読めない（tools/works-seed.mjs を先に流す）');
    const s = seed[b[1]];
    li = li.replace(b[0], `\n  <a class="gw-b" href="../assets/works/${s.file}" data-zoom${b[2] || ''}><img src="../assets/works/${s.small}" width="${s.w}" height="${s.h}" alt="" loading="lazy" decoding="async">`).replace('</button>', '</a>');
    if (/data-full|data-title|aspect-ratio|srcset|<\/?button/.test(li)) throw new Error('illust-tags: 前のカードの属性が残っている');
    // 読み上げの文は、題から見るときに作る（題を書き換えても合う）。最初の文はそのとき上書きされる
    li = li.replace(/<span class="sr">[\s\S]*?<\/span>/, '<span class="sr">大きく見る</span>');
    li = li.replace(/(<p class="gw-t">[\s\S]*?<\/p>)/, `$1<span class="gw-tag">${g[2]}</span>`); // data-label の値（エスケープ済み）をそのまま
    return `<li class="gw-it" data-item data-tag="${g[1]}" data-q="${m[1]}">${li}</li>`;
  }));
  if (cards.length !== (panel.match(/<li class="gw-it"/g) || []).length) throw new Error('illust-tags: 読めなかったカードがある');
  const btn = (v, t, on) => `<button type="button" class="oc-mc gw-tb" data-tag-btn="${v}" aria-pressed="${on}">${t}</button>`; // t は data-label の値（エスケープ済み）か固定の文字
  return `${head[0]}
  <div class="gw-tags" role="group" aria-label="タグでしぼりこむ">${btn('all', 'すべて', true)}${tags.map((t) => btn(t.key, t.label, false)).join('')}</div>
<section class="oc-group" id="illust-all" data-group="illust-all" data-label="すべて">
  <ul class="gw">
${cards.join('\n')}
  </ul>
  <nav class="gw-pages" hidden></nav>
  <p class="gw-none" data-tag-empty hidden>このタグのイラストは、まだありません。</p>
</section>
</div>
`;
}

const CSS = `
.gw-tags{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 20px}
.gw-tb{cursor:pointer}
.gw-tb[aria-pressed="true"]{background:var(--chip-bg);border-color:var(--chip-bg);color:var(--chip-fg)}
.gw-tb[hidden]{display:none}
.gw-tag{display:inline-block;margin-top:4px;padding:1px 8px;border-radius:999px;background:var(--paper-2);color:var(--cocoa);font:500 12px/1.6 var(--f-body)}
/* 並べ方：左から右へ、上から下へ（HTML の順＝見える順。MiqEdit で複製・移動したカードが、思った所に出る）。段組み（columns）は縦に流れるので使わない。
   絵は同じ大きさの正方形の枠に、切らずに収める（縦長の SD も横長の一枚絵も、カードの高さがそろう）。題が 2 行でも、タグの位置はカードの下にそろえる */
#illust .gw{columns:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 18px}
#illust .gw-it{margin:0;display:flex;flex-direction:column}
#illust .gw-b{aspect-ratio:1/1;color:inherit;text-decoration:none}
#illust .gw-b img{width:100%;height:100%;object-fit:contain}
#illust .gw-b:not([data-alpha]){background:#f5efe8}
#illust .gw-tag{align-self:flex-start;margin-top:auto}
#illust .gw-t{margin-bottom:6px}
@media (min-width:1200px){#illust .gw{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:767px){#illust .gw{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}}
/* 隠す（タグ・ページ）。並べ方の #illust .gw-it{display:flex} より強くする（同じ強さだと、隠したカードが出たままになる。2026-12-02 に一度壊した） */
.arc-on:not(.is-search) #illust .gw-it:is([data-tag-off],[data-page-off]){display:none}
.is-search .gw-tags,.is-search .gw-none,.is-search .gw-pages{display:none}
/* ページの切り替え */
.gw-pages{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:28px 0 8px}
.gw-pages[hidden]{display:none}
.gw-pg{min-width:44px;min-height:44px;padding:0 12px;border:2px solid var(--cocoa);border-radius:999px;background:#fff;color:var(--cocoa);font:700 16px/1 var(--f-body);cursor:pointer}
.gw-pg[aria-current="page"]{background:var(--chip-bg);border-color:var(--chip-bg);color:var(--chip-fg)}
.gw-pg:disabled{opacity:.35;cursor:default}
.gw-pg-gap{align-self:center;color:var(--cocoa)}
.gw-pg:focus-visible{outline:3px solid var(--strawberry);outline-offset:2px}
.gw-none{margin:0;color:var(--cocoa)}`;

// 絞り込みとページ分け。押されたタグと違うカードに data-tag-off、今のページの外のカードに data-page-off を付ける
//   （検索は hidden を使うので、別のしるし。検索中は絞り込みもページ分けも効かせない。CSS の .arc-on:not(.is-search) と同じ）
// ページの番号は、最初・最後・今のページとその前後だけ（間は …）。ページは、今のタグに合うカードから毎回数え直す（HTML にページ番号を書かない。MiqEdit でカードを足し引きしても合う）。1 ページは 24 枚（スマホは 12 枚。2・3・4 列のどれでも最後の段が埋まる）
// 隠れたページの絵は loading="lazy" のまま読まれない。一覧が画面の近くに来たら、手が空いたときに次のページの絵を先に読む（押してから待たせない。開いた直後は読まない）
// あわせて、題とタグから 読み上げの文・検索用の data-q を作り直す。カードとボタンの増減と、data-tag の書き換え（MiqEdit）にも追いつく
const JS = `(()=>{const root=document.getElementById('illust');if(!root)return;
const norm=s=>(s||'').normalize('NFKC').toLowerCase().trim();let tag='all',page=1;
const empty=root.querySelector('[data-tag-empty]'),list=root.querySelector('.gw'),sp=matchMedia('(max-width:767px)');
const live=(root.closest('[data-arc]')||document).querySelector('[data-live]');
let nav=root.querySelector('.gw-pages');if(!nav&&list){nav=document.createElement('nav');nav.className='gw-pages';list.after(nav)}
if(nav)nav.setAttribute('aria-label','イラストのページ');
const per=()=>sp.matches?12:24;
// 先読みは、一覧が画面の近く（600px 以内）に来てから（開いた直後の読み込みを増やさない）
let near=false;if(list&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){near=true;io.disconnect();apply()}},{rootMargin:'600px'});io.observe(list)}
const asked=new Set();function fetchAhead(cs){if(!near)return;const go=()=>cs.forEach(c=>{const i=c.querySelector('img');if(!i||i.complete&&i.naturalWidth||asked.has(i.getAttribute('src')))return;asked.add(i.getAttribute('src'));const x=new Image();x.src=i.getAttribute('src')});
(window.requestIdleCallback||(f=>setTimeout(f,300)))(go,{timeout:2000})}
function apply(){const cards=[...root.querySelectorAll('.gw-it[data-tag]')];
if(tag!=='all'&&!root.querySelector('[data-tag-btn="'+CSS.escape(tag)+'"]'))tag='all';
const on=[];for(const c of cards){const ok=tag==='all'||c.dataset.tag===tag;c.toggleAttribute('data-tag-off',!ok);if(ok)on.push(c);
const t=(c.querySelector('.gw-t')||{}).textContent||'',g=(c.querySelector('.gw-tag')||{}).textContent||'',sr=c.querySelector('.gw-b .sr');
if(sr&&sr.textContent!==t+'を大きく見る')sr.textContent=t+'を大きく見る';const q=norm(t+' '+g+' イラスト イラストギャラリー');if(c.dataset.q!==q)c.dataset.q=q}
const n=per(),pages=Math.max(1,Math.ceil(on.length/n));if(page>pages)page=pages;
cards.forEach(c=>c.removeAttribute('data-page-off'));on.forEach((c,i)=>{if(i<(page-1)*n||i>=page*n)c.setAttribute('data-page-off','')});
for(const b of root.querySelectorAll('[data-tag-btn]'))b.setAttribute('aria-pressed',String(b.dataset.tagBtn===tag));
if(empty)empty.hidden=on.length>0;
if(nav){const key=pages+'/'+page;if(nav.dataset.k!==key){nav.dataset.k=key;nav.hidden=pages<2;nav.textContent='';
const mk=(lab,p,cls,cur)=>{const b=document.createElement('button');b.type='button';b.className='gw-pg'+(cls?' '+cls:'');b.dataset.pageGo=p;b.textContent=lab;if(cur)b.setAttribute('aria-current','page');if(p<1||p>pages)b.disabled=true;return b};
nav.append(mk('前へ',page-1,'gw-pg-step'));let last=0;for(let i=1;i<=pages;i++){if(i!==1&&i!==pages&&Math.abs(i-page)>1)continue;if(i-last>1){const e=document.createElement('span');e.className='gw-pg-gap';e.setAttribute('aria-hidden','true');e.textContent='…';nav.append(e)}const b=mk(String(i),i,'',i===page);b.setAttribute('aria-label',i+' ページ目');nav.append(b);last=i}nav.append(mk('次へ',page+1,'gw-pg-step'))}}
fetchAhead(on.slice(page*n,(page+1)*n));return{on:on.length,pages}}
root.addEventListener('click',e=>{const b=e.target.closest('[data-tag-btn]');if(b){tag=b.dataset.tagBtn;page=1;const r=apply();if(live)live.textContent='イラスト・'+b.textContent.trim()+' '+r.on+'件';return}
const g=e.target.closest('[data-page-go]');if(!g||g.disabled||+g.dataset.pageGo===page)return;page=+g.dataset.pageGo;const r=apply();
const top=root.querySelector('.gw-tags')||list;if(top)top.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
const f=root.querySelector('.gw-it[data-tag]:not([data-tag-off]):not([data-page-off]) .gw-b');if(f)f.focus({preventScroll:true});
if(live)live.textContent='イラスト '+page+' / '+r.pages+' ページ'});
let lastPer=per();sp.addEventListener&&sp.addEventListener('change',()=>{const n=per();page=Math.floor((page-1)*lastPer/n)+1;lastPer=n;apply()});
let queued=false;new MutationObserver(r=>{if(queued||!r.some(x=>!(nav&&nav.contains(x.target))&&(x.type==='attributes'||x.type==='characterData'||x.addedNodes.length||x.removedNodes.length)))return;queued=true;
requestAnimationFrame(()=>{queued=false;apply()})}).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-tag','data-tag-btn']});
// 大きく見る（sashimi の zoom.js と同じ考え）：カードのリンク先がこのサイトの絵のファイルなら、その絵を開く。MiqEdit でリンク先が変われば、開く絵も変わる。
//   押し方は 1 か所で受ける（MiqEdit で複製したカードにも効く）。新しいタブで開くなど、修飾キー付きの押し方はブラウザに任せる。題はカードの文字から読む
const lb=document.querySelector('dialog.lb');
root.addEventListener('click',e=>{const a=e.target.closest('a.gw-b');if(!a||!lb||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\\.(png|jpe?g|gif|webp|avif)$/i.test(u.pathname))return;e.preventDefault();
const im=lb.querySelector('img'),t=((a.closest('.gw-it')||a).querySelector('.gw-t')||{}).textContent||'';im.removeAttribute('src');im.src=a.href;im.alt=t;lb.querySelector('p').textContent=t;lb.showModal()});
apply()})();`;

/** 大きく見る：殻の、カードごとの押し方（data-full を開く）を外す。開くのは上の JS（リンク先の絵） */
function lightbox(html) {
  const from = "b.addEventListener('click',()=>{im.removeAttribute('src');im.src=b.dataset.full;im.alt=b.dataset.title;p.textContent=b.dataset.title;d.showModal()})";
  if (html.split(from).length !== 2) throw new Error('illust-tags: 大きく見る処理が見つからない');
  return html.replace(from, () => '');
}

/** 組み上がったページに、タグの絞り込みと MiqEdit の宣言を入れる。prev＝前の出力（宣言があれば、そのイラストの段を引き継ぐ） */
export function illustTags(html, { swap, addCSS, addJS }, prev) {
  if (DECL.test(html)) throw new Error('illust-tags: 宣言はページに 1 つ（もう入っている）');
  const kept = prev && DECL.test(prev) ? PANEL.exec(prev) : null;
  if (prev && DECL.test(prev) && !kept) throw new Error('illust-tags: 前の出力に宣言はあるのに、イラストの段が読めない（作り直すと MiqEdit の編集が消える）');
  // 引き継ぐ段が、sashimi の形にする前（ボタンと data-full）のままだと、押しても開かない（開くのは a.gw-b だけ）
  if (kept && /data-full|<button[^>]*class="gw-b"/.test(kept[0])) throw new Error('illust-tags: 前の出力のイラストの段が古い形（ボタン）。--reset-illust で作り直す');
  html = swap(html, PANEL, () => (kept ? kept[0] : tagPanel(PANEL.exec(html)[0])), 'illust panel（タグ）');
  // カテゴリーの一覧にある、イラストの小カテゴリーへのリンク（#illust-single など）は外す。小カテゴリーの段はもう無く、絞り込みは段の中のタグのボタンでする
  html = swap(html, /(data-go="illust">(?:<svg[^>]*>[\s\S]*?<\/svg>)?<span class="oc-cll">イラスト<\/span><\/a>)\s*<ul class="oc-subs">[\s\S]*?<\/ul>/, (m, a) => a, 'カテゴリー一覧のイラストの小カテゴリー');
  if (/#illust-(?!all")/.test(html)) throw new Error('illust-tags: 無くなった小カテゴリーへのリンクが残っている');
  html = addJS(addCSS(lightbox(html), CSS), JS);
  // 宣言は最後に入れる（addCSS は </style></head> の並びを目印にする）
  return swap(html, /<\/head>/, () => `${declaration}\n</head>`, 'MiqEdit の宣言');
}
