// #works（TOP の予約票の下に続く）：PR配信 → できること → XのDMで連絡する
import { pages } from '../../shared/content.mjs';
import { deco } from './dom.mjs';
import { hd, ctaRow, nw, foldBox } from './blocks.mjs';

const P = pages.works;

// items が空なら節ごと出さない（空の箱・空の一覧・飾りを残さない）
const can = P.can.items.length ? `<section class="blk">
  ${foldBox(P.can.title, 'kraft fold more', `<ul class="can-grid">${P.can.items.map((t, i) => `<li class="can">
    ${deco('caf-paw', 'can-paw-' + (i + 1), { cls: 'cn-d', rot: i % 2 ? 12 : -12 })}<span>${nw(t)}</span>
  </li>`).join('')}</ul>`)}
</section>` : '';

const pr = `<section class="blk">
  ${hd(P.pr.title)}
  <div class="pr-grid">${P.pr.items.map(([d, t], i) => `<article class="prc">
    ${deco('caf-tag-string', 'pr-string-' + (i + 1), { cls: 'pr-str' })}
    <p class="pr-d">${d}</p>
    <p class="pr-t">${t}</p>
    ${deco(['caf-coffee-bean', 'caf-mint-leaf', 'caf-strawberry'][i], 'pr-art-' + (i + 1), { cls: 'pr-art', rot: i * 20 - 14 })}
  </article>`).join('')}</div>
</section>`;

export function worksExtra() {
  return [`<div class="works-body">${pr}${can}</div>`, ctaRow(P.cta, false)].join('\n');
}
export const worksLead = P.lead;
