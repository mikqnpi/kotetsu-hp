// Semantic text ink. Common rotations must not turn disjoint lines into intersecting AABBs.
import{chromium}from'playwright';import{pathToFileURL}from'node:url';import path from'node:path';import fs from'node:fs';
const names=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('patterns').filter(n=>fs.existsSync(path.join('patterns',n,'index.html'))).sort();const b=await chromium.launch({channel:'chrome'});let failed=false;
try{for(const fallback of[false,true]){const c=await b.newContext({reducedMotion:'reduce'});if(fallback){await c.route('https://fonts.googleapis.com/**',r=>r.abort());await c.route('https://fonts.gstatic.com/**',r=>r.abort())}for(const name of names){const p=await c.newPage();for(const width of[320,390,701,768,1024,1280,1440]){await p.setViewportSize({width,height:900});await p.goto(pathToFileURL(path.resolve(name.endsWith('.html')?name:path.join('patterns',name,'index.html'))).href+'?intro=0',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const issues=await p.evaluate(()=>{
const out=[],groups=[...document.querySelectorAll('[data-head]')],ctx=document.createElement('canvas').getContext('2d');
const visible=e=>{for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false}return !!e.getClientRects().length};
if(groups.length<9)out.push('fewer than nine semantic heading groups');
for(const e of document.querySelectorAll('[data-entry-label],[data-entry] b,[role=tab],[role=tab] small'))if(visible(e)&&parseFloat(getComputedStyle(e).fontSize)<14.9)out.push('undersized control text: '+e.textContent.trim().slice(0,30));
const measure=({node,el,text})=>{const s=getComputedStyle(el);ctx.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;const m=ctx.measureText(text),height=m.fontBoundingBoxAscent+m.fontBoundingBoxDescent,r=document.createRange();r.selectNodeContents(node);return[...r.getClientRects()].filter(r=>r.width>1&&r.height>1).map(r=>{const scale=height?r.height/height:1;return{left:r.left,right:r.right,top:r.top+Math.max(0,m.fontBoundingBoxAscent-m.actualBoundingBoxAscent)*scale,bottom:r.bottom-Math.max(0,m.fontBoundingBoxDescent-m.actualBoundingBoxDescent)*scale}})};
for(const g of groups){if(!visible(g))continue;const nodes=[],w=document.createTreeWalker(g,NodeFilter.SHOW_TEXT);while(w.nextNode()){const node=w.currentNode,el=node.parentElement,text=node.textContent.trim();if(text&&visible(el)&&!el.closest('svg,[aria-hidden=true]'))nodes.push({node,el,text})}
for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
// Compare in the pair's shared local space. A common affine transform cannot
// create an ink collision, but getClientRects returns rotated enclosing boxes.
// Keep each child's relative transforms intact; only strip their common chain.
let common=nodes[i].el;while(common&&!common.contains(nodes[j].el))common=common.parentElement;const saved=[];
try{for(let e=common;e;e=e.parentElement){saved.push([e,e.getAttribute('style')]);for(const key of['transform','translate','rotate','scale'])e.style.setProperty(key,'none','important')}
const a=measure(nodes[i]),bb=measure(nodes[j]);if(a.some(a=>bb.some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)))out.push(`${g.closest('section')?.id||'hero'}: heading ink collision ${nodes[i].text.slice(0,24)} / ${nodes[j].text.slice(0,24)}`);
}finally{for(const[e,style]of saved)style===null?e.removeAttribute('style'):e.setAttribute('style',style)}
}}
return[...new Set(out)];});console.log(`${issues.length?'FAIL':'PASS'} ${name} ${width} ${fallback?'fallback':'webfont'}${issues.length?' :: '+issues.join(' | '):' semantic heading ink (shared local coordinates)'}`);if(issues.length)failed=true}await p.close()}await c.close()}}finally{await b.close()}process.exitCode=failed?1:0;
