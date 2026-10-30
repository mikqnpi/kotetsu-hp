// sx-js: 窓の 3 枚のカード（.cw-track の #song #voice #drama）の動き。JS がなくても横スクロール（スナップ）と番号アンカーは動く。ここは上乗せだけ。
//   中央のカードに .is-cur、それ以外の中身は inert（Tab も押下も届かない）。番号に aria-current、矢印は端で aria-disabled。
//   動かし方：前後の矢印・番号・← → キー・スワイプ（スクロールが止まった位置で決める）・隣のカードの端を押す。すべて 1 枚ずつ。隣の端を押したときは移るだけで、再生も外部リンクも起こさない（capture で止める）。
//   カードが変わるたびに document へ 'yt-stop'（shared/player.mjs）を送り、再生中の 1 本を絵に戻す。
//   URL：矢印・番号・キー・スワイプで別のカードに移ると #<key> を履歴に積む（戻る・進むで前のカードへ）。#song などの直接 URL・メニュー・トップのリンクは、読み込み時と hashchange で合わせる。
//   reduced-motion：スクロールを滑らせない。
export const sxJS = String.raw`(()=>{
const root=document.querySelector('[data-cw]');if(!root)return;
const track=root.querySelector('.cw-track'),cards=[...track.children].filter(k=>k.classList.contains('ws'));
const nums=[...root.querySelectorAll('.cw-num')],btns=[...root.querySelectorAll('.cw-btn')],live=root.querySelector('[data-cw-live]');
if(!cards.length)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let cur=-1,lock=false,tries=0,timer=0,committed='';
const idAt=i=>cards[i].id;
const leftOf=i=>cards[i].offsetLeft-(track.clientWidth-cards[i].offsetWidth)/2;
const nearest=()=>{const c=track.scrollLeft+track.clientWidth/2;let b=0,d=Infinity;cards.forEach((k,i)=>{const x=Math.abs(k.offsetLeft+k.offsetWidth/2-c);if(x<d){d=x;b=i}});return b};
const fromHash=()=>cards.findIndex(k=>k.id===decodeURIComponent(location.hash.slice(1)));
function setCur(i){
  if(i===cur)return;
  const first=cur<0;cur=i;
  const a=document.activeElement;
  if(!first)document.dispatchEvent(new Event('yt-stop'));
  cards.forEach((k,j)=>{k.classList.toggle('is-cur',j===i);const x=k.querySelector('.cw-in');if(x)x.inert=j!==i});
  if(a&&a!==track&&track.contains(a)&&!cards[i].contains(a))track.focus({preventScroll:true});
  nums.forEach((n,j)=>{if(j===i)n.setAttribute('aria-current','true');else n.removeAttribute('aria-current')});
  btns.forEach(b=>b.setAttribute('aria-disabled',String((+b.dataset.dir<0&&i===0)||(+b.dataset.dir>0&&i===cards.length-1))));
  if(live)live.textContent=(i+1)+' / '+cards.length+' '+(nums[i]?nums[i].textContent.replace(/^\s*\d+\s*/,''):'');
}
const arm=()=>{clearTimeout(timer);timer=setTimeout(settle,140)};
function push(i){const id=idAt(i);if(id===committed)return;committed=id;if(decodeURIComponent(location.hash.slice(1))!==id)history.pushState(null,'','#'+id)}
// スクロールが止まった位置で決める。滑らせている途中（まだ動き出す前を含む）は目的のカードを保つ。つかんだら（touch / wheel）手動に戻す
function settle(){
  if(lock&&++tries<20&&Math.abs(track.scrollLeft-leftOf(cur))>2){arm();return}
  lock=false;const n=nearest();setCur(n);push(n);
}
const free=()=>{lock=false};
['touchstart','wheel'].forEach(t=>track.addEventListener(t,free,{passive:true}));
function goTo(i,pushIt){
  i=Math.max(0,Math.min(cards.length-1,i));
  lock=true;tries=0;setCur(i);
  track.scrollTo({left:leftOf(i),behavior:reduce.matches?'auto':'smooth'});
  if(pushIt)push(i);else committed=idAt(i);
  arm();
}
track.addEventListener('scroll',()=>{if(!lock)setCur(nearest());arm()},{passive:true});
nums.forEach((n,i)=>n.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();goTo(i,true)}));
btns.forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-disabled')!=='true')goTo(cur+(+b.dataset.dir),true)}));
track.addEventListener('click',e=>{const k=e.target.closest&&e.target.closest('.ws'),i=cards.indexOf(k);if(i<0||i===cur)return;e.preventDefault();e.stopPropagation();goTo(i,true)},true);
root.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft')goTo(cur-1,true);else if(e.key==='ArrowRight')goTo(cur+1,true);else return;
  e.preventDefault();
});
addEventListener('hashchange',()=>{const i=fromHash();if(i>=0)goTo(i,false);else if(!location.hash)goTo(0,false)});
addEventListener('resize',()=>{track.scrollTo({left:leftOf(cur),behavior:'auto'})});
const i0=Math.max(0,fromHash());committed=idAt(i0);setCur(i0);track.scrollLeft=leftOf(i0);
})();`;
