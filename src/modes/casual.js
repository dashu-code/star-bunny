// All couriers see the same 45-second course. Each has independent targets;
// other players are ghosts, never obstacles. No hero ability or contact damage.
const gentle=[
 {tag:'路线',intro:'循着星光穿环，连起整幅星图',hint:'穿过金色星环 · 虚线指向下一站',goal:210,unit:'星环'},
 {tag:'收集',intro:'在花苞旁停一停，等整座花园绽放',hint:'靠近花苞停留 0.6 秒 · 顺序不限',goal:120,unit:'花朵'},
 {tag:'节奏',intro:'只用左右移动，接住落下的音符',hint:'左右移动接音符 · 漏接不扣分',goal:140,unit:'音符'}
];
const softRule=()=>gentle[s.mode-3];
const courses=[
 [[210,341],[356,168],[590,258],[797,158],[1004,333],[840,493],[624,405],[376,510]],
 [[179,290],[395,183],[563,355],[759,488],[1021,324],[797,162],[606,317],[356,493]],
 [[219,347],[389,494],[600,326],[827,475],[984,316],[782,189],[595,280],[392,179]]
].map(path=>path.map(([x,y])=>({x,y})));
const gardens=[
 [[194,215],[505,175],[883,199],[1026,410],[697,480],[320,463],[605,328]],
 [[167,350],[382,184],[675,234],[978,151],[947,428],[505,488],[396,337]],
 [[240,476],[418,304],[184,174],[627,159],[687,420],[1007,478],[956,259]]
].map(path=>path.map(([x,y],idx)=>({x,y,idx})));
const chart=[2,1,0,1,2,3,4,3,2,2,1,3,4,2,0,1,2,4,3,2,1,0,2,3,4,3,1,0,2,4,3,1,2];
const melody=chart.map((lane,i)=>({i,x:240+180*lane,lane,at:2.75+i*1.29}));
const pitch=[392,440,523,587,659];
const courseFor=p=>courses[Math.floor(p.got/8)%courses.length];
const gardenFor=p=>gardens[Math.floor(p.got/7)%gardens.length];
const unopened=p=>gardenFor(p).filter(f=>!(p.bloom&(1<<f.idx)));
const lead=()=>pilot(me)&&!isBot(pilot(me))?pilot(me):s.p[0];
const tally=()=>s.p.reduce((total,a)=>total+a.score,0);
const medal=(score,goal)=>score>=goal*2?3:score>=goal*1.5?2:score>=goal?1:0;
function startMellow(){
 s.time=45;s.goal=softRule().goal*s.p.length;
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
   const dest=s.mode===3?courseFor(p)[p.got%8]:music?melody[p.index]:nearest(p,unopened(p));
   p.think=rand(.13,.25);
   if(music){c.x=dest?clamp((dest.x-p.x)/55,-1,1):0;c.y=0}
   else [c.x,c.y]=dxy(p,dest)<32?[0,0]:towards(p,dest);
  }
  const x=c.x,y=music?0:c.y,mag=Math.max(1,Math.hypot(x,y));
  const speed=music?(botMode?204+18*p.i:460):(botMode?194+9*p.i:301);
  p.x+=dt*speed*x/mag;p.y+=dt*speed*y/mag;openField(p);if(x)p.face=Math.sign(x);
  if(s.mode===3){
   if(dxy(p,courseFor(p)[p.got%8])<61)reward(p,p.got%8===7);
  }else if(s.mode===4){
   const a=nearest(p,unopened(p));
   if(dxy(p,a)>67){p.bud=-1;p.grow=0;continue}
   if(p.bud!==a.idx){p.bud=a.idx;p.grow=0}
   p.grow+=dt;
   if(p.grow>=.6-1e-8){p.bloom|=1<<a.idx;reward(p,p.got%7===6);if(p.got%7===0)p.bloom=0;p.bud=-1;p.grow=0}
  }else{
   const note=melody[p.index];if(!note)continue;
   if(s.elapsed>note.at+.27)p.index++;
   else if(s.elapsed>=note.at-.23&&Math.abs(p.x-note.x)<82){reward(p,false,note.lane);p.index++}
  }
 }
 if(s.time<=0){const total=tally();end([],`小队合计 ${total} 分　/　目标 ${s.goal} 分`)}
}
function petal(x,y,k,c,open,t){local(x,y,Math.sin(t)*.09,k,()=>{
 glow(0,0,62,c+'60');
 for(let j=0;j<6;j++)local(0,0,j*pi/3,1,()=>{oval(0,open?-18:-8,open?13:9,open?23:15,grad(0,-41,0,0,'#fffcee',c,'#8f579a'),c,1.4)});
 disk(0,0,open?14:9,amber,'#fff5cf',2);glint(-3,-4,5,'#fff');
})}
function noteArt(x,y,c,k=1){local(x,y,.1,k,()=>{
 glow(0,0,53,c+'85');disk(0,0,25,'#101c3b',c,2);oval(-5,8,9,6,c,null,1,-.41);path('M2 6V-14L12 -10',null,c,4.4);
})}
function portal(x,y,k,t){local(x,y,t*.4,k,()=>{
 glow(0,0,91,'#ffbe6855');disk(0,0,57,'#ffc44914',amber,3);disk(0,0,49,null,'#fff5c488',1.5);
 for(let i=0;i<4;i++)glint(57*Math.sin(i*pi/2),57*Math.cos(i*pi/2),9,'#fffbd2');star(0,0,22,'star',-t*.4)
})}
function mellowCover(k){
 if(k===3){path('M0 103L155 40 255 78 370 23',null,violet,3);portal(255,78,.81,1);glint(155,40,17,'#fff');rabbit(0,106,74,.46,1,.27,1,true,4)}
 if(k===4){for(let i=0;i<6;i++){const x=27+i*66;petal(x,93-41*(i%2),i===4?1.12:.79,[pink,violet,amber][i%3],true,i)}rabbit(0,171,80,.46,1,.2,1,true,6)}
 if(k===5){for(let j=0;j<4;j++)path(`M0 ${67+12*j} Q90 ${120+12*j} 178 ${62+12*j}T376 ${38+12*j}`,null,cyan+'88',1.6);noteArt(80,68,mint);noteArt(265,46,cyan,1.27);noteArt(328,94,amber,.72);rabbit(0,174,73,.46,1,-.21,1,true,3)}
}
function skyTrail(p,t){
 const pts=courseFor(p),idx=p.got%8,o=pts[idx],next=idx===7?courses[(Math.floor(p.got/8)+1)%courses.length][0]:pts[idx+1];
 for(let i=1;i<8;i++){const a=pts[i-1],b=pts[i];line(a.x,a.y,b.x,b.y,i<idx?violet:'#c49fff3b',i<idx?4:2)}
 for(let i=0;i<8;i++)if(i!==idx){const a=pts[i];disk(a.x,a.y,28,i<idx?'#633b98':'#162845',i<idx?violet:'#b0bcef80',1.8);if(i<idx)glint(a.x,a.y,19,'#fff8ed');else text(i+1,a.x,a.y,21,'#aec0da')}
 g.save();g.setLineDash([9,8]);g.lineDashOffset=-t*17;line(o.x,o.y,next.x,next.y,'#ffdf94c9',3);g.restore();
 portal(o.x,o.y,1,t);const [u,v]=towards(p,o);if(dxy(o,p)>125)local(p.x+68*u,p.y+68*v,Math.atan2(v,u),1,()=>path('M-9 -10L6 0 -9 10',null,amber,5));
}
const flowers=['#ff86be',violet,amber,cyan,'#fa80a3',mint,'#feb3da'];
function gardenScene(p,t){
 for(const a of gardenFor(p)){
  const {x,y,idx}=a,done=p.bloom&(1<<idx),c=flowers[idx];
  oval(x,y+17,77,38,'#5eaca423','#79fad23d',2);oval(x-21,y+14,27,11,'#43bd9b',null,1,.5);oval(x+22,y+13,27,11,'#37a6a1',null,1,-.48);
  if(!done)disk(x,y,66,c+'0e',c+'84',1.5);
  petal(x,y,1.05,c,!!done,t+a.idx);
  if(done)glint(x+36,y-33,8+3*Math.sin(t*3),amber);
  if(p.bud===idx){g.beginPath();g.arc(x,y,64,-pi/2,-pi/2+TAU*p.grow/.6);g.strokeStyle=mint;g.lineWidth=7;g.stroke()}
 }
}
function musicScene(p,t){
 for(let i=0;i<5;i++){
  const x=240+180*i,c=flowers[i],target=melody[p.index]?.lane===i;
  rr(x-83,102,166,458,16,c+(target?'20':'09'),c+(target?'85':'22'));disk(x,500,44,c+'0c',c+'85',2);text(['低','♪','♬','♪','高'][i],x,137,19,c);
  if(target)glow(x,500,129,c+'61');
 }
 line(150,500,1050,500,'#e9fffe81',2);
 for(const a of melody){const y=500+(s.elapsed-a.at)*163;if(a.i<p.index||y<105||y>558)continue;
  const c=flowers[a.lane];line(a.x,y-64,a.x,y,c+'54',9);noteArt(a.x,y,c,1.13);
 }
 for(let i=0;i<12;i++){const h=20+Math.sin(i*2.1+t*3)*14;for(const x of [70,1130])line(x-h,170+i*29,x+h,170+i*29,cyan+'56',4)}
}
let heardPrize='';
function drawMellow(t){
 const p=lead(),mine=me===p.i&&!isBot(p),m=softRule(),c=accents[s.mode];
 g.save();g.beginPath();g.rect(0,83,W,502);g.clip();
 for(let i=0;i<32;i++)glint((i*243+t*7)%1200,100+i*83%450,3+Math.sin(t+i)*2,c+'a6');
 if(s.mode===3)skyTrail(p,t);else if(s.mode===4)gardenScene(p,t);else musicScene(p,t);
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
  text(`${a.i+1}P · `+(isBot(a)?'AI':mine&&p===a?'你':looks[a.skin][0]),x+58,30,17,col,'left');text(m.unit+' × '+a.got,x+58,54,15,'#b5c4da','left');text(a.score,x+208,42,25,'#fff','right');
 }
 const sum=tally(),r=medal(sum,s.goal),goal=s.goal*[1,1.5,2,2][r];
 text(mine?m.hint:'观战中 · 跟随 1P',23,622,19,'#e0e9ff','left');
 text(`小队 ${sum} / ${goal}`,618,610,17,c);meter(461,631,315,8,sum/goal,c);
 for(let i=0;i<3;i++)glint(810+i*22,622,11,i<r?amber:'#475676');
 text(`个人最佳  ${bestFor(s.mode)} 分`,1172,622,18,amber,'right');roundOverlay();
}
