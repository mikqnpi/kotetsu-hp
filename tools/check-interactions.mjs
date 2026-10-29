import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const names=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const b=await chromium.launch({channel:'chrome'});
for(const n of names){
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve(n.endsWith('.html')?n:path.join('patterns',n,'index.html'))).href+'?intro=0',{waitUntil:'networkidle'});
  const btn=p.locator('button[aria-expanded]:visible').first();
  let menu='no menu button';
  assert.ok(await btn.count(),n+': mobile menu exists');
  await btn.click();
  assert.equal(await btn.getAttribute('aria-expanded'),'true',n+': menu opens');
  menu='open/close PASS';
  await btn.click();
  assert.equal(await btn.getAttribute('aria-expanded'),'false',n+': menu closes');
  await p.setViewportSize({width:1440,height:900});
  const tabs=p.locator('[role=tab]:visible');
  const tc=await tabs.count(); let tab='no tabs';
  if(tc>1){ await tabs.nth(1).click(); tab=`tabs=${tc}, 2nd selected=${await tabs.nth(1).getAttribute('aria-selected')}`;
    const vis=await p.locator('[role=tabpanel]:visible').count(); tab+=`, visible panels=${vis}`;
    assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true',n+': second tab selected');
    assert.equal(vis,1,n+': exactly one tab panel visible'); }
  assert.ok(tc>1,n+': tabs exist');
  assert.equal(tc,3,n+': three video categories retained');
  await tabs.nth(0).focus(); await p.keyboard.press('ArrowRight');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true',n+': keyboard tab selection');
  await tabs.nth(2).click();
  const short=await p.locator('[role=tabpanel]:visible [data-slot="short-9x16"]').first().evaluate(el=>({width:el.offsetWidth,height:el.offsetHeight}));
  assert.ok(short&&Math.abs(short.width/short.height-9/16)<.04,n+': portrait short-video frame');
  // v12 retired the toy/LCD direction. Exercise the current five actual entrances.
  for(const [key,id] of [['stream','videos'],['song','song'],['voice','voice'],['profile','profile'],['works','works']]){
    const entrance=p.locator(`[data-entry="${key}"]`);const label=entrance.locator('[data-entry-label],b,strong').first();
    await label.click();await p.waitForFunction(id=>location.hash==='#'+id,id);
  }
  console.log('PASS',n,'five current activity entrances');
  const form=await p.locator('form').evaluate(el=>{
    const e=new Event('submit',{bubbles:true,cancelable:true});
    return !el.dispatchEvent(e);
  });
  assert.ok(form,n+': demo form prevents submission');
  assert.deepEqual(errs,[],n+': no JS errors');
  console.log(n,'|',menu,'|',tab,'| errors:',errs.length?errs.join(';'):'none');
  await p.close();
}
await b.close();
