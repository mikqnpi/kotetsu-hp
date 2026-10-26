import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const names=fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const b=await chromium.launch({channel:'chrome'});
for(const n of names){
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve('patterns',n,'index.html')).href+'?intro=0',{waitUntil:'networkidle'});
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
