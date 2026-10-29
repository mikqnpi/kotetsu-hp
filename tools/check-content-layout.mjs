// Whole-content regressions for standalone designs (folder names or direct HTML paths). Uses semantic contracts, not classes belonging to retired themes.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const names=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();
const browser=await chromium.launch({channel:'chrome'});let failed=false;
try{
 for(const fallback of [false,true]){
  const context=await browser.newContext({reducedMotion:'reduce'});
  if(fallback){await context.route('https://fonts.googleapis.com/**',r=>r.abort());await context.route('https://fonts.gstatic.com/**',r=>r.abort());}
  for(const name of names){
   const page=await context.newPage();
   for(const width of [320,390,701,768,1024,1100,1280,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto(pathToFileURL(path.resolve(name.endsWith('.html')?name:path.join('patterns',name,'index.html'))).href+'?intro=0',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
    const issues=await page.evaluate(()=>{
     const out=[],required=['top','news','videos','song','voice','profile','schedule','gallery','works','contact'];
     const visible=el=>{for(let p=el;p;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||s.opacity==='0')return false;}return !!el.getClientRects().length;};
     const entries=[...document.querySelectorAll('[data-entry]')],keys=entries.map(el=>el.dataset.entry).sort();
     if(JSON.stringify(keys)!==JSON.stringify(['stream','song','voice','profile','works'].sort()))out.push('exactly five named entrances required');
     if(document.documentElement.scrollWidth>innerWidth+1)out.push('document horizontal overflow');
     for(const el of entries){
      if(!visible(el)){out.push('hidden entrance '+el.dataset.entry);continue;}
      const label=el.querySelector('[data-entry-label],b,strong')||el,range=document.createRange();range.selectNodeContents(label);
      const r=range.getBoundingClientRect();
      if(r.left<-.5||r.right>innerWidth+.5)out.push('clipped entrance label '+el.dataset.entry);
      // Fans may overlap at their screw/blank lower edges, but their actual labels must remain exposed and clickable.
      label.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      for(const box of range.getClientRects())for(const f of [.2,.5,.8]){
       const x=box.left+box.width*.5,y=box.top+box.height*f;if(x<0||x>=innerWidth||y<85||y>innerHeight-8)continue;
       const hit=document.elementFromPoint(x,y);if(hit&&!el.contains(hit)&&hit!==el)out.push('covered entrance label '+el.dataset.entry);
      }
     }
     const walker=document.createTreeWalker(document.querySelector('main')||document.body,NodeFilter.SHOW_TEXT);
     while(walker.nextNode()){
      const n=walker.currentNode,el=n.parentElement,text=n.textContent.trim();
      if(!text||!visible(el)||el.closest('svg,script,style,[aria-hidden=true],.sr,.sr-only'))continue;
      let bound={left:0,right:innerWidth},scrollable=false;
      for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p),r=p.getBoundingClientRect();if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1){scrollable=true;break;}if(/hidden|clip/.test(s.overflowX)){bound.left=Math.max(bound.left,r.left);bound.right=Math.min(bound.right,r.right);}}
      if(scrollable)continue; // Reachable record-crate rows are intentionally horizontally scrollable.
      const range=document.createRange();range.selectNodeContents(n);
      if([...range.getClientRects()].some(r=>r.width>2&&(r.left<bound.left-3||r.right>bound.right+3)))out.push('text cropped: '+text.slice(0,42));
     }
     scrollTo({top:0,behavior:'instant'});
     const header=document.querySelector('body>header');
     if(header)for(const control of header.querySelectorAll('a,button')){if(!visible(control))continue;const r=control.getBoundingClientRect();if(r.left<-.5||r.right>innerWidth+.5)out.push('header control clipped: '+(control.textContent.trim()||control.getAttribute('aria-label')));}
     for(const id of required){
      const section=document.getElementById(id);if(!section){out.push('missing section '+id);continue;}
      const heading=section.querySelector('h1,h2');if(!heading||!visible(heading)){out.push('missing/hidden heading '+id);continue;}
      section.scrollIntoView({block:'start',behavior:'instant'});
       // Side navigation is not a full-width top bar: test actual heading/header hits.
       if(header&&['sticky','fixed'].includes(getComputedStyle(header).position)){const range=document.createRange();range.selectNodeContents(heading);for(const r of range.getClientRects())for(const f of [.2,.5,.8]){const x=r.left+r.width*f,y=r.top+r.height*.5;if(x<0||x>=innerWidth||y<0||y>=innerHeight)continue;const hit=document.elementFromPoint(x,y);if(hit&&header.contains(hit)&&!heading.contains(hit))out.push('anchor hides heading '+id);}}
      
      
     }
     return [...new Set(out)];
    });
    console.log(`${issues.length?'FAIL':'PASS'} ${name} ${width} ${fallback?'fallback':'webfont'}${issues.length?' :: '+issues.join(' | '):' entries, text bounds, header, anchors'}`);if(issues.length)failed=true;
   }
   await page.close();
  }
  await context.close();
 }
}finally{await browser.close();}
process.exitCode=failed?1:0;
