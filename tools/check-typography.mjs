// Regression: heading text must not collide at desktop/tablet/mobile sizes or during font fallback.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const all=fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const names=process.argv.slice(2).length?process.argv.slice(2):all;
const browser=await chromium.launch({channel:'chrome'});
let failed=false;
fs.mkdirSync('renders/review',{recursive:true});
try{
 for(const fallback of [false,true]){
  const context=await browser.newContext({reducedMotion:'reduce'});
  if(fallback){
   await context.route('https://fonts.googleapis.com/**',r=>r.abort());
   await context.route('https://fonts.gstatic.com/**',r=>r.abort());
  }
  for(const name of names){
   const page=await context.newPage();
   for(const width of [390,701,768,900,1024,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto(pathToFileURL(path.resolve('patterns',name,'index.html')).href+'?intro=0',{waitUntil:'networkidle'});
    await page.evaluate(()=>document.fonts.ready);
    const issues=await page.evaluate(()=>{
     const problems=[];
     const visible=el=>{
      for(let p=el;p;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden')return false;}
      return !!el.getClientRects().length;
     };
     for(const group of document.querySelectorAll('.sh,.sec-head,.shead,.sec .hd,.song-top')){
      if(!visible(group))continue;
      const nodes=[], walker=document.createTreeWalker(group,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
       const node=walker.currentNode, el=node.parentElement;
       if(!node.textContent.trim()||el.closest('svg')||!visible(el))continue;
       const range=document.createRange();range.selectNodeContents(node);
       // The rotated script heading's Range includes large empty font ascender/descender space.
       // Its flow box is the relevant boundary (the painted glyphs are also checked in screenshots).
       const rects=el.matches('.sh > .sign')?[el.getBoundingClientRect()]:[...range.getClientRects()];
       nodes.push({node,rects:rects.filter(r=>r.width>0&&r.height>0)});
      }
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
       const a=nodes[i],b=nodes[j];
       if(a.rects.some(x=>b.rects.some(y=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1))){
        problems.push(`${group.closest('section')?.id}: text collision ${a.node.textContent.trim().slice(0,35)} / ${b.node.textContent.trim().slice(0,35)}`);
       }
      }
      const time=group.querySelector(':scope > .time'),txt=group.querySelector(':scope > .txt');
      if(time&&txt){
       const t=time.getBoundingClientRect(),r=txt.getBoundingClientRect();
       const sameRow=Math.min(t.bottom,r.bottom)>Math.max(t.top,r.top);
       if(sameRow){
        const range=document.createRange();range.selectNodeContents(time);
        if(range.getBoundingClientRect().right+parseFloat(getComputedStyle(group).columnGap)>r.left+1)problems.push(`${group.closest('section')?.id}: time exceeds its column/gap`);
       }else if(t.bottom>r.top+1)problems.push(`${group.closest('section')?.id}: stacked time overlaps title`);
      }
     }
     return [...new Set(problems)];
    });
    if(issues.length){failed=true;console.log(`FAIL ${name} ${width} ${fallback?'fallback':'webfont'} :: ${issues.join(' | ')}`);}
    else console.log(`PASS ${name} ${width} ${fallback?'fallback':'webfont'} heading text`);
    if(name==='01-paint-art'&&width===1440){
     await page.locator('#news .sh').screenshot({path:`renders/review/typography-paint-${fallback?'fallback':'webfont'}.png`});
    }
    if(name==='04-ohayo-oyasumi'&&[768,1440].includes(width)){
     const heading=page.locator('#song .sh');
     await heading.screenshot({path:`renders/review/typography-${width}-${fallback?'fallback':'webfont'}.png`});
    }
   }
   await page.close();
  }
  await context.close();
 }
}finally{await browser.close();}
process.exitCode=failed?1:0;
