// 原入口实走。只读取挂载状态；移动、物件命中、换视角及重进全部使用浏览器操作。
import {browser,url,out,errors,home,shutdown} from './browser.mjs';
import {observe,press,scene,input,key} from './inputs.mjs';
import {openFloor,obstacles,blank} from './boundaries.mjs';
import {film} from './film.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const report={source:'Edge / local build / CDP input, no state edits',runs:[]};
const record=process.argv.includes('--film');
async function walk(b,w,h,mode){
 const touch=w!==1366,tag=`coast-${w}-${mode}d-`,steps=[];
 const state=()=>b.run('read()');await observe(b);
 async function click(sel){
   const p=await b.run(`(()=>{const el=document.querySelector('${sel}');if(!el||el.disabled||!el.getClientRects().length)return null;
     const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,hit:el.contains(document.elementFromPoint(x,y))}})()`);
   assert.ok(p?.hit,sel+' '+JSON.stringify(p)+' '+await b.run(`document.body.innerText.slice(-310)`));
   await input(b,touch,[p]);await b.arrived();
 }
 async function view(n){const s=await state();await click(`[data-mode="${n}"]`);assert.deepEqual(await state(),{...s,mode:n});}
 async function mark(name,photo=false){
   const {x,z,mode,carry,tide}=await state();steps.push({name,x:+x.toFixed(4),z:+z.toFixed(4),mode,carry,tide});
   console.log(tag+name,x.toFixed(2),z.toFixed(2),tide.signal.join(''),carry,tide.wick,tide.lantern,tide.hung);
   if(photo)await b.snap(tag+name);
 }
 async function ground(x,z,height=0){
   await scene(b,touch,[[x,z,height]]);await b.arrived();
   const v=await state();assert.ok(Math.hypot(v.x-x,v.z-z)<.11,JSON.stringify({x,z,got:[v.x,v.z],mode:v.mode,ui:await b.run(`document.querySelector('.help').textContent`)}));
 }
 const act=id=>click(`[data-act="${id}"]`);
 if(mode===3)await view(3);
 await click('.atlas');await mark('chart',true);await click('.atlas');
 await click('[data-go="-1"]');await click('.road');
 assert.equal((await state()).x,-7);
 const clip=record&&w===844&&mode===2?await film(b,new URL('coast-loop.webm',out)):null;
 let video;
 try{
   await b.run('track()');await mark('start');
   if(!touch){
     await key(b,'s');try{await b.until('read().z>=4.06');}finally{await key(b,'s',true);}
   }else{await ground(-7,3.11);await ground(-7,4.31);}
   for(const p of [[-6.36,5.66],[-6.34,6.96],[-6.34,8.58],[-7.85,8.36]])await ground(...p);
   await act('pollen');if(touch)await act('bloom');else await press(b,'f');
   const bud=await state();assert.equal(bud.carry,2);assert.equal(bud.tide.visitor,2);await mark('flower',true);
   await wait(480);await ground(-6.18,8.74);await ground(-4.53,8.74);await ground(-3.46,8.74);
   await mark('west');await ground(-1.86,8.88,.14);await ground(0,7.69,.14);await ground(1.86,8.88,.14);
   assert.deepEqual((await state()).tide.signal,[0,1,2]);await mark('sail');await wait(940);
   await ground(0,10.46);await mark('harbour',true);await wait(410);await act('receive');assert.equal((await state()).tide.wick,0);
   await ground(1.95,9.53);await ground(3.31,8.76);await ground(4.64,8.76);await mark('east');
   await ground(6.32,8.6);await ground(7.94,8.39);await act('weave');assert.equal((await state()).tide.lantern,2);
   await ground(7,9.49);await act('hang');assert.deepEqual((await state()).tide.hung,[-1,2,-1]);
   await ground(6.05,8.85);await mark('terrace',true);await wait(480);
   await view(5-mode);await mark('flip',true);await wait(480);await view(mode);
   for(const p of [[6.65,7.49],[6.67,6.39],[7,4.57],[7,3.28],[7,2]])await ground(...p);
   await mark('back',true);await ground(7,.43);await ground(7,-1.22);await ground(7,-2.82);
   await mark('house',true);assert.ok(!await b.run('!!document.querySelector(".context [data-walk]")'));
   await scene(b,touch,[[5.27,-3.24,.53]]);await b.arrived();await act('sit');assert.equal((await state()).rest,0);
   await act('rise');await click('.road');await mark('exit');
   for(const x of [5.5,4,2.5,1,0,-1,-2.5,-4,-5.5,-7])await ground(x,2);
   await mark('loop');const end=await state();
   assert.ok(Math.hypot(end.x+7,end.z-2)<.11);assert.deepEqual(end.tide.hung,[-1,2,-1]);
   const frames=await b.run('endTrack()'),boxes=obstacles(blank());let distance=0,maxStep=0;
   for(let i=0;i<frames.length;i++){
     const v=frames[i];assert.ok(openFloor(v.x,v.z,boxes));assert.deepEqual(v.rect,frames[0].rect);
     if(i===0)continue;
     const q=frames[i-1],d=Math.hypot(v.x-q.x,v.z-q.z);maxStep=Math.max(maxStep,d);distance+=d;
   }
   assert.ok(maxStep<=.33601&&distance>48,JSON.stringify({maxStep,distance}));
   const last=await state();await wait(330);assert.deepEqual(await b.run(home),last);
   if(clip)video=await clip();
   await b.cdp('Page.reload');await b.until(`document.querySelector('.save')?.textContent.includes('已恢复')`);await observe(b);
   assert.deepEqual(await state(),last);await view(5-mode);await mark('restored');
   report.runs.push({w,h,mode,touch,steps,distance,maxStep,frames:frames.length,video,
     track:frames.map(v=>[Math.round(v.t-frames[0].t),+v.x.toFixed(3),+v.z.toFixed(3),v.mode])});
 }catch(e){if(clip&&!video)await clip().catch(()=>{});await b.snap(tag+'error');throw e;}
}
try{
 for(const [w,h] of [[844,390],[1366,768],[390,844]])for(const mode of [2,3]){
   if(process.argv.includes('--one')&&!process.argv.includes(`${w}-${mode}`))continue;
   const b=await browser(url,w,h,w!==1366);await walk(b,w,h,mode);
   await b.cdp('Page.navigate',{url:'about:blank'});
 }
 assert.deepEqual(errors,[]);writeFileSync(new URL('coast-runs.json',out),JSON.stringify(report)+'\n');console.log('OK',report.runs.length,'整圈');
}finally{await shutdown();}
