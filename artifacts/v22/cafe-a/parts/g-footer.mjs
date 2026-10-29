// 作品の節の末尾：戻る札（真鍮・1 つだけ。トップの黒板 #top へ）。（compactFooter = 旧・作品ページ用の小さなフッターは、統合後は使わない。フッターはトップの 1 つだけ）
import { facts } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';

export const gBackHTML = `<div class="gx-end g"><a class="gx-back" href="#top">${deco('caf-stud', 'back-stud-l', { cls: 'gx-bs l' })}<span class="t-btn">メニューに戻る</span>${deco('caf-stud', 'back-stud-r', { cls: 'gx-bs r' })}</a></div>`;

const links = [
  ['X', facts.xHandle, facts.x],
  ['YouTube', facts.youtubeName, facts.youtube],
  ['リンク集', 'lit.link', facts.links],
  ['イラスト', `${facts.illustrator} ${facts.illustratorHandle}`, facts.illustratorX],
];
const band = `<svg class="fband top" data-decor data-name="awning-band-top" aria-hidden="true" focusable="false" width="100%" height="30"><rect x="0" y="1.25" width="100%" height="27.5" fill="url(#caf-pat-awning-thin)"/><path d="M0 1.25H3000M0 28.75H3000" stroke="#5a3a2c" stroke-width="2.5"/></svg>`;

export function compactFooter() {
  return `<footer class="cf">
  ${band}
  <div class="g cf-in">
    <ul class="cf-links">${links.map(([k, v, h]) => `<li><a href="${h}" ${ext}><span class="cf-k">${k}</span><span class="cf-v">${v}</span></a></li>`).join('')}</ul>
    ${deco('caf-paw-stamp', 'paw-stamp', { cls: 'cf-paw', rot: -8 })}
  </div>
</footer>`;
}

export const gFooterCSS = String.raw`
.gx-end{padding-block:var(--sp-6) 52px;position:relative;z-index:1}
.gx-back{grid-column:5/9;position:relative;display:flex;align-items:center;justify-content:center;min-height:56px;padding:0 var(--sp-5);text-decoration:none;color:#2b1d0c;background-color:#c9a15a;background-image:linear-gradient(#e6cd8d,#c9a15a 55%,#a98238);border:2.5px solid #5a3a2c;border-radius:6px;box-shadow:0 5px 0 rgba(0,0,0,.25),inset 0 0 0 3px rgba(255,255,255,.28);transition:transform 160ms var(--ease)}
.gx-back:hover{transform:translateY(-2px)}
.gx-back:active{transform:scale(.97)}
.gx-back .t-btn{font-family:'Yomogi',var(--f-body);font-weight:400;letter-spacing:.08em}
.gx-bs{top:calc(50% - 9px);width:18px;height:18px}
.gx-bs.l{left:var(--sp-2)}.gx-bs.r{right:var(--sp-2)}

.cf{position:relative;background:var(--cocoa);color:var(--cream);padding:0}
.cf .fband{display:block;width:100%;height:30px}
.cf-in{position:relative;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--sp-3);padding-block:var(--sp-3)}
.cf-links{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:0;padding:var(--sp-1) 0;list-style:none;background:#fff6ea;color:var(--cocoa);border:2.5px dashed rgba(90,58,44,.55);border-radius:4px;box-shadow:0 5px 0 rgba(0,0,0,.22)}
.cf-links li+li{border-left:2.5px dashed rgba(90,58,44,.4)}
.cf-links a{display:flex;flex-direction:column;justify-content:center;min-height:56px;padding:var(--sp-1) var(--sp-2);text-decoration:none;color:var(--cocoa)}
.cf-k{font:700 16px/1.4 var(--f-body)}
.cf-v{font:500 16px/1.4 var(--f-body);overflow-wrap:anywhere}
.cf-links a:hover .cf-v{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2.5px;text-underline-offset:4px}
.cf .cf-paw{position:static;width:72px;height:auto}
@media (max-width:1023px){
  .cf-in{grid-template-columns:minmax(0,1fr);row-gap:var(--sp-2)}
  .cf-links{grid-template-columns:repeat(2,minmax(0,1fr))}
  .cf-links li:nth-child(odd){border-left:0}
  .cf-links li:nth-child(n+3){border-top:2.5px dashed rgba(90,58,44,.4)}
  .cf-links li:nth-child(3){border-left:0}
  .cf .cf-paw{width:48px;justify-self:center}
  .gx-back{grid-column:1/-1}
}
`;
