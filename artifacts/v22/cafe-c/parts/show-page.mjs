// 特別メニューの冊子（下層ページの <main>）を組む。
//   showMain({ key, label, icon, groups, cta }) → main の中身
//     groups: [{ name, ratio: 'wide'|'tall', items: [works.mjs の作品] }]  最初の作品が最初に開く
//     name が空なら扇の見出しを出さない。extra: 扇の後ろ（.sh-book の中）に足す html
//     icon  : 見出しの札の絵（symbols の id。deco 用）
//   各作品は <article id="work-<id>">（カード）と、扇形の <a href="#work-<id>">（一覧）の2つで表される。
import { deco } from './dom.mjs';
import { card, mini } from './show-card.mjs';

export function showMain({ key, label, icon, groups, cta = 'YouTubeで聴く', extra = '' }) {
  const all = groups.flatMap((g) => g.items.map((w) => ({ w, ratio: g.ratio })));
  const first = all[0].w.id;
  const cards = all.map(({ w, ratio }) => card(w, { ratio, current: w.id === first, cta, fallback: w.id === first })).join('\n');
  const shelves = groups.map((g, gi) => `<section class="sh-shelf" data-ratio="${g.ratio}">
    ${g.name ? `<h2 class="sh-sh">${g.name}</h2>` : ''}
    <nav class="sh-fan" aria-label="${g.name || `${label} ${gi + 1}`}">${g.items.map((w, i) => mini(w, { ratio: g.ratio, i, n: g.items.length, current: w.id === first })).join('')}</nav>
  </section>`).join('\n');
  const back = (cls) => `<a class="sh-back-link ${cls}" href="index.html">${deco('caf-cup-icon', 'back-cup-' + cls, { cls: 'sbk' })}<span>メニューに戻る</span></a>`;
  return `<div class="sh-wrap" data-page="${key}">
  <div class="sh-top">
    <h1 class="sh-h1" aria-label="こてつ ${label}">${deco(icon, 'tab-icon', { cls: 'sh-ti' })}<span>${label}</span></h1>
    ${back('sh-bl-top')}
  </div>
  <div class="sh-book">
    <div class="sh-spread">
${cards}
    </div>
${shelves}
${extra}
  </div>
  <div class="sh-end">${back('sh-bl-end')}</div>
</div>`;
}
