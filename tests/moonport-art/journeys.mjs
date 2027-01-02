// 实机连续录屏；只有临时空档、同机回环和自然倒数。不替换时钟、不快进、不写房间数据。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {join} from 'node:path';import {writeFileSync} from 'node:fs';
const {film,room,browser,wait,assert,file,output}=await instruments();
const [_,__,path,stage='all']=process.argv,play=path||await assemble();
const show=s=>`!!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`;
const home=show('.home [data-plate="solo"]'),stick='[data-bp="stick"]',dash='[data-bp="dash"]';
const save=(k,v)=>{writeFileSync(join(output,k+'.json'),JSON.stringify(v,null,1)+'\n');console.log(k,v)};
const hold=async(b,s,ms)=>{const p=await b.point(s);await b.tap(p,ms)};
async function wave(b,step=14){
 const start=await b.point(stick,.5,.5,false),aim=await b.point(stick,.83,.31,false),fire=await b.point(dash,.5,.5,false);
 const press={...start,id:0},move={...aim,id:0},burst={...fire,id:1};
 await b.fingers('Start',press);await wait(109);await b.fingers('Move',move);await wait(520);
 await b.fingers('Start',move,burst);await wait(117);await b.fingers('End',burst);
 for(let i=1;i<=step;i++){
  await b.fingers('Move',{x:start.x+39*Math.cos(i*.3),y:start.y+39*Math.sin(i*.3),id:0});await wait(102);
 }
 await b.fingers('End');
}
async function local(){
 const b=await browser(844,390);let pos;
 const click=async s=>{pos=s;await b.click(s)},snap=async tag=>{await b.shot(tag);console.log(tag)},exit=async s=>{await wait(320);await click(s);await b.until(home);await wait(625)};
 try{
  await b.goto(file(play,0,'#home'));await b.until(home);const stop=await film(b,join(output,'workshop.webm'));
  await wait(644);await click('.home .solo');await wait(491);await click('[data-plate="classic"]');await b.until(show('#start'));
  await wait(390);await click('#gradeBar button');await wait(368);await click('#start');await wait(1130);
  await hold(b,'#left',352);await hold(b,'#right',545);await snap('parcel-play');await click('#dash');await wait(670);await hold(b,'#pause',729);
  await b.until(show('#hubBack'));await exit('#hubBack');await click('.home .solo');await wait(372);await click('#openArcade');await wait(615);
  for(const idx of [2,10,8]){
   await click(`.arcLibrary button:nth-child(${idx})`);await b.until(show('#arcBoard'));await wait(620);
   await click('#arcHint');await wait(450);const tip='#arcBoard button.suggested';await click(await b.run(show(tip))?tip:'#arcBoard button');
   await wait(610);await snap('played-'+idx);await click('#arcBack');await wait(350);
  }
  await click('#arcClose');await exit('#sections a');await click('.home .solo');await wait(425);await click('[data-plate="ai"]');await b.until(show('#start'));await wait(451);
  await click('#modeLaunch');await wait(530);await click('[data-kind="5"]');await wait(509);await click('#paintList button:nth-child(3)');await wait(540);await click('#loadDone');await wait(585);await click('#start');await b.until(show(stick));await wait(3500);
  await wave(b);await snap('press-play');await wait(493);await hold(b,'#pause',709);await b.until(show('#home'));await wait(417);await click('#home');await exit('#partyPractice');
  save('workshop',await stop());
 }catch(e){console.log(pos);await b.shot('workshop-fail');throw e}finally{await b.close()}
}
async function exchange(){
 const link=await room(play),team=[],both=fn=>Promise.all(team.map(fn));
 try{
  const host=await browser(844,390);team.push(host);const guest=await browser(1366,768,false);team.push(guest);
  await host.goto(link.host+'#home');await host.until(home);const finish=await film(host,join(output,'bridges.webm'));
  await wait(707);await host.click('.home .versus');await wait(626);await host.click('[data-plate="race"]');await host.until(show('#modeLaunch'));
  await wait(468);await host.click('#modeLaunch');await wait(642);await host.click('#seriesList button:first-child');await wait(433);await host.click('#loadDone');
  await guest.goto(link.guest+'#duel');await guest.until(show('#go:enabled'));await wait(679);await guest.click('#go');await host.until(show('#go:enabled'));await wait(410);await host.click('#go');
  await host.until(show(stick));await wait(3400);const begin=performance.now();let clientMovie;
  const record=await film(guest,join(output,'bridges-guest.webm'));
  for(let n=0;performance.now()-begin<66000;n++){
   if(await host.run(show('.bunny-result-flight')))break;
   if(!await host.run(show(stick))){await wait(111);continue}
   const d=await host.point(stick,.5,.5,false);
   // 第一道门一定在中轴，纵向位置由原局决定。原地绕圈不保证得分；先横穿到中线，再上下探门。
   const pt={x:d.x,y:d.y,id:0};await host.fingers('Start',pt);
   const key=['KeyA','KeyW','KeyS','KeyD','KeyS','KeyA','KeyW'][n%7];await guest.key(key,true);
   const [x,y,ms]=[[1,0,1250],[0,-1,790],[0,1,1750],[1,0,994],[-1,-1,1086],[-1,0,825],[0,-1,690],[1,-1,650],[0,1,1750],[-1,0,825]][n%10];
   const aim={x:d.x+42*x,y:d.y+42*y,id:0};await host.fingers('Move',aim);
   if(n%4===3){const second={...await host.point(dash,.5,.5,false),id:1};await host.fingers('Start',aim,second);await wait(92);await host.fingers('End',second)}
   if(n===2)await both((c,i)=>c.shot('bridge-seat-'+i));
   await wait(ms);await host.fingers('End');await guest.key(key,false);
   if(n===6){clientMovie=await record();console.log('客机片段',clientMovie)}
  }
  const scores=await both(c=>c.run(`document.querySelector('.bunny-result-flight')?.dataset.outcome`));
  assert.deepEqual([...scores].sort(),['lost','won']);await both(c=>c.until(`!document.querySelector('.bunny-result-flight')&&${show('#hubBack')}`,6200));
  await wait(612);await both((c,i)=>c.shot('finish-seat-'+i));await guest.click('#hubBack');await guest.until(show('#games.guest'));await host.click('#hubBack');await host.until(home);await wait(887);
  save('bridges',{scores,host:await finish(),guest:clientMovie});
 }catch(e){await both((c,i)=>c.shot('bridges-fail-'+i).catch(()=>{}));throw e}finally{link.close();await both(b=>b.close())}
}
if(stage!=='room')await local();if(stage!=='local')await exchange();
