// 验证页只添观测点和地图选择。角色控制通过 CDP 键盘与触摸，不动比分、时钟、碰撞和角色坐标。
import {assemble} from './assemble.mjs';import {room,browser,file,wait,output,assert} from './edge.mjs';import {film} from './film.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const dir=assemble(true),smoke=process.argv.includes('--smoke'),record=process.argv.includes('--film');
const whole=process.argv.includes('--whole');
const start=Number(process.argv[2]||0),end=Number(process.argv[3]||3);
const view=`(()=>{const s=qa.s,r=s.field,p=s.p[qa.me],b=s.p[1-qa.me];return {map:r.map,idx:r.idx,owner:r.owner,seat:qa.me,pts:s.p.map(k=>k.score),clock:r.clock,time:s.t,by:r.by,lane:r.lane,lock:qa.zoneLock(r),at:qa.zoneSpot(r,.32),pad:qa.zoneSegment(r).pad,x:p.x,y:p.y,cd:p.cd,sd:p.sd,d:Math.hypot(b.x-p.x,b.y-p.y),guard:b.guard,mode:s.mode}})()`;
async function check(map){
 const ai=map===1,duo=!ai,tag='rail-'+map,server=duo?await room(dir):null,clients=[],log=[],films=[];
 const both=fn=>Promise.all(clients.map(fn)),see=e=>both(c=>c.until(e,16000));
 try{
  const a=await browser(1366,768,false);clients.push(a);await a.goto(duo?server.host+'#duel/1':file(dir,1));await a.until('!!window.qa');
  let b;if(duo){b=await browser(844,390,true);clients.push(b);await b.goto(server.guest+'#duel');await see('!!window.qa&&qa.paired&&!document.querySelector("#go").disabled')}
  await a.run('qa.choose(1);qa.s.load.need=1;qa.refresh()');await see('qa.s.load.kind===1&&qa.s.load.need===1');
  if(duo){await b.click('#go');await a.until('!!qa.s.ready[1]')}
  await a.click(ai?'#start':'#go');await a.until('qa.s.mode==="count"');await a.run(`qa.s.field.map=${map}`);await see('qa.s.rule===1&&qa.s.field?.map==='+map);
  await see('qa.s.mode==="fight"');if(record)films.push(...await both((c,i)=>film(c,join(output,tag+'-'+i+'.webm'))));
  const snap=name=>both((c,i)=>c.shot(tag+'-'+name+'-'+i));
  const keys=new Set();let active=false,joined=false,prev='',scene=0,first;
  async function drive(c,i){
   const v=await c.run(view);if(v.mode!=='fight')return v;
   const target=(v.idx+i)%3===1&&v.lock>.2&&v.by<0?v.pad:v.at;
   if(i){const pt=await c.point('#field',target.x/1200,target.y/660,false);await c.fingers(active?'Move':'Start',{...pt,id:0});active=true}
   else{
    for(const [code,down] of [['KeyA',v.x>target.x+24],['KeyD',v.x<target.x-24],['KeyW',v.y>target.y+24],['KeyS',v.y<target.y-24]])if(down!==keys.has(code)){await c.key(code,down);if(down)keys.add(code);else keys.delete(code)}
    const op=v.d<96&&!v.sd?'KeyE':v.d<160&&!v.cd&&!v.guard?'Space':v.clock>3&&Math.floor(v.clock)%12===5?'KeyQ':null;
    if(op){await c.key(op,true);await c.key(op,false)}
   }
   return v;
  }
  for(let n=0;n<840;n++){
   const vs=await both(drive),v=vs[0];first??=vs;
   if(v.mode!=='fight')break;
   const key=[v.idx,v.lane,v.by,v.owner].join('/');if(key!==prev){log.push(vs);prev=key}
   if(!scene&&v.clock>.56){await snap('start');scene++}
   if(scene===1&&v.idx===1&&v.lock>.15){await snap('fork');scene++}
   if(scene===2&&v.idx>=2){await snap('sprint');scene++}
   if(smoke&&v.clock>=2.2)break;
   if(!smoke&&duo&&map===2&&!joined&&v.clock>13){
    if(active)await b.fingers('End');active=false;await b.run('qa.socket.close()');await a.until('!qa.paired');await see('qa.paired');
    await see(`qa.s.mode==='pause'&&qa.s.field.map===${map}&&!document.querySelector('#go').disabled`);
    const held=await both(c=>c.run('JSON.stringify([qa.s.field.idx,qa.s.field.lane,qa.s.field.bank.map(x=>Math.round(x*100)),qa.s.p.map(p=>p.score)])'));
    assert.equal(held[0],held[1]);await b.click('#go');await a.until('qa.s.ready[1]');await a.click('#go');
    await see(`qa.s.mode==='fight'&&qa.s.field.map===${map}&&qa.s.field.clock>=${v.clock-.1}`);joined=true;await snap('resume');
   }
   if(!whole&&!smoke&&v.clock>17&&map!==2)break;
   if(!whole&&!smoke&&v.clock>25&&map===2)break;
   await wait(77);
  }
  if(active)await b.fingers('End');for(const key of keys)await a.key(key,false);
  await wait(300);const last=await both(c=>c.run(view));console.log(tag,'结果',last.map(x=>[x.idx,x.clock,x.pts]),'改道',log.filter(x=>x[0].by!==-1).length,'重连',joined);
  for(const [i,v] of last.entries())assert.ok(Math.hypot(v.x-first[i].x,v.y-first[i].y)>35);
  if(!smoke){assert.ok(last[0].idx>=1);assert.ok(last[0].pts.some(Boolean));if(map===2)assert.ok(joined)}
  if(duo){assert.ok(Math.abs(last[0].clock-last[1].clock)<.5);assert.deepEqual(last[0].pts,last[1].pts)}
  if(whole){
   assert.equal(last[0].mode,'result');assert.equal(last[0].clock,45);assert.equal(last[0].time,0);
   assert.ok(await a.run('qa.s.field.closed&&qa.s.field.bank.every(x=>x===0)'));
   await snap('end');const old=await a.run('qa.s.matchId');
   if(duo){await b.click('#go');await a.until('qa.s.ready[1]')}
   await a.click(ai?'#continue':'#go');await see(`qa.s.mode==='count'&&qa.s.rule===1&&qa.s.field.clock===0&&qa.s.p.every(p=>p.score===0)`);
   assert.notEqual(await a.run('qa.s.matchId'),old);console.log('OK 45 秒和再战');
  }
  const movies=await Promise.all(films.map(f=>f()));writeFileSync(join(output,tag+'.json'),JSON.stringify({log,last,joined,movies}));console.log('OK',tag,movies);
 }catch(e){await both((c,i)=>c.shot(tag+'-failure-'+i).catch(()=>{}));throw e}finally{server?.close();await both(c=>c.close())}
}
for(let i=start;i<end;i++)await check(i);
