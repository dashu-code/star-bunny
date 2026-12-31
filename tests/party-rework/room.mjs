// 两个或四个独立 Edge 配置连接同一个原版 room.cs。正常时钟，胜负由房主逐帧结算。
import {assemble} from './assemble.mjs';import {browser,room,assert,wait,output} from './edge.mjs';import {film} from './film.mjs';
import {join} from 'node:path';import {writeFileSync} from 'node:fs';
import {load} from './probe.mjs';
const charts=load('trail','routes','trailRoutes'),garden=load('garden','greenhouse','gardenHouse');
const grade=Number(process.argv.find(v=>v.startsWith('--grade='))?.slice(8)??1);assert.ok([0,1,2].includes(grade));
const misses=process.argv.includes('--miss'),ids=(process.argv.find(a=>a.startsWith('--ids='))?.slice(6)||'0,3,4,5').split(',').map(Number);
const count=process.argv.includes('--four')?4:2,record=process.argv.includes('--film'),root=assemble(true),server=await room(root),clients=[];
const q='crewQA',s=q+'.s',r=s+'.refit.r',prefix=(misses?'miss-':'')+(grade===1?'':`g${grade}-`)+`room-${count}-`,report={count,real:true,rounds:[]},all=fn=>Promise.all(clients.map(fn)),see=(e,ms=14000)=>all(c=>c.until(e,ms));
const key=async(c,k)=>{await c.key(k,true);await c.key(k,false)};
let a,b,round,stops=[],packets=[];
async function begin(id,grade=1){
 await a.run(`${q}.option('mode',${id})`);await see(`${s}.mode===${id}&&${s}.phase==='lobby'`);
 await a.click('#gradeBar button:nth-child('+(grade+1)+')');const rev=await a.run(s+'.rev');await see(`${s}.rev===${rev}`);
 await all((c,i)=>i?c.click('#start'):null);await a.until(`!document.querySelector('#start').disabled`);
 packets=[];stops=record?await Promise.all(clients.slice(0,2).map((c,i)=>film(c,join(output,prefix+id+'-'+i+'.webm')))):[];
 await a.click('#start');await see(`${s}.phase==='play'&&${s}.p.length===${count}`);
 const match=await a.run(s+'.match');assert.ok(!report.rounds.some(x=>x.match===match));await see(`${s}.match==='${match}'&&${r}.d===${grade}`);
 round={id,grade,match};report.rounds.push(round);await all((c,i)=>c.shot(prefix+id+'-'+i+'-open'));console.log('play',id,grade,count);
}
async function finish(win=true){
 await see(`${s}.phase==='end'`,30000);await wait(450);
 const outcome=await all((c,i)=>c.run(`({winners:${s}.winners,reason:${s}.reason,points:${s}.p.map(p=>p.score),rows:${q}.rows.filter(x=>x.match===${s}.match)})`));
 for(const [i,x] of outcome.entries()){
  assert.deepEqual(x.winners,win?Array.from({length:count},(_,j)=>j):[]);assert.equal(x.reason,outcome[0].reason);assert.deepEqual(x.points,outcome[0].points);
  assert.equal(x.rows.length,i?1:count);assert.ok(x.rows.every(y=>y.ruleset==='party-rework-v1'&&y.result===(win?'won':'lost')));
 }
 round.outcome=outcome;round.maxPacket=Math.max(...packets);console.log('end',outcome[0].reason,outcome[0].points,round.maxPacket);
 await all((c,i)=>c.shot(prefix+round.id+'-'+i+'-end'));round.movies=await Promise.all(stops.map(stop=>stop()));
 await all(async(c,i)=>{await c.run(`${q}.refit.record();${q}.refresh();${q}.refit.record()`);assert.equal(await c.run(`${q}.rows.filter(o=>o.match===${s}.match).length`),i?1:count)});
 await a.click('#results .cta');await see(`${s}.phase==='lobby'&&!${s}.refit`);
}
// 不写角色或引擎。房主键盘走中轴、同伴按住要去的甲板，用设备旁实际动作键。每个航点都等到走到才松手。
async function move(i,x,y){
 const c=clients[i],pos=`${r}.crew[${i}]`,arrive=`Math.hypot(${pos}.x-${x},${pos}.y-${y})<30`;
 if(await a.run(arrive))return;
 if(i){const pt=await c.point('#field',x/1200,y/660,false);await c.fingers('Start',pt);try{await a.until(arrive,7000)}finally{await c.fingers('End')}}
 else for(const [dim,v,lo,hi] of [['x',x,'KeyA','KeyD'],['y',y,'KeyW','KeyS']]){
  const delta=await a.run(`${pos}.${dim}-${v}`);if(Math.abs(delta)<20)continue;const k=delta<0?hi:lo;
  await a.key(k,true);try{await a.until(`${pos}.${dim}${delta<0?'>=':'<='}${v+Math.sign(delta)*12}`,6000)}finally{await a.key(k,false)}
 }
}
async function route(i,...points){for(const p of points)await move(i,...p)}
async function use(i,condition){if(i)await clients[i].click('#dash');else await key(a,'Space');await a.until(condition,3500)}
// 只发送失败的玩家选择，不写状态也不加速时钟。方舟放任舱损、星图错向起飞、温室跳过整季、合奏不踩拍。
async function lose(id){
 await begin(id,grade);
 if(id===3){
  for(let k=0;k<[4,3,2][grade];k++){
   await all((c,i)=>i?c.click('#ability'):key(c,'KeyQ'));await see(`${r}.life===${[4,3,2][grade]-k-1}`);
  }
 }else if(id===4){
  // 落在同一格就种回去，下一手原地清花，不追订单；开局先证明空地不能吞步或补水。
  const initial=await a.run(r);await key(a,'KeyR');await wait(120);
  await see(`${r}.water===${initial.water}&&${r}.serial===1`);
  for(let k=0;k<16;k++){
   const state=await a.run(r),i=state.turn,c=clients[i],p=state.crew[i];
   const j=state.beds.findIndex(Boolean),canPlace=Array.from({length:36},(_,j)=>({...p,x:j%6,y:j/6|0})).find(q=>garden.quote(state,q).ok);
   if(j<0){
    assert.ok(canPlace);await plantMove(c,i,p,canPlace);
    if(i)await c.click('#dash');else await key(c,'Space');
   }else{
    await plantMove(c,i,p,{x:j%6,y:j/6|0});
    if(i)await c.click('[data-extra="harvest"]');else await key(c,'KeyR');
   }
   await see(`${r}.serial===${k+2}`);
  }
 }
 await see(`${s}.phase==='end'`,230000);await finish(false);
}
async function ark(){
 await begin(0,grade);const pump=[600,447],ice=[950,447],rack=[250,447],glass=[250,221],main=[600,221],engine=[950,221];
 const pack=i=>`${r}.crew[${i}].part`;
 const carry=async i=>{await route(i,pump,rack);await use(i,pack(i));await route(i,pump,main,engine);await use(i,`!${pack(i)}`)};
 await Promise.all([ (async()=>{
  await route(0,main,pump);await use(0,`${r}.cool>5`);await route(0,ice);await use(0,`${r}.fuse`);
  await route(0,pump,main);if(grade)await use(0,`${r}.power&2`);if(count===2)await carry(0);else await route(0,engine);
 })(),(async()=>{
  await route(1,main,pump,rack);await use(1,pack(1));await route(1,glass);await use(1,`!${r}.leak`);
  if(count===2){await route(1,rack);await use(1,pack(1));await route(1,pump,main,engine);await use(1,`!${pack(1)}`)}
 })(),...clients.slice(2).map((_,i)=>carry(i+2))]);
 await a.until(`${r}.engine===2`);await wait(520);await use(0,`${r}.load===1`);await see(`${r}.load===1`);await all((c,i)=>c.shot(prefix+'0-'+i+'-pressure'));
 if(grade){
  await route(0,main);await see(`${r}.alarm===1&&${r}.power===1`);await b.shot(prefix+'0-1-blackout');
  if(grade===2){await route(1,engine,ice,pump);await use(1,`${r}.cool>=5`);await route(1,ice);await use(1,`${r}.fuse===1`)}
  await use(0,`${r}.power===2`);
 }
 await finish();assert.ok(round.outcome[0].points.every(x=>x>0));
}
async function trail(){
 await begin(3,grade);round.maps=[];
 for(let stage=0;stage<3;stage++){
  const start=await a.run(r),m=charts.maps[start.level];
  // 每个席只取自己的纸条，用各端读到的航标求解。不读房主的答案或种子。
  const hands=await all((c,i)=>c.run(`${r}.signals.filter(o=>o.j%${count}===${i})`));
  assert.ok(hands.every(h=>h.length));const path=charts.solve(m,start.mask,start.lag,hands.flat());
  round.maps.push({level:start.level,hands,path});
  assert.equal(start.success,stage);assert.ok(path.length<=start.steps);
  if(!stage){await b.click('[data-extra="down"]');await see(`${r}.mark[1]===2`);await all((c,i)=>c.shot(prefix+'3-'+i+'-shared'));await b.click('[data-extra="up"]');await a.until(`!!${r}.sim?.demo`);await see(`!${r}.sim`)}
  for(const [k,j] of path.entries()){
   const i=j%count,c=clients[i],pos=`${r}.crew[${i}].cursor`,cur=await c.run(pos);
   if(i){const cell=m.switches[j]?.cell;
    if(j!==cur){await c.tap(await c.point('#field',cell==null?1048/1200:(121+cell%10*121)/1200,cell==null?465/660:(143+Math.floor(cell/10)*94)/660,false));await c.until(`${pos}===${j}`)}
    await c.click('#dash');
   }else{
    for(let step=0;step<Math.abs(j-cur);step++)await key(c,j>cur?'ArrowRight':'ArrowLeft');await c.until(`${pos}===${j}`);await key(c,'Space');
   }
   await see(`${r}.steps===${start.steps-k-1}`);
  }
  const settled=await a.run(r);assert.equal(charts.trial(m,settled.mask,settled.lag,hands.flat()),null);await all((c,i)=>i?c.click('#ability'):key(c,'KeyQ'));
  await see(`${r}.success===${stage+1}`,16000);
 }
 await finish();
}
async function plantMove(c,i,before,next){
 const pos=`${r}.crew[${i}]`;
 if(i)await c.tap(await c.point('#field',(118+86*next.x)/1200,(129+78*next.y)/660,false));
 else for(const [dim,lo,hi] of [['x','KeyA','KeyD'],['y','KeyW','KeyS']])for(let n=0;n<Math.abs(next[dim]-before[dim]);n++)await key(c,next[dim]>before[dim]?hi:lo);
 await a.until(`${pos}.x===${next.x}&&${pos}.y===${next.y}`);
}
async function farm(){
 await begin(4,grade);round.orders=[];
 for(let k=0;k<16;k++){
  const state=await a.run(r);if(state.done)break;
  const i=state.turn,c=clients[i],before=state.crew[i],rev=state.serial,probe=structuredClone(state);let next;
  // 在本地副本选格。目标格、朝向、用哪种花仍通过真实触点/键盘逐项送至原房间。
  probe.auto=1;const candidate=probe.crew[i],shape=candidate.shape;garden.bot(probe,i);
  if(probe.count>state.count){next={...candidate,shape,crop:(candidate.crop+2)%3};
   // 季末自动交付会消去部分格子；在一个不换季的副本重放同一选择，读回真实占格。
   const staging=structuredClone(state);staging.left=2;staging.auto=1;garden.bot(staging,i);
   for(let rot=0;rot<4;rot++){next.rot=rot;const q=garden.quote(state,next);if(q.ok&&q.list.every(n=>staging.beds[n]?.owner===i))break}
   const pos=`${r}.crew[${i}]`;
   await plantMove(c,i,before,next);
   for(let n=0;n<(next.rot+4-before.rot)%4;n++)if(i)await c.click('#shield');else await key(c,'KeyE');
   for(let n=0;n<(next.crop+3-before.crop)%3;n++)if(i)await c.click('#ability');else await key(c,'KeyQ');
   await a.until(['x','y','rot','crop'].map(field=>`${pos}.${field}===${next[field]}`).join('&&'));
   if(i)await c.click('#dash');else await key(c,'Space');
  }else{
   if(candidate.x!==before.x||candidate.y!==before.y)await plantMove(c,i,before,candidate);
   if(i)await c.click('[data-extra="harvest"]');else await key(c,'KeyR');
  }
  await see(`${r}.serial===${rev+1}`);const current=await a.run(r);assert.equal(current.water,probe.water);assert.equal(current.stars,probe.stars);
  round.orders.push({seat:i,move:rev,stars:current.stars,water:current.water});await wait(240);
 }
 await finish();
}
async function ensemble(){
 await begin(5,grade);let holds=0;
 const play=async(c,i)=>{
  const notes=await c.run(`${r}.notes.filter(n=>n.i===${i})`),pt=i?await c.point('#dash',.5,.5,false):null;
  const edge=hold=>i?c.fingers(hold?'Start':'End',...(hold?[pt]:[])):c.key('Space',hold);
  for(const n of notes){await c.until(`${r}.t>=${n.at-.043}`,15000);await edge(true);
   if(n.hold){holds++;await c.until(`${r}.t>=${n.at+n.hold-.042}`)}else await wait(28);
   await edge(false);
  }
 };
 await all(play);await see(`${s}.phase==='end'`);const state=await a.run(r);round.beats={hits:state.hits,count:state.notes.length,passes:state.passes,noise:state.noise,holds,ages:state.crew.map(p=>p.delay)};
 console.log('beats',round.beats);assert.ok(holds>0&&state.passes>0);await finish();assert.ok(round.maxPacket<6000);
}
try{
 for(let i=0;i<count;i++){
  const c=await browser(i===2?568:844,i===2?320:390,i>0);clients.push(c);if(i===1)await c.watch(data=>{if(data[0]==='S')packets.push(Buffer.byteLength(data))});
  await c.goto(i?server.guest+'#party':server.host+'#party/0');await c.until(`!!window.crewQA&&${q}.ready&&${q}.me===${i}`,12000);
 }
 [a,b]=clients;await see(`${s}.roster.filter(Boolean).length===${count}`);for(const id of ids){if(misses)await lose(id);else await ({0:ark,3:trail,4:farm,5:ensemble})[id]();writeFileSync(join(output,prefix+id+'-pass.json'),JSON.stringify(round,null,2)+'\n')}
 writeFileSync(join(output,prefix+ids.join('-')+'-real.json'),JSON.stringify(report,null,2)+'\n');console.log('OK',report.rounds.length,'完整房间');
}catch(e){await all(async(c,i)=>{await c.shot('error-'+i).catch(()=>{});console.log(i,await c.run(`window.crewQA&&[${q}.me,${s}.phase,${s}.mode,${s}.ready,${s}.refit?.r?.crew,${s}.refit?.r?.engine,${s}.refit?.r?.fuse,${s}.refit?.r?.power,document.body.innerText.slice(-125)]`).catch(()=>''))});throw e}
finally{server.close();await all(c=>c.close())}
