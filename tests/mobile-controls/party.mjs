import {assert,wait,browser,file} from './edge.mjs';
import {pad,visible,pressed,frame,center,check,save} from './check.mjs';
export async function party(dir){
 const b=await browser(),report={};
 try{
  for(const i of [6,7,8,0,1,2,3,4,5]){
   await b.goto(file(dir,0,'#party/'+i));await b.click('#start');
   if(i>=6){
    await b.until(`qa.s.phase==='dock'`);
    assert.deepEqual(await b.run(visible),[]);
    await check(b,'#shell header button,#controls button');
    if(i===8){
     await b.size(568,320);await check(b,'#shell header button,#controls button');
     await b.click('#faces button');await b.until('!!qa.s.stamps[0]');assert.deepEqual(await b.run('qa.s.votes'),[]);
     await b.size(800,358);await b.until('!document.querySelector("#faces button").disabled');
    }
    if(i===6){
     await b.click('#dock .vradio');await b.until(`qa.s.deck==='puzzle'`);
     await check(b,'#dock button',false);await b.shot('campaign-grid');
     await b.click('#dock .vgrid button:not(:disabled)');await b.until('qa.s.puzzle.rev>0');
     assert.deepEqual(await b.run(visible),[]);await b.click('#dock .vfoot .cta');await b.until(`qa.s.deck==='map'`);
    }
    await check(b,'#dock button',false);await b.click('#dock .vcard');await b.until('qa.s.votes[0]===0');
    await b.shot('vote-'+i);await b.click('#dock .cta');
   }
   await b.until(`qa.s.phase==='count'`);await b.run('qa.s.wait=.08');await b.until(`qa.s.phase==='play'`);await wait(100);
   const keys=i===5?['left','right']:i===3||i===4?['stick']:['dash','guard','q','stick'];
   assert.deepEqual(await b.run(visible),keys);
   report[i]=await frame(b);
   assert.deepEqual(await b.run('Object.values(qa.input[0])'),[0,0,false,false,false]);
   const pos=await b.run('qa.pilot(0).x');
   const m=await center(b,i===5?'right':'stick',1,i===5?.5:.93);
   await b.fingers('Start',m);await wait(130);assert(await b.run(`qa.pilot(0).x>${pos}`));
   if(i===5){
    const l=await center(b,'left',2);await b.fingers('Start',m,l);await wait(50);
    assert.equal(await b.run('qa.input[0].x'),0);await b.fingers('End',m);await wait(65);
    assert.deepEqual(await b.run('[qa.input[0].x,qa.input[0].y]'),[-1,0]);
   }else if(keys.length===4){
    const d=await center(b,'dash',2);await b.fingers('Start',m,d);await wait(70);
    assert(await b.run(`qa.pilot(0).cd>0`));await b.fingers('End',d);
    assert.deepEqual(await b.run(pressed),['stick']);
   }
   await b.fingers('End');await wait(70);
   assert.deepEqual(await b.run('[qa.input[0].x,qa.input[0].y]'),[0,0]);
   if(keys.length===4){
    await b.click(pad('guard'));await b.click(pad('q'));assert(await b.run('qa.pilot(0).sd>0&&qa.pilot(0).qd>0'));
   }
   await b.shot('party-'+i);
   if(i===0){
    await b.click('.bp-chat');await check(b,'#bunnyPad button');await b.click('#faces button');await b.until('!!qa.s.stamps[0]');
    await b.click('#pause',590);await b.until('qa.s.paused');assert.deepEqual(await b.run(visible),[]);
    await b.click('#pause');await b.until('!qa.s.paused');await b.run('qa.pilot(0).down=6');await wait(100);assert.deepEqual(await b.run(visible),[]);
   }
   if(i>=6){
    // 走原站点结算，跳过漫长的刷怪；按着摇杆切进芯片选择不能误投票。
    await b.fingers('Start',m);await wait(50);await b.run('qa.portResult()');await wait(100);await b.fingers('End');await wait(100);
    assert.deepEqual(await b.run(visible),[]);assert.deepEqual(await b.run(pressed),[]);
    assert(await b.run(`qa.s.phase==='dock'&&!qa.s.votes.length&&qa.pad.axis===null`));
    await check(b,'#dock button',false);await b.click('#dock .vcard:nth-child(2)');await b.until('qa.s.votes[0]===1');
    await b.shot('chips-'+i);await b.click('#dock .cta');
    await b.until(i===8?`qa.s.phase==='count'`:`qa.s.deck==='map'`);
    assert.deepEqual(await b.run('Object.values(qa.input[0])'),[0,0,false,false,false]);
   }
   console.log('OK 小队 / 远征',i);
  }
  save('party',report);
 }catch(e){await b.shot('failed-party').catch(()=>{});throw e}finally{await b.close()}
}
