// 在 room.cs 同房两端跑实际回合流转，唯一夹具是缩短对局：调用既有 finish 决定本小局胜方。
import {assemble} from './assemble.mjs';import {browser,room,wait,output,assert} from './edge.mjs';
import {film} from './film.mjs';import {join} from 'node:path';import {writeFileSync} from 'node:fs';
const root=assemble(true),server=await room(root),clients=[],report={fixture:'original match, finish(i) only for round outcome',rounds:[]};
const q='window.__flightQA',s=q+'.state()',visible=`document.querySelector('.bunny-result-flight')`;
try{
 const a=await browser(1366,768,false);clients.push(a);const b=await browser(844,390,true);clients.push(b);
 const both=fn=>Promise.all(clients.map(fn)),see=(e,ms=14000)=>both(c=>c.until(e,ms));
 await a.goto(server.host+'#duel/8');await b.goto(server.guest+'#duel');
 await see(`!!${q}&&!document.querySelector('#go').disabled`);await wait(240);
 await a.run(`${s}.load.need=2;${q}.refresh()`);
 await see(`${s}.load.need===2`);await b.click('#go');await a.click('#go');await see(`${s}.mode==='fight'`);
 const id=await a.run(s+'.matchId');assert.equal(await b.run(s+'.matchId'),id);
 const start=await both(c=>c.run(q+'.record()'));
 const shots=await both((c,i)=>film(c,join(output,i?'blue-away.webm':'blue-home.webm')));
 const inspect=()=>both(c=>c.run(`({mode:${s}.mode,wins:${s}.wins,seat:${q}.seat(),outcome:${visible}?.dataset.outcome||'',rows:${q}.record(),skin:${s}.load.skins[${q}.seat()]})`));
 for(const [i,winner] of [0,1,0].entries()){
  await see(`${s}.mode==='fight'`);await wait(410);await a.run(`${q}.finish(${winner})`);
  await see(`${s}.mode==='${i===2?'result':'break'}'`);await wait(160);
  const pair=await inspect();console.log('对局',pair);report.rounds.push(pair);
  for(const [side,r] of pair.entries()){
   assert.equal(r.seat,side);assert.equal(r.outcome,i===2?side?'lost':'won':'');assert.equal(r.rows,start[side]+(i===2?1:0));
  }
 }
 await wait(900);await both((c,i)=>c.shot(i?'guest-final':'host-final'));await see('!'+visible);
 const finish=await inspect();await both(c=>c.run(`for(let j=0;j<8;j++)${q}.refresh()`));assert.deepEqual(await inspect(),finish);
 await wait(640);await b.click('#go');await a.click('#go');await see(`${s}.mode==='count'&&${s}.matchId!=='${id}'`);await wait(660);
 report.films=await Promise.all(shots.map(fn=>fn()));console.log(report.films);
 await see(`${s}.mode==='fight'`);await a.run(`${q}.finish(1)`);await see(`${s}.mode==='break'`);await see(`${s}.mode==='fight'`);
 const reverse=await both((c,i)=>film(c,join(output,i?'pink-away.webm':'pink-home.webm')));
 await wait(650);await a.run(`${q}.finish(1)`);await see(`!!${visible}`);
 const sweep=await inspect();assert.deepEqual(sweep.map(r=>r.outcome),['lost','won']);report.sweep=sweep;
 await see('!'+visible);await wait(220);
 await both(async(c,i)=>{
  const result=await c.run(`Array.from(document.querySelectorAll('.flight-sea'),c=>[c.dataset.seat,c.dataset.outcome])`);
  assert.deepEqual(result,[[String(i),i?'won':'lost']]);await c.point('#go',.5,.5,false);await c.shot('sweep-'+i);
 });
 await b.click('#go');await a.click('#go');await see(`${s}.mode==='count'`);
 report.reverse=await Promise.all(reverse.map(fn=>fn()));
 await see(`${s}.mode==='fight'`);await a.run(`${q}.finish(1)`);await see(`${s}.mode==='break'`);await see(`${s}.mode==='fight'`);await a.run(`${q}.finish(1)`);await see(`!!${visible}`);
 await b.tap({x:200,y:153});await b.until('!'+visible);assert.ok(await a.run('!!'+visible));
 await a.key('Space',true);await a.key('Space',false);await see('!'+visible);assert.ok((await inspect()).every((r,i)=>r.rows===start[i]+3&&r.mode==='result'));
 writeFileSync(join(output,'pair.json'),JSON.stringify(report,null,2));console.log('LAN 两端原速、2:1、2:0、独立跳过、原结算及再战 OK');
}catch(e){for(const [i,b] of clients.entries()){await b.shot('error-'+i).catch(()=>{});console.log(await b.run(`[${s}.mode,${s}.load,${s}.wins,document.body.innerText.slice(-100)]`).catch(()=>''))}throw e}
finally{server.close();await Promise.all(clients.map(b=>b.close()))}
