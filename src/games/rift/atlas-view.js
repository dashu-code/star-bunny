// 舱室、门和触发区都从同一张图读坐标。探索标记为全队共享，当前位置随本机视角变化。
function riftAtlasHint(f,p,mine){
 const a=f.run.atlas,map=riftHere(f.run),paid=a.paid[a.id];
 if(!mine)return '观战 · '+map.region+' '+map.id;
 if(p.down)return '倒地 · 等待救援，或随队穿门';
 const gate=map.gates.find(o=>riftAtGate(p,o));
 if(gate)return '门厅 · 等队友到同一座门　→ '+riftGateName(gate.to);
 if(inRiftRect(p,map.layout.bay))return paid&1?'接力完成 · 向右进工房，或走竖梯返回':f.relay?'接力舱 · '+f.relay.toFixed(1)+' 秒内赶到 ②':f.onFirst?'接力超时 · 离开 ① 后再踏入':'接力舱 · 依次踩亮 ①、②，修复全队';
 if(inRiftRect(p,map.layout.core))return paid&2?'悬赏已清 · 向左进入暗室，踩门才推进':'悬赏舱 · 贴近巢核自动开火，清场 +3 邮票';
 const roomHint=riftRoomHint(f,map,p);
 if(roomHint)return roomHint;
 return (p.x<200?'入口':p.x>=982?'门厅':'主廊')+' · 右行到门，支线可跳过　/　'+gradeNames[partyGrade(s)]+' · 预警 '+teamRules().warning.toFixed(2)+' 秒';
}
function drawRiftAtlas(f,t){
 const a=f.run.atlas,map=riftHere(f.run),paid=a.paid[a.id];
 const tint=[cyan,violet,amber,mint]['ABCD'.indexOf(a.id[0])];
 rr(0,84,1200,500,0,'#030d1b8a');
 drawRiftRooms(f,map,tint,t);
 if(f.freighter)drawEmberConvoy(f,t);
 if(f.battery)drawHoldBattery(f,t);
 const [one,two]=map.pads;
 line(one.x,one.y,two.x,two.y,paid&1?mint:cyan+'66',3);
 for(const [i,pad] of map.pads.entries()){
  const active=!!f.relay===!!i,c=paid&1?mint:active?cyan:'#788caa';
  if(active&&!(paid&1))glow(pad.x,pad.y,65,c+'54');
  disk(pad.x,pad.y,39,'#0b2137',c,2);text(paid&1?'✓':i?'②':'①',pad.x,pad.y,27,c);
 }
 text(f.relay?f.relay.toFixed(1)+' s':paid&1?'完成':one.x<two.x?'→':'←',map.rooms[0].x,one.y-18,17,cyan);
 const crew=s.p.filter(riftOnDeck);
 for(const [j,gate] of map.gates.entries()){
  const c=gate.to==='END'?amber:j?violet:mint;
  const count=crew.filter(p=>riftAtGate(p,gate)).length;
  glow(gate.x,gate.y,87,c+'6b');ring(gate,66,c,t);ring(gate,52,c,-t);
  if(!count)text('→',gate.x,gate.y,33,c);
  const tag=gate.to==='END'?'终点 · 签收':(gate.to==='C1'?'升层 ':'')+gate.to+' '+riftStudy(a,gate.to)[0];
  label(tag,1080,gate.y<250?gate.y+78:gate.y-78,c,'#08162c',15);
  if(map.gates.length===2)text('选做 / '+riftPerks[riftStudy(a,gate.to)[2]][0],1080,gate.y+45,13,c);
  if(count)label(count+' / '+crew.length+' 到门',gate.x,gate.y+14,c,'#091629',16);
 }
}
function drawRiftRoute(run){
 const a=run.atlas,map=riftHere(run),tint=[cyan,violet,amber,mint]['ABCD'.indexOf(a.id[0])];
 // 两个菱形分别表示两层，实心为已探索，描边为当前可走的分支。
 rr(15,87,1170,35,10,'#061224ef','#354867');
 text('L'+map.layer+'  /  '+map.region+'  ·  '+map.id+' '+map.name,30,105,17,tint,'left');
 const node=i=>[386+Math.floor(i/4)*262+[0,80,80,160][i%4],105+[0,-9,9,0][i%4]];
 const ids=Object.keys(riftAtlas);
 ids.forEach((id,i)=>{
  const [x,y]=node(i);
  for(const gate of riftAtlas[id].gates){
   if(gate.to==='END')continue;
   const [u,v]=node(ids.indexOf(gate.to));line(x,y,u,v,a.path.includes(id)&&a.path.includes(gate.to)?mint:'#536888',2);
  }
 });
 ids.forEach((id,i)=>{
  const [x,y]=node(i),here=a.id===id,passed=a.path.includes(id),next=map.gates.some(o=>o.to===id);
  rr(x-17,y-8,34,16,7,here?amber:passed?mint:'#10233b',next?tint:null);
  text(id,x,y,13,passed?'#051326':next?tint:'#a1b2cc');
 });
 text(riftTrip(a)+'  /  '+a.path.length+' · 6',1165,105,15,'#c6dbec','right');
}
function drawRiftRooms(f,map,tint,t){
 const a=f.run.atlas,seen=a.seen[a.id],paid=a.paid[a.id],{floor,lab,bay,core}=map.layout;
 const state=bit=>paid&bit?'✓':seen&bit?'已探':'未探';
 for(const r of floor){
  if(r.lock===2&&!(paid&2)||r.lock===8&&!(paid&8))continue;
  const closed=r.lock&&!(paid&r.lock);
  const c=closed?pink:r===lab?amber:r===core?pink:tint;
  rr(r.x-6,r.y-6,r.u-r.x+12,r.v-r.y+12,10,closed?'#301830':'#0a2136',c+'88',2);
  if(r.lock&&r!==map.layout.vault){
   const x=(r.x+r.u)/2,y=(r.y+r.v)/2;
   if(closed)for(let i=-2;i<=2;i++)line(x+i*9-7,y+17,x+i*9+7,y-17,'#f5648159',4);
   label(closed?'锁':r.lock===8?'↕':r.lock===2?'↔':'→',x,y,closed?pink:mint,'#08192c',16);
  }
 }
 for(let x=352;x<682;x+=69)local(x,334,0,1,()=>path('M-6 -9L4 0L-6 9',null,tint+'78',3));
 const title=(r,name,bit,c)=>text(state(bit)+'  /  '+name,(r.x+r.u)/2,r.y<334?r.v-9:r.y+10,14,paid&bit?mint:c);
 title(bay,'接力 · 开侧闸',1,cyan);title(core,'悬赏 · +3◇',2,pink);
 const [name,,reward]=riftStudy(a);
 title(lab,paid&4?riftPerks[f.job.award][0]+' · 已领':name+' · '+riftPerks[reward][0],4,amber);
 if(paid&2)drawRiftVault(f,map,state(8));
 if(!(paid&4))drawRiftStudy(f,map,t);
 if(a.route==='rift'&&map.id==='A1'&&!f.wave)for(const x of [704,786,862])local(x,182,0,.65,()=>{
  path('M0 -28L22 -7L16 18L0 28L-16 18L-22 -7Z','#342a31',amber,2);
  path('M-10 0L0 10L10 0M-10 -11L0 -1L10 -11',null,amber,3);
 });
 if(a.route==='rift')text('快线   /   右行直达',496,368,14,'#b1c8e8');
}
function riftRoomHint(f,map,p){
 const a=f.run.atlas,paid=a.paid[a.id],j=f.job;
 if(p.x>880&&p.x<1030&&map.gates.length===2)return map.gates.map(g=>g.to+' '+riftStudy(a,g.to)[0]+'→'+riftPerks[riftStudy(a,g.to)[2]][0]).join('  /  ');
 if(inRiftRect(p,map.layout.lab)){
  if(paid&4)return '已解锁右闸 · '+riftPerks[j.award][1];
  if(a.route==='rift'&&a.id==='A1')return '截邮场 '+f.wave+'/2 · 击退两波开闸，可向左撤离';
  const [name,hint]=riftStudy(a);
  return name+' · '+hint;
 }
 if(inRiftRect(p,map.layout.vault)){
  const key=riftGoods(map,j.seed);
  if(paid&8)return '暗室已领 · '+riftPerks[key][1];
  if(riftStore(a.id)&&a.perks[key])return '已持有此装备 · 不会扣费';
  return (riftStore(a.id)?'房主站台 1.2 秒扣 3◇':'站台领取')+' · '+riftPerks[key][1];
 }
 if(a.route==='hold'){
  if(j.n&&!(paid&4)&&['A1','B2','C2'].includes(a.id))return a.id==='C2'?'回到中枢开盾':a.id==='B2'?'交叉供电 · 前往'+(j.n===1?'左':'右')+'炮':'站到任一炮位完成校准';
  return '守住中枢 · 站炮位加速，拦截 '+a.defense.stops+' 艘，右侧集合离开';
 }
 if(a.route==='ember'){
  if(j.n&&!(paid&4)&&['A1','B2'].includes(a.id))return '已取货 · 返回运输船'+(a.id==='B2'?'  '+j.time.toFixed(1)+'s':'');
  return f.freighter.done?'货船已靠港 · 向右踩门':'贴船护航 · 红圈开盾保货，或放弃货物直接右行';
 }
}
function drawRiftVault(f,map,state){
 const a=f.run.atlas,j=f.job,key=riftGoods(map,j.seed),shop=riftStore(map.id),done=a.paid[a.id]&8;
 const y=map.rooms[1].y<334?184:484;
 disk(230,y,35,'#16313a',mint,2);text(done?'✓':shop?'3◇':'✧',230,y,21,mint);
 text(state+' / '+(shop?'商店':'暗室'),346,y-14,15,mint);
 text(riftPerks[key][0],346,y+11,16,amber);
 if(j.buy&&!done)meter(190,y+38,80,5,j.buy/(shop?1.2:.45),mint);
}
function riftSpot(x,y,word,c=amber){
 disk(x,y,32,'#0a192f',c,2);text(word,x,y,15,c);
}
function drawRiftStudy(f,map,t){
 const a=f.run.atlas,j=f.job,id=map.id,y=map.rooms[0].y<334?184:484;
 if(a.route==='ember')return drawEmberStudy(f,map,t,y);
 if(a.route==='hold')return drawHoldStudy(f,map,t,y);
 switch(id){
  case 'A1':if(f.wave)text('波次 '+f.wave+'/2',758,152,14,amber);break;
  case 'A2':case 'D1':
   for(let i=0;i<4;i++)text(id==='D1'&&i<2?'›':'‹',674+50*i-((t*48)%39),y,38,'#c6a3fe');
   if(id==='D1')riftSpot(756,y,j.n?'✓':'取样',cyan);
   riftSpot(855,y,'冲刺');break;
  case 'C1':
   for(const i of [0,1])riftSpot(i?850:677,y,j.seed===i?'4◇':'暖炉',j.seed===i?amber:mint);
   if(j.charge)meter(723,y,78,6,j.charge/.8,mint);break;
  case 'B2':
   riftSpot(680,y,'②',j.n?amber:cyan);riftSpot(852,y,j.n?'✓':'①',j.n?mint:amber);
   meter(721,y,88,6,j.charge,amber);break;
  case 'C2':
   riftSpot(763,y,'盾 E',cyan);
   if(j.flash>0)disk(763,y,25+18*j.flash,null,j.flash<.55?pink:'#fff',3);
   break;
  default:{
   const e=f.foes.find(e=>e.warden);
   if(!e)riftSpot(860,y,id==='D2'?'首领':'精英',pink);
   else {ring(e,38,pink,t);text(Math.ceil(e.hp)+' HP',688,y,16,pink)}
  }
 }
}
