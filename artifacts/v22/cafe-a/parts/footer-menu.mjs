// ヘッダー・フッター（レシート）・メニュー
import { facts, entries, sampleNote } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';
import { NAV } from './nav.mjs';

/** logoHref: ページ先頭 '#top' */
export function header(logoHref = '#top') {
  return `<header id="site-header">
  <a class="logo" href="${logoHref}">${deco('caf-paw', 'logo-paw', { cls: 'lg-paw', rot: -10 })}<span>${facts.name}</span></a>
  <button id="menu-trigger" class="menu-trigger js-only" type="button" aria-expanded="false" aria-controls="menu-dialog">${deco('caf-cup-icon', 'cup-icon', { cls: 'mt-cup' })}<span>メニュー</span></button>
</header>`;
}

const band = (name, cls) => `<svg class="fband ${cls}" data-decor data-name="${name}" aria-hidden="true" focusable="false" width="100%" height="30"><rect x="0" y="1.25" width="100%" height="27.5" fill="url(#caf-pat-awning-thin)"/><path d="M0 1.25H3000M0 28.75H3000" stroke="#5a3a2c" stroke-width="2.5"/></svg>`;

const links = [
  ['X', facts.xHandle, facts.x],
  ['YouTube', facts.youtubeName, facts.youtube],
  ['リンク集', 'lit.link', facts.links],
  ['イラスト', `${facts.illustrator} ${facts.illustratorHandle}`, facts.illustratorX],
];

export function footer() {
  return `<footer>
  ${band('awning-band-top', 'top')}
  <div class="ft-in">
    ${deco('caf-bone', 'ft-bone', { cls: 'fp fp1', rot: -14 })}
    ${deco('caf-paw', 'ft-paw', { cls: 'fp fp2', rot: 12 })}
    ${deco('caf-coffee-bean', 'ft-bean-1', { cls: 'fp fp3', rot: 28 })}
    ${deco('caf-strawberry', 'ft-strawberry', { cls: 'fp fp4', rot: 10 })}
    ${deco('caf-coffee-bean', 'ft-bean-2', { cls: 'fp fp5', rot: -24 })}
    <div class="receipt">
      ${deco('caf-receipt', 'receipt', { cls: 'rc-bg', none: true })}
      <div class="rc-in onsvg" data-overlap-ok>
        <ul class="rc-links">${links.map(([k, v, h]) => `<li><a href="${h}" ${ext}><span class="rk">${k}</span><span class="rv">${v}</span></a></li>`).join('')}</ul>
        <div class="rc-stamp">${deco('caf-paw-stamp', 'paw-stamp', { cls: 'rc-paw', rot: -8 })}</div>
      </div>
    </div>
  </div>
  ${band('awning-band-bottom', 'bot')}
${sampleNote ? `  <p class="note" data-allow-small>${sampleNote}</p>\n` : ''}</footer>`;
}

/** current: 下層ページのキー（'song' など）。トップは未指定で、トップ内の場所は #hash、別ページは *.html */
export function menu(current = '') {
  const items = NAV.map((e) => {
    const href = current ? e.page : e.top;
    const here = current && e.key === current ? ' aria-current="page"' : '';
    return `<a class="m-item" href="${href}"${here}><span class="mi-l">${e.label}</span></a>`;
  }).join('');
  return `<div id="menu-overlay" hidden>
  <div class="menu-backdrop" data-close-menu></div>
  <div id="menu-dialog" role="dialog" aria-modal="true" aria-label="メニュー">
    <div class="mb-head"><button class="menu-close" type="button">${deco('caf-cup-icon', 'close-cup', { cls: 'mc-cup' })}<span>閉じる</span></button></div>
    <nav>${items}</nav>
    ${deco('caf-paw', 'menu-paw', { cls: 'mb-paw', rot: 14 })}
  </div>
</div>`;
}
