// 等待本局真实潮位，不跳时钟。在浅石上跨过涨潮，踏上岸后再触发一次绕路。
import {browser,url,shutdown,errors,out} from './browser.mjs';
import {observe,input,scene} from './inputs.mjs';
import {writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const results=[];
try{
 for(const mode of [2,3]){
  const b=await browser(url,844,390,true);await observe(b);if(mode===3)await b.tap('[data-mode="3"]');
  const steps=[],label=`document.querySelector('.level')?.innerText||''`;
  const step=async name=>{
   const {x,z}=await b.run('read()'),level=await b.run(label);steps.push({name,x,z,level});console.log(mode,name,x,z,level);await b.snap(`sea-${mode}-${name}`);
  };
  const at=(x,z)=>b.run(`Math.hypot(read().x-(${x}),read().z-${z})<.09`);
  await b.tap('.atlas');await b.tap('[data-act=visitWest]');await b.arrived();await step('shore');
  assert.ok(await at(-7.4,13.04));
  for(const p of [[-5.1,13.03],[-3.55,12.95],[-3.56,11.52]]){
    await scene(b,true,[[...p,0]]);await b.arrived();assert.ok(await at(...p),'未到浅石 '+JSON.stringify(await b.run('read()')));
  }
  await step('crossing');await b.until(`(${label}).includes('护航')`);await step('standing');
  assert.ok(await at(-3.56,11.52));await b.run('track()');
  await scene(b,true,[[-2.33,10.62,0]]);await b.arrived();await step('high');
  assert.ok(await b.run(`(${label}).includes('秒退潮')`));await b.tap('.atlas');await b.tap('[data-act=visitWest]');await b.arrived();
  const detour=await b.run('endTrack()');assert.ok(detour.some(f=>f.z>11.46&&f.x< -7.9));assert.ok(await at(-7.4,13.04));
  await step('around');await b.tap('.atlas');await b.until(`(${label}).includes('浅滩开放')`);await step('ebbed');
  await b.run('track()');await b.tap('[data-act=visitEast]');await b.arrived();assert.ok(await at(7.4,13.04));
  const shortcut=await b.run('endTrack()');assert.ok(shortcut.some(f=>Math.abs(f.x+3.5)<.47&&Math.abs(f.z-11.8)<.7));
  const track=frames=>frames.map(f=>[Math.round(f.t-frames[0].t),+f.x.toFixed(2),+f.z.toFixed(2)]);
  results.push({mode,steps,detour:track(detour),shortcut:track(shortcut)});await shutdown();
 }
 assert.deepEqual(errors,[]);writeFileSync(new URL('tide.json',out),JSON.stringify(results)+'\n');console.log('OK 两种视角涨潮、留路、绕行、等退、近路');
}finally{await shutdown();}
