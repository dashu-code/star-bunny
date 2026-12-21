// 在隔离作用域中驱动实际房主步进、客端指令和 S 快照，不读取玩家存档。
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {catalog,compileRules} from '../tools/modules.mjs';
import {compileContent} from '../tools/content.mjs';
const root=fileURLToPath(new URL('../src/',import.meta.url));
const read=name=>readFileSync(root+name+'.js','utf8');
const entry=read('entry/party');
const code=[entry.slice(entry.indexOf(' const rand='),entry.indexOf(' let g=')),
 read('ui/canvas'),read('characters/party'),read('modes/challenge'),catalog(),read('core/squad'),read('modes/casual'),compileContent(root),read('levels/routes'),
 read('storage/voyage').split('const vDisk=')[0],read('network/state'),read('network/party'),read('modes/dock'),read('modes/expedition'),compileRules('party')].join('\n');
const make=Function('host','Math','assert',`'use strict';
 const online=true,W=1200,H=660,TAU=2*Math.PI,vectorGame=false,me=host?0:1;
 const setInterval=()=>{},checkpoint=()=>assert.fail('试航写入存档');
 let dirty=false,netReady=true,packet='',socketStatus='',registered='ok';
 const ws={readyState:1,bufferedAmount:0,send(m){packet=m}};
 ${code}
 return {get s(){return s},command,step,received,commitVoyage,portResult,riftExploreStart,riftBuy,descendRift,
  gate:()=>riftHere(s.fight.run),snapshot(){sendSnapshot();return packet},
  init(n,grade,seed){s.mode=8;s.roster=seats.map(i=>i<n?i+1:0);s.ready=seats.map(()=>true);setPartyGrade(s,grade);start();s.v.seed=seed;}
 };`);
