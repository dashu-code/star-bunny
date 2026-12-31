// #28 装配原引擎；不退房。仅缩短战斗，不改航程标识、阶段、终局、快照或接线结果。
import {assemble} from './assemble.mjs';import {browser,room,wait,output,assert} from './edge.mjs';
import {film} from './film.mjs';import {join} from 'node:path';import {writeFileSync} from 'node:fs';
const root=assemble(true),server=await room(root),players=[],all=[],report={fixture:'defeat: spares=0 and party down + step; victory: original portResult at each stop; no route mutation',trips:[]};
const q='window.__flightQA',s=q+'.state()',layer=`document.querySelector('.bunny-result-flight')`,seen=`window.recorded`;
const both=fn=>Promise.all(players.map(fn)),see=(e,ms=19000)=>both(c=>c.until(e,ms));
const dock=k=>`${s}.phase==='dock'&&${s}.deck==='${k}'`;
async function track(c){
 await c.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.recorded=[];new MutationObserver(m=>{for(const a of m)for(const e of a.addedNodes)if(e.matches?.('.bunny-result-flight'))recorded.push({...e.dataset})}).observe(document,{childList:true,subtree:true})`});
}
try{
 const a=await browser(844,390,false);players.push(a);all.push(a);const b=await browser(844,390,true);players.push(b);all.push(b);
 await both(track);await a.goto(server.host+'#party/8');await b.goto(server.guest+'#party');
 await see(`!!${q}&&${s}.mode===8&&!!${s}.roster[1]`);await b.click('#start');await a.until(`!document.querySelector('#start').disabled`);await a.click('#start');await see(dock('armory'));
 const match=await a.run(s+'.match');assert.ok(match);await wait(440);
 const stops=process.argv.includes('--film')?await both((c,i)=>film(c,join(output,'trip-'+i+'.webm'))):[];
 let watcher;
 async function depart(k){
  await see(dock(k));await b.click('#dock .vcard:nth-child(2)');await see(`${s}.votes[1]===1`);
  await a.click('#dock .vcard:first-child');await a.until(`!document.querySelector('#dock .vfoot .cta').disabled`);await a.click('#dock .vfoot .cta');await see(`${s}.phase==='play'`);
 }
 async function next(text){
  const selector=await a.run(`(()=>{const f=document.querySelector('#dock .vfoot');const i=[...f.children].findIndex(e=>e.tagName==='BUTTON'&&e.textContent.startsWith('${text}'));return i<0?'':'#dock .vfoot :nth-child('+(i+1)+')'})()`);
  assert.ok(selector,text);await a.click(selector);await see(dock('armory'));assert.equal(await a.run(s+'.match'),match);
 }
 const counts=()=>both(c=>c.run(seen+'.length'));
 const route=async(index,win,lap)=>{
  const before=await counts();assert.deepEqual(before,[index,index]);
  const seed=await a.run(s+'.v.seed');assert.equal(await b.run(s+'.v.seed'),seed);assert.equal(await b.run(s+'.fight.run.lap'),lap);
  if(index===1){
   watcher=await browser(844,390,true);all.push(watcher);await track(watcher);await watcher.goto(server.guest+'#party');
   await watcher.until(`!!${q}&&${q}.seat()===2&&${s}.phase==='dock'&&!${s}.p.some(p=>p.i===2)`);
  }
  await depart('armory');
  if(watcher)await watcher.until(`${s}.phase==='play'`);
  if(win){
   for(let stop=0;stop<6;stop++){
    assert.equal(await a.run(s+'.stage'),stop);await a.run(`${q}.portResult();${q}.refresh()`);
    if(stop===5)break;
    await see(dock('fork'));await both(c=>c.run(`for(let j=0;j<5;j++)${q}.refresh()`));assert.deepEqual(await counts(),before);
    if(!stop)await both((c,i)=>c.shot('trip-'+i+'-fork'));await depart('fork');
   }
  }else await a.run(`${s}.spares=0;for(const p of ${s}.p)p.down=8;${q}.step(1/60);${q}.refresh()`);
  await see(dock('receipt'));await see(`${seen}.length===${index+1}`);
  if(index<3){await wait(1250);await both((c,i)=>c.shot(`trip-${i}-${index}`))}
  await see('!'+layer);await both(c=>c.run(`for(let j=0;j<12;j++)${q}.refresh()`));await wait(290);
  const results=await both(c=>c.run(`({match:${s}.match,seed:${s}.v.seed,lap:${s}.fight.run.lap,stage:${s}.stage,reason:${s}.failed,seat:${q}.seat(),events:recorded,expectedSkin:${s}.p.find(p=>p.i===${q}.seat()).skin})`));
  for(const [i,v] of results.entries()){
   assert.equal(v.seat,i);assert.equal(v.seed,seed);assert.equal(v.lap,lap);assert.equal(v.match,match);assert.equal(v.reason,win?'':'全队倒下');
   assert.equal(v.events.length,index+1);assert.equal(v.events.at(-1).outcome,win?'won':'lost');assert.equal(v.events.at(-1).skin,String(v.expectedSkin));
  }
  if(watcher){await watcher.until(dock('receipt'));assert.deepEqual(await watcher.run(seen),[]);if(index===1)await watcher.shot('trip-spectator')}
  console.log('航程',index,lap,seed,results.map(r=>r.events.map(e=>e.outcome)));report.trips.push(results);
 };
 await route(0,false,0);await next('新航程');await route(1,false,0);
 report.films=await Promise.all(stops.map(fn=>fn()));
 await next('新航程');await route(2,true,0);await next('新航程');await route(3,true,0);await next('继续深潜');await route(4,false,1);
 assert.equal(new Set(report.trips.map(r=>r[0].seed)).size,5);
 await b.cdp('Page.navigate',{url:'about:blank'});await a.until(`!${s}.roster[1]`);await b.goto(server.guest+'#party');await b.until(`!!${q}&&${dock('receipt')}&&${q}.seat()===1`);await wait(500);
 assert.equal(await b.run(s+'.match'),match);report.rejoined=await b.run(seen);report.spectator=await watcher.run(seen);assert.deepEqual(report.rejoined,[]);assert.deepEqual(report.spectator,[]);assert.equal(await a.run(seen+'.length'),5);
 writeFileSync(join(output,'voyage.json'),JSON.stringify(report,null,2)+'\n');console.log('OK 新航程 ×3、深潜、同趟过站、两端签收、实房观战与重入',report.films);
}catch(e){for(const [i,c] of all.entries()){await c.shot('trip-error-'+i).catch(()=>{});console.log(await c.run(`[${q}?.seat(),${s}.mode,${s}.phase,${s}.deck,${s}.roster,recorded,document.body.innerText.slice(-170)]`).catch(()=>''))}throw e}
finally{server.close();await Promise.all(all.map(b=>b.close()))}
