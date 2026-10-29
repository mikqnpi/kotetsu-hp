// v21 shared kit (v20 kit + pixel/sticker modes + verified v21 facts): facts, the existing faceless figure as an image source, and the
// browser-side image treatments that turn the flat placeholder into a printed/photographic
// stand-in. Designers: never place the flat figure large; always go through kvTreat.
import {standaloneFigure, identity, symbols} from '../../v15-directions/shared.mjs';
// SVG <symbol>s available for <use>: pawm (paw), kote (figure), kear (ear), arrow, play, yt, x (X logo), bow.
// Embed once per page: `<svg class="assets" aria-hidden="true" style="position:absolute;width:0;height:0"><defs>${symbols}</defs></svg>`
// and put `:root{${identity}}` in the CSS when the figure symbol is used directly.
export {symbols, identity};

// ---- Facts (real, researched; see docs/kotetsu-research.md). Do not add any others. ----
export const facts = {
  name: 'こてつ',
  roman: 'Kotetsu',
  catch: '元気でちょっぴり甘えん坊！',
  catch2: 'おはようからおやすみまで寄り添う子犬系VTuber',
  birthday: '9月14日',
  fanName: 'わんとも',
  fanMark: '🐶🐯',
  fanArtTag: '#こてらーと',
  since: '2020年1月からX',
  goal: '登録者1万人、そしていつか100万人',
  goalNote: 'おばあちゃんになっても、一緒に。',
  illustrator: 'イラル様',
  illustratorX: 'https://x.com/iRaruuuu',
  illustratorHandle: '@iRaruuuu',
  x: 'https://x.com/kotetsu_399',
  xHandle: '@kotetsu_399',
  links: 'https://lit.link/kotetsumatome',
  happy: 'ご飯を食べている時が幸せそう、と言われます',
  // ---- v21 additions, verified 2026-10-28 (docs/v21-kotetsu-study.md) ----
  youtube: 'https://www.youtube.com/channel/UCJQTNIuyS_7TRgxDt84FkRQ',
  youtubeName: 'こてつちゃんねる',
  base: '犬小屋ゲーム部屋',            // X profile location
  greeting: 'いらっしゃいませ！',        // how every stream description opens
  morning: 'おはよ！おきおき！',         // daily #おはようVtuber post opener
  cheer: 'ゆるふぁい',                  // her sign-off: 「無理なく、ゆるふぁいしよ」
  ownerInvite: '“飼い主さん”になりませんか？', // from her follow-campaign post
  selfWan: 'わんこVTuber',
  selfPup: '仔犬系VTuber',
  voiceChannel: 'こてつぼいす',          // situation-voice channel (甘々癒し系)
  voiceTag: '甘々・癒やし・日常',
  morningTag: '#おはようVtuber',
  activities: ['朝活', 'ゲーム実況', '雑談', '歌枠', 'シチュエーションボイス', 'セリフ系Short'],
  // games she has streamed (her own pinned lists and recent titles). Text only, never logos or key art.
  games: ['モンハン', 'FF14', 'ゴッドイーター', 'ポケモン', 'カービィ', 'ドラクエビルダーズ2', 'ホラーゲーム'],
  drinks: ['ルイボス豆乳ラテ', 'シナモン茶'],  // morning drinks she posts about
  outfit: '2025年9月 新衣装お披露目',
  live2d: 'Live2D・イラスト：イラル様',
};
// Five entries. Each `hash` must exist as an element id in the page.
export const entries = [
  {key: 'stream', hash: 'stream', label: '配信', tag: '#こてつ朝活', line: ''},
  {key: 'song', hash: 'song', label: '歌', tag: '#こてうた', line: ''},
  {key: 'voice', hash: 'voice', label: 'ボイス', tag: '#みてきいてこてつ', line: ''},
  {key: 'profile', hash: 'profile', label: 'こてつについて', tag: '#こてらーと', line: ''},
  {key: 'works', hash: 'works', label: 'お仕事', tag: '', line: ''},
];
export const videoTags = ['#こてとお散歩', '#こてつShorts', '#こてつのわんわんランド'];
export const sampleNote = ''; // v21 copy rules: no meta notes on the pages

