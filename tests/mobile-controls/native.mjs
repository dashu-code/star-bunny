import {assert,wait,browser,file} from './edge.mjs';
import {sizes,check,save} from './check.mjs';
export async function native(dir){
 const b=await browser(568,320),report={};
 try{
  await b.goto(file(dir,0,'#arcade'));
  assert.equal(await b.run(`document.querySelectorAll('.arcLibrary button').length`),12);
  await b.click('#arcade .arcTools button:nth-child(3)'); // 最密的 5×5 和五位数字
  for(let i=0;i<11;i++){
   await b.click(`.arcLibrary button:nth-child(${i+2})`);
   const title=await b.run(`document.getElementById('arcTitle').textContent`);
   const cells=await check(b,'#arcade button');
   if(i===2){
    await b.click('#arcBoard button:not(:disabled)');await b.click('#arcBoard button:nth-last-child(2)');
    for(let k=0;k<5;k++)await b.click('#arcBoard button:not(:disabled)');
    await b.click('#arcBoard button:last-child');
   }else for(let k=0;k<(i===6||i===3?2:1);k++){
    await b.click('#arcHint');await b.click('#arcBoard button.suggested');
   }
   const moves=await b.run(`document.querySelector('#arcMoves').textContent`);
   assert(/ [1-9]\d* 次/.test(moves),title+' 未收到实际操作 '+moves);
   report[title]={buttons:cells.length,min:[Math.min(...cells.map(x=>x[1])),Math.min(...cells.map(x=>x[2]))],moves};
   console.log('OK',title,report[title]);
   await b.shot('arcade-'+i);await b.click('#arcBack');
  }
  for(const [w,h] of sizes.slice(1)){
   await b.size(w,h);await b.click('.arcLibrary button:nth-child(2)');await check(b,'#arcade button');await b.click('#arcBack');
  }
  await b.click('#arcClose');
  await b.goto(file(dir,0,'#game/free-garden'));
  for(const [w,h] of sizes){
   await b.size(w,h);await check(b,'.garden button,header a');
   await b.click('.palette button:nth-child(2)');
   const a={...await b.point('.meadow',.14,.65),id:1},c={...await b.point('.meadow',.69,.4),id:2};
   await b.fingers('Start',a);await b.fingers('Start',a,c);await b.fingers('End',c);
   assert.equal(await b.run(`document.querySelectorAll('.bloom').length`),1);
   for(let j=1;j<=6;j++)await b.fingers('Move',{...a,x:a.x+40*j,y:a.y+20*Math.sin(j)});
   await b.fingers('End');await wait(70);assert(await b.run(`document.querySelectorAll('.bloom').length>=4`));
   if(w===800)await b.shot('garden');await b.click('.undo');assert(!await b.run(`document.querySelector('.bloom')!==null`));
   await b.click('.meadow');await b.click('.palette button:last-child');assert(!await b.run(`!!document.querySelector('.bloom')`));
  }
  console.log('OK 种花点按、分指、拖种、整笔撤销、清空');
  await b.goto(file(dir,2));await b.click('#start');
  for(const [w,h] of sizes){
   await b.size(w,h);await check(b,'.app .move,#sound,#pause');
   const drag={...await b.point('#game',.25,.48),id:1},dash={...await b.point('#dash'),id:2};
   await b.fingers('Start',drag);await b.fingers('Move',{...drag,x:drag.x+60});await wait(80);
   if(w===568){
    await b.fingers('Start',{...drag,x:drag.x+60},dash);await wait(80);assert(await b.run(`qa.p[2]>0`));
    await b.fingers('End',dash);await wait(70);assert(await b.run('qa.p[0]!==null'));
   }
   await b.fingers('Cancel');await wait(60);assert.equal(await b.run('qa.p[0]'),null);
   const left={...await b.point('#left'),id:1};await b.fingers('Start',left);await wait(100);
   assert(await b.run(`document.querySelector('#left').classList.contains('active')`));await b.fingers('End');
   if(w===800)await b.shot('classic');
  }
  await b.click('#pause',580);await b.until(`qa.p[3]==='paused'`);await b.click('#start');await b.until(`qa.p[3]==='playing'`);
  console.log('OK 经典拖动、第二指冲刺、方向、取消及暂停恢复');save('native',report);
 }catch(e){await b.shot('failed-native').catch(()=>{});throw e}finally{await b.close()}
}
export async function desktop(dir){
 const b=await browser(1366,768,false);
 try{
  await b.goto(file(dir,0,'#duel/8'));await b.click('#go');await b.run('qa.s.count=.1');await b.until(`qa.s.mode==='fight'`);
  assert(!await b.run(`!!document.getElementById('bunnyPad')`));
  await b.key('KeyD',true);await b.key('KeyJ',true);await wait(300);
  assert(await b.run('qa.controls[0].held&&qa.controls[0].x===1&&qa.s.p[0].x>310'));
  await b.key('KeyD',false);await b.key('KeyJ',false);await wait(100);
  assert.deepEqual(await b.run('[qa.controls[0].x,qa.controls[0].held]'),[0,false]);
  await b.tap(await b.point('#field',4.5/7,620/660));await b.until('qa.s.p[0].cd>0');await b.shot('desktop');
  await b.key('KeyP',true);await wait(610);await b.key('KeyP',false);await b.until(`qa.s.mode==='pause'`);
  await b.goto(file(dir,1));await b.click('#start');await b.run('qa.s.count=.1');await b.until(`qa.s.mode==='fight'`);
  await b.key('KeyQ',true);await b.key('KeyQ',false);await b.until('qa.s.p[0].qd>0');
  await b.goto(file(dir,0,'#party/0'));await b.click('#start');await b.run('qa.s.wait=.1');await b.until(`qa.s.phase==='play'`);
  await b.key('KeyE',true);await b.key('KeyE',false);await b.until('qa.pilot(0).sd>0');assert(!await b.run(`!!document.getElementById('bunnyPad')`));
  console.log('OK 桌面键鼠移动长按、鼠标旧技能、长按暂停、极夜与小队快捷键');
 }finally{await b.close()}
}
