// 余烬探索是独立短航，不调用长篇的 checkpoint。货船进度和舱位选择属于房主快照。
const emberStudies={
 A1:['取燃料','取橙罐 → 回主路贴近运输船加油','coil'],
 A2:['增压阀','沿箭头冲过阀门，运输船提速','jet'],
 B1:['解救缆工','击退劫船精英，修复运输船','scope'],
 B2:['冷链运送','取冰芯后 7 秒内送回船旁，可重试','heat'],
 C1:['分配备件','左台修船，右台兑换 4 邮票，停留一秒','choice'],
 C2:['遮光帆','在光锥标记上开盾挡住耀斑','prism'],
 D1:['拖带救生艇','贴着小艇，从左向右慢行拖带','tide'],
 D2:['断后战','反制噬信者 · 胜利后货船自动靠港','seal']
};
function emberPrepare(f,map){
 const a=f.run.atlas;
 a.freight??={delivered:0,fuel:0};
 f.freighter={x:193,y:334,hull:3,fire:3.5,blast:0};
 f.cells=[{x:342,y:295,t:0},{x:809,y:373,t:0}];
}
function emberConvoy(f,crew,dt){
 const o=f.freighter,a=f.run.atlas,log=a.freight;
 if(o.done)return;
 const nearby=crew.filter(p=>dxy(p,o)<112);
 // 停在路边的货船不会暗中扣血。遇袭时贴船开盾可拦截，损毁后靠近可抢修。
 if(!o.hull){
  if(nearby.length&&(o.repair+=dt)>=1.7){o.hull=2;o.fire=4;effect(o,'抢修成功',mint,94)}
  return;
 }
 if(o.blast>0){
  if((o.blast-=dt)<=0){
   if(nearby.some(p=>safe(p))){effect(o,'截击 · 护航 +1',cyan,88);f.run.stamps++}
   else {o.hull--;o.repair=0;effect(o,'货舱 −1',pink,87)}
  }
 }else if(nearby.length&&(o.fire-=dt)<=0){o.blast=teamRules().warning;o.fire=3.2}
 if(nearby.length&&o.hull)o.x+=dt*(111+log.fuel*32+(a.perks.jet?36:0));
 if(o.x<949)return;
 o.done=true;o.x=949;o.blast=0;log.delivered++;f.run.stamps+=o.hull+1;
 effect(o,'靠港 +'+(o.hull+1)+'◇',amber,104);
}
function emberStudy(f,map,inside,crew,dt){
 const j=f.job,id=map.id,o=f.freighter,a=f.run.atlas;
 const y=map.rooms[0].y<334?184:484,at=x=>inside.find(p=>dxy(p,{x,y})<44);
 const done=key=>{
  riftFinishStudy(f,map,key);
  if(id==='B1'||id==='C1'&&key==='med')o.hull=3;
  if(id==='D2'){o.hull=3;o.x=949}
 };
 if(id==='A1'||id==='B2'){
  if(!j.n&&at(833)){j.n=1;j.time=id==='B2'?7:0;effect(at(833),'转交运输船',cyan,60)}
  if(!j.n)return;
  if(id==='B2'&&(j.time-=dt)<=0){j.n=0;return}
  if(crew.some(p=>dxy(p,o)<100)){
   if(id==='A1')a.freight.fuel++;else o.hull=3;
   done();
  }
  return;
 }
 if(!inside.length){j.charge=0;return}
 switch(id){
  case 'A2':if(inside.some(p=>p.burst&&p.x>800))done();break;
  case 'B1':case 'D2':
   riftWarden(f,map,inside,y,dt);
   if(a.paid[id]&4){o.hull=3;if(id==='D2')o.x=949}
   break;
  case 'C1':{
   const side=at(680)?'med':at(849)?'cache':null;
   if(j.side!==side){j.side=side;j.charge=0}
   if(side&&(j.charge+=dt)>=1)done(side);
   break;
  }
  case 'C2':{
   if(!(j.flash>0))j.flash=teamRules().warning+.7;
   if((j.flash-=dt)<=0){const p=at(765);if(p?.guard){o.hull=3;done()}else if(p)wound(p)}
   break;
  }
  case 'D1':if(at(665+j.charge)&&(j.charge+=dt*56)>=200){a.freight.fuel++;done()}break;
 }
}
function drawEmberConvoy(f,t){
 const o=f.freighter,c=o.done?mint:!o.hull||o.blast>0?pink:amber;
 ring(o,110,c,t);ship(o.x,o.y,t,.57);
 const note=o.done?'已靠港':!o.hull?'贴船抢修':o.blast>0?'护盾 E · '+o.blast.toFixed(1):'护航 '+o.hull+'/3';
 label(note,o.x,371,c,'#06142c',14);
 if(o.blast>0)disk(o.x,o.y,38+47*o.blast,null,pink,2);
}
function drawEmberStudy(f,map,t,y){
 const j=f.job;
 switch(map.id){
  case 'A1':case 'B2':riftSpot(831,y,j.n?'回船':map.id==='A1'?'燃料':'冰芯');break;
  case 'A2':riftSpot(836,y,'冲刺');break;
  case 'C1':riftSpot(680,y,'修船',mint);riftSpot(849,y,'+4◇');break;
  case 'C2':riftSpot(765,y,'开盾',cyan);disk(765,y,28+16*(j.flash||0),null,pink,3);break;
  case 'D1':line(665,y,865,y,cyan,3);ship(665+j.charge,y,t,.52);break;
  default:if(!j.n)riftSpot(864,y,'劫船',pink);
 }
}
