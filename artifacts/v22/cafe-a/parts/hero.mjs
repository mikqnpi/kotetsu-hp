// 主役：店先（日よけ・吊り看板・窓・黒板・足元）
import { facts, entries, crops, kvSlot } from '../../shared/kit.mjs';
import { deco, plainUse, ext } from './dom.mjs';
import { NAV } from './nav.mjs';

const awning = `
<svg class="rail" data-decor data-name="awning-rail" aria-hidden="true" focusable="false" width="100%" height="18"><defs><pattern id="rail-tile" width="96" height="18" patternUnits="userSpaceOnUse"><use href="#caf-awning-rail" width="96" height="18"/></pattern></defs><rect width="100%" height="18" fill="url(#rail-tile)"/></svg>
<svg class="awning" data-decor data-name="awning" aria-hidden="true" focusable="false" width="100%" height="78"><defs><pattern id="awn-tile" width="96" height="76" patternUnits="userSpaceOnUse"><use href="#caf-awning-unit" width="96" height="76"/></pattern></defs><rect y="1" width="100%" height="76" fill="url(#awn-tile)"/></svg>`;

const windowBlock = `
<div class="win">
  ${deco('caf-window', 'shop-window', { cls: 'win-bg' })}
  ${deco('caf-shelf', 'shelf', { cls: 'wp', style: '--x:58;--y:128;--w:220' })}
  ${deco('caf-lamp', 'pendant-lamp-1', { cls: 'wp lamp', style: '--x:292;--y:56;--w:46' })}
  ${deco('caf-lamp', 'pendant-lamp-2', { cls: 'wp lamp', style: '--x:498;--y:56;--w:46' })}
  <div class="wp fig" style="--x:296;--y:100;--w:238;--h:336">${kvSlot({ mode: 'sticker', crop: crops.waist, opts: { border: 9 }, cls: 'fig-slot', label: 'こてつ' })}</div>
  <p class="greet onsvg" data-overlap-ok>${facts.greeting}</p>
</div>
<div class="pots">${deco('caf-flowerpots', 'flower-planter', { cls: 'flow' })}${deco('caf-plant', 'house-plant', { cls: 'pl-plant' })}</div>`;

const sign = `<div class="sign" data-sway>${deco('caf-hanging-sign', 'hanging-sign', { cls: 'sign-art' })}${deco('caf-paw', 'sign-paw-1', { cls: 'sp-only s1', rot: -16 })}${deco('caf-bone', 'sign-bone', { cls: 'sp-only s2', rot: 12 })}${deco('caf-paw', 'sign-paw-2', { cls: 'sp-only s3', rot: 14 })}</div>`;

const catchBlock = `<p class="catch"><span class="nw">${facts.catch}</span><br><span class="catch2">おはようからおやすみまで<span class="nw">寄り添う</span><span class="nw">子犬系VTuber</span></span></p>`;

const cta = `<a class="ribbon onsvg" href="${facts.x}" ${ext}>${deco('caf-ribbon-button', 'ribbon-button', { cls: 'rb-bg' })}<span data-overlap-ok>Xでフォローする</span></a>`;

const props = `<div class="props">
  ${deco('caf-bone', 'bone', { cls: 'pr', style: 'left:2%;top:34px;width:84px', rot: -10 })}
  ${deco('caf-paw', 'paw-print-1', { cls: 'pr', style: 'left:38%;top:8px;width:42px', rot: 14 })}
  ${deco('caf-paw', 'paw-print-2', { cls: 'pr', style: 'left:56%;top:56px;width:28px', rot: -12 })}
  ${deco('caf-strawberry', 'strawberry', { cls: 'pr', style: 'left:76%;top:20px;width:44px', rot: 8 })}
  ${deco('caf-coffee-bean', 'coffee-bean-1', { cls: 'pr', style: 'left:22%;top:66px;width:28px', rot: 24 })}
  ${deco('caf-coffee-bean', 'coffee-bean-2', { cls: 'pr', style: 'left:70%;top:70px;width:22px', rot: -30 })}
</div>`;

