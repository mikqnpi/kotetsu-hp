// #stream（#activity の中）：入口のあいさつ → 黒板 → 実況したゲーム（折りたたみ）→ 動画の札 → おねがい（折りたたみ）→ CTA
import { pages } from '../../shared/content.mjs';
import { deco } from './dom.mjs';
import { zoneHead, kraftFold, osusume, ctaRow, sum, nw, rowAttr } from './blocks.mjs';

const P = pages.stream;
const kindIcon = { morning: 'caf-chalk-cup', game: 'caf-chalk-controller', talk: 'caf-chalk-heart', sing: 'caf-chalk-note' };

const entrance = `<section class="blk door-sec">
  <div class="door-row">
    <div class="door-wrap">
      ${deco('caf-lamp', 'door-lamp-l', { cls: 'dr-lamp l1' })}${deco('caf-lamp', 'door-lamp-r', { cls: 'dr-lamp l2' })}
      <div class="door">
        <p class="g-q">${nw(P.greeting.quote)}</p>
        ${P.greeting.note ? `<p class="g-n">${P.greeting.note}</p>` : ''}
      </div>
      ${deco('caf-doormat', 'door-mat', { cls: 'dr-mat' })}
    </div>
  </div>
</section>`;

const board = `<section class="blk">
  <div class="cboard">
    <div class="cb-face">
      <div class="cb-grid scroll-row" ${rowAttr(P.title)}>${P.kinds.map((k) => `<article class="cb-item">
        ${deco(kindIcon[k.key], 'chalk-' + k.key, { cls: 'cb-ic' })}
        <div class="cb-tx"><h3>${k.name}</h3>${k.tag ? `<p class="cb-tag">${k.tag}</p>` : ''}<p>${k.text}</p></div>
      </article>`).join('')}</div>
    </div>
  </div>
</section>`;

const games = `<section class="blk">
  <details class="kraft fold mbk">
    ${sum(P.games.title)}
    <div class="fold-body">
      <ul class="chips">${P.games.list.map((g) => `<li>${nw(g)}</li>`).join('')}</ul>
      ${deco('caf-coffee-bean', 'book-bean-1', { cls: 'mb-b1', rot: 20 })}${deco('caf-coffee-bean', 'book-bean-2', { cls: 'mb-b2', rot: -30 })}${deco('caf-mint-leaf', 'book-mint', { cls: 'mb-m', rot: -12 })}
    </div>
  </details>
</section>`;

export function streamSub() {
  return [
    zoneHead('stream', 'caf-cup-icon'),
    entrance,
    board,
    games,
    osusume(P.recent.title, P.recent.items, { note: true, label: P.title }),
    kraftFold(P.welcome.title, P.welcome.items),
    ctaRow(P.cta),
  ].join('\n');
}
