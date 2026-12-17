// All coordinates, damage and timers are advanced only by the room's fixed-step host.
const hardPoints=[[194,200],[1006,460],[202,459],[1000,190],[595,172],[621,497]];
const targetPoint=(i,f=s.fight)=>{const [x,y]=hardPoints[(i+f.offset)%6];return {x,y}};
const convoy=t=>({x:115+970*t,y:334+146*Math.sin(t*3*pi+s.fight.offset)});
const gunPosts=[[380,345],[605,182],[820,345]];
const maxHull=()=>teamRules().hull+2*s.v.mods[4]+(s.fight.boost?3:0);
function beginVoyage(kind,risk,run=null){
 const v=s.v,n=s.p.length,ch=run?(s.stage===riftLast?5:(v.seed+s.stage)%5):worldAt(s.mode,s.stage),boss=kind===6;
 const f=s.fight={kind,risk,boost:!!s.boostNext,ch,kills:0,phase:0,alert:3,beat:0,spawn:1,serial:0,offset:randPort(v.seed,80+s.stage)%6,
  scale:run?1:stageAt(v,s.stage).hpScale*(1+.075*s.stage)*(1+.7*(n-1))*(risk?1.2:1)*(v.hack?.85:1)*teamRules().enemy,foes:[],rays:[],towers:[],repair:0,progress:0,part:0,pack:0,arrived:0};
 s.fx=[];s.bolts=[];s.ground=[];s.drops=[];s.stamps=[];s.elapsed=0;s.time=99999;s.hot=-1;s.ark=null;s.boss=null;
 if(run)f.run=run;else s.spares=n===1?1:0;
 if(hold()){
  f.base=f.maxBase=15+ch*2+(f.boost?6:0);
  f.towers=gunPosts.map(([x,y],i)=>({x,y,i,l:v.guns[i],cd:0,hot:false}));
 }
 for(const [i,p] of s.p.entries()){
  const hp=p.hp;
  resetPilot(p,kind===2?150:480+i%2*105,260+Math.floor(i/2)*120);
  if(run){p.hp=hp;p.over=0;p.charged=0;p.armed=p.slam=false}else p.hp=maxHull();
  p.rounds=0;p.load=0;p.treat=0;p.score=0;
 }
 if(kind===0||kind===5)f.goal=4;
 if(kind===1){f.goal=4;f.point=targetPoint(0)}
 if(kind===2){f.goal=3;s.ark=convoy(0)}
 if(kind===3)f.goal=12+3*n;
 if(kind===4)f.goal=4;
 if(boss){const max=Math.round((480+ch*38)*f.scale);s.boss={x:902,y:315,hp:max,max,k:6,hit:0};f.goal=max;f.beat=1;f.spawn=5}
 if(run)setupRiftRoom(f);
 if(kind===4)spawnNest(0);
 phase('count',run?2:3);
}
function spawnNest(j,shield=false){
 const f=s.fight,pt=targetPoint(j),max=Math.ceil(f.scale*(shield?35:112));
 f.foes.push({...pt,id:++f.serial,hp:max,max,k:4,shield,t:1,hit:0,ice:0});
}
function spawnFoe(k){
 const f=s.fight,i=++f.serial,side=i%2,x=side?1145:55,y=rand(127,530);
 const health=[14,18,24,39,0,56][k],max=Math.round(health*f.scale/(1+.33*(s.p.length-1)));
 f.foes.push({x,y,id:i,k,hp:max,max,t:rand(1.1,2.3),hit:0,ice:0});
}
function aliveEnemies(){const list=s.fight.foes.filter(e=>e.hp>0);if(s.boss&&!s.fight.lock&&s.boss.hp>0)list.push(s.boss);return list}
function ray(a,b,color,w=3){const z=s.fight.rays;z.push({x:a.x,y:a.y,u:b.x,v:b.y,color,w,t:.14});if(z.length>22)z.shift()}
function hitEnemy(e,dmg){
 if(e.hp<=0||e.k===6&&s.fight.lock)return;
 e.hp=Math.max(0,e.hp-dmg);e.hit=.1;
}
function quake(p,r,amt){for(const e of aliveEnemies())if(dxy(e,p)<=r)hitEnemy(e,amt)}
function voyageDash(p){if(s.fight.run)riftDash(p);const rank=s.v.mods[7];p.cd*=1-.12*rank;quake(p,110,5+9*rank);effect(p,'',cyan,114)}
function voyagePower(p,k){
 if(k===2||k===3){const r=k===2?192:225;quake(p,r,k===2?34:14);s.ground=s.ground.filter(o=>dxy(o,p)>r);s.bolts=s.bolts.filter(b=>dxy(b,p)>r);if(k===3)for(const e of s.fight.foes)if(dxy(e,p)<r)e.ice=3.2}
 if(k===6)for(const a of s.p)if(!a.down&&dxy(a,p)<160)a.hp=Math.min(maxHull(),a.hp+2);
}
function wound(p){
 if(!p||p.down||p.inv||safe(p)||p.burst)return;
 if(s.fight.run&&p.shell){
  p.shell=false;p.inv=1.34;(s.fight.clear??=[]).push({x:p.x,y:p.y});effect(p,'缓冲舱壁',mint,144);return;
 }
 p.inv=1.34;p.hp--;effect(p,'−1',pink,46);
 if(!p.hp&&s.spares){s.spares--;p.hp=maxHull();p.inv=3;effect(p,'备用舱启动',mint,104)}
 else if(!p.hp){p.down=9;p.revive=0;effect(p,'待救援',amber,72)}
}
function aimPilot(p,dt){
 if(p.down){const ally=nearest(p,s.p.filter(q=>!q.down)),near=ally&&dxy(p,ally)<86;
  p.revive=near?p.revive+dt:0;p.down-=dt;
  if(p.revive>=1.2||p.down<=0){p.hp=p.revive>=1.2?maxHull():Math.ceil(maxHull()/2);p.down=0;p.inv=2;effect(p,'重返战斗',mint,92)}return;
 }
 const v=s.v.mods,f=s.fight;
 if(p.skin===1&&p.zone){s.bolts=s.bolts.filter(b=>dxy(b,p.zone)>150);for(const e of f.foes)if(e.k!==4&&dxy(e,p.zone)<160){e.x+=dt*(p.zone.x-e.x)*3;e.y+=dt*(p.zone.y-e.y)*3;hitEnemy(e,12*dt)}}
 if(v[5]&&(p.treat+=dt)>=21-3*v[5]){p.treat=0;if(p.hp<maxHull()){p.hp++;effect(p,'维修 +1',mint,39)}}
 if(p.shot)return;
 const list=aliveEnemies(),nest=list.find(e=>e.k===4&&dxy(e,p)<=176),target=nest||nearest(p,list.filter(e=>e.k!==4));
 if(!target||dxy(p,target)>(f.run?riftArms[p.arm].range:385+v[8]*45))return;
 if(f.run)return riftFire(p,target,list);
 const heavy=++p.rounds%6===0&&v[11],power=4*(1+v[0]*.22)*(1+(dxy(p,target)>240?.1*v[8]:0))*(1+(heavy?.8*v[11]:0));
 p.shot=.39/(1+v[1]*.18);hitEnemy(target,power);ray(p,target,heavy?amber:side(p.i),heavy?7:3);
 if(v[9]&&(target.k<4||target.k===5))target.frost=1.4;
 if(v[2]){const b=nearest(target,list.filter(a=>a!==target&&a.k!==4));if(b&&dxy(b,target)<235){hitEnemy(b,power*.25*v[2]);ray(target,b,violet)}}
}
function turretTick(dt){
 for(const a of s.fight.towers){
  a.hot=s.p.some(p=>!p.down&&dxy(p,a)<80);a.cd-=dt;if(a.cd>0)continue;
  const e=nearest(a,s.fight.foes.filter(e=>e.k!==4&&e.hp>0));if(!e||dxy(a,e)>240+12*a.l)continue;
  const dmg=[1.4,2.6,4.8][a.i]*(1+.33*a.l)*(1+.33*(s.p.length-1));a.cd=[.37,.92,1.55][a.i]*(a.hot?.45:1);
  hitEnemy(e,dmg);ray(a,e,[mint,cyan,amber][a.i],a.i===2?6:2);
  if(a.i===1)e.ice=1.25;
  if(a.i===2){effect(e,'',amber,99);for(const b of s.fight.foes)if(e!==b&&b.k!==4&&dxy(e,b)<104)hitEnemy(b,dmg*.68)}
 }
}
function barrage(e,angle,n,arc,speed){
 for(let i=0;i<n&&s.bolts.length<50;i++){
  const a=angle+(i-(n-1)/2)*arc;
  s.bolts.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed});
 }
}
function warn(p,r=69,t=1.13){if(s.ground.length<12)s.ground.push({x:p.x,y:p.y,t,r})}
function bossTick(dt,alive){
 const f=s.fight,b=s.boss,t=s.elapsed,c=f.ch;
 b.hit=Math.max(0,b.hit-dt);b.x=600+344*Math.cos(t*.31+c);b.y=334+145*Math.sin(t*.61+c);
 if(f.lock){if(!f.foes.some(e=>e.shield&&e.hp>0)){f.lock=false;effect(b,'护盾解除',amber,124)}return}
 if(f.phase<2&&b.hp<=b.max*(2-f.phase)/3){
  b.hp=b.max*(2-f.phase)/3;f.phase++;f.lock=true;s.bolts=[];s.ground=[];
  spawnNest(f.phase*2,true);spawnNest(f.phase*2+1,true);effect(b,'摧毁紫色核心',violet,151);return;
 }
 if((f.beat-=dt)>0)return;f.beat=2.55-.26*f.phase-.07*c;f.serial++;
 const p=alive[f.serial%alive.length],a=Math.atan2(p.y-b.y,p.x-b.x),n=9+f.phase*2;
 switch(c){
  case 0:barrage(b,t,n,TAU/n,146);break;
  case 1:barrage(b,a,5+f.phase,.25,204);for(const o of alive)warn(o);break;
  case 2:for(let j=0;j<3;j++)barrage(b,a+j*TAU/3,4,.2,140+j*38);break;
  case 3:for(const o of alive)warn(o,91);barrage(b,-t,14,TAU/14,165);if(f.foes.length<8)spawnFoe(0);break;
  case 4:for(let j=-3;j<=3;j++)warn({x:p.x+j*103,y:p.y},59);barrage(b,a,7,.31,200);break;
  case 5:barrage(b,t,16,pi/8,188);barrage(b,a,5,.22,238);for(const o of alive)warn(o,76);break;
 }
}
function waveSize(){return s.fight.run?12+4*s.p.length:7+3*s.p.length+(hold()?3:0)}
function advanceFoes(dt,alive){
 const f=s.fight,n=s.p.length,pack=f.kind===0||f.kind===5;
 if((f.spawn-=dt)<=0&&f.foes.length<16){
  const size=waveSize(),siege=hold()&&f.kind!==6;
  if(!pack||f.arrived<size){
   const j=f.arrived++,elite=pack&&f.arrived===size;
      const ram=hold()&&(f.kind===5?j%4!==3:f.kind===0?j%6===1:f.kind===6?j%2===1:j%3!==1);
   const k=elite?5:ram?3:j%5===3?2:j%3===1?1:0;
   spawnFoe(k);f.spawn=pack?17/size:(f.kind===6?7:2.85)/(1+.32*(n-1)+(siege?.46:0));
   if(f.run)riftReinforce(f,j,pack);
   else if(f.risk&&j%7===3&&f.foes.length<16)spawnFoe(1);
  }
 }
 for(const e of f.foes){
  if(e.hp<=0)continue;
  const p=nearest(e,alive),d=dxy(p,e),k=e.k,toward=k===3?hub:p;
  e.ice=Math.max(0,e.ice-dt);e.hit=Math.max(0,e.hit-dt);e.frost=Math.max(0,(e.frost||0)-dt);
  const slow=e.ice ? .19 : e.frost ? (f.run ? .55 : 1-s.v.mods[9]*.14) : 1,rate=dt*slow;
  if(e.dart&&riftDart(e,p,rate))continue;
  if(k!==4&&(k===3||d>[20,209,254,0,0,122][k])){
   const [dx,dy]=towards(e,toward),speed=([98,83,67,45,0,60][k]+f.ch*4)*rate;e.x+=dx*speed;e.y+=dy*speed;
  }
  if(k===3&&dxy(e,hub)<45){f.base--;e.gone=true;e.hp=0;effect(hub,'中枢 −1',pink,90);continue}
  if(d<(k===4?40:32))wound(p);
  if((e.t-=rate)<=0){e.t=k===5?2.1:3.35;const a=Math.atan2(p.y-e.y,p.x-e.x);
   if(k===1){if(e.twin)barrage(e,a,3,.21,231);else barrage(e,a,1,0,217)}
   if(k===2)warn(p);if(k===4)barrage(e,s.elapsed,7,TAU/7,137);if(e.bounty)riftHunter(e,p,a);else if(k===5)barrage(e,a,5,.33,168);
  }
 }
 s.ground=s.ground.filter(b=>{if((b.t-=dt)>0)return true;for(const a of alive)if(dxy(b,a)<b.r)wound(a);effect(b,'',pink,b.r);return false});
 s.bolts=s.bolts.filter(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<0||b.x>1200||b.y<84||b.y>580)return false;
  if(f.run&&riftIntercept(b,alive))return false;
  for(const p of alive)if(!p.down&&dxy(p,b)<24){wound(p);return false}return true});
}
function salvage(){
 const f=s.fight;
 for(const e of f.foes)if(e.hp<=0&&!e.gone){
  e.gone=true;f.kills++;effect(e,'',amber,54);
  if(e.k===4&&!e.shield)f.part++;
  if(f.run)riftOnKill(f,e);
  if(f.run&&riftHas('nova')){quake(e,134,e.frost?32:16);effect(e,'',cyan,134)}
  if(s.v.mods[3]){quake(e,119,5*s.v.mods[3]);effect(e,"",cyan,119)}
  const heal=(f.run?f.kills%14===0:f.kills%6===0||e.k===5||e.k===4)&&s.drops.filter(o=>o.heal).length<5;
  if(s.drops.length<14&&(heal||f.kind===3))s.drops.push({x:e.x,y:e.y,heal});
 }
 f.foes=f.foes.filter(e=>!e.gone);
 s.drops=s.drops.filter(a=>{
  const p=nearest(a,s.p.filter(b=>!b.down&&(a.heal?b.hp<maxHull():b.load<3)));
  if(!p||dxy(p,a)>(f.run&&riftHas('cargo')?114:48))return true;
  if(a.heal){p.hp=Math.min(maxHull(),p.hp+2);effect(p,'补给 +2',mint,50)}else{p.load++;effect(p,'晶体 '+p.load+'/3',amber,42)}return false;
 });
}
function updateTask(dt){
 const f=s.fight,k=f.kind;
 if(k===0||k===5){
  if(f.arrived>=waveSize()&&!f.foes.length){f.part++;f.arrived=0;f.spawn=1.8;effect(hub,'第 '+f.part+' 波击退',amber,145)}
 }else if(k===1||k===2){
  const n=s.p.filter(p=>!p.down&&dxy(p,k===1?f.point:s.ark)<(k===1?100:123)).length;
  if(n)f.progress+=dt*(1+.08*(n-1))/(f.run?(k===1?8:14):k===1?14:23);
  if(f.progress>=1){f.part++;f.progress=0;f.point=targetPoint(f.part);effect(k===2?s.ark:hub,'航段完成',mint,117)}
  if(k===2)s.ark=convoy((f.progress+f.part)/f.goal);
 }else if(k===3){for(const a of s.p)if(a.load&&!a.down&&dxy(a,hub)<84){f.part+=a.load;a.load=0;effect(a,'已交付',mint,72)}}
 else if(k===4){if(f.part<f.goal&&!f.foes.some(e=>e.k===4))spawnNest(f.part)}
 else if(k===6){return !f.lock&&f.phase===2&&s.boss.hp<=0}
 return f.part>=f.goal;
}
function voyageBot(p){
 if(p.think>0||p.down)return;p.think=.13;
 const f=s.fight,k=f.kind,foes=aliveEnemies(),near=nearest(p,foes),help=nearest(p,s.p.filter(a=>a.down)),heart=p.hp<maxHull()-2&&nearest(p,s.drops.filter(a=>a.heal));
 const nest=nearest(p,foes.filter(a=>a.k===4)),attacker=hold()&&nearest(hub,foes.filter(e=>e.k===3));
 let q=help||heart||nest||(k===1?f.point:k===2?s.ark:k===3?(p.load>=2?hub:nearest(p,s.drops.filter(a=>!a.heal))||(p.load?hub:null)):null);
 if(!q&&f.gates)q=f.gates[f.part];
 if(!q&&f.quiz&&riftAutoSolve())q=f.quiz.nodes.find(n=>n.value===riftAnswer);
 if(!help&&f.mail&&(f.lock||p.i===1||s.p.length===1)){
  if(f.mail.carrier===p.i||f.mail.carrier>=0&&riftDual(f))q=f.mail.to;
  else if(f.mail.carrier<0)q=f.mail.from;
 }
 if(!help&&attacker&&dxy(attacker,hub)<220&&p.i%2===0)q=attacker;
 const close=near&&dxy(near,p)<90,red=s.ground.find(a=>a.t<.68&&dxy(a,p)<a.r+10)||s.bolts.find(a=>dxy(a,p)<72);
 if(!q){const o=attacker||near||hub,angle=s.elapsed*.97+p.i*1.74;q={x:clamp(o.x+167*Math.cos(angle),73,1127),y:clamp(o.y+123*Math.sin(angle),135,530)}}
 let evade=false;
 if(f.run&&f.beams.some(b=>b.t>0&&b.t<.55&&inRiftBeam(p,b))) {
  input[p.i]={x:p.x>600?-1:1,y:p.y>334?-1:1,dash:true,guard:true,q:false};return;
 }
 if((red||close&&near.k!==6)&&!safe(p)&&p.sd){
  const a=red||near,[x,y]=towards(a,p);evade=true;q={x:p.x+x*125,y:p.y+y*125};if(q.x<60||q.x>1140)q.x=600;if(q.y<118||q.y>550)q.y=334;
 }
 const d=dxy(p,q),[x,y]=d<30?[0,0]:towards(p,q);
 const dashGate=f.gates&&q===f.gates[f.part]&&d<210;
 input[p.i]={x,y,dash:evade||dashGate||d>405,guard:!!(red||close),q:!!(red||close||p.hp<5||p.skin===0&&d>148)};
}
function voyageTick(dt){
 const f=s.fight;f.rays=f.rays.filter(a=>(a.t-=dt)>0);
 for(const p of s.p){
  if(isBot(p))voyageBot(p);const guard=p.guard;prepare(p,dt);
  if(!guard&&p.guard&&s.v.mods[10]){quake(p,190,12*s.v.mods[10]);effect(p,'震波',mint,190)}
  if(input[p.i].q&&p.skin<6&&!p.down&&!p.stun)fireQ(p,input[p.i]);move(p,dt);
  if(f.run)riftPilotTick(p,dt,guard);
 }
 for(const p of s.p)aimPilot(p,dt);
 if(hold())turretTick(dt);
 const alive=s.p.filter(p=>!p.down);if(!alive.length)return portResult('全队倒下');
 if(f.run)riftRoomTick(f,dt,alive);else if(s.boss)bossTick(dt,alive);
 if((f.alert-=dt)<=0){
  const interval=f.risk?3.6:5.6;
  f.alert=f.run?interval/f.intensity:interval-.2*f.ch;
  warn(alive[Math.floor(rand(0,alive.length))]);
  if(f.risk||(f.run?f.run.lap>0:f.ch>=3))warn({x:rand(125,1075),y:rand(135,510)},95);
 }
 advanceFoes(dt,alive);
 // 受伤可能发生在弹幕遍历中，清弹推迟至遍历结束。
 if(f.clear){s.bolts=s.bolts.filter(b=>f.clear.every(o=>dxy(o,b)>144));f.clear=null}
 salvage();
 if(hold()&&f.base<=0)return portResult('中枢失守');if(s.p.every(p=>p.down))return portResult('全队倒下');
 if(updateTask(dt))portResult();
 else if(f.run&&s.time<=0)portResult('派送超时');
}
