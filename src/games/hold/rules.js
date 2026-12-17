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
const gunPosts=[[380,345],[605,182],[820,345]];
const holdRules = {
 start:embark,tick:voyageTick,
 prepare(f,v,ch,n){
  s.spares=n===1?1:0;
  f.base=f.maxBase=15+ch*2+(f.boost?6:0);
  f.towers=gunPosts.map(([x,y],i)=>({x,y,i,l:v.guns[i],cd:0,hot:false}));
 }
};