function launch(n=1,level=1,arm=0,seed=37,route='rift'){
 const math=Object.create(Math);let x=seed;
 math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 const g=make(true,math,assert),s=g.s;
 g.init(n,level,seed);g.riftExploreStart();assert.equal(s.deck,'armory');
 g.choose=k=>g.command(0,[0,0,'vote'+s.turn,k]);
 g.choose(arm);g.riftExploreStart(route);assert.equal(s.phase,'play');
 g.advance=(ticks=1)=>{for(let i=0;i<ticks;i++)g.step(1/90)};
 g.walk=(axis,v)=>{
  for(let i=0;i<470;i++){
   if(s.phase!=='play')return;
   const dif=s.p.map(p=>v-p[axis]);
   for(const [j,d] of dif.entries()){
    const input=Math.abs(d)<2?0:Math.sign(d);
    g.command(j,[axis==='x'?input:0,axis==='y'?input:0,'']);
   }
   if(dif.every(d=>Math.abs(d)<2))return;
   g.advance();
  }
  assert.fail(`行走卡住 ${g.gate().id} ${axis} ${v}`);
 };
 g.next=()=>{assert.equal(s.deck,'fork');g.choose(0);g.commitVoyage();assert.equal(s.phase,'play')};
 return g;
}
let transitions=0,peak=0;
for(const route of ['rift','ember','hold'])for(const level of [0,1,2])for(const n of [1,2,3,4])for(let choice=0;choice<4;choice++){
 const g=launch(n,level,choice,choice+24,route),s=g.s,run=s.fight.run;
 const path=['A1',choice&1?'B1':'A2','B2','C1',choice&2?'D1':'C2','D2'];
 for(const [i,id] of path.entries()){
  assert.equal(g.gate().id,id);assert.equal(s.stage,i);
  assert.deepEqual(run.atlas.path,path.slice(0,i+1));
  assert.equal(s.fight.scale,[.8,1,1.2][level]*(1+.95*(n-1)));
  const to=path[i+1]||'END',gate=g.gate().gates.find(o=>o.to===to);
  assert.ok(gate);
  // 整条主线使用真正方向输入，不能靠改坐标或调用 portResult 过关。
  g.walk('x',1004);g.walk('y',gate.y);
  assert.equal(s.phase,'play');assert.equal(run.atlas.seen[id],0);
  assert.equal(run.atlas.paid[id],0);assert.equal(s.stage,i);
  peak=Math.max(peak,Buffer.byteLength(g.snapshot()));
  g.walk('x',1100);g.advance(5);assert.equal(s.phase,'dock');transitions++;
  if(to==='END'){
   assert.equal(s.deck,'receipt');assert.equal(s.failed,'');assert.equal(run.chips.length,5);
   g.descendRift();assert.equal(s.deck,'armory');assert.ok(!run.atlas);
  }else{
   assert.equal(s.stage,i+1);assert.equal(run.atlas.id,to);g.next();
  }
 }
}
assert.ok(peak<32768);console.log('OK 全探索航线 × 三档 × 1–4 人 × 四条路线，实走传送次数',transitions,'抽样快照峰值',peak);
for(const level of [0,1,2]){
 const g=launch(1,level),s=g.s,p=s.p[0],run=s.fight.run;
 assert.equal(p.hp,[10,8,7][level]);g.advance(113);
 assert.ok(Math.abs(s.fight.beams[0].t-([1.4,1.15,.9][level]-1/90))<.00001);
 g.advance(90);assert.equal(p.hp,[10,8,6][level]);
 g.walk('x',266);g.walk('y',167);g.walk('x',474);
 assert.equal(run.atlas.paid.A1,1);const stamps=run.stamps;
 g.walk('x',266);g.walk('x',474);assert.equal(run.stamps,stamps);
 g.walk('y',334);g.walk('x',735);g.walk('y',462);g.advance(360);
 assert.equal(run.atlas.paid.A1,3);assert.equal(run.stamps,stamps+3);
 assert.equal(s.fight.foes.length,0);g.walk('y',334);g.walk('y',462);
 g.advance(90);assert.equal(run.stamps,stamps+3);assert.equal(s.phase,'play');assert.equal(s.stage,0);
 g.portResult();g.commitVoyage();assert.equal(s.phase,'play');assert.equal(s.stage,0);
 g.walk('y',334);g.walk('x',1100);assert.equal(run.atlas.id,'A2');
}
console.log('OK 同图同枪三种预警、两舱折返、奖励去重、清场/菜单不传送');
{
 const g=launch(2),s=g.s,[p,q]=s.p,run=s.fight.run,guest=make(false,Math,assert);
 const compare=()=>{guest.received(g.snapshot());assert.deepEqual(guest.s.fight.run.atlas,run.atlas);
  assert.equal(guest.s.fight.run.stamps,run.stamps);assert.equal(guest.s.stage,s.stage);assert.equal(guest.s.hard,s.hard);
  for(const a of s.p)for(const k of ['x','y','hp'])assert.ok(Math.abs(guest.s.p[a.i][k]-a[k])<.001)};
 g.walk('x',266);g.walk('y',167);g.walk('x',474);compare();
 assert.equal(run.atlas.paid.A1,1);assert.equal(run.stamps,1);
 Object.assign(p,{x:1100,y:334});Object.assign(q,{x:1100,y:505});
 g.advance(16);assert.equal(s.stage,0);compare();
 q.x=1000;g.advance();assert.equal(s.stage,0);
 p.x=500;g.received('M1,0,0,0');g.advance();compare();
 g.received('M1,2,0,0');compare();assert.equal(run.stamps,1);p.x=1100;g.advance();assert.equal(s.stage,0);
 g.received('M1,0,0,0');g.advance();assert.equal(s.stage,1);compare();
 g.next();g.received('M1,2,0,0');compare();
 q.down=5;q.hp=0;const gate=g.gate().gates[0];Object.assign(p,{x:gate.x,y:gate.y});g.advance();
 assert.equal(s.stage,2);g.next();assert.ok(q.down>4);assert.equal(q.hp,0);compare();
 p.down=3;p.hp=0;g.advance();assert.equal(s.failed,'全队倒下');assert.equal(s.deck,'receipt');
}
console.log('OK 两门分站、折返、断线和原席重连、掉线 AI、倒地带离、团灭；同进程两端快照');

// 只剩机器人能行动时，即便已经在门内也不能代签。预警期间离开红带应能规避伤害。
for(const grade of [0,1,2]){
 const g=launch(2,grade),s=g.s,[p,q]=s.p;
 g.advance(113);const hp=p.hp;g.walk('x',270);g.walk('y',175);g.advance(120);
 assert.equal(p.hp,hp,'走出预警带应无伤');
 g.received('M1,0,0,0');p.down=5;p.hp=0;Object.assign(q,{x:1100,y:334});g.advance();
 assert.equal(s.stage,0);assert.equal(s.phase,'play');
}
console.log('OK 三档预警走位、掉线 AI 不可替代真人触门');

