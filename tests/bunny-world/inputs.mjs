// 测试工具只旁观临时 Edge 的状态，动作通过浏览器输入事件或界面按钮触发。
import {camera} from './boundaries.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
async function observe({cdp,run}){
  const {result}=await cdp('Runtime.evaluate',{expression:`getEventListeners(document.querySelector('.bw .ink')).pointerdown[0].listener`,includeCommandLineAPI:true});
  const props=obj=>cdp('Runtime.getProperties',{objectId:obj.objectId,ownProperties:true});
  const scopes=(await props(result)).internalProperties.find(p=>p.name==='[[Scopes]]');
  const mount=(await props(scopes.value)).result.find(p=>p.value.description.includes('mount'));
  const s=(await props(mount.value)).result.find(p=>p.name==='s');
  await cdp('Runtime.callFunctionOn',{objectId:s.value.objectId,functionDeclaration:`function(){
    const s=this,canvas=document.querySelector('.ink');
    window.read=()=>structuredClone(s);
    window.sample=()=>{
      const {x,y,width,height}=canvas.getBoundingClientRect();
      return {t:performance.now(),x:s.x,z:s.z,mode:s.mode,face:s.face,zone:+document.querySelector('[data-go][aria-pressed=true]').dataset.go,
        garden:!document.querySelector('.bw .garden').hidden,house:!document.querySelector('.bw .vase').hidden,rect:[x,y,width,height]};
    };
    window.track=()=>{
      window.framesSeen=[sample()];
      function frame(){framesSeen.push(sample());window.observer=requestAnimationFrame(frame);}
      window.observer=requestAnimationFrame(frame);
    };
    window.endTrack=()=>{cancelAnimationFrame(observer);framesSeen.push(sample());return framesSeen};
  }`});
  assert.ok(await run('typeof read==="function"'));
}
const key=(b,key,up=false)=>b.cdp('Input.dispatchKeyEvent',{type:up?'keyUp':'keyDown',key,code:key===' '?'Space':key.length===1?'Key'+key.toUpperCase():key});
async function press(b,k){await key(b,k);await key(b,k,true);}
async function input(b,mobile,points){
  if(mobile){
    for(const [i,p] of points.entries()){
      await b.cdp('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]});await wait(55);
    }
    await b.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    for(const [i,p] of points.entries())await b.cdp('Input.dispatchMouseEvent',{type:i?'mouseMoved':'mousePressed',button:'left',buttons:1,clickCount:1,...p});
    await b.cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...points.at(-1),button:'left',buttons:0,clickCount:1});
  }
  await wait(100);
}
async function scene(b,mobile,points){
  const {s,w,h,left,top}=await b.run(`(()=>{const c=document.querySelector('.ink'),r=c.getBoundingClientRect();return {s:read(),w:c.clientWidth,h:c.clientHeight,left:r.x,top:r.y}})()`);
  const cam=camera(s,w,h),screen=points.map(([a,d,y=.1])=>{
    const [u,v]=cam.project(a,d,y);
    return {x:u+left,y:v+top};
  });
  for(const p of screen)assert.ok(await b.run(`document.elementFromPoint(${p.x},${p.y})?.classList.contains('ink')`),JSON.stringify(p));
  await input(b,mobile,screen);
}
export {observe,key,press,input,scene};
