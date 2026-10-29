// V12 semantic/media/progressive-enhancement checks. Visual craft is reviewed from images,
// never inferred from the number or names of decorative objects.
import{chromium}from'playwright';import{pathToFileURL}from'node:url';import path from'node:path';import fs from'node:fs';import assert from'node:assert/strict';
const names=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const file=n=>path.resolve(n.endsWith('.html')?n:path.join('patterns',n,'index.html'));
const browser=await chromium.launch({channel:'chrome'});
try{for(const name of names)for(const width of[320,390,768,1440]){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await p.goto(pathToFileURL(file(name)).href+'?intro=0',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const issues=await p.evaluate(()=>{const issues=[],visible=e=>{for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||s.opacity==='0')return false;}return e.getBoundingClientRect().width>0;};
  for(const slot of['kv','profile-bust','thumb-16x9','short-9x16','fanart-1x1','goods-1x1'])if(!document.querySelector(`[data-slot="${slot}"]`))issues.push('missing replaceable slot '+slot);
  const ratios={'thumb-16x9':16/9,'short-9x16':9/16,'fanart-1x1':1,'goods-1x1':1};for(const[slot,ratio]of Object.entries(ratios))for(const e of document.querySelectorAll(`[data-slot="${slot}"]`)){if(!visible(e))continue;if(Math.abs(e.offsetWidth/e.offsetHeight-ratio)>.05)issues.push('incorrect media ratio '+slot);}
  if(document.querySelector('#intro'))issues.push('intro not bypassed');for(const e of document.querySelectorAll('[data-entry],.menu-button,[role=tab]')){if(!visible(e))continue;const r=e.getBoundingClientRect(),label=e.querySelector('[data-entry-label]')||e;if(r.width<43||r.height<43)issues.push('tap target smaller than44: '+e.textContent.trim().slice(0,20));if(parseFloat(getComputedStyle(label).fontSize)<14.9)issues.push('UI text below15: '+label.textContent.trim().slice(0,20));}
  for(const e of document.querySelectorAll('[data-decor]')){if(e.getAttribute('aria-hidden')!=='true')issues.push('decor not aria-hidden');if(getComputedStyle(e).pointerEvents!=='none')issues.push('decor intercepts input');}
  if([...document.getAnimations()].some(a=>a.playState==='running'))issues.push('reduced-motion animation still running');return[...new Set(issues)];});
 assert.deepEqual(issues,[],name+' '+width+': '+issues.join(' | '));console.log('PASS',name,width,'slots, media, stable readable controls, reduced motion');await p.close();
}
for(const name of names){const c=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();await p.goto(pathToFileURL(file(name)).href,{waitUntil:'networkidle'});assert.equal(await p.locator('#intro').isVisible(),false,name+': noJS intro must not occlude body');assert.equal(await p.locator('[data-entry]').count(),5);const hidden=await p.locator('main section[id]').evaluateAll(es=>es.filter(e=>{const s=getComputedStyle(e);return s.display==='none'||s.visibility==='hidden'||s.opacity==='0'||e.getBoundingClientRect().height<1}).map(e=>e.id));assert.deepEqual(hidden,[],name+': noJS sections visible');console.log('PASS',name,'noJS body, entrances and intro occlusion');await c.close();}
}finally{await browser.close()}