// ---- The figure as an image source (500 x 1000 user units). ----
// Useful crops (x y w h): head 128 14 244 182 · bust 100 0 330 360 · waist-up 90 0 360 560 ·
// full 60 0 440 1000 · ear+hair detail 140 40 120 150 · jacket paw patch 160 290 90 90 · wave hand 340 180 110 140.
export const crops = {head: '128 14 244 182', bust: '100 0 330 360', waist: '90 0 360 560', full: '60 0 440 1000', ear: '140 40 120 150', patch: '160 290 90 90', hand: '340 180 110 140'};
export const figureSVG = standaloneFigure();
export const figureDataURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(figureSVG);
export const figureIdentity = identity;

// ---- Browser script: <canvas data-kv="mode" data-crop="x y w h" data-opts='{...}'> ----
// The canvas must have a CSS size; it is filled at devicePixelRatio. A sibling <img data-kv-fallback>
// (the plain figure) is shown when scripting is off; the script hides it.
// Modes:
//  duotone  {dark:'#2b1c21', light:'#fff4ec', grain:.06, bg:'#e9d6cf'}      soft printed photo in two tones
//  mono     {grain:.09, contrast:1.25, vignette:.35, bg:'#bdb6b0'}         black & white editorial photo
//  dither   {ink:'#111', paper:'#f2efe9', cell:3, bg:'#c9c4be', threshold:0} 1-bit photocopy (Bayer 8x8)
//  riso     {inkA:'#ff4f9a', inkB:'#2f5fbf', paper:'#f4ecdc', cell:7, offset:[3,2]} two-ink halftone, multiply
//  glow     {tint:'#ffd3e6', bloom:.55, lift:.18, bg:'#fff0f7'}             high-key purikura photo
export const kvScript = String.raw`
(()=>{
const SRC=${JSON.stringify(figureDataURL)};
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]};
const rand=(s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646})(7);
const bayer=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
let imgP=null;const load=()=>imgP||(imgP=new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=SRC}));
function base(c,img,crop,bg,pad){
  const [x,y,w,h]=crop.split(/\s+/).map(Number);const W=c.width,H=c.height,ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle=bg||'#fff';ctx.fillRect(0,0,W,H);
  // cover-fit the crop into the canvas
  const s=Math.max(W/w,H/h)*(pad||1);const dw=w*s,dh=h*s;const dx=(W-dw)/2,dy=(H-dh)/2;
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,x,y,w,h,dx,dy,dw,dh);return ctx;
}
const lum=(r,g,b)=>0.2126*r+0.7152*g+0.0722*b;
const modes={
 duotone(c,img,crop,o){const ctx=base(c,img,crop,o.bg||'#e9d6cf',o.pad);const d=ctx.getImageData(0,0,c.width,c.height),p=d.data,A=hex(o.dark||'#2b1c21'),B=hex(o.light||'#fff4ec'),g=o.grain??.06;
  for(let i=0;i<p.length;i+=4){let t=lum(p[i],p[i+1],p[i+2])/255;t=Math.min(1,Math.max(0,(t-.5)*(o.contrast||1.1)+.5+(rand()-.5)*g));for(let k=0;k<3;k++)p[i+k]=A[k]+(B[k]-A[k])*t}ctx.putImageData(d,0,0)},
 mono(c,img,crop,o){const ctx=base(c,img,crop,o.bg||'#bdb6b0',o.pad);const W=c.width,H=c.height,d=ctx.getImageData(0,0,W,H),p=d.data,g=o.grain??.09,ct=o.contrast||1.25,v=o.vignette??.35;
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){const i=(yy*W+xx)*4;let t=lum(p[i],p[i+1],p[i+2])/255;t=(t-.5)*ct+.5;const dx=xx/W-.5,dy=yy/H-.5;t*=1-v*(dx*dx+dy*dy)*1.6;t+=(rand()-.5)*g;t=Math.min(1,Math.max(0,t));const val=Math.round(8+t*238);p[i]=val+3;p[i+1]=val+1;p[i+2]=val}ctx.putImageData(d,0,0)},
 dither(c,img,crop,o){const ctx=base(c,img,crop,o.bg||'#c9c4be',o.pad);const W=c.width,H=c.height,cell=Math.max(1,Math.round((o.cell||3)*(window.devicePixelRatio||1))),src=ctx.getImageData(0,0,W,H).data,I=hex(o.ink||'#111'),P=hex(o.paper||'#f2efe9');
  const out=ctx.createImageData(W,H),q=out.data;for(let by=0;by<H;by+=cell)for(let bx=0;bx<W;bx+=cell){const i=(Math.min(H-1,by+(cell>>1))*W+Math.min(W-1,bx+(cell>>1)))*4;const t=lum(src[i],src[i+1],src[i+2])/255+(o.threshold||0);const m=(bayer[((by/cell)%8)*8+((bx/cell)%8)]+.5)/64;const C=t>m?P:I;for(let yy=by;yy<Math.min(H,by+cell);yy++)for(let xx=bx;xx<Math.min(W,bx+cell);xx++){const j=(yy*W+xx)*4;q[j]=C[0];q[j+1]=C[1];q[j+2]=C[2];q[j+3]=255}}ctx.putImageData(out,0,0)},
 riso(c,img,crop,o){const W=c.width,H=c.height;const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=base(tmp,img,crop,'#ffffff',o.pad);const src=tctx.getImageData(0,0,W,H).data;const ctx=c.getContext('2d');const P=o.paper||'#f4ecdc';ctx.globalCompositeOperation='source-over';ctx.fillStyle=P;ctx.fillRect(0,0,W,H);
  const dpr=window.devicePixelRatio||1,cell=(o.cell||7)*dpr,off=(o.offset||[3,2]).map(v=>v*dpr);
  const plate=(color,angle,amount,dx,dy)=>{ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=color;const ca=Math.cos(angle),sa=Math.sin(angle),R=Math.hypot(W,H);for(let v=-R;v<R;v+=cell)for(let u=-R;u<R;u+=cell){const px=W/2+u*ca-v*sa,py=H/2+u*sa+v*ca;if(px<-cell||py<-cell||px>W+cell||py>H+cell)continue;const sx=Math.min(W-1,Math.max(0,px|0)),sy=Math.min(H-1,Math.max(0,py|0)),i=(sy*W+sx)*4;const a=amount(src[i],src[i+1],src[i+2]);if(a<=.02)continue;const r=Math.sqrt(a)*cell*.62;ctx.beginPath();ctx.arc(px+dx,py+dy,r,0,Math.PI*2);ctx.fill()}ctx.restore()};
  // ink A (pink) carries warm/mid tones; ink B (blue) carries the darks and the cool denim
  plate(o.inkA||'#ff4f9a',.26,(r,g,b)=>{const L=lum(r,g,b)/255;const warm=Math.max(0,(r-b)/255);return Math.min(1,(1-L)*.55+warm*.75)},0,0);
  plate(o.inkB||'#2f5fbf',1.31,(r,g,b)=>{const L=lum(r,g,b)/255;const warm=Math.max(0,(r-b)/255);const cool=Math.max(0,(b-r)/255);return Math.min(1,Math.pow(1-L,1.6)*1.15*Math.max(0,1-warm*1.6)+cool*.9)},off[0],off[1])},
 screen(c,img,crop,o){const W=c.width,H=c.height;const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=base(tmp,img,crop,o.bg||'#d8d3cc',o.pad);const src=tctx.getImageData(0,0,W,H).data;const ctx=c.getContext('2d');ctx.fillStyle=o.paper||'#f5f2ec';ctx.fillRect(0,0,W,H);
  const dpr=window.devicePixelRatio||1,cell=(o.cell||4)*dpr,ang=(o.angle??45)*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang),R=Math.hypot(W,H),ct=o.contrast||1.2;ctx.fillStyle=o.ink||'#17110f';
  for(let v=-R;v<R;v+=cell)for(let u=-R;u<R;u+=cell){const px=W/2+u*ca-v*sa,py=H/2+u*sa+v*ca;if(px<-cell||py<-cell||px>W+cell||py>H+cell)continue;const i=((Math.min(H-1,Math.max(0,py|0)))*W+Math.min(W-1,Math.max(0,px|0)))*4;let a=1-lum(src[i],src[i+1],src[i+2])/255;a=Math.min(1,Math.max(0,(a-.5)*ct+.5));if(a<.03)continue;ctx.beginPath();ctx.arc(px,py,Math.sqrt(a)*cell*.64,0,Math.PI*2);ctx.fill()}},
 digicam(c,img,crop,o){const W=c.width,H=c.height,f=o.pixel||5;const s=document.createElement('canvas');s.width=Math.max(1,Math.round(W/f));s.height=Math.max(1,Math.round(H/f));const sctx=base(s,img,crop,o.bg||'#ffe6f1',o.pad);
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';ctx.drawImage(s,0,0,W,H);const d=ctx.getImageData(0,0,W,H),p=d.data,T=hex(o.tint||'#ffc4dd'),lift=o.lift??.16,sh=Math.round((o.shift??2)*(window.devicePixelRatio||1));const q=new Uint8ClampedArray(p);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,jr=(y*W+Math.min(W-1,x+sh))*4,jb=(y*W+Math.max(0,x-sh))*4;const rgb=[q[jr],q[i+1],q[jb+2]];for(let k=0;k<3;k++){let v=rgb[k]/255;v=v+(1-v)*lift;v=v*.82+T[k]/255*.18;v+=(rand()-.5)*(o.noise??.05);p[i+k]=Math.min(255,Math.max(0,v*255))}}ctx.putImageData(d,0,0);
  const b=document.createElement('canvas');b.width=W;b.height=H;const bctx=b.getContext('2d');bctx.filter='blur('+Math.round(W/30)+'px) brightness(1.2)';bctx.drawImage(c,0,0);ctx.save();ctx.globalAlpha=o.bloom??.5;ctx.globalCompositeOperation='screen';ctx.drawImage(b,0,0);ctx.restore()},
 // pixel: game-sprite look. Downsample to a cell grid, quantize to a small palette, optional 1-cell outline.
 // opts {cell:6, palette:[...hex], bg:'#2a2340', outline:'#120e1f', fit:'contain'|'cover', pad:.94}  contain = whole crop, feet on the bottom edge
 pixel(c,img,crop,o){const W=c.width,H=c.height,dpr=window.devicePixelRatio||1,cell=Math.max(2,Math.round((o.cell||6)*dpr));const gw=Math.ceil(W/cell),gh=Math.ceil(H/cell);const s=document.createElement('canvas');s.width=gw;s.height=gh;const sctx=s.getContext('2d',{willReadFrequently:true});sctx.fillStyle=o.bg||'#2a2340';sctx.fillRect(0,0,gw,gh);{const [x,y,w,h]=crop.split(/\s+/).map(Number);const k=(o.fit==='cover'?Math.max(gw/w,gh/h):Math.min(gw/w,gh/h))*(o.pad||.94);const dw=w*k,dh=h*k;sctx.imageSmoothingQuality='high';sctx.drawImage(img,x,y,w,h,(gw-dw)/2,o.fit==='cover'?(gh-dh)/2:gh-dh,dw,dh)}const src=sctx.getImageData(0,0,gw,gh).data;
  const pal=(o.palette||['#16112a','#c42a48','#8a1a30','#ffd6c8','#fff6f2','#6b3d22','#d9a36a','#3a3f6e','#e8e2ea']).map(hex),B=hex(o.bg||'#2a2340');const near=(r,g,b)=>{let m=1e9,k=0;for(let j=0;j<pal.length;j++){const d=(r-pal[j][0])**2+(g-pal[j][1])**2+(b-pal[j][2])**2;if(d<m){m=d;k=j}}return pal[k]};
  const grid=[];for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=(y*gw+x)*4;const r=src[i],g=src[i+1],b=src[i+2];const isBg=Math.abs(r-B[0])+Math.abs(g-B[1])+Math.abs(b-B[2])<24;grid.push(isBg?null:near(r,g,b))}
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle=o.bg||'#2a2340';ctx.fillRect(0,0,W,H);const OL=o.outline?hex(o.outline):null;
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let C=grid[y*gw+x];if(!C&&OL){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const xx=x+dx,yy=y+dy;return xx>=0&&yy>=0&&xx<gw&&yy<gh&&grid[yy*gw+xx]});if(n)C=OL}if(!C)continue;ctx.fillStyle='rgb('+C[0]+','+C[1]+','+C[2]+')';ctx.fillRect(x*cell,y*cell,cell,cell)}},
 // sticker: clean flat figure cut out with a thick white die-cut border and a soft drop shadow, transparent canvas.
 // opts {border:10, shadow:'rgba(80,30,50,.28)', tint:null, pad:.86}
 sticker(c,img,crop,o){const W=c.width,H=c.height,dpr=window.devicePixelRatio||1;const t=document.createElement('canvas');t.width=W;t.height=H;const tctx=t.getContext('2d');const [x,y,w,h]=crop.split(/\s+/).map(Number);const pad=(o.pad||.86);const s=Math.min(W/w,H/h)*pad;const dw=w*s,dh=h*s,dx=(W-dw)/2,dy=(H-dh)/2;tctx.drawImage(img,x,y,w,h,dx,dy,dw,dh);
  const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);const bw=(o.border||10)*dpr;const m=document.createElement('canvas');m.width=W;m.height=H;const mctx=m.getContext('2d');
  for(let a=0;a<24;a++){const ang=a/24*Math.PI*2;mctx.drawImage(t,Math.cos(ang)*bw,Math.sin(ang)*bw)}mctx.globalCompositeOperation='source-in';mctx.fillStyle='#ffffff';mctx.fillRect(0,0,W,H);
  ctx.save();ctx.shadowColor=o.shadow||'rgba(80,30,50,.28)';ctx.shadowBlur=14*dpr;ctx.shadowOffsetY=6*dpr;ctx.drawImage(m,0,0);ctx.restore();ctx.drawImage(t,0,0);
  if(o.tint){ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.18;ctx.fillStyle=o.tint;ctx.fillRect(0,0,W,H);ctx.restore()}},
 glow(c,img,crop,o){const ctx=base(c,img,crop,o.bg||'#fff0f7',o.pad);const W=c.width,H=c.height;const d=ctx.getImageData(0,0,W,H),p=d.data,T=hex(o.tint||'#ffd3e6'),lift=o.lift??.18;
  for(let i=0;i<p.length;i+=4){for(let k=0;k<3;k++){let v=p[i+k]/255;v=v+(1-v)*lift;v=v*.86+T[k]/255*.14;p[i+k]=Math.min(255,v*255)}}ctx.putImageData(d,0,0);
  const b=document.createElement('canvas');b.width=W;b.height=H;const bctx=b.getContext('2d');bctx.filter='blur('+Math.round(W/40)+'px) brightness(1.15)';bctx.drawImage(c,0,0);ctx.save();ctx.globalAlpha=o.bloom??.55;ctx.globalCompositeOperation='screen';ctx.drawImage(b,0,0);ctx.restore()}
};
/* Only canvases that are shown now (work sections keep every work in the DOM, one visible): the others are treated when they are switched in (window.kvTreat()). */
const shown=c=>!c.checkVisibility||c.checkVisibility({visibilityProperty:true});
async function run(){const els=[...document.querySelectorAll('canvas[data-kv]')].filter(shown);if(!els.length)return;let img;try{img=await load()}catch(e){return}
 for(const c of els){const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);const W=Math.max(1,Math.round((r.width||c.clientWidth||300)*dpr)),H=Math.max(1,Math.round((r.height||c.clientHeight||300)*dpr));if(c.width===W&&c.height===H&&c.dataset.done)continue;c.width=W;c.height=H;let o={};try{o=JSON.parse(c.dataset.opts||'{}')}catch(e){}
  (modes[c.dataset.kv]||modes.duotone)(c,img,c.dataset.crop||'60 0 440 1000',o);c.dataset.done='1';c.classList.add('kv-ready');const fb=c.parentElement&&c.parentElement.querySelector('[data-kv-fallback]');if(fb)fb.hidden=true}}
window.kvTreat=run;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(run,180)});
})();`;

// Markup helper for a treated image slot. The wrapper gets the size from the page's CSS.
export function kvSlot({mode = 'duotone', crop = crops.bust, opts = {}, cls = '', label = 'こてつ', slot = 'kv'} = {}) {
  return `<figure class="kv-slot ${cls}" data-slot="${slot}"><canvas data-kv="${mode}" data-crop="${crop}" data-opts='${JSON.stringify(opts)}' role="img" aria-label="${label}"></canvas><img data-kv-fallback alt="" src="${figureDataURL}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></figure>`;
}
export const kvCSS = `.kv-slot{position:relative;margin:0;overflow:hidden}.kv-slot canvas{position:absolute;inset:0;width:100%;height:100%;display:block}`;

export function fontsLink(query) {
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${query}&display=swap" rel="stylesheet">`;
}
