// B showcase page JS (progressive): the counter's links swap the cinema piece. Without JS the same links work via :target.
export const barJS = String.raw`(()=>{
const bar=document.querySelector('.bar');if(!bar)return;
const stage=bar.querySelector('.reel'),pieces=[...bar.querySelectorAll('.piece')],picks=[...bar.querySelectorAll('.pick')];
if(!pieces.length)return;
function show(id,scroll){
  const p=pieces.find(x=>x.id===id)||pieces[0];
  pieces.forEach(x=>x.classList.toggle('on',x===p));
  picks.forEach(a=>{if(a.hash==='#'+p.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  bar.dataset.mood=p.dataset.mood;
  if(window.kvTreat)requestAnimationFrame(()=>window.kvTreat());
  if(scroll){const r=stage.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.45)stage.scrollIntoView({block:'start'})}
}
bar.dataset.ready='1';
show(location.hash.slice(1),false);
picks.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const id=a.hash.slice(1);show(id,true);try{history.replaceState(null,'','#'+id)}catch(_){}}));
bar.querySelector('.counter').addEventListener('keydown',e=>{
  const i=picks.indexOf(document.activeElement);if(i<0)return;
  let j=-1;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%picks.length;
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+picks.length)%picks.length;
  else if(e.key==='Home')j=0;else if(e.key==='End')j=picks.length-1;
  if(j>=0){e.preventDefault();picks[j].focus()}
});
addEventListener('hashchange',()=>{if(location.hash.startsWith('#work-'))show(location.hash.slice(1),true)});
})();`;
