import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const names=['01-milk-portfolio','02-kotetsu-channel','03-ribbon-patisserie','04-paw-pop','05-ribbon-line'];
const b=await chromium.launch({channel:'chrome'});
for(const n of names){
  const p=await b.newPage({viewport:{width:390,height:844}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve('patterns',n,'index.html')).href,{waitUntil:'networkidle'});
  const btn=p.locator('button[aria-expanded]:visible').first();
  let menu='no menu button';
  if(await btn.count()){ await btn.click(); menu='aria-expanded after click='+await btn.getAttribute('aria-expanded'); }
  await p.setViewportSize({width:1440,height:900});
  const tabs=p.locator('[role=tab]:visible');
  const tc=await tabs.count(); let tab='no tabs';
  if(tc>1){ await tabs.nth(1).click(); tab=`tabs=${tc}, 2nd selected=${await tabs.nth(1).getAttribute('aria-selected')}`;
    const vis=await p.locator('[role=tabpanel]:visible').count(); tab+=`, visible panels=${vis}`; }
  console.log(n,'|',menu,'|',tab,'| errors:',errs.length?errs.join(';'):'none');
  await p.close();
}
await b.close();
