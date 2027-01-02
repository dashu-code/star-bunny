// 单独观察冷、热花园；只在临时 HTML 插入性能标记。不修改正式网页和 passages 的路线/门槛。
import {browser,errors,shutdown,url} from './browser.mjs';
import {observe} from './inputs.mjs';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const [html,out,count='3',widths='844-2,1366-2']=process.argv.slice(2);
assert(out&&Number.isInteger(+count)&&+count>0);
const file=join(mkdtempSync(join(tmpdir(),'Bunny-Door-')),'garden.html');
let text=readFileSync(html==='current'?fileURLToPath(url):html,'utf8');
function time(label,from,to){
 const start=text.indexOf(from),end=text.indexOf(to,start)+to.length;
 assert(start>=0&&end>start&&start===text.lastIndexOf(from),from);
 text=text.slice(0,start)+`performance.mark('bw-${label}0'${label==='prepare'?',{detail:[spot,u]}':''});`+text.slice(start,end)+`performance.mark('bw-${label}1');`+text.slice(end);
}
time('prepare',"const plate=document.createElement('canvas');plate.width=16*u;",'detail={spot:spot,u,plate};');
time('blend','const [a,b]=cam.project(center,0);ctx.drawImage(detail.plate,','ctx.restore();');
writeFileSync(file,text);
const target=pathToFileURL(file).href+'#game/bunny-world',results=[];
const round=n=>Math.round(n*10)/10;
function stage(rows,from,to){
 const a=rows.slice(from+1,to+1).map((r,i)=>r[0]-rows[from+i][0]).sort((p,q)=>p-q);
 assert(a.length>0);
 return {at:round(rows[from][0]),ms:round(rows[to][0]-rows[from][0]),n:a.length,p95:round(a[Math.ceil(.95*a.length)-1]),max:round(a.at(-1))};
}
async function run(w,n){
 const mobile=w===844,h=mobile?390:768,b=await browser(target,w,h,mobile,true);
 await observe(b);
 await b.run(`window.framesSeen=[];requestAnimationFrame(function meter(){
   const s=read();framesSeen.push([performance.now(),readLens().amount,s.x,s.z]);requestAnimationFrame(meter);
 });`);
 async function tap(selector){
  const point=await b.run(`(()=>{
   const btn=document.querySelector('${selector}'),r=btn.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,s=read();
   if(btn.contains(document.elementFromPoint(x,y)))return {x,y,t:performance.now(),px:s.x,pz:s.z};
  })()`);assert(point,selector);const {x,y}=point;
  if(mobile){
   await b.cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await b.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else for(const type of ['mousePressed','mouseReleased'])await b.cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
  return point;
 }
 const trips=[];
 for(const pass of ['cold','return']){
  const {t,px,pz}=await tap('[data-go="-1"]');
  await b.until('readLens().site===-1&&framesSeen.at(-1)?.[1]===1');await b.arrived();
  const leave=await tap('.road');await b.until('framesSeen.at(-1)?.[1]===0');await b.arrived();
  const {rows,marks}=await b.run(`(()=>{
   const rows=framesSeen.splice(0);framesSeen.push(rows.at(-1));
   const marks=performance.getEntriesByType('mark').filter(e=>e.name.startsWith('bw-')).map(e=>[e.name,e.startTime,e.detail]);
   for(const [key] of marks)performance.clearMarks(key);return {rows,marks};
  })()`);
  const rise=rows.findIndex(r=>r[1]>0),top=rows.findIndex(r=>r[1]===1),fall=rows.findIndex((r,i)=>i>top&&r[1]<1),end=rows.findIndex((r,i)=>i>fall&&!r[1]);
  assert(rise>0&&top>=rise&&fall>top&&end>=fall);
  function span(name,index=0){
   const a=marks.filter(e=>e[0]==='bw-'+name+'0'),z=marks.filter(e=>e[0]==='bw-'+name+'1');
   assert.equal(a.length,z.length);if(!a.length)return null;
   const at=a[index][1],frame=rows.findIndex(r=>r[0]>=at);
   return {at:round(at),ms:round(z[index][1]-at),calls:a.length,...(a[index][2]?{site:a[index][2][0],scale:a[index][2][1]}:{}),frameMs:frame>0?round(rows[frame][0]-rows[frame-1][0]):null};
  }
  const firstMove=round(rows.find(r=>r[0]>t&&(r[2]!==px||r[3]!==pz))[0]-t);
  const prepare=span('prepare'),blend=span('blend');
  const builds=Array.from({length:prepare?.calls||0},(_,i)=>span('prepare',i));
  if(pass==='cold')assert(builds.some(v=>v.site===-1));
  assert(blend&&firstMove>=0);
  const trip={pass,click:round(t),firstMove,builds,blend,walk:stage(rows,0,rise-1),enter:stage(rows,rise-1,top),
   leave:round(leave.t),exit:stage(rows,fall-1,end),backOnStreet:round(rows.at(-1)[0]),
   slow:rows.slice(1).flatMap(([at,amount],i)=>at-rows[i][0]>45?[[round(rows[i][0]),round(at-rows[i][0]),round(amount)]]:[])};
  trips.push(trip);console.log(w,n,pass,firstMove,builds.map(b=>[b.site,b.scale,b.ms]),blend.ms,trip.enter.ms,trip.enter.max,trip.exit.ms);
 }
 assert.deepEqual(errors,[]);
 const device=await b.run(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'unverified'})()`);
 return {w,h,n,mode:2,device,trips};
}
for(let n=1;n<=+count;n++)for(const w of [844,1366])if(widths.split(',').includes(w+'-2')){
 try{results.push(await run(w,n));writeFileSync(out,JSON.stringify(results,null,1)+'\n');}finally{await shutdown()}
}
assert(results.length);
