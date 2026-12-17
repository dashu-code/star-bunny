function tug(dt){
 const on=s.p.filter(p=>dxy(p,s.cart)<126&&!p.stun);let a=0,b=0;
 for(const p of on){if(blue(p.i))a++;else b++;p.escort+=dt;p.score=Math.floor(p.escort)}
 s.boost=Math.max(0,s.boost-dt);if(s.boost){if(a&&s.boostSide===1)a++;if(b&&!s.boostSide)b++}
 s.push=a-b;const c=s.cart;c.x=clamp(c.x+dt*s.push*57,104,1096);c.y=334-92*Math.sin((c.x-600)/496*pi);
 if(s.time<=0){s.ot=true;s.overtime+=dt}
 if(s.overtime>=12){
  if(Math.abs(c.x-600)<=2){s.draw=true;end([],'加时结束 · 双方战平');return}
  const blueWin=c.x>600;end(s.p.filter(p=>blue(p.i)===blueWin).map(p=>p.i),(blueWin?'蓝队':'红队')+'加时领先');return;
 }
 if(c.x<=104||c.x>=1096||s.ot&&Math.abs(c.x-600)>2&&s.push*(c.x-600)>=0){
  const win=c.x>600;end(s.p.filter(p=>blue(p.i)===win).map(p=>p.i),(win?'蓝队':'红队')+(s.ot?'领先终场':'成功破门'))
 }
}
const tugRules = {
 stage(){s.overtime=0;s.cart={x:600,y:334};s.push=0;s.time=60;s.boost=0;s.boostSide=-1;s.spawn=5},
 tick(dt){pickup(dt);tug(dt)}
};
