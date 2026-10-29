// #profile（TOP の額＋プロフィール札の下に続く）：壁の写真（これまで）→ 黒板（ハッシュタグ）→ めざしていること → 切り抜き・FA → リンク → Xでフォロー
import { pages } from '../../shared/content.mjs';
import { facts } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';
import { kraftList, ctaRow, foldBox, nw } from './blocks.mjs';

const P = pages.profile;

const pics = ['caf-bone-cookie', 'caf-strawberry-cake', 'caf-donut'];
const wall = `<section class="blk wall-sec">
  ${foldBox(P.history.title, 'kraft fold hist', `<div class="photos">${P.history.items.map(([d, t], i) => `<figure class="ph">
    ${deco('caf-hang', 'photo-hang-' + (i + 1), { cls: 'ph-nail' })}
    <div class="ph-fr"><div class="ph-in">${deco(pics[i], 'photo-art-' + (i + 1), { cls: 'ph-art', rot: i % 2 ? 4 : -4 })}</div></div>
    <figcaption><b>${d}</b><span>${nw(t)}</span></figcaption>
  </figure>`).join('')}</div>`)}
</section>`;

const tg = ([t, u]) => `<li class="tg"><b>${t}</b><span>${u}</span></li>`;
const tags = `<section class="blk">
  <div class="cboard">
    <div class="cb-face">
      ${foldBox(P.tags.title, 'cb-fold fold tagfold', `<ul class="tg-grid">${P.tags.items.map(tg).join('')}</ul>`, { tag: 'h2' })}
    </div>
  </div>
</section>`;

const goal = `<section class="blk">
  <div class="kraft goal">
    ${deco('caf-washi-tape', 'goal-tape', { cls: 'tape', rot: 7 })}
    ${deco('caf-strawberry', 'goal-strawberry', { cls: 'gl-s', rot: 12 })}
    ${P.goal.title ? `<h2>${P.goal.title}</h2>` : ''}
    <p class="gl-t">${P.goal.text}</p>
    ${P.goal.note ? `<p class="gl-n">${P.goal.note}</p>` : ''}
  </div>
</section>`;

const links = `<section class="blk">
  <ul class="lk-grid">${P.links.map((l, i) => `<li><a class="lk-card" href="${l.href}" ${ext}>
    ${deco(['caf-coffee-bean', 'caf-strawberry', 'caf-mint-leaf', 'caf-bone'][i], 'link-art-' + (i + 1), { cls: 'lc-d', rot: i * 12 - 10 })}
    <span>${l.label}</span></a></li>`).join('')}</ul>
</section>`;

export function profileExtra() {
  return [
    `<div class="folds">${wall}${tags}</div>`,
    `<div class="duo duo-goal">${goal}${kraftList('', [P.welcome])}</div>`,
    links,
    ctaRow({ label: 'Xでフォローする', href: facts.x }, false),
  ].join('\n');
}
