// 原始时钟。每趟单独启动 Edge、临时配置、DPR 1，不录屏、不替换动画、不预走。
import {browser,url,errors,shutdown} from './browser.mjs';
import {observe} from './inputs.mjs';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [html,output,reps='3',only='']=process.argv.slice(2),runs=[];
assert.ok(output,'需传入 HTML 路径、结果 JSON 路径');
assert.ok(Number.isInteger(+reps)&&+reps>0);
const target=html==='current'?url:pathToFileURL(html).href+'#game/bunny-world';
function gaps(rows){
 if(rows.length<2)return {n:0,p95:null,max:null};
 const a=rows.slice(1).map((v,i)=>v[0]-rows[i][0]).sort((u,v)=>u-v),round=n=>Math.round(n*10)/10;
 return {n:a.length,p95:round(a[Math.ceil(a.length*.95)-1]),max:round(a.at(-1))};
}
async function single(w,mode,n){
 const h=w===844?390:768,m=w===844;
 // 仅用空白页设置视口和观测器，首次导航不预载应用。
 const b=await browser(target,w,h,m,true);await observe(b);
 const rec={w,h,mode,n,renderer:process.argv.includes('--native')?'Edge default DPR1':process.argv.includes('--cpu')?'Edge --disable-gpu DPR1':'Edge SwiftShader DPR1',blankReady:process.argv.includes('--blank-ready'),trips:[]};
 rec.observedAt=await b.run(`(()=>{window.passes=[];requestAnimationFrame(function meter(){const s=read(),l=readLens();passes.push([performance.now(),l.amount,s.x,s.z,s.mode]);requestAnimationFrame(meter)});return performance.now()})()`);
 async function tap(sel){
  const pos=await b.run(`(()=>{const e=document.querySelector('${sel}'),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;const s=read();return e.contains(document.elementFromPoint(x,y))?{x,y,t:performance.now(),px:s.x,pz:s.z}:null})()`);assert.ok(pos,sel);
  const {x,y}=pos;
  if(m){await b.cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await b.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else for(const type of ['mousePressed','mouseReleased'])await b.cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
  return pos;
 }
 if(mode===3){await tap('[data-mode="3"]');await b.until('read().mode===3');}
 for(const id of [-1,1,0]){
  const {t:click,px,pz}=await tap(`[data-go="${id}"]`);
  await b.until(`readLens().site===${id}&&readLens().amount===1&&passes.at(-1)?.[1]===1`);await b.arrived();
  const {t:leave}=await tap('.road');await b.until('readLens().amount===0&&passes.at(-1)?.[1]===0');await b.arrived();
  const d=await b.run('(()=>{const d=passes.splice(0);passes.push(d.at(-1));return d})()'),rise=d.findIndex(r=>r[1]>0),top=d.findIndex(r=>r[1]===1),fall=d.findIndex((r,i)=>i>top&&r[1]<1),stop=d.findIndex((r,i)=>i>fall&&r[1]===0);
  assert.ok(rise>0&&top>=rise&&fall>top&&stop>=fall&&d.at(-1)[4]===mode,JSON.stringify([rise,top,fall,stop]));
  const span=(i,j)=>({ms:Math.round(d[j][0]-d[i-1][0]),...gaps(d.slice(i-1,j+1))});
  const trip={id,click:Math.round(click),leave:Math.round(leave),firstMove:Math.round(d.find(v=>v[0]>click&&(v[2]!==px||v[3]!==pz))?.[0]-click),walk:gaps(d.slice(0,rise)),enter:span(rise,top),exit:span(fall,stop),all:gaps(d)};
  if(id===-1){const cold=await b.run('coldFrames');rec.firstFrame=Math.round(cold[1]);rec.startup=gaps(cold.map(t=>[t]));}
  rec.trips.push(trip);
 }
 rec.device=await b.run(`(()=>{const g=document.createElement('canvas').getContext('webgl');if(!g)return '无 WebGL';const ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)})()`);
 assert.deepEqual(errors,[]);return rec;
}
for(let n=1;n<=Number(reps);n++)for(const w of [844,1366])for(const mode of [2,3]){
 if(only&&!only.split(',').includes(w+'-'+mode))continue;
 try{const r=await single(w,mode,n);runs.push(r);console.log(n,w,mode,r.trips.map(x=>[x.firstMove,x.walk.max,x.enter.ms,x.enter.max,x.exit.ms,x.exit.max]));
 writeFileSync(output,JSON.stringify(runs,null,1)+'\n');}finally{await shutdown()}
}
assert.ok(runs.length);
if(html==='current')for(const {w,mode,n,trips} of runs)for(const t of trips)for(const side of ['enter','exit']){
 const ms=t[side].ms;
 assert.ok(ms>=390&&ms<=730,JSON.stringify({w,mode,n,id:t.id,side,ms}));
}
if(html==='current'&&process.argv.includes('--native'))for(const {w,mode,n,trips,device} of runs){
 assert.ok(device&&!/SwiftShader|无 WebGL|Basic Render|llvmpipe|software/i.test(device),'请单独标记软件渲染：'+device);
 for(const {id,walk,enter,exit} of trips){
  for(const part of [walk,enter,exit])assert.ok(part.n>0&&part.p95<=50,JSON.stringify({w,mode,n,id,part}));
  for(const door of [enter,exit])assert.ok(door.max<=200,JSON.stringify({w,mode,n,id,door}));
 }
}
