import {assert,browser,wait,file} from './edge.mjs';
import {check,visible,save,sizes} from './check.mjs';
// 568 下暂停键原位置会变成手册。松手不得穿透；极夜暂停不能把全屏键锁进 inert 顶栏。
export async function overlays(dir){
 const b=await browser(),report={};
 try{
  for(const ai of [false,true]){
   const name=ai?'night':'ring',resume=ai?'#continue':'#go';
   await b.size(568,320);await b.goto(file(dir,ai?1:0,ai?'':'#duel/8'));
   report[name]={lobby:await check(b,ai?'#app:not(.active) header :is(button,a),#cover button,#guide':'header button,#menu button,#gradeBar button,#hubBack')};
   await b.click(ai?'#start':'#go');await b.run('qa.s.count=.06');await b.until(`qa.s.mode==='fight'`);
   await b.click('#full',700);await b.until('!!document.fullscreenElement');await b.click('#pause',630);
   await b.until(`qa.s.mode==='pause'`);assert(!await b.run(`!!document.querySelector('dialog[open]')`));
   assert.deepEqual(await b.run(visible),[]);
   report[name].pause=await check(b,ai?'#shade button':'header button,#menu button');await b.shot(name+'-pause');
   await wait(550);await b.click('#full',680);await b.until('!document.fullscreenElement');
   await b.click(resume);await b.run('qa.s.count=.06');await b.until(`qa.s.mode==='fight'`);
   await b.run('qa.s.wins[0]=qa.s.need-1;qa.finish(0);qa.s.rest=.03');await b.until(`qa.s.mode==='result'`);
   await wait(600);
   for(const [w,h] of sizes){
    await b.size(w,h);
    report[name][w]=await check(b,ai?'#shade button':'header button,#menu button,#mic button');
    assert(await b.run(`!!document.querySelector('#finish0 svg')&&!!document.querySelector('#finish1 svg')`));
    if(w===568||w===390)await b.shot(name+'-result-'+w);
   }
   await b.click('#lines button');await b.until(`!!document.querySelector('#lines button.sent')`);
   await b.click(resume);await b.until(`qa.s.mode==='count'`);assert.equal(await b.run('qa.pad.axis'),null);
   console.log('OK 暂停不穿透、遮罩退出全屏、四尺寸赛后表情及再战',name);
  }
  save('overlays',report);
 }catch(e){await b.shot('failed-overlays').catch(()=>{});throw e}finally{await b.close()}
}
