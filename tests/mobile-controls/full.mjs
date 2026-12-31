import {assert,browser,wait,file} from './edge.mjs';
import {center,pressed,check,ready,frame,save} from './check.mjs';
// 先布置监听再向 Edge 请求旋转。只有目标 viewport 的 resize 和其后的渲染帧均到达才检查。
export async function rotate(b,width,height){
 await b.run(`(()=>{
  window.rotationFrame=null;
  const done=()=>{
   if(innerWidth!==${width}||innerHeight!==${height})return;
   removeEventListener('resize',done);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{window.rotationFrame=[innerWidth,innerHeight]}));
  };
  addEventListener('resize',done);
 })()`);
 await b.cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
 await b.until(`window.rotationFrame?.[0]===${width}&&window.rotationFrame?.[1]===${height}`,4500);
}
export async function fullscreen(dir){
 const b=await browser(800,358);const result={};
 try{
  for(const [title,url,go,waitFor] of [
   ['arena',file(dir,0,'#duel/8'),'#go',ready],['night',file(dir,1),'#start',ready],
   ['crew',file(dir,0,'#party/0'),'#start',ready]
  ]){
   await b.goto(url);await b.click(go);await b.until(waitFor,8500);
   const f=await b.point('#full');await b.tap(f);assert(!await b.run('!!document.fullscreenElement'));
   await b.fingers('Start',f);await b.fingers('Move',{x:f.x-82,y:f.y+9});await wait(650);await b.fingers('End');
   assert(!await b.run('!!document.fullscreenElement'));
   await b.click('#full',700);await b.until('!!document.fullscreenElement');
   await wait(180);result[title]=await frame(b,[44,0,712,358]);
   assert(await b.run(`[...document.querySelectorAll('header,footer,#mobile,#touch,#controls,#stickerTray')].every(el=>!el.getClientRects().length)`));
   await b.shot('fullscreen-'+title);
   if(title==='arena'){
    await b.cdp('Emulation.setSafeAreaInsetsOverride',{insets:{left:35,right:16,bottom:18,top:6}});
    await wait(200);await check(b,'#bunnyPad button');
    assert(await b.run(`[...document.querySelectorAll('#bunnyPad button')].filter(el=>el.getClientRects().length).every(el=>{const r=el.getBoundingClientRect();return r.left>=35&&r.right<=784&&r.bottom<=340&&r.top>=6})`));
    await b.shot('safe-insets');await b.cdp('Emulation.setSafeAreaInsetsOverride',{insets:{}});await wait(120);
    const l=await center(b,'stick',1,.9),r=await center(b,'slash',2);
    await b.fingers('Start',l);await b.fingers('Start',l,r);assert.deepEqual(await b.run(pressed),['slash','stick']);
    await rotate(b,390,844);assert.deepEqual(await b.run(pressed),[]);
    await b.fingers('End');await rotate(b,800,358);
   }
   await wait(850);await b.click('#full',690);await b.until('!document.fullscreenElement');
   console.log('OK 全屏短按/移出/长按进入退出',title);
  }
  save('fullscreen',result);
 }catch(e){await b.shot('failed-fullscreen').catch(()=>{});throw e}finally{await b.close()}
}
