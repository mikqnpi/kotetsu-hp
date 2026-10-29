// 作品の切り替え：リンク（<a href="#work-<id>">）に JS を重ねる。JS がなくても :target で各作品に届く。
//   選んだ作品のカードに .is-cur、一覧の札に aria-current="true"。キーボードは Enter（リンク）と ←→（同じ扇の中で移動）。
export const showJS = String.raw`(()=>{
const book=document.querySelector('.sh-book');if(!book)return;
const spread=book.querySelector('.sh-spread'),cards=[...spread.querySelectorAll('.sh-card')],minis=[...book.querySelectorAll('.sh-mini')];
function show(id,scroll){
  const c=cards.find(x=>x.id===id);if(!c)return false;
  cards.forEach(x=>x.classList.toggle('is-cur',x===c));
  minis.forEach(m=>{if(m.dataset.work===id)m.setAttribute('aria-current','true');else m.removeAttribute('aria-current')});
  spread.classList.add('sw');
  if(window.kvTreat)window.kvTreat();
  if(scroll){const r=spread.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.45)scrollTo(0,Math.max(0,scrollY+r.top-72))}
  return true;
}
minis.forEach(m=>{
  m.addEventListener('click',e=>{e.preventDefault();if(show(m.dataset.work,true))history.replaceState(null,'','#'+m.dataset.work)});
  m.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    const row=[...m.parentElement.querySelectorAll('.sh-mini')],i=row.indexOf(m)+(e.key==='ArrowRight'?1:-1),t=row[i];
    if(t){e.preventDefault();t.focus()}
  });
});
const fromHash=()=>{const id=decodeURIComponent(location.hash.slice(1));if(id)show(id,false)};
addEventListener('hashchange',fromHash);fromHash();
})();`;
