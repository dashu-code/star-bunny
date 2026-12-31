// 主机、客机都走原页面；只发鼠标、键盘或触摸。观察口不注入输入、比分或时钟。
import{assemble}from'./assemble.mjs';import{browser,assert,file,output,room,wait}from'./edge.mjs';import{film}from'./film.mjs';
import{writeFileSync}from'node:fs';import{join}from'node:path';
const dir=assemble({probe:true}),record=process.argv.includes('--film'),short=process.argv.includes('--short');
const view=`(()=>{const s=qa.s,m=s.field,p=s.p[qa.me],v=qa.view;return {mode:s.mode,ot:s.ot,time:+s.t.toFixed(2),seat:qa.me,score:s.p.map(a=>a.score),goals:m.goals,serve:m.serve,owner:m.owner,shooter:m.shooter,ball:[m.ball.x,m.ball.y],x:p.x,y:p.y,cd:p.cd,sd:p.sd,shield:p.guard,poses:v.actors.map(a=>a.pose),net:v.net&&qa.t-v.net.t<.7?v.net.side:null}})()`;
async function play(ai){
 const server=ai?null:await room(dir),tag=ai?'solo':'room',clients=[],log=[],films=[],pressed=new Set(),poses=new Set();
 const both=op=>Promise.all(clients.map(op)),see=exp=>both(c=>c.until(exp,15000)),snap=name=>both((c,i)=>c.shot(tag+'-'+name+'-'+i));
 try{
  const a=await browser(1366,768,false);clients.push(a);let b;
  if(ai){await a.goto(file(dir,1));await a.until('!!window.qa');await a.click('#modeLaunch');await a.click('#circuitList button[data-kind="6"]');await a.click('#loadDone')}
  else{
   await a.goto(server.host+'#home');await a.until(`!!document.querySelector('.home .cover[data-plate]')`);
   await a.shot('home-loaded');await wait(280);
   if(record)films.push(await film(a,join(output,'postal-match.webm')));
   await wait(1140);await a.click('.cover.versus');await a.until(`document.querySelectorAll('.mode[data-plate]').length===3`);await wait(1440);
   await a.click('a[href="#duel/6"]');await a.until('!!window.qa');await wait(340);
   await a.click('#modeLaunch');await a.click('#seriesList button:first-child');await a.click('#loadDone');
   b=await browser(844,390,true);clients.push(b);await b.goto(server.guest+'#duel');
   await see(`!!window.qa&&qa.paired&&qa.s.load.need===1&&qa.s.load.kind===6&&!document.querySelector('#go').disabled`);
   if(record)films.push(await film(b,join(output,'touch-match.webm')));
   await b.click('#go');await a.until('qa.s.ready[1]');
  }
  await a.click(ai?'#start':'#go');await see(`qa.s.mode==='fight'&&qa.s.rule===6&&!!qa.view`);
  let touching=false,shot=0,gotGoal=false,held=false,pulse=false,arrived=false,first=0,stamp=-1;
  async function set(code,down){if(down===pressed.has(code))return;await a.key(code,down);if(down)pressed.add(code);else pressed.delete(code)}
  async function controller(v,i){
   const t=45-v.time,x=v.x,y=v.y,own=v.owner===i;
   // 第一回合键鼠拉开，客端实际带球点射；第二回合换向，之后双方追抢。
   const opens=!ai&&t<9,attack=t<4.5?1:0,divert=opens&&attack!==i;
   let [tx,ty]=divert?[i?887:320,155]:own?[i?80:1120,340]:v.ball;
   if(v.ot){tx=i?960:600;ty=348}else if(v.serve>0){tx=x;ty=y}
   const fire=own&&!v.serve&&(ai||(i?x<430:x>768));
   if(!i){
    for(const [k,yes] of [['KeyA',x>tx+18],['KeyD',x<tx-18],['KeyW',y>ty+18],['KeyS',y<ty-18]])await set(k,yes);
    const act=v.ot?null:fire?'Space':!own&&!divert&&!v.serve&&t>8&&v.owner===1&&!v.sd?'KeyE':!divert&&!own&&t>8&&!v.serve&&!v.cd&&Math.abs(x-tx)>120?'Space':null;
    if(act){await a.key(act,true);await a.key(act,false);if(fire)shot++}
   }else{
    const pt={...await b.point('#field',tx/1200,ty/660,false),id:0};await b.fingers(touching?'Move':'Start',pt);touching=true;
    const action=v.ot?null:fire?'#rush':!own&&!v.serve&&t>5&&!v.sd&&!arrived?'#block':!own&&!v.serve&&t>12&&!pulse?'#cast':null;
    if(action){
     const second={...await b.point(action,.5,.5,false),id:1};await b.fingers('Start',pt,second);await wait(42);await b.fingers('End',second);
     if(action==='#cast')pulse=true;else if(fire)shot++;
    }
   }
  }
  for(let k=0;k<1100;k++){
   const vs=await both(c=>c.run(view)),v=vs[0],t=45-v.time;
   // 同分可能来自终盘倍率，即使进球数不同也要等完加时倒数，再沿真实输入去抢金星。
   if(v.mode==='count'&&v.ot){
    if(touching){await b.fingers('End');touching=false}
    for(const k of pressed)await set(k,false);
    await a.until(`qa.s.mode==='fight'||qa.s.mode==='result'`,6200);continue;
   }
   if(v.mode!=='fight')break;for(const q of v.poses)poses.add(q);
   if(Math.floor(t*4)!==stamp||v.owner!==log.at(-1)?.[0].owner||v.net!==log.at(-1)?.[0].net){log.push(vs);stamp=Math.floor(t*4)}
   if(!first&&t>.34){first++;await snap('run')}
   if(!held&&v.owner>=0){held=true;await snap('aim')}
   if(!gotGoal&&v.goals.some(Boolean)&&v.net!==null){gotGoal=true;await snap('goal')}
   if(!arrived&&!ai&&vs[1].shield>0){arrived=true;await snap('save')}
   await Promise.all(vs.map(controller));
   if(ai&&t>11||short&&t>13)break;
   await wait(73);
  }
  if(touching)await b.fingers('End');for(const k of pressed)await set(k,false);
  await wait(350);const last=await both(c=>c.run(view));
  console.log(tag,'goal',last.map(v=>v.goals),'time',last[0].time,'poses',[...poses],'shots',shot,'net',gotGoal,'shield',arrived);
  if(!ai){
   assert.ok(shot&&held&&gotGoal&&last[0].goals[1]>0,'客机触控实射进球');assert.ok(arrived,'触控防守');assert.deepEqual(last[0].goals,last[1].goals);
   if(!short){
    assert.equal(last[0].mode,'result');assert.deepEqual(last[0].score,last[1].score);await snap('result');await both(c=>c.point('#hubBack',.5,.5,false));await wait(1120);
    await b.click('#hubBack');await b.until(`!!document.querySelector('#games.guest')`);
    await a.click('#hubBack');await a.until(`!!document.querySelector('.home .cover[data-plate]')`);await wait(850);await a.shot('returned');
   }
  }else assert.ok(held&&poses.has(1));
  const movies=await Promise.all(films.map(f=>f()));writeFileSync(join(output,tag+'.json'),JSON.stringify({log,last,shot,poses:[...poses],held,arrived,gotGoal,movies})+'\n');console.log('OK',tag,movies);
 }catch(e){await both((c,i)=>c.shot(tag+'-failure-'+i).catch(()=>{}));throw e}finally{server?.close();await both(c=>c.close())}
}
if(!process.argv.includes('--solo'))await play(false);if(!process.argv.includes('--room'))await play(true);
