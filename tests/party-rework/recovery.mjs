// 同一房间连续重试、掉线和计分边界。唯一加速是把第一局剩余时间缩至 80 ms，绝不当作完整实战。
import {assemble} from './assemble.mjs';import {browser,room,assert,wait,output} from './edge.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const root=assemble(true),server=await room(root),clients=[],all=fn=>Promise.all(clients.map(fn)),see=(expr,ms=12000)=>all(c=>c.until(expr,ms));
const Q='crewQA',s=Q+'.s',A=s+'.refit',r=A+'.r',p=r+'.crew[1]',version='party-rework-v1';
const rows=[0,3,4,5].map((mode,i)=>[String(i).repeat(24),1234567+i,mode,1,55,1,2]);
const report={fixture:'shorten the remaining timer for loss; reconnect through real room.cs; no game state edits for actions',modes:[]};
let a,b;
async function enter(mode){
 await a.run(`${Q}.option('mode',${mode})`);await see(`${s}.mode===${mode}&&${s}.phase==='lobby'`);
 if(mode===5&&report.calibration===undefined){
  await b.click('#crewCalibrate');const point=await b.point('#crewGuide button'),start=performance.now()+465;
  for(let k=0;k<6;k++){await wait(Math.max(0,start+570*k-performance.now()));await b.tap(point,26)}
  await b.until(`!document.querySelector('#crewGuide').open`);report.calibration=await b.run(`document.querySelector('#crewCalibrate').innerText`);
  assert.match(report.calibration,/节奏校准 -?\d+ ms/);console.log(report.calibration);
 }
 await b.click('#start');await a.until(`!document.querySelector('#start').disabled`);await a.click('#start');await see(`${s}.phase==='play'`);
 const match=await a.run(`${s}.match`);await see(`${s}.match==='${match}'`);return match;
}
async function music(){
 const pt=await b.point('#dash',.5,.5,false);const hold=async()=>{await b.fingers('Start',pt);await a.until(`${p}.pressed`)};
 await hold();await b.fingers('Cancel');await a.until(`!${p}.pressed`);
 await b.key('Space',true);await a.until(`${p}.pressed`);await b.run(`window.dispatchEvent(new Event('blur'))`);await a.until(`!${p}.pressed`);await b.key('Space',false);
 await hold();await a.run(`${Q}.pause()`);await see(`${s}.paused&&!${p}.pressed&&${p}.holding===-1`);await b.fingers('End');
 await a.run(`${Q}.pause()`);await see(`!${s}.paused`);await wait(180);
 const old=await b.run(`[${A}.schema,${s}.match,${A}.epoch,${p}.epoch||0,${p}.seq+1,Math.round(${r}.t*1000),0]`);
 const send=packet=>b.run(`${Q}.intent('dash',${JSON.stringify(packet)})`);
 await wait(145);await send(old);await see(`${p}.seq===${old[4]}`);const age=await a.run(`${p}.delay`);assert.ok(age>=123&&age<=420,age);report.measuredAgeMs=age;
 await b.run(`${Q}.refit.press('guard')`);await a.until(`!${p}.pressed`);const seq=await a.run(p+'.seq');
 for(const [i,arg] of [[0,'old'],[1,'other'],[2,-1],[3,22],[4,0],[5,-1000],[5,999999],[6,555]]){const copy=[...old];copy[4]=seq+1;copy[i]=arg;await send(copy)}
 await send(44);await send(old);await wait(210);assert.equal(await a.run(p+'.seq'),seq);assert.ok(await a.run(`!${p}.pressed`));
 await hold();return old;
}
async function farm(){
 const snapshot=()=>a.run(`[${r}.water,${r}.serial,${r}.turn,${r}.count,${r}.beds]`);
 const before=await snapshot();await a.key('KeyR',true);await a.key('KeyR',false);await wait(120);assert.deepEqual(await snapshot(),before);
 await b.click('#dash');await b.click('#ability');assert.deepEqual(await snapshot(),before);
 await a.key('Space',true);await a.key('Space',false);await see(`${r}.serial===2`);
 const after=await snapshot();assert.equal(after[3],1);assert.ok(after[0]<before[0]);
 const old=await b.run(`[${A}.schema,${s}.match,${A}.epoch,0,${p}.seq+1,1,'harvest']`);
 await b.run(`${Q}.intent('dash',${JSON.stringify(old)});${Q}.intent('dash',0)`);await wait(230);assert.deepEqual(await snapshot(),after);return old;
}
async function check(mode){
 const match=await enter(mode);const seat=await b.run(Q+'.me');assert.equal(seat,1);
 const packet=mode===5?await music():mode===4?await farm():null;
 await b.run(`${Q}.close()`);await a.until(`${p}.bot`);const epoch=await a.run(`${p}.epoch`);if(mode===5)await b.fingers('End');
 await see(`${Q}.ready&&${s}.roster[1]&&!${p}.bot&&${p}.epoch>${epoch}`);assert.equal(await b.run(Q+'.me'),seat);await see(`${s}.match==='${match}'`);
 if(mode===5)await see(`!${p}.pressed&&${p}.holding===-1`);
 if(packet){await b.run(`${Q}.intent('dash',${JSON.stringify(packet)})`);await wait(200);assert.equal(await a.run(p+'.seq'),0)}
 await b.key('Digit2',true);await b.key('Digit2',false);await see(`${s}.stamps[1]?.k===1`);await b.shot('rejoin-'+mode);
 await a.run(mode===5?`${r}.duration=${r}.t+.08`:`${r}.time=.08`);await see(`${s}.phase==='end'&&${s}.winners.length===0`);
 await all(async(c,i)=>{
  await c.run(`${Q}.refresh();${Q}.refit.record();${Q}.refit.record()`);
  assert.deepEqual(await c.run(`${Q}.old`),rows);const current=await c.run(`${Q}.rows.filter(x=>x.match==='${match}')`);
  assert.equal(current.length,i?1:2);assert.ok(current.every(row=>row.ruleset===version&&row.mode===mode&&row.result==='lost'));
  await c.click('#logBtn');await c.until(`document.querySelector('#history').innerText.includes('新版合作')`);await c.click('#book button');
 });
 await a.click('#results .cta');await see(`${s}.phase==='lobby'&&!${A}`);const again=await enter(mode);assert.notEqual(match,again);
 if(packet){await b.run(`${Q}.intent('dash',${JSON.stringify(packet)})`);await wait(150);assert.equal(await a.run(p+'.seq'),0)}
 await a.run(`${Q}.goLobby()`);await see(`${s}.phase==='lobby'`);report.modes.push({mode,match,again,epoch});console.log('OK 恢复/计时失败/再战',mode);
}
try{
 a=await browser(844,390,false);clients.push(a);b=await browser(568,320,true);clients.push(b);
 await a.goto(server.host+'#party/0');await b.goto(server.guest+'#party');await see(`window.crewQA&&${Q}.ready&&${s}.roster[1]`);
 await all(c=>c.run(`${Q}.logRows(${JSON.stringify(rows)})`));
 for(const mode of [5,4,3,0])await check(mode);
 for(const id of [1,2]){
  await enter(id);await see(`!${A}`);await b.key('KeyD',true);await a.until(`${Q}.input[1].x>0`);await b.key('KeyD',false);await a.until(`${Q}.input[1].x===0`);
  await b.click('#dash');await a.until(`${s}.p[1].cd>0`);await a.run(`${Q}.goLobby()`);await see(`${s}.phase==='lobby'`);console.log('OK 保留原玩法',id);
 }
 await all(async c=>assert.deepEqual(await c.run(Q+'.old'),rows));writeFileSync(join(output,'recovery.json'),JSON.stringify(report,null,2)+'\n');console.log('OK 4 modes, 2 legacy',report.measuredAgeMs);
}catch(e){for(const [i,c] of clients.entries()){await c.shot('recover-error-'+i).catch(()=>{});console.log(await c.run(`[${s}.mode,${s}.phase,${s}.refit?.r?.crew,document.body.innerText.slice(-110)]`).catch(()=>''))}throw e}
finally{server.close();await all(c=>c.close())}
