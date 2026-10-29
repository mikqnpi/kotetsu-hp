// Compact footer of the showcase pages (≤200px): awning stripe on top, one receipt strip (X / YouTube / links / illustrator) and one paw stamp.
import { facts } from '../../shared/kit.mjs';
import { deco, ext } from './dom.mjs';

const links = [
  ['X', facts.xHandle, facts.x],
  ['YouTube', facts.youtubeName, facts.youtube],
  ['リンク集', 'lit.link', facts.links],
  ['イラスト', `${facts.illustrator} ${facts.illustratorHandle}`, facts.illustratorX],
];

export function showFooter() {
  return `<footer class="sfoot">
  <div class="sf-awn" aria-hidden="true"></div>
  <div class="g sf-in">
    <div class="sf-receipt">
      <ul class="sf-links">${links.map(([k, v, h]) => `<li><a href="${h}" ${ext}><span class="rk">${k}</span><span class="rv">${v}</span></a></li>`).join('')}</ul>
      <div class="sf-stamp">${deco('caf-paw-stamp', 'paw-stamp', { cls: 'sf-paw', rot: -8 })}</div>
    </div>
  </div>
</footer>`;
}

export const cssShowFooter = String.raw`
footer.sfoot{position:relative;background:var(--cocoa);color:var(--cream);padding:0}
.sf-awn{height:24px;background:repeating-linear-gradient(90deg,#d8445b 0 40px,#fff6ea 40px 80px);border-bottom:2.5px solid #2e1c16;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.sf-in{padding-block:var(--s3)}
.sf-receipt{grid-column:1/-1;display:flex;align-items:center;gap:var(--s3);padding:var(--s1) var(--s3);background:var(--cream);color:var(--cocoa);border-radius:4px;
  box-shadow:0 6px 0 rgba(0,0,0,.22);background-image:linear-gradient(90deg,transparent,transparent)}
.sf-links{flex:1;min-width:0;list-style:none;margin:0;padding:0;display:flex;align-items:center;justify-content:space-between;gap:var(--s2);
  border-top:2px dashed rgba(90,58,44,.5);border-bottom:2px dashed rgba(90,58,44,.5)}
.sf-links a{display:flex;align-items:center;gap:var(--s1);min-height:48px;padding:0 var(--s1);text-decoration:none;color:var(--cocoa);font:500 17px/1.4 var(--f-body)}
.sf-links a:hover .rv{text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2.5px;text-underline-offset:4px}
.sf-links .rk{font-weight:700}
.sf-stamp{flex:none}
.sf-paw{position:static;width:48px;height:auto}
@media (max-width:1023px){.sf-links{flex-wrap:wrap;justify-content:flex-start}}
@media (max-width:767px){
  .sf-receipt{flex-wrap:wrap;justify-content:center;padding:var(--s2)}
  .sf-links{width:100%;flex:none;display:grid;grid-template-columns:1fr 1fr;gap:0 var(--s2)}
  .sf-links a{flex-direction:column;align-items:flex-start;justify-content:center;gap:0;min-height:56px;font-size:16px;padding:0}
  .sf-paw{width:40px}
}
`;
