import {assert,browser,wait,file} from './edge.mjs';
import {center,pad,pressed,visible,save} from './check.mjs';
// 从原装备弹窗逐个选角色，不能把皮肤图标和技能效果固化为默认角色。
export async function skills(dir){
 const b=await browser(),report=[];
 try{
  for(let i=0;i<8;i++){
   await b.goto(file(dir,0,'#duel/8'));await b.click('#skinLaunch');
   const pick=`#paintList button:nth-child(${i+1})`;
   await b.click(pick);await b.until(`qa.s.load.skins[0]===${i}`);
   const title=await b.run(`document.querySelector('${pick} small').textContent`);
   await b.click('#loadDone');await b.click('#go');await b.run('qa.s.count=.08');
   await b.until(`qa.s.mode==='fight'`);await b.run('qa.s.p[1].stun=15');
   const power=`document.querySelector('[data-bp=power]')`;
   await b.until(`${power}?.dataset.status===''`);
   assert.equal(await b.run(`${power}.getAttribute('aria-label')`),title);
   if(i===6)await b.run('Object.assign(qa.s.p[0],{stun:3,cd:3,sd:3,slow:3})');
   await b.click(pad('power'));await b.until('qa.s.p[0].qd>0');
   if(i===5){
    await b.until(`${power}.textContent==='回溯'`);
    const x=await b.run('qa.s.p[0].zone.x');await b.run('qa.s.p[0].x+=180');
    await b.click(pad('power'));await b.until(`!qa.s.p[0].zone&&Math.abs(qa.s.p[0].x-${x})<5`);
   }
   if(i===6)assert.deepEqual(await b.run('(({stun,cd,sd,slow})=>[stun,cd,sd,slow])(qa.s.p[0])'),[0,0,0,0]);
   await b.until(`Number(${power}.dataset.status)>0`);await b.click(pad('power'));
   assert.deepEqual(await b.run('qa.calls'),i===5?['power','power']:['power']);
   report.push({title,casts:i===5?2:1});
  }
  const m=await center(b,'stick',1),s=await center(b,'slash',2),j=await center(b,'leap',3);
  await b.fingers('Start',m);assert.deepEqual(await b.run('qa.pad.axis'),[0,0]);
  await b.fingers('Move',{...m,x:m.x+88,y:m.y+39});await b.until('qa.pad.axis[0]>.99&&qa.pad.axis[1]===0');
  const right={...m,x:m.x+88,y:m.y+39};// 先跳再攻。先按住连斩会立即进入 290ms 收招，第三指跳跃本来就可能被原引擎拒绝。
  await b.fingers('Start',right,j);await b.until('qa.s.p[0].jumps===1');
  await b.fingers('Start',right,j,s);await b.until(`qa.controls[0].held&&qa.s.p[0].swing?.kind==='air'`);
  assert.deepEqual(await b.run('qa.calls.slice(-2)'),['leap','slash']);
  assert.deepEqual(await b.run(pressed),['leap','slash','stick']);
  await b.run('Object.assign(qa.s.field,{winner:0,ko:.75})');await wait(100);
  assert.deepEqual(await b.run(visible),[]);assert.deepEqual(await b.run(pressed),[]);
  assert.deepEqual(await b.run('[qa.controls[0].held,qa.controls[0].x,qa.pad.axis]'),[false,0,null]);
  await b.fingers('End');save('skills',report);
  console.log('OK 八个角色逐个实点、信标二段回溯、眩晕解控、冷却防双发、死区、三指、KO 清键');
 }catch(e){await b.shot('failed-skills').catch(()=>{});throw e}finally{await b.close()}
}