const h1Block = `<div class="h1wrap">${deco('caf-circle-scribble', 'strawberry-circle', { cls: 'scrib' })}<h1 data-overlap-ok>${facts.name}</h1></div>`;

// 黒板の6行（nav.mjs）：すべてトップ内のアンカーへ（歌・ボイス・朗読・ボイスドラマは作品の節 #song #voice #drama）
const rowHtml = NAV.map((r, i) => {
  const label = r.key === 'drama' ? '朗読・<span class="nw">ボイスドラマ</span>' : r.label;
  return `<a class="row onsvg" data-entry="${r.key}" href="${r.top}" data-overlap-ok>
    ${deco(r.icon, 'chalk-' + r.key, { cls: 'ri' })}
    <span class="rt"><span class="lab" data-entry-label>${label}</span></span>
    ${deco('caf-chalk-underline', 'chalk-underline-' + r.key, { cls: 'ru' })}
    ${i < NAV.length - 1 ? deco('caf-chalk-dots', 'chalk-dots-' + r.key, { cls: 'rd' }) : ''}
  </a>`;
}).join('');

const board = `<div class="board">
  ${deco('caf-chalkboard', 'chalkboard', { cls: 'bd-bg' })}
  <div class="face onsvg" data-overlap-ok><nav class="rows">${rowHtml}</nav></div>
</div>`;

const steam = `<svg class="d steam" viewBox="0 0 40 80" data-decor data-name="steam" aria-hidden="true" focusable="false"><g fill="none" stroke="#5a3a2c" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".6"><path pathLength="1" d="M12 78C0 66 24 54 12 42C0 30 22 18 12 4"/><path pathLength="1" d="M30 74C20 64 40 54 30 44C20 34 38 24 30 12" style="animation-delay:.7s"/></g></svg>`;

const table = `<div class="tbl" data-decor data-name="cafe-table" aria-hidden="true">
  <i class="tbl-top"></i>
  ${deco('caf-cookie-jar', 'cookie-jar', { cls: 'tp', style: '--x:8;--y:60;--w:100' })}
  ${deco('caf-latte-cup', 'latte-cup', { cls: 'tp', style: '--x:118;--y:113;--w:160' })}
  ${steam.replace('class="d steam"', 'class="d steam tp" style="--x:164;--y:26;--w:44"').replace(' data-decor data-name="steam"', '')}
  ${deco('caf-donut', 'donut', { cls: 'tp', style: '--x:290;--y:130;--w:96', rot: -4 })}
  ${deco('caf-strawberry-cake', 'strawberry-cake', { cls: 'tp', style: '--x:394;--y:120;--w:108', rot: 3 })}
  ${deco('caf-bone-cookie', 'bone-cookie', { cls: 'tp', style: '--x:486;--y:166;--w:92', rot: 12 })}
</div>`;

const floor = `<div class="floor">
  <svg class="floor-bg" data-decor="bg" aria-hidden="true" focusable="false" width="100%" height="100%"><rect width="100%" height="100%" fill="url(#caf-pat-checker)"/></svg>
  <svg class="garland" data-decor data-name="bulb-garland" viewBox="0 0 1920 54" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><use href="#caf-bulb-garland" x="0" y="0" width="640" height="54"/><use href="#caf-bulb-garland" x="640" y="0" width="640" height="54"/><use href="#caf-bulb-garland" x="1280" y="0" width="640" height="54"/></svg>
  <div class="floor-in">
    ${deco('caf-doormat', 'paw-doormat', { cls: 'fl f-mat' })}
    ${deco('caf-water-bowl', 'water-bowl', { cls: 'fl f-bowl' })}
  </div>
</div>`;

export function hero() {
  return `<section id="top">
${awning}
<div class="stage">
  <div class="colL">${windowBlock}</div>
  <div class="colM">${sign}${catchBlock}${cta}${props}<div class="nook">${table}${deco('caf-chair', 'cafe-chair', { cls: 'nk-chair' })}</div></div>
  <div class="colR">${h1Block}${board}</div>
</div>
${floor}
</section>`;
}
