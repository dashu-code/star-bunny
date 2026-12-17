const seeds=[[121,180],[1076,492],[138,483],[1060,183],[377,150],[817,502],[374,502],[828,154]];
function route(t){return {x:125+950*t,y:334-112*Math.sin(t*TAU)}}
function complete(){if(s.stage===2)end(s.p.map(p=>p.i),'方舟脱离封锁，三关全部通过！');else phase('rest',4)}
function bossHit(p,amount){
 if(s.boss.hp<=0)return;
 const n=Math.min(amount,s.boss.hp);p.dmg+=n;p.score+=n;s.boss.hp-=n;s.boss.hit=.12;
}
function damage(p){if(p.down||safe(p)||p.burst||p.inv)return;p.inv=1.25;p.hp--;effect(p,'−1',pink,46);if(!p.hp&&s.spares){s.spares--;p.hp=4;p.inv=3;effect(p,'备用舱启动',mint,104)}else if(!p.hp){p.down=7;p.revive=0;effect(p,'待救援',amber,72)}}
function danger(dt){
 const alive=s.p.filter(p=>!p.down);
 if((s.spawn-=dt)<=0&&alive.length){
  s.spawn=teamRules().alarm-.11*s.stage;
  const targets=alive.slice().sort(()=>Math.random()-.5).slice(0,1+Math.floor(alive.length/2));
  for(const a of targets)s.ground.push({x:a.x,y:a.y,t:teamRules().warning,r:78});
  s.ground.push({x:rand(80,1120),y:rand(130,530),t:1.2,r:74});
 }
 if((s.wave-=dt)<=0){
  s.wave=teamRules().wave-s.stage*.32;
  if(s.boss){const b=s.boss,fast=b.hp<b.max*.48,n=fast?14:10;if(fast)s.wave*=.8;
   for(let k=0;k<n;k++){const a=k*TAU/n+s.elapsed*.44;s.bolts.push({x:b.x,y:b.y,vx:Math.cos(a)*168,vy:Math.sin(a)*168})}
  }else{const x=Math.random()>.5?0:1200;
   for(let j=0;j<(s.stage?5:3);j++)s.bolts.push({x,y:rand(110,553),vx:x?-275:275,vy:0})
  }
 }
 s.ground=s.ground.filter(o=>{if((o.t-=dt)>0)return true;for(const p of alive)if(dxy(p,o)<o.r)damage(p);effect(o,'',pink,o.r);return false});
 s.bolts=s.bolts.filter(o=>{o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<0||o.x>1200||o.y<87||o.y>580)return false;for(const p of alive)if(!p.down&&dxy(o,p)<29){damage(p);return false}return true});
}
function missionTick(dt){
 danger(dt);
 if(s.p.every(p=>p.down)){end([],'全队倒下 · 下次记得互相救援');return}
 for(const p of s.p){
  if(p.down){const ally=nearest(p,s.p.filter(q=>!q.down)),near=ally&&dxy(p,ally)<86;
   p.revive=near?p.revive+dt:0;p.down-=dt;
   const rescued=near&&p.revive>=1.2-1e-8;if(rescued||p.down<=0){p.down=0;p.hp=rescued?4:2;p.inv=2;if(rescued){ally.rescues++;ally.score+=12}effect(p,rescued?'救起 +12':'重返',mint,93)}continue;
  }
  if(s.stage===0){
   if(!p.carry){const k=s.drops.findIndex(a=>dxy(p,a)<47);if(k>=0){s.drops.splice(k,1);p.carry=true;effect(p,'送回中央',amber)}}
   if(p.carry&&dxy(p,hub)<86){p.carry=false;p.deliver++;p.score+=15;s.done++;effect(p,'交付 +15',mint,102);if(s.done>=s.goal){complete();return}}
  }
  if(s.boss&&!p.shot&&dxy(p,s.boss)<337){
   const link=s.p.some(a=>a!==p&&!a.down&&dxy(p,a)<142),amount=link?3:2;
   if(s.boss.hp>0){bossHit(p,amount);p.shot=.55;p.beam=.16}
  }
 }
 if(s.stage===1){
  const group=s.p.filter(a=>!a.down&&dxy(a,s.ark)<126);
  for(const a of group){a.escort+=dt;if(Math.floor(a.escort)!==Math.floor(a.escort-dt))a.score+=2}
  if(group.length)s.progress+=dt*(1+.16*(group.length-1))/21;
  s.ark=route(s.progress);if(s.progress>=1){complete();return}
 }
 if(s.boss){const b=s.boss;b.hit=Math.max(0,(b.hit||0)-dt);b.x=600+292*Math.cos(s.elapsed*.52);b.y=334+124*Math.sin(s.elapsed*.95);if(b.hp<=0){b.hp=0;complete();return}}
 if(s.time<=0)end([],'任务超时 · '+mission[s.stage]+'未完成');
}
const arkRules = {
 stage(n){
  s.time=[35,38,47][s.stage]+teamRules().arkTime;s.done=0;s.goal=2+n;
  if(!s.stage){s.ark={...hub};s.drops=seeds.map(([x,y])=>({x,y}))}
  if(s.stage===1){s.progress=0;s.ark=route(0)}
  if(s.stage===2){const max=Math.round((n===1?68:27+58*n)*teamRules().arkBoss);s.boss={x:825,y:334,hp:max,max}}
 },
 tick:missionTick
};
