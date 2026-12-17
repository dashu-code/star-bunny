// The AI only sees the same positions, motion and active effects as the player.
function bot(dt){
 aiTick-=dt;if(aiTick>0)return;
 const cfg=settings[difficulty],c=controls[1],a=s.p[1],b=s.p[0],d=dxy(a,b);
 aiTick=cfg.think*rand(.81,1.25);
 const ready=!a.guard&&!a.cd&&!a.burst&&!a.stun;
 const threatened=b.burst&&d<234&&(a.x-b.x)*b.dx+(a.y-b.y)*b.dy>0;
 const danger=s.items.find(o=>o.type==='rock'&&Math.hypot(o.x-a.x+(o.vx-a.vx)*.16,o.y-a.y+(o.vy-a.vy)*.16)<69);
 if(!a.sd&&!a.burst&&(threatened||danger)&&Math.random()<cfg.shield)c.block=true;
 const targets=s.items.filter(o=>o.type!=='rock');
 let cost=Infinity,target=null;
 for(const o of targets){
  const dist=dxy(a,o),rival=dxy(b,o);
  let weight=o.type==='big'?[1.45,2,2.55][difficulty]:o.type==='carrot'?(a.mag ? .7 : 1.55):1;
  if(difficulty>0&&rival<dist*.72&&rival<155)weight*=.53;
  if(difficulty===2){
   const nearby=targets.filter(u=>o!==u&&dxy(o,u)<170).length;
   weight*=1+.125*nearby;
   if(ready&&dist>173&&dist<265)weight*=1.3;
  }
  const rank=dist/weight*rand(.95,1.05);
  if(rank<cost){cost=rank;target=o}
 }
 let dest=target||{x:600,y:340};
 if(!c.block&&ready){
  if(!s.ot&&b.score>0&&!b.guard&&!b.immune&&!b.burst&&d<244&&Math.random()<cfg.attack){
   const t=cfg.lead*Math.max(0,d-48)/1180;
   dest={x:clamp(b.x+b.vx*t,38,1162),y:clamp(b.y+b.vy*t,123,559)};c.dash=true;
  }else if(target){
   const L=dxy(a,target),isPrize=['big','gold'].includes(target.type);
   if(L>201&&(s.ot||isPrize&&Math.random()<[0,.27,.64][difficulty]||difficulty===2&&L<283&&Math.random()<.32))c.dash=true;
  }
 }
 if(difficulty===2&&danger&&a.sd&&!a.guard&&!c.dash&&!s.ot){
  dest={x:a.x,y:danger.y<a.y&&a.y<500||a.y<174?559:123};
 }
 const dx=dest.x-a.x,dy=dest.y-a.y,len=Math.max(18,Math.hypot(dx,dy));
 c.x=dx/len;c.y=dy/len;
}
function move(p,b,c,i,dt){
  for(const k of ['burst','guard','cd','sd','stun','immune','ct','mag'])p[k]=Math.max(0,p[k]-dt);if(!p.ct)p.chain=0;
  p.shoot=false;const len=Math.hypot(c.x,c.y),speed=(withBall(i)? .88:1)*(i===1?settings[difficulty].speed:302)*(s.rule===2&&!s.ot&&s.field.holder===i ? .78 : s.rule===7&&!s.ot&&s.field.king===i ? .87 : 1)*(p.wind?1.45:1)*(p.slow? .5:1)/Math.max(len,1);
  if(!p.stun&&!p.burst){
    if(c.block&&!p.sd){p.slow=0;p.guard=1;p.sd=kit(i)[2];event('shield',p,'',team[i])}
    if(c.dash&&withBall(i)){p.shoot=true}
    else if(c.dash&&!p.cd&&!p.guard){
      const target=s.rule===6&&!s.ot&&!withBall(1-i)?s.field.ball:b;let v=len>.15?[c.x,c.y]:[target.x-p.x,target.y-p.y],l=Math.hypot(...v)||1;
      p.dx=v[0]/l;p.dy=v[1]/l;p.burst=.196;p.cd=kit(i)[1];event('rush',p,'',team[i]);
    }
    p.vx=c.x*speed;p.vy=c.y*speed;
  }
  if(p.burst){p.vx=p.dx*1180;p.vy=p.dy*1180}if(p.stun){p.vx*=Math.exp(-dt*6);p.vy*=Math.exp(-dt*6)}
  c.dash=c.block=false;if(Math.abs(p.vx)>5)p.face=Math.sign(p.vx);
  p.x=clamp(p.x+p.vx*dt,38,1162);p.y=clamp(p.y+p.vy*dt,123,559);
}
function knock(p,x,y,v){if(p.gold)return;p.vx=x*v;p.vy=y*v;p.burst=0;p.stun=.24;p.immune=.72;p.chain=p.ct=0}
function clash(){const [a,b]=s.p,dist=dxy(a,b);if(dist>57)return;const ux=dist?(a.x-b.x)/dist:1,uy=dist?(a.y-b.y)/dist:0;
  if(a.burst&&b.burst){knock(a,ux,uy,830);knock(b,-ux,-uy,830);event('bump',a,'对撞！','#fff2b5');return}
  if(a.burst||b.burst){const i=a.burst?0:1,h=s.p[i],v=s.p[1-i],dx=i?ux:-ux,dy=i?uy:-uy;
    if(v.guard){const perfect=v.guard>=.75;knock(h,-dx,-dy,1030);if(perfect){v.cd=0;v.guard=0;h.immune=.16}event('bump',h,perfect?'完美反击 · 冲刺就绪':'反弹！',team[1-i]);return}
    if(!v.immune&&!v.gold){const steal=s.rule===2&&!s.ot&&s.field.holder===1-i;if(steal)takeCore(i,true);let amount=s.ot||s.rule?0:Math.min(15,v.score);h.score+=amount;h.hits++;v.score-=amount;h.burst=0;knock(v,dx,dy,1010);event('bump',v,steal?'':amount?'抢走 '+amount+' 分':'撞飞！',team[i]);return}
  }
  for(let i=0;i<2;i++){const p=s.p[i],k=(i?-1:1)*(57-dist)/2;p.x=clamp(p.x+ux*k,38,1162);p.y=clamp(p.y+uy*k,123,559)}
}
function finish(i){s.history.push(s.p.map(p=>p.score));for(const p of s.p)p.total+=p.score;s.wins[i]++;s.winner=i;s.rest=3.2;event('win',s.p[i],'','#ffe486');mode(s.wins[i]>=s.need?'result':'break')}
function update(dt){
  if(s.mode==='count'){s.count-=dt;if(s.count<=0){const next=s.next;mode(next);if(next==='fight'&&s.t>=45)label(circuits[s.rule].goal,1.4)}return}
  if(s.mode==='break'){s.rest-=dt;if(s.rest<=0){s.round++;startRound()}return}
  if(s.mode!=='fight')return;
  s.ttl=Math.max(0,s.ttl-dt);if(isRing()){ringTick(dt);return}
  if(!s.ot){
    s.t=Math.max(0,s.t-dt);if(s.t<=10&&s.t+dt>10)label('最后 10 秒 · 目标双倍！',1.6);
    if(!s.t){const [a,b]=s.p;if(a.score!==b.score){finish(+(a.score<b.score));return}
      s.ot=true;s.items=[];s.p.forEach((p,i)=>Object.assign(p,makePlayer(i),{score:p.score,hits:p.hits,picks:p.picks,total:p.total}));add('gold',600,348);label('平分！先抢到金核者胜',1.6);s.count=2;mode('count');return}
    if(!s.rule&&(s.star-=dt)<=0){s.star=s.t>10?.68:.48;if(s.items.filter(o=>o.type==='star').length<15)place('star')}
    if(s.rule!==6&&(s.rock-=dt)<=0){s.rock=rand(2.4,3.3)-.32*Math.min(3,s.round)-(s.t<=10?.4:0);rock()}
    if(!s.rule&&(s.magnet-=dt)<=0){s.magnet=12;place('magnet')}
    if(!s.rule&&(s.bonus-=dt)<=0){s.bonus=7;place('big')}
  }
  if(s.rule===6&&!s.ot&&s.field.serve>0){for(const c of controls)c.power=c.dash=c.block=false;ballTick(dt,s.field);return}
  const tryPower=!online&&!s.ot&&aiTick<=dt;
  if(s.rule&&!s.ot)arenaBot(dt);else bot(dt);
  if(tryPower)botPower();tickPowers(dt);
  for(let i=0;i<2;i++)move(s.p[i],s.p[1-i],controls[i],i,dt);
  clash();if(s.rule&&!s.ot)objectiveTick(dt);
  for(let j=s.items.length-1;j>=0;j--){const o=s.items[j];o.age+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
    if(o.type==='rock'&&(o.y<122&&o.vy<0||o.y>558&&o.vy>0))o.vy=-o.vy;
    if(o.x< -55||o.x>1255||o.type!=='gold'&&o.age>(o.type==='star'?11:9)){s.items.splice(j,1);continue}
    const d0=dxy(o,s.p[0]),d1=dxy(o,s.p[1]),i=d0===d1?+(Math.random()<.5):+(d1<d0),p=s.p[i],dist=Math.min(d0,d1);
    if(dist>(o.type==='rock'?44:o.type==='star'?37:44)){
      if(['big','star'].includes(o.type))for(const a of s.p)if(a.mag&&dxy(a,o)<159){o.x+=(a.x-o.x)*dt*6;o.y+=(a.y-o.y)*dt*6}continue;
    }
    s.items.splice(j,1);
    if(o.type==='rock'){
      if(p.guard||p.burst||p.immune||p.gold)event('shield',o,'抵挡',team[i]);else{let cost=s.rule?0:Math.min(10,p.score);p.score-=cost;knock(p,Math.sign(o.vx),0,550);event('bump',p,cost?'−'+cost:'撞晕','#ffa1a1')}
    }else if(o.type==='magnet'){p.mag=4;event('pick',p,'磁力 4s','#ddadff')}
    else if(o.type==='gold'){p.score+=1;p.picks++;finish(i);return}
    else{p.chain++;if(i===0)s.peak=Math.max(s.peak,p.chain);extraCombo(p,i);p.ct=2.25;p.picks++;const gain=((o.type==='big'?30:10)+Math.min(10,(p.chain-1)*2))*(s.t<=10?2:1);p.score+=gain;event('pick',o,'+'+gain,o.type==='big'?'#baffe1':'#ffdf78')}
  }
}

