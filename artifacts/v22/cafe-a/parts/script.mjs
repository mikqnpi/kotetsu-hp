// ページの JS：メニュー（開閉・inert・フォーカスの閉じ込め・Esc・背景・リンク）
export const menuJS = String.raw`(()=>{
const trigger=document.getElementById('menu-trigger'),overlay=document.getElementById('menu-overlay'),dialog=document.getElementById('menu-dialog'),page=document.getElementById('page'),header=document.getElementById('site-header');
if(!trigger||!overlay||!dialog)return;
let saved='';
const focusables=()=>[...dialog.querySelectorAll('button,a[href]')].filter(n=>!n.hidden);
function open(){if(!overlay.hidden)return;saved=document.body.style.overflow;overlay.hidden=false;page.inert=true;header.inert=true;document.body.style.overflow='hidden';trigger.setAttribute('aria-expanded','true');const first=dialog.querySelector('nav a')||focusables()[0];if(first)first.focus({preventScroll:true});}
function close(restore=true){if(overlay.hidden)return;overlay.hidden=true;page.inert=false;header.inert=false;document.body.style.overflow=saved;trigger.setAttribute('aria-expanded','false');if(restore)trigger.focus({preventScroll:true});}
trigger.addEventListener('click',open);
overlay.querySelectorAll('[data-close-menu]').forEach(e=>e.addEventListener('click',()=>close()));
dialog.querySelector('.menu-close').addEventListener('click',()=>close());
dialog.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{close(false);const id=a.hash&&a.hash.slice(1);if(id)requestAnimationFrame(()=>{const t=document.getElementById(id);if(t)t.focus({preventScroll:true})});}));
document.addEventListener('keydown',e=>{if(overlay.hidden)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){const n=focusables();if(!n.length)return;const f=n[0],l=n[n.length-1];
   if(!dialog.contains(document.activeElement)){e.preventDefault();f.focus();return}
   if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}});
})();`;
