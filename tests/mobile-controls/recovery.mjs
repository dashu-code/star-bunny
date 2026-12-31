import {assert,browser,file} from './edge.mjs';
import {center,pressed,ready,save} from './check.mjs';
import {rotate} from './full.mjs';
// 切到真实第 8 号擂台。仅在测试副本把受击剩余时间设在实触事件捕获阶段，以免慢机器先消耗 120ms。
export async function recovery(dir){
 const b=await browser(800,358,true),out={dash:[],rotation:[]};
 try{
  await b.goto(file(dir,0,'#duel/8'));await b.click('#go');await b.until(ready,11000);
  await b.run(`qa.s.p[1].stun=90`);
  const dash=await center(b,'dash',1),slash=await center(b,'slash',2);
  for(const stun of [.45,.12,0]){
   await b.run(`qa.calls.length=0;addEventListener('pointerdown',()=>{
    const p=qa.s.p[0];Object.assign(p,{stun:${stun},cd:0,sd:0,guard:0,burst:0,swing:null,hold:0,meter:100});qa.pad.sync();
    window.atContact=Object.fromEntries([...document.querySelectorAll('#bunnyPad [data-bp]')].map(b=>[b.dataset.bp,[b.getAttribute('aria-disabled'),b.dataset.status]]));
   },{once:true,capture:true})`);
   await b.fingers('Start',dash);await b.fingers('End');
   const status=await b.run('window.atContact'),calls=await b.run('qa.calls');
   for(const k of ['dash','heavy','block','nova','leap'])assert.deepEqual(status[k],stun>.16?['true','硬直']:['false',''],k);
   assert.equal(status.slash[0],'false');assert.deepEqual(calls,stun>.16?[]:['dash']);
   if(stun>.16){await b.shot('arena-stunned');await b.until('qa.s.p[0].stun===0');assert.equal(await b.run('qa.s.p[0].cd'),0)}
   else await b.until('qa.s.p[0].cd>0');
   out.dash.push({stun,status,calls,cd:await b.run('qa.s.p[0].cd')});await b.until('!qa.s.p[0].burst');
  }
  // 三指中的跳跃在连斩刚起手时不是有效请求，进入最后 160ms 才可排队。
  out.swing=[];
  for(const time of [0,.20]){
   await b.run(`qa.calls.length=0;addEventListener('pointerdown',()=>{
    Object.assign(qa.s.p[0],{ground:true,jumps:0,hold:0,stun:0,swing:{kind:'jab',time:${time},face:1,done:true}});
    qa.pad.sync();window.atSwing=document.querySelector('[data-bp=leap]').dataset.status;
   },{capture:true,once:true})`);
   await b.fingers('Start',await center(b,'leap',3));await b.fingers('End');
   const result=await b.run('[window.atSwing,qa.calls]');assert.deepEqual(result,time?['',['leap']]:['收招',[]]);
   if(time){await b.until('qa.s.p[0].jumps===1');await b.until('qa.s.p[0].ground')}
   else{await b.until('!qa.s.p[0].swing');assert.equal(await b.run('qa.s.p[0].jumps'),0)}
   out.swing.push({time,result});
  }
  await b.run(`qa.s.p[0].stun=.45;qa.pad.sync()`);await b.fingers('Start',slash);await b.until(`qa.controls[0].held&&!!qa.s.p[0].swing`);await b.fingers('End');
  await b.click('#full',720);await b.until('!!document.fullscreenElement');
  const read=`[qa.controls[0].x,qa.controls[0].y,qa.controls[0].held,qa.pad.axis,qa.pad.slash,${pressed}]`;
  for(let n=0;n<5;n++){
   const a=await center(b,'stick',1,.92),f=await center(b,'slash',2);
   await b.fingers('Start',a);await b.fingers('Start',a,f);await b.until('qa.controls[0].held&&qa.controls[0].x>0');
   const before=await b.run(read);assert.deepEqual(before[5],['slash','stick']);
   await rotate(b,390,844);const cleared=await b.run(read);assert.deepEqual(cleared,[0,0,false,null,false,[]]);
   out.rotation.push({before,cleared});await b.fingers('End');await rotate(b,800,358);assert.deepEqual(await b.run(read),cleared);
  }
  save('recovery',out);console.log('OK 800×358 反击硬直 .45 拒绝、.12 缓冲、0 直接闪避；按住连斩、全屏旋转 5 轮松手前归零');
 }catch(e){await b.shot('failed-recovery').catch(()=>{});throw e}finally{await b.close()}
}