// 同一张图实际走入接力舱，超时必须重踩；错误投票、暂停和 AI 单独触门均不推进。
{
 const g=launch(),s=g.s,a=s.fight.run.atlas;
 g.walk('x',266);g.walk('y',167);g.advance(245);g.walk('x',474);
 assert.equal(a.paid.A1,0);g.walk('x',266);g.walk('x',474);assert.equal(a.paid.A1,1);
 g.walk('y',334);g.walk('x',1005);g.walk('y',505);g.walk('x',1100);
 assert.equal(a.id,'B1');const oldTurn=s.turn;g.choose(0);
 s.fight.run.stamps=2;g.riftBuy('roll');g.command(0,[0,0,'vote'+oldTurn,1]);g.commitVoyage();
 assert.equal(s.phase,'dock');assert.deepEqual(a.path,['A1','B1']);g.next();
 const gate=g.gate().gates[0];Object.assign(s.p[0],{x:gate.x,y:gate.y});s.paused=true;
 g.advance(90);assert.equal(a.id,'B1');s.paused=false;g.advance(90);assert.equal(a.id,'B2');assert.equal(s.stage,2);
}
// 每把主炮在三档的第一层都要能清场；第二层至少一次实打增援，且无须打完才可离开。
for(let arm=0;arm<6;arm++)for(let level=0;level<3;level++){
 const g=launch(1,level,arm),s=g.s;
 g.walk('x',735);g.walk('y',454);g.advance(480);
 assert.equal(s.fight.run.atlas.paid.A1,2,`主炮 ${arm} 档位 ${level}`);
 assert.equal(s.stage,0);
}
{
 const g=launch(),s=g.s;
 for(let i=0;i<3;i++){
  const gate=g.gate().gates[0];g.walk('x',1004);g.walk('y',gate.y);g.walk('x',1100);g.next();
 }
 assert.equal(g.gate().id,'C1');g.walk('x',690);g.walk('y',235);
 assert.ok(s.fight.foes.some(e=>e.twin));g.advance(810);
 assert.equal(s.fight.run.atlas.paid.C1,2);assert.equal(s.stage,3);
}
console.log('OK 接力超时、过期投票、暂停、六武器三档清场、二层增援');
// A1：同图先试未解锁的近路，再从分拣厅做接力、打完两波并横穿上桥。
for(const grade of [0,1,2]){
 const g=launch(1,grade),s=g.s,p=s.p[0],f=s.fight,a=f.run.atlas;
 g.walk('x',1001);g.walk('y',184);g.command(0,[-1,0,'dash']);g.advance(40);
 assert.ok(p.x>=982);assert.equal(f.wave,0);assert.ok(!a.perks.coil);
 g.walk('y',334);g.walk('x',266);g.walk('y',180);g.walk('x',474);g.walk('x',738);
 assert.equal(f.wave,1);assert.equal(f.foes.filter(e=>e.lab).length,grade===2?2:1);
 assert.equal(f.foes.find(e=>e.lab&&e.k===1).twin,grade>0);
 g.advance(560);assert.equal(f.wave,2);assert.equal(a.paid.A1,5);assert.equal(s.stage,0);
 assert.ok(a.perks.coil);g.walk('x',448);g.walk('x',862);assert.equal(f.run.stamps,3); // 试锁时已送达邮件，接力只领一次
 g.walk('x',1000);
 g.walk('y',334);g.walk('x',1100);g.next();assert.ok(s.fight.run.atlas.perks.coil);
 g.command(0,[1,0,'q']);g.advance();const cd=p.qd;
 g.command(0,[1,0,'dash']);g.advance();assert.ok(cd-p.qd>=2);
}
console.log('OK A1 三档锁闸阻挡、两波分级、折返开近路、线圈跨图实际减冷却');
function walkTo(g,id){
 while(g.gate().id!==id){
  const gates=g.gate().gates,gate=gates.find(o=>o.to===id)||gates[0];
  assert.notEqual(gate.to,'END');g.walk('x',1002);g.walk('y',gate.y);g.walk('x',1100);g.next();
 }
}
function openLab(g){
 const map=g.gate(),[one,two]=map.pads;
 g.walk('x',one.x);g.walk('y',one.y);g.walk('x',two.x);
 assert.ok(g.s.fight.run.atlas.paid[map.id]&1,map.id+' 接力');
 g.walk('y',one.y<334?184:484);g.walk('x',633);
}
for(const id of ['A2','B1','B2','C1','C2','D1','D2']){
 const g=launch(1,0),s=g.s;
 walkTo(g,id);openLab(g);const f=s.fight,j=f.job;
 if(id==='B1'||id==='D2'){
  g.walk('x',735);g.advance(130);
  assert.ok(id==='B1'?s.ground.length||j.cool>0:f.beams.length||j.cool>0);
  g.advance(1370);
 }else if(id==='A2'||id==='D1'){
  g.walk('x',718);g.command(0,[1,0,'dash']);g.advance();g.command(0,[0,0,'']);g.advance(29);
 }else if(id==='C2'){
  g.walk('x',763);while(j.flash>.7)g.advance();g.command(0,[0,0,'guard']);g.advance(75);
 }else if(id==='B2'){
  g.walk('x',852);g.advance(98);g.walk('x',680);g.advance(98);
 }else {g.walk('x',677);g.advance(83)}
 const a=f.run.atlas;
 assert.ok(a.paid[id]&4,id+' 工房 '+JSON.stringify(j));
 assert.equal(a.id,id);assert.equal(s.phase,'play');
 const prize=f.run.stamps;g.advance(20);assert.equal(f.run.stamps,prize);
 g.walk('x',1000);assert.equal(s.phase,'play');
}
console.log('OK 裂隙八张图：实际按键进工房，冲刺/守炉/精英/盲投/反射/潮汐/首领及近路');
{
 const g=launch(2,0),guest=make(false,Math,assert);
 walkTo(g,'A2');g.walk('x',723);g.walk('y',182);g.advance(510);
 const f=g.s.fight,r=f.run;
 assert.equal(r.atlas.paid.A2,2);assert.equal(r.stamps,3);
 g.walk('x',230);g.advance(120);assert.equal(r.stamps,0);assert.equal(r.atlas.paid.A2,10);
 assert.ok(r.atlas.perks.jet);g.walk('x',414);g.walk('x',230);g.advance(150);assert.equal(r.stamps,0);
 g.received('M1,0,0,0');g.advance();g.received('M1,2,0,0');guest.received(g.snapshot());
 assert.deepEqual(guest.s.fight.run.atlas,r.atlas);assert.equal(guest.s.fight.run.stamps,0);
 assert.equal(guest.s.fight.job.seed,f.job.seed);
}
console.log('OK 暗室：两人同时站台只扣一次，掉线重连装备、事件、邮件与进度相同');
for(const id of ['A1','A2','B1','B2','C1','C2','D1','D2']){
 const g=launch(1,0,0,317,'ember');walkTo(g,id);openLab(g);
 const s=g.s,f=s.fight,j=f.job,a=f.run.atlas,o=f.freighter;
 if(id==='A1'||id==='B2'){
  g.walk('x',833);assert.equal(j.n,1);g.walk('x',475);g.walk('y',334);
  g.walk('x',o.x);g.advance(10);
  if(id==='A1'){
   assert.equal(a.freight.fuel,1);
   for(let i=0;i<85&&!o.done;i++){
    g.command(0,[o.x>s.p[0].x?1:0,0,o.blast>.1&&o.blast<.65?'guard':'']);g.advance(10);
   }
   assert.ok(o.done);assert.equal(a.freight.delivered,1);assert.equal(s.stage,0);
  }
 }else if(id==='B1'||id==='D2'){
  g.walk('x',747);g.advance(1280);
 }else if(id==='C2'){
  g.walk('x',765);while(j.flash>.6)g.advance();g.command(0,[0,0,'guard']);g.advance(68);
 }else if(id==='A2'){
  g.walk('x',730);g.command(0,[1,0,'dash']);g.advance(23);
 }else if(id==='D1'){
  for(let x=666;x<875;x+=20){g.walk('x',x);g.advance(29)}
 }else {g.walk('x',847);g.advance(100);assert.equal(j.award,'cache')}
 assert.equal(a.id,id);assert.equal(s.phase,'play');assert.ok(a.paid[id]&4,id+' 余烬 '+JSON.stringify(j));
}
console.log('OK 余烬全图：取货回船、靠港不传送、护盾、推进、断后、冷链、补给和拖带');
for(const id of ['A1','A2','B1','B2','C1','C2','D1','D2']){
 const g=launch(1,0,0,317,'hold');walkTo(g,id);openLab(g);
 const s=g.s,f=s.fight,j=f.job,a=f.run.atlas;
 if(['A1','B2','C2'].includes(id)){
  g.walk('x',812);assert.equal(j.n,1);g.walk('x',475);g.walk('y',334);
  if(id==='C2'){g.walk('x',600);g.command(0,[0,0,'guard']);g.advance(2)}
  else {g.walk('x',376);assert.ok(f.battery.hot[0]);g.walk('x',820);assert.ok(f.battery.hot[1])}
 }else if(id==='B1'||id==='D2'){
  g.walk('x',747);g.advance(1220);
 }else if(id==='A2'){
  g.walk('x',686);g.command(0,[1,0,'dash']);
  for(let i=0;i<20&&!f.battery.mines.length;i++)g.advance();
  assert.deepEqual(f.battery.mines.map(o=>o.x),[256,944]);
 }else if(id==='D1'){
  for(const x of j.seed?[670,865,765]:[865,670,765])g.walk('x',x);
 }else {g.walk('x',850);g.advance(100);assert.equal(a.defense.boost,1)}
 assert.equal(a.id,id);assert.equal(s.phase,'play',id+s.failed);assert.ok(a.paid[id]&4,id+' 堡垒 '+JSON.stringify(j));
}
{
 const g=launch(1,2,3,301,'hold'),s=g.s;
 g.walk('x',266);g.walk('y',167);g.advance(5300);
 assert.equal(s.failed,'中枢失守');assert.equal(s.deck,'receipt');assert.equal(s.stage,0);
}
console.log('OK 堡垒全图：炮位增幅、布雷、交叉供电、开盾清场、顺序锁、围城和失守');
// 路线收益差异：同样冲刺输入下测涡轮；在同一张图、同一枪、同一距离下测长镜。
{
 const g=launch(1,0),s=g.s;walkTo(g,'A2');openLab(g);g.walk('x',718);
 g.command(0,[1,0,'dash']);g.advance();g.command(0,[0,0,'']);g.advance(21);
 assert.ok(s.fight.run.atlas.perks.jet);g.walk('x',1004);g.walk('y',206);g.walk('x',1100);g.next();
 g.command(0,[1,0,'dash']);g.advance();assert.ok(s.p[0].cd<=1.73);assert.ok(s.fight.fields.some(o=>o.kind==='orbit'));
}
function shotFromBranch(id){
 const g=launch(1,0,0,47);walkTo(g,id);
 if(id==='B1'){
  openLab(g);g.walk('x',742);g.advance(650);assert.ok(g.s.fight.run.atlas.perks.scope);
 }
 g.walk('x',1004);g.walk('y',g.gate().gates[0].y);g.walk('x',1100);g.next();
 walkTo(g,'C2');const f=g.s.fight;
 assert.equal(f.run.atlas.id,'C2');g.walk('x',784);
 const e=f.foes.find(o=>o.k===4);
 g.command(0,[0,1,'']);for(let i=0;i<50&&e.hp===e.max;i++)g.advance();
 assert.ok(e.hp<e.max);return e.max-e.hp;
}
const regular=shotFromBranch('A2'),scoped=shotFromBranch('B1');
assert.ok(Math.abs(regular*1.32-scoped)<1e-6);
console.log('OK 分路对照：涡轮冲刺释放清弹场；C2 同枪远射首击',regular,'→',scoped);
for(const route of ['rift','ember','hold']){
 const g=launch(4,1,0,23,route),guest=make(false,Math,assert);
 g.advance(128);g.received('M1,0,3,4');g.advance(10);g.received('M1,2,3,4');
 const packet=g.snapshot();guest.received(packet);
 const f=g.s.fight,copy=guest.s.fight;
 assert.equal(copy.run.atlas.route,route);assert.equal(copy.job.seed,f.job.seed);
 assert.equal(copy.freighter?.hull,f.freighter?.hull);assert.equal(copy.battery?.group,f.battery?.group);
 assert.deepEqual(copy.run.atlas,f.run.atlas);assert.ok(Buffer.byteLength(packet)<32768);
}
console.log('OK 三线四人断线接管与快照恢复：当局种子、货船耐久、围城波次与探索进度');