const pi=Math.PI;
function path(d,fill,stroke,lw=1){const z=typeof d==='string'?new Path2D(d):d;if(fill){g.fillStyle=fill;g.fill(z)}if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke(z)}}
function oval(x,y,rx,ry,col,line,lw=1,angle=0){const z=new Path2D();z.ellipse(x,y,rx,ry,angle,0,TAU);path(z,col,line,lw)}
function disk(x,y,r,c,b,l){oval(x,y,r,r,c,b,l)}
function rr(x,y,w,h,r,c,b,l){const z=new Path2D();z.roundRect(x,y,w,h,r);path(z,c,b,l)}
function grad(x,y,X,Y,...colors){const q=g.createLinearGradient(x,y,X,Y);colors.forEach((a,i)=>q.addColorStop(i/(colors.length-1),a));return q}
function glow(x,y,r,col){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,q)}
function local(x,y,angle,scale,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);fn();g.restore()}
function text(str,x,y,size,col='#fff',align='center',wt=800){g.textAlign=align;g.textBaseline='middle';g.font=wt+' '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';g.fillStyle=col;g.fillText(str,x,y)}
function glint(x,y,r,c){local(x,y,0,r,()=>path('M0 -1 Q.1 -.1 .76 0 Q.1 .1 0 1 Q-.1 .1 -.76 0 Q-.1 -.1 0 -1Z',c))}
