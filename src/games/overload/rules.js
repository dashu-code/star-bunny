function hot(dt){
 const p=pilot(s.hot);s.lock=Math.max(0,s.lock-dt);p.heat+=dt;
 if(s.time>0)return;
 p.burn++;for(const a of s.p)if(a!==p)a.score+=3;
 effect(p,'过载！',pink,175);
 if(s.stage===5){
  const max=Math.max(...s.p.map(a=>a.score)),top=s.p.filter(a=>a.score===max);
  const best=Math.min(...top.map(a=>a.heat)),leaders=top.filter(a=>Math.abs(a.heat-best)<1e-6);
  end(leaders.map(a=>a.i),leaders.map(a=>(a.i+1)+'P').join('、')+(leaders.length>1?' 并列第一':' 夺冠')+' · '+max+' 分'+(top.length>leaders.length?'（持核时间更短）':''));
 }
 else phase('rest',2.8);
}
const overloadRules = {
 stage(n){
  if(s.stage%n===0){for(let j=n-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[s.order[k],s.order[j]]=[s.order[j],s.order[k]]}}
  s.hot=s.order[s.stage%n];s.lock=.65;s.time=11-s.stage*.65;s.spawn=.3;
 },
 tick(dt){pickup(dt);hot(dt)}
};
