// 黒板のタブ（B）：歌／ボイス／朗読・ボイスドラマ を 1 か所にまとめて切り替える。
//   選ぶと、そのパネル（#song #voice #drama）だけが出る。選択中は太い実線の枠 + 太い下線（色だけに頼らない）、ほかは点線の枠。aria-selected、矢印キーで移動・Enter／Space で選ぶ。
//   URL の #song #voice #drama と同期（直接のURL・戻る／進む・トップやメニューからの導線）。切り替えるときは再生中の動画を止める（'yt-stop'）。
//   すでに同じ #hash のときは hashchange が起きないので、同じ #hash へのリンクの click で board の位置（reveal）だけ直す。
//   JS なし：タブは出ず、3 つのパネルが縦に並ぶ（各パネルの頭にチョークのラベル、枠全体が YouTube へのリンク）。
export const cssShowTabs = String.raw`
.sh-tabs{display:none}
.js .sh-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s2);max-width:760px;margin:0 0 var(--s4)}
.sh-tab{display:flex;align-items:center;justify-content:center;gap:var(--s1);min-height:56px;padding:var(--s1) var(--s2);background:none;color:var(--chalk-white);border:2px dashed rgba(244,241,234,.6);border-radius:10px;
  font:400 var(--t-tab)/1.3 var(--f-chalk);letter-spacing:.06em;cursor:pointer;text-align:center;transition:background-color 160ms var(--ease)}
.sh-tab .tx{word-break:auto-phrase;text-wrap:balance;overflow-wrap:anywhere;line-break:strict;text-decoration:none;text-underline-offset:8px;text-decoration-thickness:3px;text-decoration-color:#e8788a}
.sh-tab:hover{background:rgba(244,241,234,.08)}
.sh-tab[aria-selected="true"]{border:3px solid var(--chalk-white);background:rgba(244,241,234,.14)}
.sh-tab[aria-selected="true"] .tx{text-decoration-line:underline}
.sh-tab:focus-visible{outline:3px solid var(--chalk-white);outline-offset:4px}
.sh-tab .sh-ti{position:static;width:32px;height:32px;flex:none}
.js .sh-panel:not(.is-on){display:none}
.js .sh-label{display:none}
.sh-panel:focus{outline:none}
:root:not(.js) .sh-panel+.sh-panel{margin-top:var(--s5);padding-top:var(--s4);border-top:2px dashed rgba(244,241,234,.5)}
@media (max-width:767px){
  .js .sh-tabs{grid-template-columns:minmax(0,.7fr) minmax(0,1fr) minmax(0,1.7fr);gap:var(--s1)}
  .sh-tab{padding-inline:var(--s1)}
  .sh-tab .sh-ti{display:none}
}
`;

export const tabJS = String.raw`(()=>{
const board=document.getElementById('menu-board');if(!board)return;
const tabs=[...board.querySelectorAll('[role="tab"]')],keys=tabs.map(t=>t.dataset.tab),panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
panels.forEach((p,i)=>{p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',tabs[i].id)});
const fromHash=()=>{const k=decodeURIComponent(location.hash.slice(1));return keys.includes(k)?k:''};
function select(k){
  const was=panels.findIndex(p=>p.classList.contains('is-on'));
  tabs.forEach((t,i)=>{const on=keys[i]===k;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;panels[i].classList.toggle('is-on',on)});
  if(was>=0&&keys[was]!==k)document.dispatchEvent(new Event('yt-stop'));
}
function reveal(){const r=board.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)board.scrollIntoView()}
tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>{const k=keys[i];if(!panels[i].classList.contains('is-on'))select(k);if(fromHash()!==k)history.pushState(null,'','#'+k)});
  t.addEventListener('keydown',e=>{
    const j={ArrowRight:(i+1)%keys.length,ArrowLeft:(i+keys.length-1)%keys.length,Home:0,End:keys.length-1}[e.key];
    if(j===undefined)return;e.preventDefault();tabs[j].focus();
  });
});
addEventListener('hashchange',()=>{const k=fromHash();if(k){select(k);reveal()}else if(!location.hash)select(keys[0])});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented||a.pathname!==location.pathname)return;const k=decodeURIComponent(a.hash.slice(1));if(k&&k===fromHash()&&keys.includes(k))requestAnimationFrame(reveal)});
const k0=fromHash();
if(k0){select(k0);addEventListener('load',()=>requestAnimationFrame(reveal))}
})();`;
