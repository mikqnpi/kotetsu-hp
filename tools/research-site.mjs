import { chromium } from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({channel:'chrome'});
const out='artifacts/research-buchikui';
for(const [s,w,h] of [['pc',1440,900],['sp',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  const css=[];p.on('response',async r=>{if(/\.css|font/i.test(r.url()))css.push(r.url())});
  await p.goto('https://buchikui.jp/',{waitUntil:'networkidle'});
  await p.waitForTimeout(2500);
  // scroll to trigger reveal animations
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<H;y+=400){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(250)}
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(800);
  const H2=await p.evaluate(()=>document.documentElement.scrollHeight);
  const slice=s==='pc'?1100:1500;
  for(let y=0,i=1;y<H2;y+=slice,i++){await p.screenshot({path:`${out}/${s}-${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80,fullPage:true,clip:{x:0,y,width:w,height:Math.min(slice,H2-y)}})}
  if(s==='pc'){
    const info=await p.evaluate(()=>{
      const cs=(e)=>e?getComputedStyle(e):null;
      const pick=(sel)=>{const e=document.querySelector(sel);if(!e)return null;const c=cs(e);return {sel,font:c.fontFamily,size:c.fontSize,color:c.color,bg:c.backgroundColor,bgimg:c.backgroundImage.slice(0,120)}};
      return {H:document.documentElement.scrollHeight,body:pick('body'),h2:pick('h2'),a:pick('a'),nav:pick('nav'),sections:[...document.querySelectorAll('section')].map(s=>({id:s.id,cls:s.className,bg:getComputedStyle(s).backgroundColor,bgimg:getComputedStyle(s).backgroundImage.slice(0,100),h:s.offsetHeight})),fonts:[...document.fonts].map(f=>f.family+' '+f.status),links:[...document.querySelectorAll('link[rel=stylesheet],script[src]')].map(l=>l.href||l.src)}
    });
    fs.writeFileSync(out+'/info.json',JSON.stringify(info,null,1));
  }
  await p.close();
}
await b.close();
