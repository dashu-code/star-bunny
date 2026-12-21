// 舱室、门和触发区都从同一张图读坐标。探索标记为全队共享，当前位置随本机视角变化。
function riftAtlasHint(f,p,mine){
 const a=f.run.atlas,map=riftHere(f.run),paid=a.paid[a.id];
 if(!mine)return '观战 · '+map.region+' '+map.id;
 if(p.down)return '倒地 · 等待救援，或随队穿门';
 const gate=map.gates.find(o=>riftAtGate(p,o));
 if(gate)return '门厅 · 等队友到同一座门　→ '+riftGateName(gate.to);
 if(map.layout&&inRiftRect(p,map.layout.lab))return paid&4?'速递线圈 · 冲刺减 Q 冷却，彗尾系可蓄能':'截邮场 · 击退两波打开右闸，可向左撤退';
 if(riftInside(p,map.rooms[0]))return paid&1?(map.layout?'接力完成 · 向右挑战截邮队或向下返回':'接力舱 · 补给已领，沿原路返回'):f.relay?'接力舱 · '+f.relay.toFixed(1)+' 秒内赶到 ②':f.onFirst?'接力超时 · 离开 ① 后再踏入':'接力舱 · 依次踩亮 ①、②，修复全队';
 if(riftInside(p,map.rooms[1]))return paid&2?'悬赏舱 · 已清场，走到传送门才推进':'悬赏舱 · 贴近巢核自动开火，清场 +3 邮票';
 return (p.x<200?'入口':p.x>=982?'门厅':'主廊')+' · 右行到门，支线可跳过　/　'+gradeNames[partyGrade(s)]+' · 预警 '+teamRules().warning.toFixed(2)+' 秒';
}
function drawRiftAtlas(f,t){
 const a=f.run.atlas,map=riftHere(f.run),seen=a.seen[a.id],paid=a.paid[a.id];
 const tint=[cyan,violet,amber,mint]['ABCD'.indexOf(a.id[0])];
 rr(0,84,1200,500,0,'#030d1b8a');
 if(map.layout)drawRiftRooms(f,map,tint);
 else {
 rr(10,268,1180,132,18,'#112941cc',tint+'77',2);
 rr(976,128,210,442,16,'#0a2034cc',tint+'77',2);
 for(let x=233;x<879;x+=70)local(x,334,0,1,()=>path('M-6 -9L4 0L-6 9',null,tint+'6b',3));
 for(const [i,room] of map.rooms.entries()){
  const done=paid&(1<<i),c=done?mint:i?pink:cyan,top=room.y<334;
  const x=room.x-room.w-6,w=room.w*2+12;
  rr(x,top?116:382,w,170,16,'#0a192ee6',c+'9c',2);
  rr(x+8,top?260:380,w-16,28,4,'#112941');
  const tag=(seen&(1<<i)?'已探':'未探')+'  /  '+(i?'悬赏舱':'接力舱')+(done?'  ✓':i?'  +3◇':'  修复 +2');
  text(tag,room.x,top?250:418,15,c);
 }
 }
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
  text('→',gate.x,gate.y,33,c);
  label(riftGateName(gate.to),1080,gate.y<250?gate.y+78:gate.y-78,c,'#08162c',16);
  if(count)label(count+' / '+crew.length+' 到门',gate.x,gate.y+42,c,'#091629',16);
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
 text('探索试航  /  '+a.path.length+' · 6',1165,105,15,'#c6dbec','right');
}
function drawRiftRooms(f,map,tint){
 const a=f.run.atlas,seen=a.seen[a.id],paid=a.paid[a.id],{floor,lab,bay,core}=map.layout;
 const state=bit=>paid&bit?'✓':seen&bit?'已探':'未探';
 for(const r of floor){
  const closed=r.lock&&!(paid&r.lock);
  const c=closed?pink:r===lab?amber:r===core?pink:tint;
  rr(r.x-6,r.y-6,r.u-r.x+12,r.v-r.y+12,10,closed?'#301830':'#0a2136',c+'88',2);
  if(r.lock){
   const x=(r.x+r.u)/2,y=(r.y+r.v)/2;
   if(closed)for(let i=-2;i<=2;i++)line(x+i*9-7,y+17,x+i*9+7,y-17,'#f5648159',4);
   label(closed?'锁':'→',x,y,closed?pink:mint,'#08192c',16);
  }
 }
 for(let x=352;x<682;x+=69)local(x,334,0,1,()=>path('M-6 -9L4 0L-6 9',null,tint+'78',3));
 const title=(r,name,bit,c)=>text(state(bit)+'  /  '+name,(r.x+r.u)/2,r.y<334?r.v-9:r.y+10,14,paid&bit?mint:c);
 title(bay,'接力 · 开侧闸',1,cyan);title(core,'悬赏 · +3◇',2,pink);
 title(lab,paid&4?'速递线圈已装配':'截邮 '+f.wave+'/2 · 冲刺减 Q 冷却',4,amber);
 if(!f.wave)for(const x of [704,786,862])local(x,182,0,.75,()=>{
  path('M0 -28L22 -7L16 18L0 28L-16 18L-22 -7Z','#342a31',amber,2);
  path('M-10 0L0 10L10 0M-10 -11L0 -1L10 -11',null,amber,3);
 });
 text('快线   /   右行直达',496,368,14,'#b1c8e8');
}
