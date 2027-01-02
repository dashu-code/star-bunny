// 真实离线入口和浏览器指针；只读位置、投影和作品，无注入胜负或存档。
import {browser,url,home,shutdown,out,errors} from './browser.mjs';
import {camera} from './boundaries.mjs';
import {observe,input,press,key} from './inputs.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync} from 'node:fs';
import {film} from './film.mjs';
import assert from 'node:assert/strict';
const runs=[],record=process.argv.includes('--film');
async function visit(w,h,mode){
 const touch=w!==1366,tag=`shores-${w}-${mode}-`,b=await browser(url,w,h,touch),steps=[];
 const state=()=>b.run('read()');await observe(b);
 async function check(name,photo=true){
  const ui=await b.run(`(()=>{const r=document.querySelector('.bw').getBoundingClientRect();return {left:r.x,bottom:r.bottom,top:scrollY,buttons:[...document.querySelectorAll('.bw button')].filter(o=>o.getClientRects().length&&!o.disabled).map(o=>{const u=o.getBoundingClientRect(),x=u.x+u.width*.5,y=u.y+u.height*.5;return [o.textContent,Math.round(x),Math.round(y),o.contains(document.elementFromPoint(x,y))&&u.bottom<=innerHeight+.5&&u.x>=0&&u.right<=innerWidth+.5]})}})()`);
  const {x,z,mode,works,carry}=await state();steps.push({name,x,z,mode,lines:works.lines.length,coral:works.reef.length,wall:works.wall,carry,ui});
  console.log(tag+name,x,z,works.lines.length,works.reef.length,ui.buttons.filter(k=>!k.at(-1)));
  if(photo)await b.snap(tag+name);
  assert.ok(!ui.top&&ui.bottom<=h+1&&ui.buttons.every(k=>k.at(-1)),JSON.stringify(ui));
 }
 async function tap(selector){
  const p=await b.run(`(()=>{const e=document.querySelector('${selector}');if(!e||e.disabled)return null;const u=e.getBoundingClientRect(),x=u.x+u.width/2,y=u.y+u.height/2;return e.contains(document.elementFromPoint(x,y))?{x,y}:null})()`);
  assert.ok(p,selector+': '+await b.run('document.body.innerText.slice(-315)'));
  await input(b,touch,[p]);await b.arrived();
 }
 const act=name=>tap(`[data-act=${name}]`);
 const change=async n=>{const before=await state();await tap(`[data-mode="${n}"]`);assert.deepEqual(await state(),{...before,mode:n});};
 let site=0;
 async function stroke(points){
  const {rect}=await b.run('sample()');const [left,top,width,height]=rect;
  const cam=camera(await state(),width,height,undefined,{focus:site,amount:1});
  const touches=points.map(([x,z])=>{const [a,d]=cam.project((site?7.4:-7.4)+(x-120)/50,15.12+(z-70)/50,site?.22:.25);return {x:left+a,y:top+d};});
  for(const {x,y} of touches)assert.ok(await b.run(`document.elementFromPoint(${x},${y})?.classList.contains('ink')`),JSON.stringify({x,y,site}));
  await input(b,touch,touches);
 }
 if(mode===3)await change(3);
 const clip=record?await film(b,new URL(tag+'trip.webm',out)):null;let video;
 try{
  await b.run('track()');await tap('.atlas');await check('map');await act('visitWest');await check('west');
  await act('study');await wait(550);await check('dive');await stroke([[15,29],[39,61],[108,122],[156,79],[221,41]]);
  await wait(390);await act('reef');await act('reef');await stroke([[103,37]]);
  assert.deepEqual((await state()).works.reef.at(-1),[1,103,37]);await act('reef');await stroke([[202,99]]);await check('reef');
  await change(5-mode);await check('dive-flip');await change(mode);
  await act('net');await stroke([[202,99]]);assert.equal((await state()).works.reef.length,4);
  await act('feed');await stroke([[26,74],[76,116],[121,92],[142,31],[185,22]]);await wait(580);
  await act('shore');await tap('.atlas');await act('visitEast');await check('east');site=1;
  await act('study');await wait(580);await check('art-start',false);
  const shape=[[34,90],[44,64],[68,50],[78,55],[85,43],[90,18],[99,11],[108,21],[106,47],[119,41],[144,13],[157,10],[162,17],[153,36],[142,52],[168,70],[170,92],[157,110],[121,121],[76,119],[49,112],[34,90]];
  await stroke(shape);await act('dye');await act('nib');await stroke([[78,72],[80,84]]);await stroke([[130,72],[132,84]]);
  await stroke([[96,90],[100,97],[109,94],[114,98],[120,92]]);await act('dye');await act('nib');await stroke([[15,114],[54,133],[153,126],[212,99],[231,69],[205,52],[180,51]]);
  const {works}=await state();assert.equal(works.lines.length,5);assert.equal(works.lines[0].length,2+2*shape.length);
  assert.ok(works.lines[0].slice(2).every((x,i)=>Math.abs(x-shape.flat()[i])<=1));
  await check('painting');await act('fly');await wait(830);await check('flight');await change(5-mode);await check('flight-flip');await change(mode);
  await act('frame');assert.ok((await state()).works.wall);await act('shore');await tap('[data-go="1"]');await wait(550);
  await check('wall');const last=await state();assert.equal(last.x,7);assert.equal(last.z,-2.82);assert.deepEqual(last.works,{...works,wall:true});
  const frames=await b.run('endTrack()');let maxStep=0;
  for(let i=1;i<frames.length;i++)maxStep=Math.max(maxStep,Math.hypot(frames[i].x-frames[i-1].x,frames[i].z-frames[i-1].z));
  assert.ok(maxStep<=.33601);assert.deepEqual(await b.run(home),last);
  if(clip)video=await clip();
  await b.cdp('Page.reload');await b.until(`document.querySelector('.save')?.textContent.includes('已恢复')`);await observe(b);assert.deepEqual(await state(),last);
  if(!touch){await tap('.road');await tap('.atlas');await act('visitEast');await press(b,'f');await wait(550);await key(b,' ');await press(b,'ArrowRight');await press(b,'ArrowRight');await key(b,' ',true);assert.equal((await state()).works.lines.length,6);await b.click('.undo');assert.deepEqual((await state()).works,last.works);await press(b,'Escape');}
  runs.push({w,h,mode,touch,maxStep,steps,frames:frames.length,video});
 }catch(e){if(clip&&!video)await clip().catch(()=>{});await b.snap(tag+'error');throw e;}
 await b.cdp('Page.navigate',{url:'about:blank'});await shutdown();
}
try{
 for(const [w,h] of [[844,390],[568,320],[667,375],[390,844],[1366,768]])for(const mode of [2,3]){
  if(process.argv.includes('--one')&&!process.argv.includes(w+'-'+mode))continue;
  await visit(w,h,mode);
 }
 assert.deepEqual(errors,[]);writeFileSync(new URL('shores.json',out),JSON.stringify(runs)+'\n');console.log('OK 双支路测试',runs.length);
}finally{await shutdown();}
