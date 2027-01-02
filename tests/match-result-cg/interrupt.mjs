import {assemble} from './assemble.mjs';import {browser,file,wait,assert} from './edge.mjs';
const dir=assemble(true),b=await browser(844,390,true),Q='__flightQA',state=Q+'.state()',layer=`document.querySelector('.bunny-result-flight')`;
try{
 await b.goto(file(dir,0,'#duel/8'));await b.until('!!window.__flightQA');
 await b.run(`${state}.load.need=1;${Q}.refresh()`);
 for(const i of [0,1]){
  await b.click('#go');await b.until(`${state}.mode==='fight'`,12000);
  await b.run(`${Q}.finish(${i});window.hero=${layer}.querySelector('canvas')`);await wait(220);
  if(!i){await b.size(390,844);await b.size(844,390);await b.until('!'+layer)}else{
   await b.cdp('Page.setWebLifecycleState',{state:'frozen'});await wait(360);await b.cdp('Page.setWebLifecycleState',{state:'active'});await b.cdp('Page.bringToFront');
   assert.equal(await b.run('!!'+layer),false);
  }
  const result=await b.run(`hero===document.querySelector('.flight-sea')&&[hero.width,hero.height,hero.dataset.outcome,${Q}.record()]`);
  assert.deepEqual(result,[844,390,i?'lost':'won',i+1]);await b.point('#go',.5,.5,false);console.log(i?'后台恢复':'连续旋转',result);
 }
}finally{await b.close()}
