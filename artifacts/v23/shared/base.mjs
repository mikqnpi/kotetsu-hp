// v23 のページの骨組み（A / B / C 共通）。v22 C のトップ（店先・OP・こてつについて・レシートのフッター）をそのまま使い、
//   黒板とメニューの行き先だけを、作品アーカイブの 5 カテゴリーに替える。v22 のファイルは変えない（読み込むだけ）。
//   page({ pick, archive, css, js }) → 完成した index.html の文字列
//   順：#top → #pick（本日のおすすめ）→ #archive（作品アーカイブ）→ #profile → #contact → footer
import { facts, kvScript, fontsLink } from '../../v22/shared/kit.mjs';
import { baseCSS, assets, fontQuery } from '../../v22/cafe-c/parts/shell.mjs';
import { header, footer } from '../../v22/cafe-c/parts/footer-menu.mjs';
import { hero } from '../../v22/cafe-c/parts/hero.mjs';
import { profile } from '../../v22/cafe-c/parts/sections.mjs';
import { menuJS } from '../../v22/cafe-c/parts/script.mjs';
import { protect } from '../../v22/cafe-c/parts/nw.mjs';
import { applyIntro } from '../../v22/cafe-c/parts/intro.mjs';
import { deco, ext } from '../../v22/cafe-c/parts/dom.mjs';
import { arcCSS, engineJS } from './archive-kit.mjs';

export { deco, ext, facts };

// 黒板（本日のメニュー）の 6 行。ヘッダーのメニューは、これに「本日のおすすめ」と「お仕事のご依頼」を足す
export const nav = [
  { key: 'music', label: '音楽・音声', href: '#music', icon: 'caf-chalk-note' },
  { key: 'stream', label: '配信アーカイブ', href: '#stream', icon: 'caf-chalk-controller' },
  { key: 'video', label: '動画', href: '#video', icon: 'caf-chalk-star' },
  { key: 'illust', label: 'イラスト', href: '#illust', icon: 'caf-chalk-heart' },
  { key: 'career', label: '活動・案件実績', href: '#career', icon: 'caf-chalk-book' },
  { key: 'profile', label: 'こてつについて', href: '#profile', icon: 'caf-chalk-paw' },
];
const menuNav = [{ label: '本日のおすすめ', href: '#pick' }, ...nav, { label: 'お仕事のご依頼', href: '#contact' }];

const rows = nav.map((n, i) => `<a class="row onsvg" data-entry="${n.key}" href="${n.href}" data-overlap-ok>
    ${deco(n.icon, 'chalk-' + n.key, { cls: 'ri' })}
    <span class="rt"><span class="lab" data-entry-label>${n.label}</span></span>
    ${deco('caf-chalk-underline', 'chalk-underline-' + n.key, { cls: 'ru' })}
    ${i < nav.length - 1 ? deco('caf-chalk-dots', 'chalk-dots-' + n.key, { cls: 'rd' }) : ''}
  </a>`).join('');

function heroV23() {
  const h = hero();
  const out = h.replace(/<nav class="rows">[\s\S]*?<\/nav>/, `<nav class="rows" aria-label="本日のメニュー">${rows}</nav>`);
  if (out === h) throw new Error('base.mjs: blackboard rows not found in v22 hero()');
  return out;
}

function menu(pickLabel) {
  const items = menuNav.map((n) => (n.href === '#pick' && pickLabel ? { ...n, label: pickLabel } : n)).map((n) => `<a class="m-item" href="${n.href}"><span class="mi-l">${n.label}</span></a>`).join('');
  return `<div id="menu-overlay" hidden>
  <div class="menu-backdrop" data-close-menu></div>
  <div id="menu-dialog" role="dialog" aria-modal="true" aria-label="メニュー">
    <div class="mb-head"><button class="menu-close" type="button">${deco('caf-cup-icon', 'close-cup', { cls: 'mc-cup' })}<span>閉じる</span></button></div>
    <nav>${items}</nav>
    ${deco('caf-paw', 'menu-paw', { cls: 'mb-paw', rot: 14 })}
  </div>
</div>`;
}

