// Squad simulation. Only the host advances this fixed-step state; the wire never carries client positions.
const seats=[0,1,2,3], mint='#68ffce', cyan='#66e8ff', pink='#ff739e', amber='#ffd470', violet='#c4a1ff';
const inks=[cyan,pink,amber,mint];
const rift=()=>s.mode===8, voyage=()=>s.mode===6||s.mode===7||rift(), mellow=()=>s.mode>=3&&s.mode<=5, accents=[mint,cyan,amber,violet,'#ffadca','#7eeafe','#ffb683','#8adaff','#7effcd'];
const mission=['回收能源','护送方舟','击破守卫'], hub={x:600,y:334};
const blank=()=>({x:0,y:0,dash:false,guard:false,q:false});
let input=seats.map(blank),s={phase:'lobby',mode:0,hard:false,mate:1,fill:false,paused:false,roster:[1,0,0,0],skins:[0,2,3,6],ready:[],rev:0,clock:0,stamps:[],p:[],fx:[]};
const teamRules=()=>challenge[partyGrade(s)];
const isBot=p=>!p.id||s.roster[p.i]!==p.id;
const blue=i=>i===0||i===s.mate;
const side=i=>s.mode===1?(blue(i)?cyan:pink):inks[i];
const countPeople=()=>s.roster.filter(Boolean).length;
const inLine=i=>s.roster[i]||s.fill||s.mode===1||s.mode===2&&countPeople()===1&&i===1;
const active=()=>s.phase!=='lobby'&&s.phase!=='end'&&s.phase!=='dock';
const allied=(a,b)=>voyage()||s.mode===0||s.mode===1&&blue(a.i)===blue(b.i);
const safe=p=>p.gold>0||p.guard>0;
const openField=p=>{p.x=clamp(p.x,38,W-38);p.y=clamp(p.y,112,556)};
const pilot=i=>s.p.find(p=>p.i===i);
function nearest(p,list){let best=null,min=Infinity;for(const a of list){const l=dxy(a,p);if(l<min){best=a;min=l}}return best}
function towards(p,q){const l=dxy(p,q)||1;return [(q.x-p.x)/l,(q.y-p.y)/l]}
function uid(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')}
function effect(o,msg,color,r=0){s.fx.push({seq:s.seq=(s.seq||0)+1,x:o.x,y:o.y,msg,color,r,life:.68});if(s.fx.length>22)s.fx.shift()}
function phase(name,t=0){s.phase=name;if(name==='rest')s.stamps=[];s.wait=t;s.paused=false;input=seats.map(blank);dirty=true}
function resetReady(){s.ready=[];s.rev++;dirty=true}
function start(fresh=false){
 if(!host||s.phase!=='lobby'||s.roster.some((id,i)=>i&&id&&!s.ready[i]))return;
 if(voyage()&&!canEmbark(fresh))return;
 s.draw=false;s.match=uid();s.p=seats.filter(inLine).map(i=>({i,id:s.roster[i],skin:s.skins[i],score:0,hits:0,rescues:0,deliver:0,escort:0,dmg:0,heat:0,burn:0}));
 s.spares=!s.mode&&s.p.length===1?teamRules().spares:0;s.stamps=[];s.winners=[];s.stage=0;s.order=s.p.map(p=>p.i);resetReady();if(voyage())partyRules[s.mode].start(fresh);else beginStage();
}
function resetPilot(p,x,y){Object.assign(p,{x,y,dx:0,dy:0,face:x>600?-1:1,cd:0,sd:0,qd:0,burst:0,guard:0,gold:0,slow:0,wind:0,stun:0,inv:0,knockX:0,knockY:0,zone:null,hp:4,down:0,revive:0,carry:false,shot:0,beam:0,think:0})}
function beginStage(){
 s.fx=[];s.bolts=[];s.ground=[];s.drops=[];s.spawn=1;s.wave=1;s.elapsed=0;s.ark=null;s.boss=null;s.hot=-1;s.lock=0;s.ot=false;
 const n=s.p.length;
 for(const [j,p] of s.p.entries()){
  const a=TAU*j/n;let x=hub.x-134*Math.cos(a),y=hub.y+112*Math.sin(a);
  if(!s.mode&&s.stage===1){x=96+j%2*70;y=hub.y+(Math.floor(j/2)-.5)*106}
  if(!s.mode&&s.stage===2){x=370+55*(j%2);y=170+j*94}
  if(s.mode===1){x=blue(p.i)?270:930;y=(p.i===0||p.i===seats.find(i=>!blue(i)))?244:424}
  if(s.mode===2){x=600-315*Math.cos(a);y=334+156*Math.sin(a)}
  resetPilot(p,x,y);
 }
 partyRules[s.mode].stage(n);
 phase('count',s.stage?2:3);
}
function end(winners,reason){s.winners=winners;s.reason=reason;s.stamps=[];phase('end');saveResults()}
function bump(p,a,force){
 const [x,y]=towards(a,p);p.knockX=x*force;p.knockY=y*force;p.stun=.32;p.inv=.55;p.burst=0;
}
function fireQ(p,c){
 const k=p.skin;
 if(k===5&&p.zone){p.x=p.zone.x;p.y=p.zone.y;p.zone=null;effect(p,'回溯',violet,67);return}
 if(p.qd>0||p.stun&&k===7)return;
 if(voyage())voyagePower(p,k);p.qd=powers[k][1]*(voyage()?1-.1*s.v.mods[6]:1);effect(p,powers[k][2],looks[k][1],[55,147,192,225,52,61,95,62][k]);
 if(k===0)p.wind=2.2;
 if(k===1||k===5)p.zone={x:p.x,y:p.y,t:k===1?2.4:4};
 if(k===2||k===3){
  const r=k===2?192:225;
  for(const b of s.p)if(!allied(p,b)&&p!==b&&!safe(b)&&dxy(p,b)<r){if(k===2)bump(b,p,870);else b.slow=2.4}
  if(!s.mode){s.bolts=s.bolts.filter(b=>dxy(p,b)>r);s.ground=s.ground.filter(b=>dxy(p,b)>r);if(s.boss&&dxy(p,s.boss)<r+70){bossHit(p,6)}}
 }
 if(k===4){let a=Math.hypot(c.x,c.y)?Math.atan2(c.y,c.x):p.face>0?0:pi;p.x+=174*Math.cos(a);p.y+=174*Math.sin(a);openField(p);p.inv=.27}
 if(k===6){p.slow=p.stun=p.cd=p.sd=p.knockX=p.knockY=0;if(!s.mode)for(const a of s.p)if(!a.down&&dxy(a,p)<150)a.hp=Math.min(4,a.hp+1)}
 if(k===7){p.gold=2.4;p.slow=0}
}
function prepare(p,dt){
 const c=input[p.i];for(const k of ['cd','sd','qd','burst','guard','gold','slow','wind','stun','inv','shot','beam','think'])p[k]=Math.max(0,p[k]-dt);
 if(p.zone&&(p.zone.t-=dt)<=0)p.zone=null;
 if(p.down){c.q=c.guard=c.dash=false;return}
 if(c.q&&p.skin===6)fireQ(p,c);
 if(c.guard&&!p.sd&&!p.stun){p.guard=1.05;p.sd=4.6;p.slow=0}
 if(c.q&&p.skin===7)fireQ(p,c);
}
function move(p,dt){
 if(p.down)return;
 const c=input[p.i];
 const mag=Math.hypot(c.x,c.y),x=c.x/Math.max(mag,1),y=c.y/Math.max(mag,1);
 if(c.dash&&!p.cd&&!p.stun&&!p.burst){
  const a=nearest(p,s.p.filter(o=>o!==p&&!allied(o,p)));
  [p.dx,p.dy]=mag>.1?[c.x/mag,c.y/mag]:a?towards(p,a):[p.face,0];p.burst=.19;p.cd=2.4;if(voyage())voyageDash(p);
 }
 c.q=c.guard=c.dash=false;
 const speed=(isBot(p)?(s.mode===1||s.mode===2?teamRules().botSpeed:233):285)*(p.slow?.5:1)*(p.wind?1.45:1)*(s.hot===p.i?1.22:1)*(p.carry?.87:1);
 if(!p.stun){p.x+=dt*(p.burst?p.dx*908:x*speed);p.y+=dt*(p.burst?p.dy*908:y*speed);if(x)p.face=Math.sign(x)}
 p.x+=dt*p.knockX;p.y+=dt*p.knockY;p.knockX*=Math.exp(-dt*6);p.knockY*=Math.exp(-dt*6);
 if(p.zone&&p.skin===1){
  const items=[...s.p.filter(b=>b!==p&&!allied(p,b)&&!safe(b)),...s.drops];
  for(const b of items)if(dxy(p.zone,b)<162){b.x+=dt*(p.zone.x-b.x)*2.5;b.y+=dt*(p.zone.y-b.y)*2.5}
  if(!s.mode)s.bolts=s.bolts.filter(b=>dxy(b,p.zone)>144);
 }
 openField(p);
}
function interact(){
 for(let i=0;i<s.p.length;i++)for(let j=0;j<i;j++){
  const a=s.p[i],b=s.p[j],d=dxy(a,b);if(d>53||a.down||b.down)continue;
  if(!allied(a,b)){
   const hot=a.i===s.hot?a:b,cold=hot===a?b:a;
   if(s.mode===2&&s.hot===hot.i&&!s.lock&&!safe(cold)&&!hot.stun){
    s.hot=cold.i;s.lock=1.35;hot.hits++;effect(cold,'接住！',pink,72);hot.burst=0;
   }else if(a.burst||b.burst){
    const h=a.burst?a:b,v=h===a?b:a;
    if(!v.inv){
     if(safe(v)||v.burst){if(!safe(h))bump(h,v,860);effect(v,'反弹',cyan,55)}
     if(!safe(v)){bump(v,h,1040);h.hits++;effect(v,'击退',side(h.i),52)}
     h.burst=0;
    }
   }
  }
  if(d<42){const dx=d?(a.x-b.x)/d:1,dy=d?(a.y-b.y)/d:0,k=(42-d)*.5;a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k;openField(a);openField(b)}
 }
}
function pickup(dt){
 if((s.spawn-=dt)<=0){
  if(s.mode===1){s.drops=[{x:clamp(s.cart.x+rand(-74,74),228,972),y:s.cart.y>334?149:518}];s.spawn=9}
  else{if(s.drops.length<4)s.drops.push({x:rand(155,1045),y:rand(146,520)});s.spawn=1.8}
 }
 s.drops=s.drops.filter(o=>{const p=nearest(o,s.p);if(dxy(p,o)>44)return true;
  if(s.mode===1){s.boost=4;s.boostSide=+blue(p.i);effect(p,'推力 +1',amber,72)}else{p.score++;effect(p,'+1',amber)}return false});
}
// Bots choose objectives, rescue partners, avoid telegraphs and try to intercept carriers.
function bot(p){
 if(p.think>0||p.down)return;
 const brain=s.mode===1||s.mode===2?teamRules():challenge[1];
 p.think=rand(.14,.27)*brain.react;
 let q=null,dash=false,block=false,cast=false;
 if(!s.mode){
  const help=nearest(p,s.p.filter(a=>a.down));
  if(help)q=help;
  else if(!s.stage){const targets=s.drops.filter(o=>!s.p.some(b=>b!==p&&!b.down&&!b.carry&&dxy(o,b)<dxy(o,p)-30));q=p.carry?hub:nearest(p,targets)||nearest(p,s.drops)||hub}
  else if(s.stage===1)q=route(s.progress+.05);
  else{const a=p.i*1.6+s.elapsed*.71;q={x:s.boss.x+195*Math.cos(a),y:clamp(s.boss.y+140*Math.sin(a),120,540)}}
  const red=s.ground.find(o=>o.t<.58&&dxy(p,o)<87)||s.bolts.find(o=>dxy(o,p)<85);
  if(red){block=true;if(p.sd&&!safe(p)){q={x:2*p.x-red.x+22,y:2*p.y-red.y+60};dash=true}}
  if(!s.stage&&dxy(p,q)>255)dash=true;cast=!!red||dash;
 }else if(s.mode===1){
  const e=nearest(p,s.p.filter(b=>!allied(b,p))),d=dxy(p,e);
  q={x:s.cart.x+(blue(p.i)?-24:24),y:s.cart.y+(p.i%2?39:-39)};
  if(s.drops.length&&dxy(p,s.drops[0])<272&&s.p.some(b=>b!==p&&allied(b,p)&&dxy(b,s.cart)<120))q=s.drops[0];
  if(d<129&&dxy(e,s.cart)<145&&!safe(e)&&!p.cd){q=e;dash=true}
  block=d<105&&(!e.cd||e.burst);cast=d<160;dash||=dxy(p,s.cart)>280;
 }else{
  const it=pilot(s.hot),d=dxy(it,p);
  if(it===p){q=nearest(p,s.p.filter(b=>b!==p&&!safe(b)))||nearest(p,s.p.filter(b=>b!==p));dash=dxy(q,p)<188&&s.lock<.18;cast=p.skin<2}
  else{q=nearest(p,s.drops);if(!q||d<268){const opts=seeds.map(([x,y])=>({x,y}));q=opts.sort((a,b)=>(dxy(b,it)-.55*dxy(p,b))-(dxy(a,it)-.55*dxy(p,a)))[0]}
   dash=d<170;block=d<106;cast=d<200}
 }
 if(!q)return;const [x,y]=dxy(p,q)<21?[0,0]:towards(p,q);
 input[p.i]={x,y,guard:block&&Math.random()<brain.block,dash,q:cast&&Math.random()<brain.cast};
}
function step(dt){
 if(s.paused)return;s.clock+=dt;
 if(s.phase==='count'||s.phase==='rest'){
  if((s.wait-=dt)<=0){if(s.phase==='rest'){s.stage++;beginStage()}else phase('play')}return;
 }
 if(s.phase!=='play')return;
 s.time=Math.max(0,s.time-dt);s.elapsed+=dt;s.fx=s.fx.filter(o=>(o.life-=dt)>0);
 if(voyage()||mellow())return partyRules[s.mode].tick(dt);
 // Resolve all defenses before applying an offensive ability in the same tick.
 for(const p of s.p)if(isBot(p))bot(p);
 for(const p of s.p)prepare(p,dt);
 const casts=s.p.filter(p=>input[p.i].q&&p.skin<6&&!p.down&&!p.stun);
 for(const p of casts)fireQ(p,input[p.i]);
 for(const p of s.p)move(p,dt);
 interact();
 partyRules[s.mode].tick(dt);
}
