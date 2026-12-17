const gardens=[
 [[194,215],[505,175],[883,199],[1026,410],[697,480],[320,463],[605,328]],
 [[167,350],[382,184],[675,234],[978,151],[947,428],[505,488],[396,337]],
 [[240,476],[418,304],[184,174],[627,159],[687,420],[1007,478],[956,259]]
].map(path=>path.map(([x,y],idx)=>({x,y,idx})));
const gardenFor=p=>gardens[Math.floor(p.got/7)%gardens.length];
const unopened=p=>gardenFor(p).filter(f=>!(p.bloom&(1<<f.idx)));
function petal(x,y,k,c,open,t){local(x,y,Math.sin(t)*.09,k,()=>{
 glow(0,0,62,c+'60');
 for(let j=0;j<6;j++)local(0,0,j*pi/3,1,()=>{oval(0,open?-18:-8,open?13:9,open?23:15,grad(0,-41,0,0,'#fffcee',c,'#8f579a'),c,1.4)});
 disk(0,0,open?14:9,amber,'#fff5cf',2);glint(-3,-4,5,'#fff');
})}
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
const gardenRules = {
 stage:startMellow, tick:mellowTick, draw:gardenScene,
 target:p=>nearest(p,unopened(p)),
 collect(p,dt){
   const a=nearest(p,unopened(p));
   if(dxy(p,a)>67){p.bud=-1;p.grow=0;return}
   if(p.bud!==a.idx){p.bud=a.idx;p.grow=0}
   p.grow+=dt;
   if(p.grow>=.6-1e-8){p.bloom|=1<<a.idx;reward(p,p.got%7===6);if(p.got%7===0)p.bloom=0;p.bud=-1;p.grow=0}
 }
};
