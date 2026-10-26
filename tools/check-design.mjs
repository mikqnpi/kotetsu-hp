// DESIGN-10 acceptance checks not covered by the older wireframe checks.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const names=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const name of names){
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   await page.goto(pathToFileURL(path.resolve('patterns',name,'index.html')).href+'?intro=0',{waitUntil:'networkidle'});
   const reduced=await page.evaluate(()=>({
    intro:!!document.getElementById('intro'),
    slots:document.querySelectorAll('[data-slot]').length,
    hiddenSlots:[...document.querySelectorAll('[data-slot]')].filter(el=>{const r=el.getBoundingClientRect();return r.width<1||r.height<1;}).map(el=>el.dataset.slot),
    // Clock navigation must remain fully tappable, not merely hidden by overflow clipping.
    clockEntries:[...document.querySelectorAll('.chips a')].map(el=>{const r=el.getBoundingClientRect();return {text:el.textContent.trim(),left:r.left,right:r.right};})
   }));
   assert.equal(reduced.intro,false,name+': reduced-motion bypasses intro');
   assert.ok(reduced.slots>5,name+': replaceable asset slots retained');
   for(const entry of reduced.clockEntries){assert.ok(entry.left>=0&&entry.right<=width,name+': clipped clock entrance '+entry.text);}
   // Content must remain readable if animations are disabled or observers do not fire.
   const invisible=await page.locator('.rv').evaluateAll(els=>els.filter(el=>getComputedStyle(el).opacity==='0').length);
   assert.equal(invisible,0,name+': reduced-motion content visible');
   console.log('PASS',name,width,'reduced motion, asset slots, clock entrances');
   await page.close();
  }
 }
}finally{await browser.close();}
