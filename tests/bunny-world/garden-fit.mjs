// 不调用滚动或程序 click 代替触摸。全屏通过 userGesture 触发浏览器原生 API。
import {browser,url,out,shutdown,errors} from './browser.mjs';
import assert from 'node:assert/strict';import {setTimeout as wait} from 'node:timers/promises';import {writeFileSync} from 'node:fs';
const log=[];
try{
 const b=await browser(url,568,320,true);
 async function size(width,height){
  // CDP 改完视口的回包可能先于浏览器 resize。只等真实事件和两帧，不等待任何布局断言变绿。
  await b.run(`(()=>{
   const match=()=>innerWidth===${width}&&innerHeight===${height};window.turnReady=false;
   function done(){if(!match())return;removeEventListener('resize',done);requestAnimationFrame(()=>requestAnimationFrame(()=>window.turnReady=true))}
   if(match())done();else addEventListener('resize',done);
  })()`);
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
  await b.until(`window.turnReady&&innerWidth===${width}&&innerHeight===${height}`,6000);
 }
 async function tap(sel){
  const p=await b.run(`(()=>{const a=document.querySelector('${sel}'),r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:r.width>0&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&a.contains(document.elementFromPoint(x,y))&&!scrollY}})()`);
  assert.ok(p.ok,sel+' '+JSON.stringify(p));for(const [type,touchPoints] of [['touchStart',[{x:p.x,y:p.y}]],['touchEnd',[]]]){await b.cdp('Input.dispatchTouchEvent',{type,touchPoints});await wait(90)}
 }
 async function check(mode,w,h,phase){
  const data=await b.run(`(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect(),scene=rect('.ink').height;const bad=[...document.querySelectorAll('.garden button,.actions button,.walk button')].filter(b=>!b.disabled&&b.getClientRects().length).filter(b=>{const p=b.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2;return p.left<0||p.right>innerWidth||p.bottom>innerHeight||p.height<44||!b.contains(document.elementFromPoint(x,y))}).map(b=>b.textContent||b.className);return {bad,scene,bottom:rect('.bw').bottom,scrollY,full:!!document.fullscreenElement}})()`);
  log.push({mode,w,h,phase,...data});console.log(JSON.stringify(log.at(-1)));assert.deepEqual(data.bad,[]);assert.equal(data.scrollY,0);assert.equal(data.scene,h-132);assert.ok(data.bottom<=h);assert.equal(data.full,phase==='full');
  const expanded=`document.querySelector('.more').ariaExpanded`;
  await tap('.more');assert.equal(await b.run(expanded),'true');if(phase==='base')await b.snap(`garden-more-${w}-${mode}`);
  if(phase==='full'){
   // 系统确认框和 Esc 本身可能强制退出全屏；全屏折叠用触摸，退出后再测确认和 Esc。
   await tap('.more');await tap('[data-tool="grow"]');await tap('[data-tool="walk"]');assert.equal(await b.run('!!document.fullscreenElement'),true);return;
  }
  b.dialogs.push(false);await tap('.reset');assert.equal(b.dialogs.length,0);assert.equal(await b.run(expanded),'false');
  await tap('.more');for(const type of ['keyDown','keyUp'])await b.cdp('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape'});
  assert.equal(await b.run(expanded),'false');assert.equal(await b.run('document.activeElement.className'),'more');
  await tap('[data-tool="grow"]');await tap('[data-tool="walk"]');
 }
 await tap('[data-go="-1"]');await b.arrived();await b.until(`!document.querySelector('.garden').hidden`);
 for(const mode of [2,3]){
  await tap(`[data-mode="${mode}"]`);await wait(300);
  for(const [w,h] of [[568,320],[667,375],[844,390]]){
   await size(w,h);await check(mode,w,h,'base');
   for(const full of [true,false]){
    const res=await b.cdp('Runtime.evaluate',{expression:full?'document.documentElement.requestFullscreen()':'document.exitFullscreen()',userGesture:true,awaitPromise:true});assert.ok(!res.exceptionDetails,JSON.stringify(res.exceptionDetails));
    await wait(330);await check(mode,w,h,full?'full':'restored');
   }
   await size(h,w);await size(w,h);await check(mode,w,h,'rotated');
  }
 }
 assert.deepEqual(errors,[]);writeFileSync(new URL('garden-fit.json',out),JSON.stringify(log,null,2));console.log('横屏、全屏及返回、旋转共通过',log.length);
}finally{await shutdown()}
