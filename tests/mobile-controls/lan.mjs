// 真 room.cs 回环协议，两个独立浏览器，非注入版。只在内存检查操作帧和快照，不保存连接数据。
import {assert,wait,browser,room} from './edge.mjs';
import {frame,center,pressed,ready,check,save} from './check.mjs';
async function expect(test,label){
 for(let i=0;i<120;i++){if(test())return;await wait(40)}
 throw Error('对端未收到 '+label);
}
export async function lan(dir){
 const server=await room(dir),host=await browser(),guest=await browser(844,390);
 const data={};let remote,axis=[],history=[];
 try{
  await host.watch(msg=>{if(msg.startsWith('I['))axis.push(JSON.parse(msg.slice(1)))});
  await guest.watch(msg=>{if(msg.startsWith('S{')){remote=JSON.parse(msg.slice(1));history.push(remote.p[1]?.swing?.kind)}});
  await host.goto(server.host+'#duel/8');await guest.goto(server.guest+'#duel');
  await expect(()=>remote?.load.kind===8,'擂台规则');await guest.until(`!document.querySelector('#go').disabled`);
  await wait(200);data.lobby=await host.run(`['width','height'].map(k=>document.querySelector('#board').getBoundingClientRect()[k])`);
  await host.shot('lan-ready');assert.deepEqual(data.lobby,[800,358]);
  await check(host,'header button,#menu button,#hubBack');
  await guest.click('#go');await host.click('#go');await host.until(ready);await guest.until(ready);
  data.host=await frame(host,[44,0,712,358]);data.guest=await frame(guest);
  const m=await center(guest,'stick',1,.06),a=await center(guest,'slash',2);
  const left=await center(host,'stick',1,.94);
  await host.fingers('Start',left);await guest.fingers('Start',m);await guest.fingers('Start',m,a);
  await expect(()=>axis.some(([x,,k,h])=>x<-.8&&k==='slash'&&h),'左移+连斩');
  await expect(()=>remote.p[0].x>330&&remote.p[1].x<880&&history.includes('cut'),'双方移动、连斩第二击');
  await host.fingers('End');await guest.fingers('End',m);
  await expect(()=>axis.at(-1)?.[0]===0&&axis.at(-1)[3],'只松移动');
  await Promise.all([host.shot('lan-host'),guest.shot('lan-guest')]);
  await guest.fingers('Start',a,m);await guest.fingers('End',a);
  await expect(()=>axis.at(-1)?.[0]<-.8&&!axis.at(-1)[3],'只松攻击');
  await guest.fingers('End');await expect(()=>axis.at(-1)?.[0]===0&&!axis.at(-1)[3],'松开双指');
  assert.equal(axis.filter(v=>v[2]==='slash').length,1);
  await guest.click('#pause',60);assert.equal(remote.mode,'fight');
  await guest.click('#pause',610);await expect(()=>remote.mode==='pause','客人暂停');
  await host.click('#go');await guest.click('#go');await expect(()=>remote.mode==='fight','双方继续');
  await guest.fingers('Start',m);await guest.fingers('Start',m,a);await guest.fingers('Cancel');
  await expect(()=>axis.at(-1)?.[0]===0&&!axis.at(-1)[3],'取消复位');
  assert.deepEqual(await guest.run(pressed),[]);
  console.log('OK 双端擂台主客实战、对端输入帧/快照、分指、暂停与准备继续');
  await guest.goto(server.guest+'#party');await host.goto(server.host+'#party/0');
  await expect(()=>remote?.phase==='lobby'&&remote.roster[1],'小队配对');
  await guest.until(`!document.querySelector('#start').disabled`);await guest.click('#start');
  await host.until(`!document.querySelector('#start').disabled`);await host.click('#start');await guest.until(ready);
  await guest.click('[data-bp=dash]');await expect(()=>remote.p[1]?.cd>0,'小队客人冲刺');
  await guest.click('[data-bp=guard]');await expect(()=>remote.p[1]?.sd>0,'小队客人护盾');
  data.party=await frame(guest);await guest.shot('lan-party');save('lan',data);
  console.log('OK 双端小队客人技能回传');
 }catch(e){await host.shot('failed-lan').catch(()=>{});throw e}
 finally{server.close();await Promise.all([host.close(),guest.close()])}
}
