// 探索试航：静态空间由双端共用，快照仅携带节点、探索记录与当前挑战状态。
// 分流节点的第一扇门在主航道，第二扇在下方；两路在该层最后一张图汇合。
const riftCharts={
 A1:['月面分拣港','晨邮栈桥',0,  0,['A2','B1']],
 A2:['月面分拣港','转运带',  1, 70,['B2']],
 B1:['碎冰环','浮冰坞',      0,-65,['B2']],
 B2:['碎冰环','极点升降井',  1,-25,['C1']],
 C1:['极光货栈','流明码头',  1, 45,['C2','D1']],
 C2:['极光货栈','折光台',    0, 70,['D2']],
 D1:['引力井','暗潮湾',      1,-65,['D2']],
 D2:['引力井','回声终端',    0, 30,['END']]
};
const riftAtlas=Object.fromEntries(Object.entries(riftCharts).map(([id,[region,name,flip,offset,exits]],i)=>{
 const layer=i<4?1:2,relayY=flip?501:167,nestY=668-relayY;
 const relayX=370+offset,nestX=735-offset;
 const rooms=[{x:relayX,y:relayY,w:174},{x:nestX,y:nestY,w:153}];
 const pads=[-104,104].map(dx=>({x:relayX+dx,y:relayY}));
 if(flip)pads.reverse();
 const gateY=exits.length>1?334:flip?206:487;
 const gates=exits.map((to,j)=>({x:1100,y:j?505:gateY,to}));
 const map={id,region,name,layer,rooms,pads,gates};
 if(id==='A1')map.layout=riftLayout(map);
 return [id,map];
}));
const riftHere=run=>riftAtlas[run.atlas.id];
const riftGateName=to=>to==='END'?'终点 · 签收':(to==='C1'?'升层 ':'')+to+' '+riftAtlas[to].name;
const riftOnDeck=p=>!p.down&&!isBot(p);
const riftInside=(p,room)=>Math.abs(p.x-room.x)<=room.w&&Math.abs(p.y-room.y)<=100;
const riftAtGate=(p,gate)=>dxy(p,gate)<=66;
function riftExploreStart(){
 if(!host||!netReady||!rift()||s.phase!=='dock'||s.deck!=='armory'||s.fight.run.lap||!Number.isInteger(s.votes[0])||s.options[s.votes[0]]===undefined)return;
 s.fight.run.atlas={id:'A1',path:['A1'],seen:{},paid:{},rescue:[]};
 commitVoyage();
}
function riftExploreLaunch(run){
 // 继续使用真正的远征初始化、角色、专属技能与武器；本图悬赏使用原有巢核规则。
 beginVoyage(4,0,run);
 const map=riftHere(run),nest=s.fight.foes[0],site=map.rooms[1];
 nest.x=site.x;nest.y=site.y+(site.y>334?19:-19);nest.max=nest.hp=Math.ceil(42*s.fight.scale);
 // 未进入悬赏舱前不射击。玩家可以忽略整条支线。
 nest.t=99999;
 for(const p of s.p){
  const help=run.atlas.rescue[p.i];
  if(help)Object.assign(p,{hp:0,down:help.down,revive:help.revive});
 }
 run.atlas.rescue=[];
 phase('play');
}
function riftExploreSetup(f){
 const map=riftHere(f.run);
 f.ch=({A:0,B:1,C:3,D:5})[map.id[0]];
 f.scale=teamRules().enemy*(1+.95*(s.p.length-1));
 f.intensity=1;f.spawn=f.alert=99999;f.goal=1;
 f.cells=[{x:281,y:334,t:0},{x:789,y:334,t:0}];
 f.mail={from:{x:119,y:334},to:{x:1065,y:map.gates[0].y<334?485:187},carrier:-1};
 f.wave=f.rest=0;f.beams=[];f.sweep=1.25;f.relay=0;f.ambush=false;
 f.run.atlas.seen[map.id]??=0;f.run.atlas.paid[map.id]??=0;
 for(const [i,p] of s.p.entries()){p.x=90+46*(i%2);p.y=334-10*Math.floor(i/2)}
 riftBuildRoom(f);
}
// 主廊、上下两条侧舱和右侧门厅。模拟和绘制使用相同的侧舱宽度。
function riftExploreBounds(p,map){
 if(p.x>=982||Math.abs(p.y-334)<=60)return;
 const room=map.rooms.find(o=>(o.y<334)===(p.y<334));
 if(Math.abs(p.x-room.x)<=room.w)return;
 // 沿侧墙滑行而不是被弹回主廊。瞬移落入隔板时退到最近的可行走边界。
 const edge=room.x+Math.sign(p.x-room.x)*room.w;
 const wall=Math.abs(p.x-edge)<982-p.x?edge:982;
 if(Math.abs(p.x-wall)<Math.abs(p.y-334)-60)p.x=wall;
 else p.y=p.y<334?274:394;
}
function riftExploreTick(dt){
 const f=s.fight,run=f.run,a=run.atlas,map=riftHere(run);
 // 原有战斗在这里处理位移、枪械、倒地、失败和掉线 AI。成功只记支线，不换图。
 if(map.layout)f.origin=s.p.map(p=>({x:p.x,y:p.y}));
 voyageTick(dt);
 delete f.origin;
 if(s.phase!=='play'||s.fight!==f)return;
 if(map.layout)riftGuardRoom(f,map);
 const crew=s.p.filter(riftOnDeck);
 if(!crew.length)return;
 const [relay,nest]=map.rooms,key=map.id;
 if(crew.some(p=>riftInside(p,relay)))a.seen[key]|=1;
 if(crew.some(p=>riftInside(p,nest)))a.seen[key]|=2;
 if(!(a.paid[key]&1)){
  f.relay=Math.max(0,f.relay-dt);
  // 只认踏入瞬间。留在起点不刷新时限，超时必须先离开再回来。
  const occupied=crew.some(p=>dxy(p,map.pads[0])<=42);
  if(!f.relay&&occupied&&!f.onFirst){
   f.relay=2.3;effect(map.pads[0],'接通 · 去 ②',cyan,56);
  }else if(f.relay&&crew.some(p=>dxy(p,map.pads[1])<=42)){
   a.paid[key]|=1;run.stamps++;f.relay=0;
   for(const p of s.p)if(!p.down)p.hp=Math.min(maxHull(),p.hp+2);
   effect(map.pads[1],'修复 +2 · 邮票 +1',mint,97);
  }
  f.onFirst=occupied;
 }
 if(!f.ambush&&(a.seen[key]&2)){
  f.ambush=true;
  for(const e of f.foes)if(e.k===4)e.t=.95;
  if(map.layer===2){
   spawnFoe(1);const escort=f.foes.at(-1);
   Object.assign(escort,{x:nest.x+118,y:nest.y,twin:true});
  }
 }
 if(f.ambush&&f.part>=f.goal&&!f.foes.some(e=>!e.lab)&&!(a.paid[key]&2)){
  a.paid[key]|=2;run.stamps+=3;effect(nest,'悬赏 +3 邮票',amber,102);
 }
 if(map.layout)riftSortingWaves(f,map,crew,dt);
 // 只在同一个固定步、同一扇门集合；分站/撤回不锁定席位，AI 绝不能代签。
 const gate=map.gates.find(o=>crew.every(p=>riftAtGate(p,o)));
 if(!gate)return;
 run.seconds+=s.elapsed;run.kills+=f.kills;
 if(gate.to==='END'){showRiftDock(run,'receipt');return}
 for(const p of s.p)if(p.down)a.rescue[p.i]={down:p.down,revive:p.revive};
 a.id=gate.to;a.path.push(a.id);run.reroll=false;s.stage++;
 // 先踩门确定目的地，再选芯片；选卡、刷新和投票都不改变已经走出的路线。
 showRiftDock(run,'fork');
}
