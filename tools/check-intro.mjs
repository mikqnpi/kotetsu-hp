import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const b=await chromium.launch({channel:'chrome'});
for(const n of ['01-paint-art','02-kennel-room','03-walk-stamp']){
  const ctx=await b.newContext({viewport:{width:1440,height:900}}); const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const url=pathToFileURL(path.resolve('patterns',n,'index.html')).href;
  await p.goto(url,{waitUntil:'domcontentloaded'});
  const t0=Date.now(); const had=await p.evaluate(()=>!!document.getElementById('intro'));
  await p.waitForFunction(()=>!document.getElementById('intro'),null,{timeout:6000}).catch(()=>{});
  const gone=await p.evaluate(()=>!document.getElementById('intro')); const dt=Date.now()-t0;
  await p.goto(url+'?intro=0',{waitUntil:'domcontentloaded'}); const skip=await p.evaluate(()=>!document.getElementById('intro'));
  await p.goto(url+'?intro=hold',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(3500); const hold=await p.evaluate(()=>!!document.getElementById('intro'));
  console.log(n,`| intro present=${had} auto-closed=${gone} (${dt}ms) | ?intro=0 removed=${skip} | ?intro=hold kept=${hold} | jsErrors=${errs.length}`);
  await ctx.close();
}
await b.close();
