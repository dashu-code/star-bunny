// All couriers see the same 45-second course. Each has independent targets;
// other players are ghosts, never obstacles. No hero ability or contact damage.
const gentle=partyGames.filter(m=>m.section==='casual').map(m=>m.casual);
const softRule=()=>gentle[s.mode-3];
const pitch=[392,440,523,587,659];
const flowers=['#ff86be',violet,amber,cyan,'#fa80a3',mint,'#feb3da'];
const lead=()=>pilot(me)&&!isBot(pilot(me))?pilot(me):s.p[0];
const tally=()=>s.p.reduce((total,a)=>total+a.score,0);
const medal=(score,goal)=>score>=goal*2?3:score>=goal*1.5?2:score>=goal?1:0;
function startMellow(){
 s.time=45;s.goal=casualGoal(s.mode,partyGrade(s),s.p.length);
 for(const p of s.p){resetPilot(p,600,s.mode===5?500:334);Object.assign(p,{got:0,bloom:0,grow:0,bud:-1,index:0,prize:0,tone:0,bonus:0})}
}
function reward(p,wrap,note){
 p.got++;p.prize=wrap?30:10;p.score+=p.prize;p.tone=note??(p.got-1)%5;p.bonus=.62;
}
function mellowTick(dt){
 for(const p of s.p){
  p.bonus=Math.max(0,p.bonus-dt);p.think=Math.max(0,p.think-dt);
  const music=s.mode===5,botMode=isBot(p),c=input[p.i];
  if(botMode&&p.think<=0){
   const dest=partyRules[s.mode].target(p);
   p.think=rand(.13,.25);
   if(music){c.x=dest?clamp((dest.x-p.x)/55,-1,1):0;c.y=0}
   else [c.x,c.y]=dxy(p,dest)<32?[0,0]:towards(p,dest);
  }
  const x=c.x,y=music?0:c.y,mag=Math.max(1,Math.hypot(x,y));
  const speed=music?(botMode?204+18*p.i:460):(botMode?194+9*p.i:301);
  p.x+=dt*speed*x/mag;p.y+=dt*speed*y/mag;openField(p);if(x)p.face=Math.sign(x);
  partyRules[s.mode].collect(p,dt);
 }
 if(s.time<=0){const total=tally();end([],`小队合计 ${total} 分　/　目标 ${s.goal} 分`)}
}
function mellowCover(k){
 if(k===3){path('M0 103L155 40 255 78 370 23',null,violet,3);portal(255,78,.81,1);glint(155,40,17,'#fff');rabbit(0,106,74,.46,1,.27,1,true,4)}
 if(k===4){for(let i=0;i<6;i++){const x=27+i*66;petal(x,93-41*(i%2),i===4?1.12:.79,[pink,violet,amber][i%3],true,i)}rabbit(0,171,80,.46,1,.2,1,true,6)}
 if(k===5){for(let j=0;j<4;j++)path(`M0 ${67+12*j} Q90 ${120+12*j} 178 ${62+12*j}T376 ${38+12*j}`,null,cyan+'88',1.6);noteArt(80,68,mint);noteArt(265,46,cyan,1.27);noteArt(328,94,amber,.72);rabbit(0,174,73,.46,1,-.21,1,true,3)}
}
let heardPrize='';
function drawMellow(t){
 const p=lead(),mine=me===p.i&&!isBot(p),m=softRule(),c=accents[s.mode];
 g.save();g.beginPath();g.rect(0,83,W,502);g.clip();
 for(let i=0;i<32;i++)glint((i*243+t*7)%1200,100+i*83%450,3+Math.sin(t+i)*2,c+'a6');
 partyRules[s.mode].draw(p,t);
 for(const a of s.p)if(a!==p){g.save();g.globalAlpha=dxy(p,a)<88?.1:.46;courierArt(a,t);g.restore()}
 courierArt(p,t);
 if(p.bonus>0){
  const id=s.match+':'+p.got;
  if(heardPrize!==id){heardPrize=id;tone(pitch[p.tone],.36,.05);if(p.prize>10)tone(784,.5,.027)}
  const r=36+(.62-p.bonus)*67;g.globalAlpha=Math.min(1,p.bonus*3);
  for(let j=0;j<8;j++)glint(p.x+Math.sin(j*pi/4)*r,p.y+Math.cos(j*pi/4)*r,7,amber);
  label('+'+p.prize,clamp(p.x+50,42,1154),clamp(p.y-102+p.bonus*64,117,540),amber);
 }
 g.restore();
 text(modeNames[s.mode],600,24,18,c);text(Math.ceil(s.time)+' s',600,54,28);
 for(const [j,a] of s.p.entries()){
  const x=(s.p.length===2?[252,722]:[15,252,722,959])[j],col=side(a.i);
  rr(x,10,226,63,12,col+'12',a===p?col:col+'4d',1.5);rabbit(a.i,x+30,44,.2,1,-.08,0,true,a.skin);
  text(friendRoom?partyTag(a.i,5):`${a.i+1}P · `+(isBot(a)?'AI':mine&&p===a?'你':looks[a.skin][0]),x+58,30,17,col,'left');text(m.unit+' × '+a.got,x+58,54,15,'#b5c4da','left');text(a.score,x+208,42,25,'#fff','right');
 }
 const sum=tally(),r=medal(sum,s.goal),goal=s.goal*[1,1.5,2,2][r];
 text(mine?m.hint:'观战中 · 跟随 '+partyTag(p.i),23,622,19,'#e0e9ff','left');
 text(`小队 ${sum} / ${goal}`,618,610,17,c);meter(461,631,315,8,sum/goal,c);
 for(let i=0;i<3;i++)glint(810+i*22,622,11,i<r?amber:'#475676');
 text(`个人最佳  ${bestFor(s.mode)} 分`,1172,622,18,amber,'right');roundOverlay();
}
