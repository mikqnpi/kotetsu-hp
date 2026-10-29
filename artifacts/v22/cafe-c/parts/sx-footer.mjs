// sx-footer: 作品ページのフッター（1-7）。高さ 200px 以下（1440 で 260 以下、390 で 320 以下）の帯。
//   ココアの地、上端に日よけのストライプ、横長のレシート1行（X・YouTube・リンク集・イラスト）、肉球のスタンプ1つ。
import { facts } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';

const links = [
  ['X', facts.xHandle, facts.x],
  ['YouTube', facts.youtubeName, facts.youtube],
  ['リンク集', 'lit.link', facts.links],
  ['イラスト', `${facts.illustrator} ${facts.illustratorHandle}`, facts.illustratorX],
];

export function sxFooter() {
  return `<footer class="sf">
  <div class="sf-awn" aria-hidden="true"></div>
  <div class="sf-in g">
    <ul class="sf-rc gc" style="--c:1/11;--m:1/-1" data-overlap-ok>${links.map(([k, v, h]) => `<li><a href="${h}" ${ext}><span class="rk">${k}</span><span class="rv">${v}</span></a></li>`).join('')}</ul>
    <div class="sf-st gc" style="--c:11/-1;--m:1/-1">${deco('caf-paw-stamp', 'sf-paw-stamp', { cls: 'sf-paw', rot: -8 })}</div>
  </div>
</footer>`;
}

export const sxFooterCSS = String.raw`
footer.sf{padding:0;background:var(--cocoa);color:var(--cream)}
.sf-awn{height:16px;background:repeating-linear-gradient(90deg,#d8445b 0 32px,#fff6ea 32px 64px);box-shadow:0 3px 0 rgba(0,0,0,.22)}
.sf-in{align-items:center;padding-block:var(--s3);row-gap:var(--s2)}
.sf-rc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--cream);color:var(--cocoa);border-block:3px dashed rgba(90,58,44,.55);padding:var(--s1) var(--s2)}
.sf-rc a{display:flex;flex-direction:column;justify-content:center;min-height:56px;padding:4px var(--s1);text-decoration:none;color:var(--cocoa);font:500 16px/1.4 var(--f-body);overflow-wrap:anywhere}
.sf-rc .rk{font:400 16px/1.4 var(--f-chalk);color:#a8323f;letter-spacing:.06em}
.sf-rc .rv{font-weight:700}
.sf-rc a:hover .rv{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2.5px;text-underline-offset:4px}
.sf-st{display:flex;justify-content:flex-end}
.sf-paw{position:static;width:72px;height:72px}
@media (max-width:640px){
  .sf-in{padding-block:var(--s2);row-gap:var(--s1)}
  .sf-rc{grid-template-columns:repeat(2,minmax(0,1fr));padding:4px var(--s1)}
  .sf-rc a{min-height:48px;padding-block:0}
  .sf-st{justify-content:center}
  .sf-paw{width:56px;height:56px}
}
`;
