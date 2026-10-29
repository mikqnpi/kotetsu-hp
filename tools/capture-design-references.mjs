import {chromium} from 'playwright';
import fs from 'node:fs';
const out='artifacts/redesign-v11-references';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [name,url] of [['neko-y2k','https://neko-hp.pages.dev/patterns/02-y2k-chrome-os/?intro=0'],['yoshito','https://yoshito-illustration.com/']]){
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await page.goto(url,{waitUntil:'networkidle',timeout:60000});
  await page.evaluate(()=>document.fonts.ready);
  const skip=page.getByRole('button',{name:/skip/i}).first();
  if(await skip.count()){await skip.click();await page.waitForTimeout(1200);} // Finish the reference's skip transition before recording.
  if(name==='yoshito')await page.waitForTimeout(4500); // Allow the reference's opening transition to finish.
  await page.screenshot({path:`${out}/${name}-hero.png`});
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  for(const [suffix,y] of [['middle',Math.round(height*.28)],['lower',Math.round(height*.65)]]){
   await page.evaluate(y=>scrollTo(0,y),y);
   await page.screenshot({path:`${out}/${name}-${suffix}.png`});
  }
  console.log(name,url,'height',height);await page.close();
 }
}finally{await browser.close();}
