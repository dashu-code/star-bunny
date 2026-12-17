function crownTick(dt,r){
 function crown(i){r.king=i;r.lock=1.25;r.held=r.ticks=0;event('pick',s.p[i],'夺冠！','#ffda54')}
 if(r.king<0){
  const [a,b]=s.p.map(p=>p.stun?Infinity:dxy(p,centerPoint));
  if(Math.min(a,b)<48)crown(a===b?+(Math.random()<.5):+(a>b));return;
 }
 r.lock=Math.max(0,r.lock-dt);const i=r.king,king=s.p[i],other=s.p[1-i];
 if(!r.lock&&!king.guard&&!king.gold&&!other.stun&&dxy(king,other)<=62){crown(1-i);return}
 r.held+=dt;if(r.held+1e-6>=(r.ticks+1)*.5){r.ticks++;scoreObjective(i,r.ticks%8?5:30,'守冠')}
}
const crownRules = {
 setup(r){Object.assign(r,{king:-1,lock:0,held:0,ticks:0});},
 tick:crownTick
};
