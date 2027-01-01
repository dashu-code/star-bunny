import {assemble} from './assemble.mjs';import {browser,file,room,wait,assert} from './edge.mjs';
const dir=assemble(true),Q='window.__flightQA',s=Q+'.state()',layer=`document.querySelector('.bunny-result-flight')`;
const server=await room(dir),all=[];
try{
 const a=await browser(844,390,true);all.push(a);const b=await browser(844,390,true);all.push(b);
 await a.goto(server.host+'#duel/6');await b.goto(server.guest+'#duel');
 const both=f=>Promise.all(all.map(f)),see=ex=>both(c=>c.until(ex,12000));
 await see(`!!${Q}&&!document.querySelector('#go').disabled`);await wait(200);
 await a.run(`${s}.load.need=1;${Q}.refresh()`);await see(`${s}.load.need===1`);
 await b.click('#go');await a.click('#go');await see(`${s}.mode==='fight'`);await a.run(`${Q}.finish(0)`);await see('!!'+layer);
 await see('!'+layer);const id=await b.run(s+'.matchId');const count=await b.run(`${Q}.record()`);
 await b.cdp('Page.navigate',{url:'about:blank'});await a.until(`document.querySelector('#go').disabled`,7700);
 await b.goto(server.guest+'#duel');await b.until(`!!${Q}&&${s}.mode==='result'&&${s}.matchId==='${id}'`);
 await see('!'+layer);await b.until(`document.querySelector('.flight-sea')?.dataset.seat==='1'`);assert.equal(await b.run(`${Q}.record()`),count);console.log('断线、重新连接原席、再次收到终局快照，无重播或重复战绩');
 await b.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await b.goto(file(dir,0,'#duel/1'));await b.until(`!!${Q}`);
 for(const i of [0,1]){
  await b.run(`${s}.load.need=1;${s}.load.skins[0]=${i?7:3};${Q}.refresh()`);
  await b.click('#go');await b.until(`${s}.mode==='fight'`,11200);
  if(i)await b.cdp('Emulation.setEmulatedMedia',{features:[]});
  if(i)await b.run(`HTMLDialogElement.prototype.showModal=function(){throw Error('synthetic dialog failure')}`);
  const rows=await b.run(`${Q}.record()`);await b.run(`${Q}.finish(1)`);
  if(!i){
   const poster=`document.querySelector('.flight-sea')`;
   assert.equal(await b.run(`${poster}?.dataset.skin`),'3');
   assert.equal(await b.run(`${poster}?.dataset.outcome`),'lost');
   await b.point('#go',.5,.5,false);
   const first=await b.run(`window.poster=${poster};poster.toDataURL()`);await wait(115);
   assert.equal(await b.run(`${poster}===poster&&poster.toDataURL()===${JSON.stringify(first)}`),true);
  }else assert.equal(await b.run(`document.body.hasAttribute('data-landing')`),false);
  assert.equal(await b.run(`${Q}.record()`),rows+1);assert.equal(await b.run(`!!${layer}`),false);assert.equal(await b.run(`${s}.mode`),'result');
 }
 console.log('减少动态、第三号外观、弹层失败、结算计分保持 OK');
}finally{server.close();await Promise.all(all.map(b=>b.close()))}