/** 節の見出し（v22 と同じ肉球つき）。sub は見出しの下の小さな英字 */
export const heading = (txt, { id = '', cls = '' } = {}) => `<h2 class="hd${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}>${deco('caf-paw', 'title-paw-l', { cls: 'hdp', rot: -14 })}<span class="hdt">${txt}</span>${deco('caf-paw', 'title-paw-r', { cls: 'hdp', rot: 14 })}</h2>`;

function contact() {
  return `<section id="contact">
  ${heading('お仕事のご依頼')}
  <div class="ct-row">
    <div class="ct-card">
      ${deco('caf-tag-string', 'ct-string', { cls: 'ct-str' })}
      <p class="ct-p">企業案件・コラボ・イベント出演のご依頼は、<span class="nw">XのDM</span>からお願いします。</p>
      <div class="ct-btns">
        <a class="btn-dm" href="${facts.x}" ${ext}>XのDMで連絡する</a>
        <a class="ct-link" href="#career">活動・案件実績を見る</a>
      </div>
    </div>
    <div class="bellbox">
      ${deco('caf-coaster', 'bell-coaster', { cls: 'bl-co' })}
      ${deco('caf-bell', 'service-bell', { cls: 'bl-bell', rot: -4 })}
      ${deco('caf-paw', 'paw-w', { cls: 'bl-paw', rot: 14 })}
      ${deco('caf-strawberry', 'strawberry-w', { cls: 'bl-st', rot: 10 })}
    </div>
  </div>
</section>`;
}

const contactCSS = String.raw`
#contact{position:relative;padding:96px 24px 104px;background:radial-gradient(circle,rgba(216,68,91,.1) 3px,transparent 3.5px) 0 0/34px 34px,#fbeedd}
#contact .hd{margin-bottom:40px}
.ct-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:40px;max-width:920px;margin:0 auto}
.ct-card{position:relative;flex:1 1 440px;max-width:600px;padding:48px 40px 40px;background:var(--milk);border:var(--line);border-radius:6px 6px 16px 16px;box-shadow:0 7px 0 rgba(90,58,44,.15);text-align:center}
.ct-str{left:50%;top:-20px;width:48px;height:auto;margin-left:-24px}
.ct-p{font:500 17px/1.9 var(--f-body)}
.ct-btns{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 24px;margin-top:24px}
.ct-link{display:inline-flex;align-items:center;min-height:44px;color:var(--cocoa);font:700 17px/1.4 var(--f-body);text-underline-offset:4px}
#contact .bellbox{position:relative;width:210px;height:190px}
@media (max-width:767px){#contact{padding:64px 20px 72px}.ct-card{padding:40px 20px 28px}.ct-row{gap:24px}#contact .bellbox{height:150px}}
`;

export function page({ pick, archive, css = '', js = '', pickLabel, fonts = fontQuery, title = `${facts.name}｜作品アーカイブ` }) {
  const main = `${heroV23()}
${pick}
${archive}
${profile()}
${contact()}`;
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="仔犬系VTuber こてつの、歌ってみた・シチュエーションボイス・配信アーカイブ・動画・イラスト・活動実績をジャンル別にまとめたアーカイブ。">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://i.ytimg.com">
${fontsLink(fonts)}
<style>${baseCSS}
${arcCSS}
${contactCSS}
${css}</style></head>
<body>
${assets}
${header('#top')}
<div id="page"><main>
${main}
</main>
${footer()}
</div>
${menu(pickLabel)}
<script>${kvScript}</script>
<script>${menuJS}</script>
<script>${engineJS}</script>${js ? `\n<script>${js}</script>` : ''}
</body></html>`;
  const out = applyIntro(protect(html));
  assertAnchors(out);
  return out;
}

/** id の重複と、行き先のないページ内リンク（#…）を止める */
function assertAnchors(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) throw new Error('duplicate ids: ' + [...new Set(dup)].join(', '));
  const set = new Set(ids);
  const miss = [...body.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((h) => !set.has(h) && !h.startsWith('caf-') && !h.startsWith('awn') && !h.startsWith('rail'));
  if (miss.length) throw new Error('anchors without target: ' + [...new Set(miss)].join(', '));
}

export function write(dir, html) {
  return import('node:fs').then((fs) => import('node:path').then((path) => {
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    console.log('WROTE', path.join(dir, 'index.html'), Buffer.byteLength(html), 'bytes');
  }));
}
