function effect(kind,x,y,txt,color){
  let count=kind==='bump'?16:kind==='win'?40:kind==='pick'?7:10;
  for(let j=0;j<count;j++){const a=rand(0,TAU),v=rand(45,kind==='win'?410:235);particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),life:rand(.27,.61),size:rand(2,6),color})}
  if(txt)particles.push({x,y:y-34,txt,life:.84,vx:0,vy:-44,color});
  if(kind==='bump'){flash=.17;tone(300,.18,.07,80)}else if(kind==='rush')tone(145,.15,.035,635);else if(kind==='win')tone(524,.46,.08,1048);else if(kind==='shield')tone(910,.22,.03,480);else tone(txt==='+10'?710:920,.1,.027,1230);
}
function event(kind,p,txt,color){const fx=[++seq,kind,Math.round(p.x),Math.round(p.y),txt,color];s.fx.push(fx);if(s.fx.length>7)s.fx.shift();effect(...fx.slice(1))}
function label(text,sec=1.35){s.label=text;s.ttl=sec}
function add(type,x,y,vx=0,vy=0){s.items.push({type,x,y,vx,vy,age:0,id:++seq})}
function startRound(){
  s.p=s.p.map((old,i)=>Object.assign(makePlayer(i),{hits:old.hits,picks:old.picks,total:old.total}));s.items=[];s.fx=[];s.t=45;s.ot=false;s.count=3;s.next='fight';s.star=.95;s.rock=2.7;s.bonus=6;s.carrot=8;s.ttl=0;aiTick=0;
  roundSetup();if(s.rule){mode('count');return}for(let x of [358,492])for(let y of [221,475]){add('star',x,y);add('star',W-x,y)}add('big',600,348);mode('count')
}
function place(type){let x,y;for(let k=0;k<30;k++){x=rand(70,1130);y=rand(144,548);if(s.p.every(p=>dxy({x,y},p)>123)&&s.items.every(o=>dxy({x,y},o)>74))break}add(type,x,y)}
function rock(){const left=Math.random()<.5,v=rand(182,244)+Math.min(s.round,3)*18+(s.t<=10?75:0);add('rock',left?-35:1235,rand(125,560),left?v:-v,rand(-85,85))}
function bot(dt){
  aiTick-=dt;const c=controls[1],a=s.p[1],b=s.p[0],d=dxy(a,b);if(aiTick>0)return;const level=challenge[difficulty];aiTick=rand(.1,.19)*level.think;
  if((b.burst>0&&d<200||s.items.some(o=>o.type==='rock'&&dxy(a,o)<81))&&Math.random()<level.defense)c.block=true;
  const worth=o=>dxy(a,o)/(o.type==='big'?1.95:o.type==='carrot'?1.3:1);
  let target=s.items.filter(o=>o.type!=='rock').sort((m,n)=>worth(m)-worth(n))[0]||b;
  if(!s.ot&&d<242&&!b.guard&&a.cd<=0&&b.score>0&&Math.random()<level.attack){target=b;c.dash=true}
  else if((s.ot||target.type==='big'&&dxy(a,target)>155)&&Math.random()<level.rush)c.dash=true;
  const dx=target.x-a.x,dy=target.y-a.y,len=Math.max(1,Math.hypot(dx,dy));c.x=.86*dx/len;c.y=.86*dy/len;
}
function move(p,b,c,i,dt){
  for(const k of ['burst','guard','cd','sd','stun','immune','ct','mag'])p[k]=Math.max(0,p[k]-dt);if(!p.ct)p.chain=0;
  p.shoot=false;const len=Math.hypot(c.x,c.y),speed=(withBall(i)? .88:1)*(i===1&&!online?challenge[difficulty].duelSpeed:302)*(s.rule===2&&!s.ot&&s.field.holder===i ? .78 : s.rule===7&&!s.ot&&s.field.king===i ? .87 : 1)*(p.wind?1.45:1)*(p.slow? .5:1)/Math.max(len,1);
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
function finish(i){for(const p of s.p)p.total+=p.score;s.wins[i]++;s.winner=i;s.rest=3.2;event('win',s.p[i],'','#ffe486');mode(s.wins[i]>=s.need?'result':'break')}
function update(dt){
  if(s.mode==='count'){s.count-=dt;if(s.count<=0){const next=s.next;mode(next);if(next==='fight'&&s.t>=45)label(circuits[s.rule].goal,1.4)}return}
  if(s.mode==='break'){s.rest-=dt;if(s.rest<=0){s.round++;startRound()}return}
  if(s.mode!=='fight')return;
  s.ttl=Math.max(0,s.ttl-dt);if(isRing()){ringTick(dt);return}
  if(!s.ot){
    s.t=Math.max(0,s.t-dt);if(s.t<=10&&s.t+dt>10)label('最后 10 秒 · 目标双倍！',1.6);
    if(!s.t){const [a,b]=s.p;if(a.score!==b.score){finish(+(a.score<b.score));return}
      s.ot=true;s.items=[];s.p.forEach((p,i)=>Object.assign(p,makePlayer(i),{score:p.score,hits:p.hits,picks:p.picks,total:p.total}));add('gold',600,348);label('平分！先抢到金星者胜',1.6);s.count=2;mode('count');return}
    if(!s.rule&&(s.star-=dt)<=0){s.star=s.t>10?.68:.48;if(s.items.filter(o=>o.type==='star').length<15)place('star')}
    if(s.rule!==6&&(s.rock-=dt)<=0){s.rock=rand(2.4,3.3)-.32*Math.min(3,s.round)-(s.t<=10?.4:0);rock()}
    if(!s.rule&&(s.carrot-=dt)<=0){s.carrot=12;place('carrot')}
    if(!s.rule&&(s.bonus-=dt)<=0){s.bonus=7;place('big')}
  }
  if(s.rule===6&&!s.ot&&s.field.serve>0){for(const c of controls)c.power=c.dash=c.block=false;ballTick(dt,s.field);return}
  const tryPower=!online&&!s.ot&&aiTick<=dt;
  if(!online){if(s.rule&&!s.ot)arenaBot(dt);else bot(dt)}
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
    }else if(o.type==='carrot'){p.mag=4;event('pick',p,'磁力 4s','#a6ffb8')}
    else if(o.type==='gold'){p.score+=1;p.picks++;finish(i);return}
    else{p.chain++;extraCombo(p,i);p.ct=2.25;p.picks++;const gain=((o.type==='big'?30:10)+Math.min(10,(p.chain-1)*2))*(s.t<=10?2:1);p.score+=gain;event('pick',o,'+'+gain,o.type==='big'?'#baffe1':'#ffdf78')}
  }
}
