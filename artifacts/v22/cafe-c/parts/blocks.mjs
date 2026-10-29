// 1ページ LP の共通部品（HTML を返す関数）。各 section 固有の部品は page-<key>.mjs に置く（中身は section の中へ差し込む）。
import { facts, entries } from '../../shared/kit.mjs';
import { pages, videoNote } from '../../shared/content.mjs';
import { deco, ext } from './dom.mjs';

export const nw = (s) => `<span class="nw">${s}</span>`;
/** 1ブロックの見出し（TOP と同じ肉球つき） */
export const hd = (txt, cls = '') => !txt ? '' : `<h2 class="hd ${cls}">${deco('caf-paw', 'title-paw-l', { cls: 'hdp', rot: -14 })}<span class="hdt">${txt}</span>${deco('caf-paw', 'title-paw-r', { cls: 'hdp', rot: 14 })}</h2>`;

/**
 * #activity の中の小区画（#stream / #song / #voice）の頭：日よけの帯＋木の看板（h3）＋lead。
 */
const NOWRAP = { stream: ['犬小屋ゲーム部屋'], song: ['こてうた', 'ショート', 'アニソン'], voice: ['シチュエーションボイス', '寄り添う'] };
export function zoneHead(key, icon = 'caf-cup-icon', { tag = false } = {}) {
  const p = pages[key];
  const e = entries.find((x) => x.key === key);
  const line = (NOWRAP[key] || []).reduce((t, w) => t.split(w).join(`<span class="nw">${w}</span>`), e.line);
  const corner = (n, pos, rot) => deco('caf-corner-kraft', `kraft-corner-${key}-${n}`, { cls: 'cor', style: pos, rot });
  return `<div class="sub-top zone-head">
  <svg class="sub-band" data-decor data-name="sub-awning-band-${key}" aria-hidden="true" focusable="false" width="100%" height="30"><rect x="0" y="1.25" width="100%" height="27.5" fill="url(#caf-pat-awning-thin)"/><path d="M0 28.75H3000" stroke="#5a3a2c" stroke-width="2.5"/></svg>
  <div class="book">
    ${deco('caf-menu-book', `menu-book-${key}`, { cls: 'book-bg', none: true })}
    ${corner(1, 'left:6px;top:6px', 0)}${corner(2, 'right:6px;top:6px', 90)}${corner(3, 'right:6px;bottom:6px', 180)}${corner(4, 'left:6px;bottom:6px', 270)}
    <article class="dish zh" data-dish="${e.hash}" data-overlap-ok>
      <div class="pg-sign">${deco(icon, 'sign-icon-' + key, { cls: 'sg-i' })}<h3>${p.title}</h3>${deco(icon, 'sign-icon-r-' + key, { cls: 'sg-i' })}</div>
      ${line || tag ? `<div class="zh-tx">${line ? `<p class="dd">${line}</p>` : ''}${tag ? `<p class="dt">${e.tag}</p>` : ''}</div>` : ''}
    </article>
  </div>
</div>`;
}

/** 横に流す列（SP）。キーボードで操作できるよう tabindex=0 と aria-label を付ける */
export const rowAttr = (label) => `tabindex="0" role="group"${label ? ` aria-label="${label}"` : ''}`;

/** 折りたたみの箱。見出しが空なら、折りたたまずに中身をそのまま見せる（空の開閉ボタンを出さない） */
export const foldBox = (title, cls, inner, { tag = 'h4', head = '' } = {}) => title
  ? `<details class="${cls}">${head}${sum(title, tag)}<div class="fold-body">${inner}</div></details>`
  : `<div class="${cls} static">${head}<div class="fold-body">${inner}</div></div>`;

/** 折りたたみの見出し行（summary）。タイトルは閉じていても見える。 */
export const sum = (title, tag = 'h4') => `<summary class="fold-sum"><${tag} class="fs-t">${title}</${tag}><span class="fs-btn" aria-hidden="true"></span></summary>`;

/** 折りたたみ：クラフト紙のカード（おねがい書き）。items は文字列の配列。 */
export function kraftFold(title, items) {
  return `<section class="blk"><details class="kraft fold has-ring">
    ${deco('caf-washi-tape', 'washi-tape', { cls: 'tape', rot: -8 })}
    ${sum(title)}
    <div class="fold-body">
      <ul class="pawlist">${items.map((t) => `<li>${t}</li>`).join('')}</ul>
      ${deco('caf-cup-ring', 'cup-ring', { cls: 'ring', rot: 12 })}
    </div>
  </details></section>`;
}

/** おねがい書き（クラフト紙のカード、折りたたまない）。 */
export function kraftList(title, items) {
  return `<section class="blk"><div class="kraft has-ring">
    ${deco('caf-washi-tape', 'washi-tape', { cls: 'tape', rot: -8 })}
    ${deco('caf-cup-ring', 'cup-ring', { cls: 'ring', rot: 12 })}
    ${title ? `<h4>${title}</h4>` : ''}
    <ul class="pawlist">${items.map((t) => `<li>${t}</li>`).join('')}</ul>
  </div></section>`;
}

const thumbs = ['caf-strawberry-cake', 'caf-donut', 'caf-bone-cookie', 'caf-latte-cup'];
/** おすすめ札（動画の枠）。items = [{title, href, kind}]。videoNote は note=true の呼び出しで1回だけ */
export function osusume(title, items, { note = false, thumbOffset = 0, moreTitle = 'ほかの動画', label = '' } = {}) {
  const card = (v, i) => `<a class="osu" href="${v.href}" ${ext}>
      ${deco('caf-tag-string', 'tag-string-' + (i + 1), { cls: 'str' })}
      <div class="vf">${deco(thumbs[(i + thumbOffset) % thumbs.length], 'video-frame-art-' + (i + 1), { rot: i % 2 ? 4 : -4 })}<i></i></div>
      <span class="tt">${v.title}</span>
    </a>`;
  const rest = items.slice(1);
  // 1本目だけ見せ、2本目以降は <details> に畳む（閉じていても見出しは見える）
  const more = rest.length ? `<details class="kraft fold more">
    ${sum(moreTitle)}
    <div class="fold-body"><div class="osu-grid scroll-row" ${rowAttr(label)}>${rest.map((v, i) => card(v, i + 1)).join('')}</div></div>
  </details>` : '';
  return `<section class="blk">
  ${hd(title)}
  <div class="osu-grid one">${card(items[0], 0)}</div>
  ${more}
  ${note && videoNote ? `<p class="vnote">${videoNote}</p>` : ''}
</section>`;
}

/** section の終わりの行動ボタン（TOP のご予約ボタンと同じ） */
export function ctaRow(cta, props = true) {
  return `<div class="cta-row">
  <a class="btn-dm" href="${cta.href}" ${ext}>${cta.label}</a>
  ${props ? `<div class="cta-props">${deco('caf-paw', 'cta-paw', { cls: 'cp1', rot: -12 })}${deco('caf-bell', 'cta-bell', { cls: 'cp2', rot: -4 })}${deco('caf-strawberry', 'cta-strawberry', { cls: 'cp3', rot: 8 })}${deco('caf-bone', 'cta-bone', { cls: 'cp4', rot: -10 })}</div>` : ''}
</div>`;
}
export { facts };
