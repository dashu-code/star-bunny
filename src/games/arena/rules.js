// Starport Duel. The four action flags and one held key are intents, never client hit reports.
const RING=8, HP=120, deckY=463;
const docks=[{name:'落日空港',ledges:[[140,399,335],[801,1060,335]]},{name:'极光塔顶',ledges:[[432,768,337]]}];
const isRing=()=>s.rule===RING;
const ringActions=['leap','slash','heavy','nova','dash','block','power'];
// Touch order, keycap, label and alternate keyboard codes share one layout.
const ringPad=[
 ['leap','W','二段跳','ArrowUp'],
 ['slash','J','连斩','Space'],['heavy','K','破防'],['block','L','格挡','KeyE'],
 ['dash','U','闪避','ShiftLeft','ShiftRight'],['power','I','技能','KeyQ'],['nova','O','终结技','KeyR']
];
const bindRing=Object.create(null);
for(const [action,key,,...aliases] of ringPad){
 bindRing['Key'+key]=action;
 for(const code of aliases)bindRing[code]=action;
}
const ringSlashKeys=Object.keys(bindRing).filter(code=>bindRing[code]==='slash');
const moves={
 jab:   {wind:.065,span:.1,base:.29,dmg:7,reach:131,h:80,push:134,lock:.18,step:22},
 cut:   {wind:.075,span:.1,base:.31,dmg:9,reach:144,h:90,push:170,lock:.19,step:25},
 launch:{wind:.115,span:.12,base:.56,dmg:14,reach:170,h:122,push:650,lock:.34,step:42},
 air:   {wind:.07,span:.17,base:.44,dmg:11,reach:150,h:118,push:400,lock:.21,step:35},
 heavy: {wind:.32,span:.13,base:.76,dmg:20,reach:187,h:99,push:870,lock:.4,step:76},
 nova:  {wind:.31,span:.17,base:.85,dmg:32,reach:690,h:88,push:1110,lock:.47,step:24}
};
let padFinger=null;
function ringKey(e){
 const action=bindRing[e.code];if(!isRing()||!action)return false;
 e.preventDefault();
 if(s.mode==='count'&&action==='slash'&&!e.repeat)keys.add(e.code);
 if(!e.repeat&&s.mode==='fight'){
  initAudio();if(action==='slash')keys.add(e.code);skill(action);
 }return true;
}
function ringAxis(c){
 c.held=padFinger!==null||ringSlashKeys.some(code=>keys.has(code));
 if(finger){c.x=clamp((finger.x-s.p[me].x)/38,-1,1);c.y=finger.y>s.p[me].y+92?1:0}
}
function ringTouch(e){
 const box=C.getBoundingClientRect(),x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
 if(y<581)return false;
 const cell=ringPad[Math.floor(clamp(x/W*7,0,6))];
 if(s.mode==='fight'){
  if(cell[0]==='slash'){padFinger=e.pointerId;C.setPointerCapture(e.pointerId)}
  skill(cell[0]);
 }return true;
}
function ringRelease(e){
 if(e.pointerId===padFinger)padFinger=null;
 if(e.pointerId===finger?.id)finger=null;
 axes();if(me)input();
}
function ringSetup(){
 const arena=(s.round-1)%docks.length;
 s.field={arena,freeze:0,winner:-1,clock:0,ko:0,margin:48};
 for(const [i,p] of s.p.entries())Object.assign(p,{
  x:i?893:307,y:deckY,face:i?-1:1,hp:HP,trail:HP,meter:0,jumps:0,ground:true,drop:0,
  swing:null,buffer:'',hold:0,combo:0,link:0,spark:0,parry:0,land:0,streak:0
 });
}
function ringBot(dt){
 const lv=difficulty,c=controls[1],p=s.p[1],b=s.p[0],d=Math.abs(b.x-p.x),toward=Math.sign(b.x-p.x);
 aiTick-=dt;if(aiTick>0)return;aiTick=[.29,.16,.092][lv]*rand(.78,1.24);
 const dice=()=>Math.random(),h=b.y-p.y,threat=b.swing&&b.swing.time<moves[b.swing.kind].wind+.03&&d<moves[b.swing.kind].reach+35;
 c.x=d>101?toward:d<65?-toward:0;c.y=h>85?1:0;
 if(p.stun){if(look(1)===6)c.power=true;return}
 if(p.swing||p.burst||p.guard)return;
 if(threat&&dice()<[.12,.49,.82][lv]){
  if((b.swing.kind==='heavy'||b.swing.kind==='nova')&&!p.cd){c.dash=true;c.x=toward;return}
  if(!p.sd&&b.swing.kind!=='heavy'){c.block=true;return}
 }
 if((h<-80&&p.ground&&d<260||d>210&&d<425&&p.ground&&dice()<[.03,.1,.16][lv])&&!p.drop)c.leap=true;
 if(!s.ot&&!p.qd&&dice()<[.22,.5,.86][lv]&&(d<188||[0,4,5].includes(look(1))))c.power=true;
 if(look(1)===5&&p.zone&&threat&&dxy(p,p.zone)>140)c.power=true;
 if(lv===0&&dice()<.26){c.x=-toward;return}if(p.meter>=100&&Math.abs(h)<67&&d<550&&!b.guard){c.nova=true;return}
 if(d>244&&d<515&&!p.cd&&dice()<[.05,.32,.61][lv]){c.dash=true;return}
 if(d<154&&Math.abs(h)<110&&dice()<[.32,.72,.97][lv]){
  if(b.guard||d>128||dice()<[.29,.19,.11][lv])c.heavy=true;else c.slash=true;
 }else if(p.ground&&d<165&&dice()<.18)c.x=-toward;
}
function ringMove(i,dt){
 const p=s.p[i],c=controls[i],r=s.field,ground=p.ground;
 for(const name of ['guard','cd','sd','stun','immune','ct','burst','hold','link','spark','parry','drop','land'])p[name]=Math.max(0,p[name]-dt);
 if(!p.ct)p.chain=0;
 if(!p.link)p.combo=0;
 if(p.stun){p.swing=null;p.guard=p.burst=p.link=0;p.combo=0}
 if(p.swing&&p.swing.time>=moves[p.swing.kind].base)p.swing=null;
 // A short input buffer allows a follow-up just before recovery, not unlimited pre-queued hits.
 const request=c.nova&&p.meter>=100?'nova':c.block&&!p.sd?'block':c.dash&&!p.cd?'dash':c.heavy?'heavy':c.leap?'leap':c.slash?'slash':'';
 if(request){p.buffer=request;p.hold=.16}
 for(const key of ringActions)c[key]=false;
 if(!p.stun&&!p.swing&&!p.guard&&!p.burst){
  const cmd=p.hold?p.buffer:c.held?'slash':'';p.hold=0;
  if(cmd==='leap'&&(p.ground||p.jumps<2)){
   p.jumps=p.ground?1:2;p.vy=p.jumps===1?-795:-655;p.ground=false;p.land=.12;event('rush',p,'',team[i]);
  }else if(cmd==='block'&&!p.sd){p.guard=.72;p.slow=0;p.sd=kit(i)[2]*.5;event('shield',p,'',team[i])}
  else if(cmd==='dash'&&!p.cd){p.dx=Math.abs(c.x)>.16?Math.sign(c.x):p.face;p.burst=.174;p.cd=kit(i)[1]*.5;p.vy=0;event('rush',p,'',team[i])}
  else if(cmd==='heavy'||cmd==='slash'||cmd==='nova'&&p.meter>=100){
   const kind=cmd!=='slash'?cmd:!p.ground?'air':['jab','cut','launch'][p.combo];
   if(kind==='nova')p.meter=0;
   p.swing={kind,time:0,face:p.face,done:false};
   p.combo=kind==='jab'?1:kind==='cut'?2:0;p.link=moves[kind].base+.31;
   if(kind==='air')p.vy=Math.max(110,p.vy);
   if(kind==='nova'||kind==='heavy')event('rush',p,kind==='nova'?'星轨终结':'',kind==='nova'?'#ffde78':team[i]);
  }
 }
 if(p.stun)p.vx*=Math.exp(-5*dt);
 else if(p.burst)p.vx=p.dx*1150;
 else{
  p.vx=c.x*(p.guard?72:p.swing?94:356)*(p.wind?1.45:1)*(p.slow?.5:1);
  if(p.swing){const a=p.swing,m=moves[a.kind];a.time+=dt;
   if(a.time>m.wind-.04&&a.time<m.wind+.065)p.vx+=a.face*m.step/.105;
  }
 }
 const before=p.y;p.x=clamp(p.x+p.vx*dt,r.margin,W-r.margin);
 if(c.y>.55&&p.ground&&p.y<deckY-1){p.drop=.2;p.y+=4}
 p.vy=p.burst?0:Math.min(1040,p.vy+1840*dt);p.y+=p.vy*dt;
 if(p.y<215){p.y=215;p.vy=Math.max(0,p.vy)}
 p.ground=false;
 let bottom=deckY;
 if(!p.drop&&p.vy>=0)for(const [l,h,y] of docks[r.arena].ledges)if(p.x>=l&&p.x<=h&&before<=y+.1&&p.y>=y)bottom=y;
 if(p.y>=bottom){if(!ground&&p.vy>240)p.land=.11;p.y=bottom;p.vy=0;p.ground=true;p.jumps=0}
 else if(!p.jumps)p.jumps=1;
 p.trail=Math.max(p.hp,p.trail-35*dt);
}
function ringContact(i){
 const p=s.p[i],b=s.p[1-i],a=p.swing;if(!a||a.done)return null;
 const m=moves[a.kind],dx=(b.x-p.x)*a.face;
 if(a.time<m.wind||a.time>m.wind+m.span||dx< -24||dx>m.reach||Math.abs(p.y-b.y)>m.h||b.burst>.034||b.immune)return null;
 a.done=true;
 const blocked=b.guard>0&&a.kind!=='heavy',parried=blocked&&b.guard>.535;
 const damage=blocked?0:Math.min(b.hp,Math.ceil(m.dmg*(b.gold?.5:1)));
 return {i,a,m,blocked,parried,damage};
}
function ringHit({i,a,m,blocked,parried,damage}){
 const p=s.p[i],b=s.p[1-i],q=s.field;
 const fx={x:b.x+57*a.face,y:b.y-17};
 q.freeze=Math.max(q.freeze,m.dmg>=14?.075:.045);
 if(blocked){
  b.meter=Math.min(100,b.meter+(parried?30:10));b.parry=.18;
  if(parried){p.swing=null;p.hold=0;p.stun=.45;p.vx=-a.face*380;p.link=0;p.combo=0;b.guard=0;b.cd=0}
  event('shield',fx,parried?'完美反击！':'格挡','#ffe99d');return;
 }
 const broken=b.guard>0;
 b.hp-=damage;b.spark=.16;b.guard=0;p.score+=damage;p.picks++;p.hits++;
 p.meter=Math.min(100,p.meter+(a.kind==='nova'?0:damage+5));b.meter=Math.min(100,b.meter+damage);
 p.chain++;p.ct=.83;p.streak=Math.max(p.streak,p.chain);if(vectorGame&&i===0)s.peak=Math.max(s.peak,p.streak);
 if(!b.gold){
  b.stun=m.lock;b.swing=null;b.vx=m.push*a.face;b.vy=a.kind==='launch'?-565:m.push>400?-263:Math.min(b.vy,0);
  b.burst=0;b.combo=b.link=0;if(b.vy<0){b.ground=false;b.jumps=1}
  if(m.push>=400)b.immune=.33;
 }
 event('bump',fx,(broken?'破防 ':'')+'−'+damage,broken?'#ffe478':'#fffbdb');
}
function ringClose(i){s.field.winner=i;s.field.ko=.82;s.field.freeze=0;for(const p of s.p)p.swing=null}
function ringTie(){
 // Simultaneous KOs reset symmetrically. Never award a round by network seat order.
 s.ot=true;s.t=10;s.p=s.p.map((old,i)=>Object.assign(makePlayer(i),{score:old.score,hits:old.hits,picks:old.picks,total:old.total}));
 ringSetup();s.p.forEach((p,i)=>{p.x=i?790:410;p.hp=p.trail=1});
 aiTick=0;s.count=1.9;s.next='fight';s.fx=[];particles=[];mode('count');
}
function ringTick(dt){
 const r=s.field;
 if(r.ko>0){r.ko-=dt;if(r.ko<=0)finish(r.winner);return}
 if(r.freeze>0){r.freeze=Math.max(0,r.freeze-dt);return}
 r.clock+=dt;s.t=Math.max(0,s.t-dt);
 const [a,b]=s.p;
 if(s.ot)r.margin=Math.min(495,48+r.clock*51);
 if(!online)ringBot(dt);
 for(const [i,p] of s.p.entries())if(!p.swing&&!p.stun&&!p.burst&&Math.abs(b.x-a.x)>1)p.face=Math.sign(s.p[1-i].x-p.x);
 tickPowers(dt);
 for(let i=0;i<2;i++)ringMove(i,dt);
 if(!a.burst&&!b.burst&&Math.abs(a.y-b.y)<77&&Math.abs(a.x-b.x)<72){
  const side=b.x>=a.x?1:-1,m=clamp((a.x+b.x)/2,r.margin+36,W-r.margin-36);a.x=m-side*36;b.x=m+side*36;
 }
 // Detect both contacts before applying stun or damage, so true trades are possible.
 const contacts=[ringContact(0),ringContact(1)];for(const hit of contacts)if(hit)ringHit(hit);
 if(a.hp<=0||b.hp<=0||s.t<=0){
  if(a.hp!==b.hp)ringClose(+(b.hp>a.hp));
  else if(s.ot&&s.t<=0&&Math.abs(Math.abs(a.x-600)-Math.abs(b.x-600))>1)ringClose(+(Math.abs(a.x-600)>Math.abs(b.x-600)));
  else if(s.ot&&s.t<=0){startRound();label('平局 · 本局重赛')}
  else ringTie();
 }
}

const arenaRules = {setup:ringSetup,tick:ringTick};
