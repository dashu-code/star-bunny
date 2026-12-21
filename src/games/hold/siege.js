// 零号堡垒：战场上的炮座不写回长篇炮塔等级。攻城舰走主轴，复用已有的撞击与中枢扣血。
const holdStudies={
 A1:['同步校炮','到工房取导线，再踏任意炮位通电','coil'],
 A2:['布雷轨','从左向右冲过两组雷栓，铺设防线','jet'],
 B1:['拆解指挥舰','猎杀精英，冻结主路攻城舰','scope'],
 B2:['交叉供电','启动工房再依次踩左炮、右炮','heat'],
 C1:['壁垒调度','左台补中枢，右台永久增幅炮速，站满 1 秒','choice'],
 C2:['截击矩阵','接通控制台后回中枢开盾，清除攻城舰','prism'],
 D1:['相位锁','按亮灯顺序踩三个锁，暂停下一波','tide'],
 D2:['终局围城','守住中枢并击破噬信者，解除围城','seal']
};
function holdPrepare(f,map){
 const a=f.run.atlas;
 a.defense??={boost:0,stops:0};
 f.base=f.maxBase=5+a.defense.boost;
 f.battery={next:.75,group:0,armed:false,cd:[0,0],hot:[false,false],mines:[]};
 f.cells=[{x:376,y:334,t:0},{x:820,y:334,t:0}];
}
function holdRam(f,left){
 spawnFoe(3);const r=f.foes.at(-1);
 r.x=left?88:1112;r.y=334;r.siege=true;
 r.hp=r.max=Math.ceil(r.max*.84);
}
function holdBattery(f,crew,dt){
 const b=f.battery,defense=f.run.atlas.defense,grade=partyGrade(s);
 if(f.base<=0){portResult('中枢失守');return}
 if(!b.ended&&(b.next-=dt)<=0&&f.foes.length<12){
  b.group++;b.next=4.1-grade*.58;
  holdRam(f,b.group%2===0);
  if(grade===2&&b.group%2===0||grade===1&&b.group%3===0)holdRam(f,b.group%2!==0);
 }
 const rams=f.foes.filter(e=>e.siege&&e.hp>0);
 for(const p of b.mines){
  const e=rams.find(e=>dxy(p,e)<54);
  if(e){hitEnemy(e,e.hp);effect(p,'触雷',amber,105);p.spent=true}
 }
 if(b.mines.some(p=>p.spent))b.mines=b.mines.filter(p=>!p.spent);
 for(const [i,gun] of f.cells.entries()){
  b.hot[i]=crew.some(p=>dxy(p,gun)<75);
  if((b.cd[i]-=dt)>0)continue;
  const e=nearest(gun,rams.filter(e=>e.hp>0));if(!e||dxy(gun,e)>275)continue;
  b.cd[i]=(b.hot[i]?.28:1.25)/(1+defense.boost*.25);
  hitEnemy(e,(b.hot[i]?9:3)*(1+.32*(s.p.length-1)));
  ray(gun,e,b.hot[i]?mint:violet,b.hot[i]?6:2);
 }
}
function holdStudy(f,map,inside,crew,dt){
 const id=map.id,j=f.job,b=f.battery,a=f.run.atlas,y=map.rooms[0].y<334?184:484;
 const at=x=>inside.find(p=>dxy(p,{x,y})<38);
 const done=key=>{riftFinishStudy(f,map,key);f.base=Math.min(f.maxBase,f.base+1)};
 if(['A1','B2','C2'].includes(id)&&!j.n&&at(812)){
  j.n=1;effect({x:812,y},'已接通 · 返回主路',cyan,48);
 }
 switch(id){
  case 'A1':if(j.n&&b.hot.some(Boolean)){a.defense.boost++;done()}break;
  case 'A2':{
   for(const p of inside){
    if(!p.burst||p.dx<=0)continue;
    if(Math.abs(p.x-704)<23)j.n=1;
    if(j.n&&p.x>820){b.mines=[{x:256,y:334},{x:944,y:334}];done();break}
   }
   break;
  }
  case 'B1':case 'D2':
   if(inside.length)riftWarden(f,map,inside,y,dt);
   if(a.paid[id]&4){
    for(const e of f.foes)if(e.siege)e.ice=10;
    if(id==='D2')b.ended=true;
   }
   break;
  case 'B2':if(j.n===1&&b.hot[0])j.n=2;else if(j.n===2&&b.hot[1]){b.next+=6;done()}break;
  case 'C1':{
   const side=at(672)?'med':at(850)?'jet':null;
   if(j.side!==side){j.side=side;j.charge=0}
   if(side&&(j.charge+=dt)>=1){if(side==='med')f.base=f.maxBase;else a.defense.boost++;done(side)}
   break;
  }
  case 'C2':if(j.n&&crew.some(p=>dxy(p,hub)<90&&p.guard)){
   for(const e of f.foes)if(e.siege)hitEnemy(e,e.hp);
   done();effect(hub,'净空',mint,206);
  }break;
  case 'D1':if(at(holdSequence(j)[j.n])&&++j.n===3){b.next+=10;done()}break;
 }
}
const holdSequence=j=>j.seed?[670,865,765]:[865,670,765];
function drawHoldBattery(f,t){
 const b=f.battery;
 for(const [i,p] of f.cells.entries()){
  const c=b.hot[i]?mint:violet;
  ring(p,73,c,t);label((i?'右炮':'左炮')+(b.hot[i]?' · 增幅':''),p.x,381,c,'#132039',14);
 }
 for(const mine of b.mines)riftSpot(mine.x,mine.y,'雷',amber);
 ring(hub,48,mint,t);ship(600,334,t,.48);
 label('中枢 '+f.base+'/'+f.maxBase,600,372,f.base<3?pink:mint,'#06142c',15);
}
function drawHoldStudy(f,map,t,y){
 const j=f.job;
 switch(map.id){
  case 'A1':case 'B2':case 'C2':riftSpot(812,y,j.n?'回防':'接通',cyan);break;
  case 'A2':riftSpot(704,y,j.n?'✓':'①');riftSpot(841,y,'②');break;
  case 'C1':riftSpot(672,y,'修复',mint);riftSpot(850,y,'炮速');break;
  case 'D1':for(const [i,x] of holdSequence(j).entries())riftSpot(x,y,i<j.n?'✓':String(i+1),i===j.n?amber:'#819ab8');break;
  default:if(!j.n)riftSpot(859,y,'指挥舰',pink);
 }
}
