// 边界状态只注入到第二个隔离 QA 副本。实际命中、CD、胜负和输入均走原引擎。
import {assert,wait,browser,file} from './edge.mjs';
import {pad,visible,pressed,ready,frame,center,two,check,save} from './check.mjs';
export async function engine(dir,group){
 const b=await browser(),report={};
 async function startDuel(i){
  await b.goto(file(dir,0,'#duel/'+i));await b.click('#go');
  await b.run('qa.s.count=.05');await b.until(`qa.s.mode==='fight'`);await wait(70);
  await b.run('qa.s.p[1].stun=40');
 }
 try{
  if(group==='arena'){
   await startDuel(8);
   const move=await center(b,'stick',1,.91),act=await center(b,'slash',2);
   await two(b,move,act);
   assert.equal(await b.run('qa.controls[0].held||!!qa.controls[0].x'),false);
   // 旧位置中只有真正的新 DOM 按钮能出招；直接点画布不得再走七等分。
   await b.run('qa.calls.length=0');
   for(let i=0;i<7;i++){
    const point=await b.run(`(()=>{const r=document.querySelector('#field').getBoundingClientRect(),x=r.x+(${i}+.5)*r.width/7,y=r.y+620*r.height/660;
     return {x,y,kind:document.elementFromPoint(x,y).closest('[data-bp]')?.dataset.bp||'field'}})()`);
    const n=await b.run('qa.calls.length');await b.tap(point);
    const sent=await b.run(`qa.calls.slice(${n})`);
    if(['field','stick'].includes(point.kind))assert.deepEqual(sent,[]);else assert(sent.length<=1&&sent.every(v=>v===point.kind));
   }
   await startDuel(8);
   await b.fingers('Start',move);await b.fingers('Start',move,act);await b.until(`qa.s.p[0].swing?.kind==='launch'`);
   assert.equal(await b.run(`qa.s.p[0].x>320&&qa.controls[0].held&&qa.s.p[0].swing?.kind==='launch'`),true);
   assert.deepEqual(await b.run('qa.calls'),['slash']);
   await b.fingers('Cancel');await wait(55);assert.deepEqual(await b.run(pressed),[]);
   await b.run(`addEventListener('pointerdown',e=>{window.lastFinger=e.pointerId},true)`);
   for(const type of ['blur','resize','orientationchange','visibilitychange','lostpointercapture']){
    await b.fingers('Start',move);await b.fingers('Start',move,act);await wait(40);
    if(type==='lostpointercapture'){
     await b.fingers('Move',move,{...act,x:act.x+15});await wait(70);
     await b.run(`document.querySelector('[data-bp=slash]').releasePointerCapture(window.lastFinger)`);
     await b.fingers('Move',move,{...act,x:act.x-25});await wait(75);
     assert.deepEqual(await b.run(pressed),['stick']);
    }else await b.run(`${type==='visibilitychange'?'document':'window'}.dispatchEvent(new Event('${type}'))`);
    await b.fingers('End');await wait(50);
    assert.deepEqual(await b.run('[qa.controls[0].x,qa.controls[0].y,qa.controls[0].held,qa.pad.axis]'),[0,0,false,null]);
   }
   await startDuel(8);
   await b.click(pad('leap'));await b.until('qa.s.p[0].jumps===1');await b.click(pad('leap'));
   await b.until('qa.s.p[0].jumps===2');await b.click(pad('leap'));assert.deepEqual(await b.run('qa.calls'),['leap','leap']);
   await b.until('qa.s.p[0].ground&&qa.s.p[0].y===335');
   await b.fingers('Start',await center(b,'stick',1,.5,.93));await b.until('qa.s.p[0].ground&&qa.s.p[0].y===463');await b.fingers('End');
   await b.click(pad('dash'));await b.until('qa.s.p[0].cd>0');await b.click(pad('dash'));
   assert.equal(await b.run(`qa.calls.filter(k=>k==='dash').length`),1);
   await b.until(`document.querySelector('[data-bp=block]').getAttribute('aria-disabled')==='false'`);
   await b.click(pad('block'));await b.until('qa.s.p[0].guard>0');await b.click(pad('power'));await b.until('qa.s.p[0].wind>0');
   await b.until('!qa.s.p[0].guard');await b.click(pad('heavy'));await b.until(`qa.s.p[0].swing?.kind==='heavy'`);
   await b.click(pad('nova'));assert(!await b.run(`qa.calls.includes('nova')`));
   await b.until('!qa.s.p[0].swing');await b.run('qa.s.p[0].meter=100');await wait(60);await b.shot('arena-charged');
   await b.click(pad('nova'));await b.until('qa.s.p[0].meter<100');
   assert.deepEqual(await b.run('qa.calls'),['leap','leap','dash','block','power','heavy','nova']);
   await b.fingers('Start',move);await b.fingers('Start',move,act);await b.run('qa.finish(0)');await wait(100);
   assert.deepEqual(await b.run(visible),[]);assert.deepEqual(await b.run(pressed),[]);await b.fingers('End');
   await b.click('.bp-chat');await check(b,'#bunnyPad button');await b.click('#stampKeys button');
   await b.until(`!document.querySelector('#stamp0').hidden`);await b.shot('arena-interval');
   await b.run('qa.s.rest=.05');await b.until(`qa.s.mode==='count'`);
   await b.fingers('Start',act);await b.run('qa.s.count=.05');await b.until(`qa.s.mode==='fight'&&qa.s.p[0].swing?.kind==='jab'`);
   await b.run('qa.finish(0)');await b.fingers('End');await b.until(`qa.s.mode==='result'`);await wait(100);
   assert.deepEqual(await b.run(pressed),[]);await b.click('#go');await b.until(`qa.s.mode==='count'`);
   assert.deepEqual(await b.run('[qa.controls[0].held,qa.pad.axis]'),[false,null]);
   await b.run('qa.pad.unmount()');assert(!await b.run(`!!document.querySelector('#bunnyPad')||!document.querySelector('header #full')`));
   console.log('OK 擂台七键/按住/分指/旧七格/双跳下穿/中断/冷却/局间表情/再战/卸载');
  }
  if(group==='duel'){
   for(let i=0;i<8;i++){
    await startDuel(i);await b.until(ready);
    assert.deepEqual(await b.run(visible),['block','dash','power','stick']);
    report[i]=await frame(b);
    if(i===6){
     assert(!await b.run(`document.querySelector('#subtitle').textContent.includes('空格')`));
     await b.run(`window.messages=new Set();const c=document.querySelector('#field').getContext('2d'),fill=c.fillText;
      c.fillText=function(text,...args){window.messages.add(text);return fill.call(this,text,...args)};void 0`);
    }
    const m=await center(b,'stick',1,.84,.8),d=await center(b,'dash',2);
    await b.fingers('Start',m);await b.fingers('Start',m,d);await wait(80);
    assert(await b.run('qa.controls[0].x>.4&&qa.controls[0].y>.4&&qa.s.p[0].cd>0'));
    await b.fingers('End');await wait(180);await b.click(pad('block'));await b.click(pad('power'));
    assert(await b.run('qa.s.p[0].sd>0&&qa.s.p[0].qd>0'));
    if(i===4){
     const first=await b.run('qa.s.rule');await b.run('qa.finish(0);qa.s.rest=.04');await b.until(`qa.s.rule!==${first}`);
     assert.equal(await b.run(`document.querySelector('[data-bp=dash] span').textContent`),await b.run(`qa.s.rule===6?'抢球':'冲刺'`));
    }
    if(i===6){
     await b.run(`Object.assign(qa.s.p[0],{guard:0,cd:2,sd:0,burst:0,x:360,y:320});qa.s.field.owner=0`);await wait(100);
     await b.until(`document.querySelector('[data-bp=dash] span').textContent==='射门'`);await b.shot('ball-shoot');
     assert(await b.run(`messages.has('摇杆上下选角')&&![...messages].some(t=>/空格|E 解围/.test(t))`));
     await b.click(pad('dash'));assert(await b.run('qa.s.field.owner===-1&&qa.s.field.ball.vx>0'));
     await b.run('Object.assign(qa.s.field.ball,{x:448,y:320,vx:-45,vy:0});qa.s.field.free=0');
     await b.click(pad('block'));await b.until('qa.s.field.ball.vx>0');
     await b.run('qa.s.ot=true');await wait(80);assert.equal(await b.run(`document.querySelector('[data-bp=power]').dataset.status`),'锁定');
    }
    console.log('OK 双人',i);
   }
   await b.goto(file(dir,1));await b.click('#modeLaunch');await b.click('#circuitList [data-kind="8"]');await b.click('#loadDone');await b.click('#start');
   await b.until('qa.s.mode==="fight"');await two(b,await center(b,'stick',1,.88),await center(b,'slash',2));
   await b.shot('night-ring');await b.click('#pause',600);await b.until(`qa.s.mode==='pause'`);await b.click('#continue');await b.until(`qa.s.mode==='count'`);
   save('duel',report);console.log('OK 极夜疾驰选擂台/双指/暂停恢复');
  }
 }catch(e){await b.shot('failed-'+group).catch(()=>{});throw e}finally{await b.close()}
}
