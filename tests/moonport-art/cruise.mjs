// 录像按真实时间戳。四席各用一个临时 Edge 配置；回环 URL 和邀请栏不录制、不输出。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {join} from 'node:path';import {writeFileSync} from 'node:fs';
const {browser,room,file,output,wait,assert,film}=await instruments();
const [,,dir,part='all']=process.argv,base=dir||await assemble();
const see=sel=>`!!document.querySelector(${JSON.stringify(sel)})?.getClientRects().length`;
const home=see('#games.home [data-plate=harbor]'),ready=see('#start:enabled'),moving=see('#arena:not([hidden])');
const save=(tag,v)=>{writeFileSync(join(output,tag+'.json'),JSON.stringify(v,null,1)+'\n');console.log(tag,v)};
const tap=async (b,x,y,d=47)=>b.tap(await b.point('#field',x,y,false),d);
async function park(b){
 await b.click('#pause',651);await b.until(see('#abandon'));await wait(210);
 const cmd=b.tap(await b.point('#abandon'));await wait(225);await b.cdp('Page.handleJavaScriptDialog',{accept:true});await cmd;
 await b.until(see('#back'));await wait(420);
}
async function openFace(b,k){
 if(await b.run(see('#crewFaces')))await b.click('#crewFaces');
 const face='#faces button:nth-child('+k+'):enabled';
 await b.until(see(face));return b.point(face,.5,.5,false);
}
async function emote(b,k){await b.tap(await openFace(b,k))}
// 各席先过原冷却并展开。等四端都可点后同步发，防止操作面板本身的时间差吞掉展示窗口。
async function wave(each){
 const points=await each((q,i)=>openFace(q,i+1)),start=performance.now();
 const timings=await each(async(q,i)=>{await q.tap(points[i]);return Math.round(performance.now()-start)});
 const seen=await each(async q=>{
  await q.until('document.querySelectorAll("#emotes b").length===4',1800);
  const stamp=await q.run(`Array.from(document.querySelectorAll('#emotes b'),el=>[el.dataset.voice,el.textContent.trim(),Math.round(el.getBoundingClientRect().width)])`);
  return {ms:Math.round(performance.now()-start),stamp};
 });
 const n=await each(clearance);console.log('voices',n);save('voices',{timings,seen,n});
 assert(n.every(x=>x===4));
 for(const {stamp} of seen){
  assert.deepEqual(stamp.map(row=>row[0]),['1P','2P','3P','4P']);
  assert.deepEqual(stamp.map(row=>row[1]),seen[0].stamp.map(row=>row[1]));assert(stamp.every(row=>row[2]>=32));
 }
 await each((q,i)=>q.shot('voices-'+i));
}
async function demo(){
 const b=await browser(844,390);let place;
 try{
  await b.goto(file(base,0,'#home'));await b.until(home);const stop=await film(b,join(output,'visits.webm'));await wait(540);
  for(const i of [0,3,4,5,2,1]){
   place=i;await b.click('.home .squad');await wait(553);await b.click(`.mode[href="#party/${i}"]`);await b.until(ready);
   if(!i||i>=3)await b.click('#config button:first-child');
   await wait(410);await b.click('#start');await b.until(moving);await wait(3300);
   if(i===0){await tap(b,.5,.65,845);await b.click('#dash');await tap(b,.22,.674,1173);await b.click('#dash')}
   if(i===3){await b.click('[data-extra=down]');await b.click('#dash');await b.click('[data-extra=up]');await wait(1790)}
   if(i===4){await b.click('#ability');await tap(b,.235,.437);await b.click('#dash');await wait(1560)}
   if(i===5)for(let j=0;j<9;j++){await b.click('#dash',100);await wait(220)}
   if(i===2||i===1){await tap(b,.52,.52,1120);await b.click('#shield');await b.click('#dash');await b.click('#ability');await wait(300)}
   await b.shot('filled-'+i);await emote(b,3);await wait(650);await b.shot('reaction-'+i);assert.equal(await clearance(b),1);await wait(751);
   await park(b);await b.click('#back');await b.until(home);await wait(573);console.log('return',i);
  }
  save('visits',await stop());
 }catch(e){console.log(place);await b.shot('cruise-fail');throw e}finally{await b.close()}
}
async function clearance(q){
 const measured=await q.run(`(()=>{
  const r=e=>e.getBoundingClientRect();const field=r(document.querySelector('#field'));
  const voices=[...document.querySelectorAll('#emotes b')].map(r),controls=[...document.querySelectorAll('header button,#faces button,#hush')].map(r).filter(b=>b.width>1);
  const intersect=(a,b)=>Math.min(a.right,b.right)>Math.max(a.left,b.left)+.5&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.5;
  return {n:voices.length,field:voices.some(b=>intersect(b,field)),controls:voices.some(b=>controls.some(a=>intersect(a,b)))};
 })()`);
 assert(!measured.field&&!measured.controls,JSON.stringify(measured));return measured.n;
}
async function race(){
 const link=await room(base),team=[],each=fn=>Promise.all(team.map(fn)),all=expr=>each(c=>c.until(expr,11500));
 try{
  for(const [i,[w,h]]of [[844,390],[1366,768],[667,375],[390,844]].entries()){
   const c=await browser(w,h,w<1000);team.push(c);await c.goto(i?link.guest+'#party':link.host+'#home');
   if(!i){await c.click('.home .squad');await c.click('a.mode[href="#party/1"]')}
   await c.until(see('#start'));await c.until(`document.querySelector('#roleLine').innerText.includes('${i+1}P')`);
   await c.click('#skins button:nth-child('+(i+2)+')');
  }
  const [a,b,c,d]=team;
  await all(`document.querySelector('#count').innerText.includes('4 真人')&&document.querySelector('#modes [aria-pressed=true]').dataset.ticket==='tram'`);
  await Promise.all(team.slice(1).map(q=>q.click('#start')));await a.until(ready);await a.click('#start');await all(moving);
  const stop=await film(a,join(output,'convoy.webm'));await wait(3260);
  const start=performance.now();let count=0;
  for(;performance.now()-start<78500;count++){
   if(await a.run(see('#results:not([hidden])')))break;
   if(!await a.run(see('#dash'))){await wait(96);continue}
   const w=count%8,k=w<3?'KeyD':w<5?'KeyA':w===5?'KeyS':'KeyW';await b.key(k,true);
   const dx=count%5*.048;
   await Promise.all([tap(a,.35+dx,.59,420),tap(c,.61-dx,.47,423),tap(d,.5,.52,411)]);
   await b.key(k,false);
   if(count===1||count===10)await each((q,i)=>q.shot('convoy-'+count+'-'+i));
   if(count%6===3&&await a.run(see('#dash'))){await a.click('#dash');await b.key('KeyE',true);await b.key('KeyE',false)}
   if(count===4){await emote(d,1);await wait(341);await a.shot('fourth-wave');assert.equal(await clearance(a),1)}
   if(count===8)await wave(each);
  }
  assert(count>3);await all(see('#results:not([hidden])'));await wait(3570);
  const board=await each(q=>q.run(`document.querySelector('#results p').textContent`));assert.equal(new Set(board).size,1);assert.match(board[0],/轨道拉锯/);
  await each((q,i)=>q.shot('score-'+i));const movie=await stop();
  await a.click('#results .cta');await all(see('#lobby:not([hidden])'));await a.click('#back');await a.until(home);
  save('convoy',{count,board,movie,returned:true});
 }catch(e){console.error('四端实战失败',e);throw e}
 finally{
  link.close();const settled=await Promise.allSettled(team.map(q=>q.close()));
  const errors=settled.filter(v=>v.status==='rejected').map(v=>v.reason);
  if(errors.length)throw new AggregateError(errors,'回环浏览器未正常退出');
 }
}
if(part!=='room')await demo();if(part!=='local')await race();
