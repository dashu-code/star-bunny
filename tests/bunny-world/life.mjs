// 在新配置内走完一轮空手游玩与一次携花回家。没有通过调试协议写入位置或作品。
import {browser,url,out,errors,home,shutdown} from './browser.mjs';
import {nearby} from './boundaries.mjs';
import {observe,press,scene} from './inputs.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const steps=[];
async function life(b,mobile){
  await observe(b);const read=()=>b.run('read()');
  const click=async sel=>{
    const status=await b.run(`(()=>{const el=document.querySelector('${sel}');return !!el&&!el.disabled&&!!el.getClientRects().length})()`);
    assert.ok(status,sel+' / '+await b.run(`document.body.innerText.slice(-240)`));
    if(mobile)await b.tap(sel);else await b.click(sel);await b.arrived();
  };
  const step=async(name,photo=false)=>{
    const s=await read();console.log(name,s.x,s.z,s.mode,s.stars);
    steps.push({name,device:mobile?'390x844 touch':'1366x768 mouse',s});
    if(photo)await b.snap((mobile?'touch-':'life-')+name);
  };
  const act=(name,arg='')=>click(`[data-act="${name}"]${arg!==''?'[data-arg="'+arg+'"]':''}`);
  const go=n=>click(`[data-go="${n}"]`),walk=id=>click(`[data-walk="${id}"]`);
  const mode=async n=>{const s=await read();await click(`[data-mode="${n}"]`);assert.deepEqual(await read(),{...s,mode:n});};
  const ground=async(x,z,h=0)=>{await scene(b,mobile,[[x,z,h]]);await b.arrived();};
  if(mobile)await mode(3);
  await go(0);assert.ok(nearby(await read(),'counter'));
  await act('paper');await act('ink');await act('ink');await act('stamp');assert.equal((await read()).letter,5);await step('stamp',true);
  await walk('post');assert.ok(nearby(await read(),'post'));assert.deepEqual((await read()).post,[]);
  if(mobile)await act('send');else await press(b,'f');
  assert.deepEqual((await read()).post,[5]);await step('send',true);
  await walk('mail');assert.ok(nearby(await read(),'mail'));assert.equal((await read()).album.length,0);
  await act('collect');await act('show');assert.equal((await read()).exhibit,0);assert.deepEqual((await read()).album,[5]);await step('exhibit',true);
  await go(0);if((await read()).stars.length)await act('lights');
  // 星灯与投信是独立玩法。走出感应圈再回来才能熄灭。
  for(const [x,z] of [[1.31,-1.49],[.68,-.51],[2,-.47]])await ground(x,z);
  const sky=(await read()).stars;assert.deepEqual(sky,[4,3,5]);await wait(280);assert.deepEqual((await read()).stars,sky);
  await step('stars',true);await ground(.68,-.51);assert.deepEqual((await read()).stars,[4,5]);await click('.undo');assert.deepEqual((await read()).stars,sky);
  await go(1);assert.ok(await b.run(`!document.querySelector(".context [data-walk]")`));await ground(5.27,-3.24,.53);assert.ok(nearby(await read(),0));await act('sit');assert.equal((await read()).rest,0);await step('couch',true);
  await mode(mobile?2:3);await step('couch-flip',!mobile);await act('rise');assert.equal((await read()).rest,-1);
  await go(1);assert.ok(await b.run(`!document.querySelector(".context [data-walk]")`));await ground(8.77,-3.49,.43);assert.ok(nearby(await read(),1));await act('sleep');assert.equal((await read()).rest,1);await step('sleep',true);await act('rise');
  await go(1);await act('plan');await act('furn',2);
  await ground(7,-1.39,.15);assert.ok(await b.run(`document.querySelector('[data-act="apply"]').disabled`));
  await ground(5.78,-1.79,.15);await act('spin');await step('preview',!mobile);await act('apply');
  let table=(await read()).furn[2];assert.ok(Math.hypot(table[0]-5.78,table[1]+1.79)<.055);assert.equal(table[2],1);
  await step('table',true);await ground(table[0],table[1],.38);assert.ok(nearby(await read(),2));
  await act('plan');await act('furn',2);await ground(5.81,-1.13,.15);await act('spin');await act('apply');
  table=(await read()).furn[2];assert.ok(Math.hypot(table[0]-5.81,table[1]+1.13)<.055);assert.equal(table[2],2);await step('moved');
  if(!nearby(await read(),2))await ground(table[0],table[1],.38);
  await act('plan');await act('furn',2);await act('pack');assert.equal((await read()).furn[2],null);await click('.undo');assert.deepEqual((await read()).furn[2],table);
  await go(-1);await click('[data-color="4"]');await ground(-8.13,-2.03,.1);await click('.take');assert.equal((await read()).carry,4);
  await go(1);assert.equal((await read()).carry,4);await mode(mobile?3:2);await click('.vase');assert.deepEqual((await read()).vase,[4]);await step('home',true);
  const last=await read();assert.deepEqual(await b.run(home),last);
  await b.cdp('Page.navigate',{url:'about:blank'});await wait(280);await b.cdp('Page.navigate',{url});
  await b.until('document.querySelector(".save")?.textContent.includes("已恢复")');await observe(b);
  assert.deepEqual(await read(),last);await step('return',true);await mode(mobile?2:3);await step('return-flip',true);
  b.dialogs.push(false);await click('.reset');const old=await read();assert.deepEqual(old,{...last,mode:mobile?2:3});
  b.dialogs.push(true);await click('.reset');assert.deepEqual((await read()).album,[]);await click('.undo');assert.deepEqual(await read(),old);
}
try{
  await life(await browser(url,1366,768,false),false);
  await life(await browser(url,390,844,true),true);
  assert.deepEqual(errors,[]);writeFileSync(new URL('life.json',out),JSON.stringify(steps,null,1)+'\n');
  console.log('通过：两次普通时钟寄取/星灯/家具/坐睡/抱花/重进/重置撤销。');
}finally{await shutdown();}
