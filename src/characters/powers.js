// Q abilities share the authoritative 120 Hz simulation, not real-time timeouts.
const powers=[
 ['星风疾行',11,'加速', '移动速度提高 45%，持续 2.2 秒。可以转向，适合连续抢点。','M3 7h11a2 2 0 1 0-2-2M2 12h17a2 2 0 1 0-2-2M5 17h9a2 2 0 1 1-2 2'],
 ['引力旋涡',12,'牵引', '原地留下 2.4 秒旋涡，吸引附近的对手、星核和足球。护盾可抵抗。','M12 12c0-4 6-4 6 0s-3 7-7 7S3 16 3 11s4-9 9-9 10 4 10 10q0 6-5 9'],
 ['烈焰震波',10,'震退', '震退周围的对手，清除附近陨石，也能把足球弹开。护盾可抵抗。','M12 2 7 10l-3-2q-3 13 8 14 10-1 8-15l-4 4Z M12 12l-3 6 3 4 3-4Z'],
 ['冰封脉冲',11,'减速', '使范围内的对手减速 50%，持续 2.4 秒。开盾可抵抗或解除。','M12 2v20M3 7l18 10M3 17 21 7M8 4l4 3 4-3M8 20l4-3 4 3M3 11l4-2-1-4M21 13l-4 2 1 4M3 13l4 2-1 4M21 11l-4-2 1-4'],
 ['折跃闪现',9,'位移', '沿移动方向瞬移一段距离，可穿过对手。不按方向键时朝对手闪现。','M13 2 4 14h7l-1 8 10-13h-8Z'],
 ['回溯信标',12,'回撤', '原地设置信标，4 秒内再按 Q 返回。只回到原位，不回滚比分或冷却。','M4 4v7h7M4 11a8 8 0 1 1 1 6M12 7v6l4 2'],
 ['生命复苏',14,'解控', '眩晕中也能用。立即解除眩晕和减速，刷新冲刺与护盾的冷却。','M20 4Q3 3 4 15q1 7 10 4 7-2 6-15ZM2 22 15 9M8 16h6M11 13V9'],
 ['不灭金身',14,'霸体', '2.4 秒内免疫击退、减速、陨石和夺冠，仍可移动及冲刺。','M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM12 7l-4 5 4 5 4-5Z']
];
function powerState(){return {qd:0,wind:0,slow:0,gold:0,zone:null,pulse:null}}
const powerOf=i=>powers[look(i)];
const safeFromPower=p=>p.gold||p.guard||(!p.sd&&!p.burst&&!p.stun&&controls[s.p.indexOf(p)].block);
function botPower(){
 const p=s.p[1],b=s.p[0],k=look(1),c=controls[1],d=dxy(p,b),lv=difficulty;
 if(p.qd&&!(k===5&&p.zone)||s.t>44.3||p.stun&&k!==6||p.burst||Math.random()>[.25,.59,.93][lv])return;
 const ball=s.rule===6?s.field.ball:null,threat=b.burst||s.items.some(o=>o.type==='rock'&&dxy(o,p)<90);
 const moving=Math.hypot(c.x,c.y)>.45;
 if(k===0)c.power=moving;
 if(k===1)c.power=d<185||ball&&dxy(ball,p)<150&&ball.x>750;
 if(k===2)c.power=d<190&&!safeFromPower(b)||ball&&ball.x<p.x&&dxy(ball,p)<212;
 if(k===3)c.power=d<270&&!safeFromPower(b)&&!b.slow;
 if(k===4)c.power=moving&&!c.dash&&p.x+c.x*166>40&&p.x+c.x*166<1160&&p.y+c.y*166>122&&p.y+c.y*166<558&&(!ball||p.x<ball.x);
 if(k===5){
  if(p.zone){const z=p.zone,escape=s.rule===7&&s.field.king===1,deliver=s.rule===2&&s.field.holder===1;
   c.power=dxy(z,p)>130&&(deliver?dxy(z,depot(1))<dxy(p,depot(1)):escape?dxy(z,b)>d+100:threat||d<120||s.rule===1&&dxy(z,station(s.field.idx))<95);
  }else c.power=moving&&(d<370||s.rule===2&&p.x>865||s.rule===1&&dxy(p,station(s.field.idx))<90);
 }
 if(k===6)c.power=p.stun>0||p.slow>0||p.cd>1&&p.sd>1||p.cd>1.5&&d<215;
 if(k===7)c.power=(!p.guard&&(threat||d<186||s.rule===7&&s.field.king===1));
}
function pull(o,z,speed,dt){const d=dxy(o,z);if(d<1||d>=z.r)return;const t=Math.min(1,dt*speed*(1-.55*d/z.r)/d);o.x+=(z.x-o.x)*t;o.y+=(z.y-o.y)*t}
function tickPowers(dt){
 const blasts=[];
 for(let i=0;i<2;i++){
  const p=s.p[i],b=s.p[1-i],c=controls[i],k=look(i),[name,cd]=powers[k];
  const cast=c.power;c.power=false;
  for(const key of ['wind','slow','gold','qd'])p[key]=Math.max(0,p[key]-dt);
  for(const key of ['zone','pulse'])if(p[key]&&(p[key].left-=dt)<=0)p[key]=null;
  const back=k===5&&p.zone;
  if(!cast||s.ot||p.qd&&!back||p.stun&&k!==6)continue;
  const {x,y}=p;if(!back)p.qd=cd;
  if(k===0)p.wind=2.2;
  if(k===1)p.zone={x,y,r:219,left:2.4};
  if(k===2||k===3)blasts.push({i,k,x,y,r:k===2?226:285});
  if(k===4||back){
   const walk=Math.hypot(c.x,c.y)>.1,u=walk?c.x:b.x-x,v=walk?c.y:b.y-y,len=Math.hypot(u,v)||1;
   p.x=back?p.zone.x:clamp(x+u/len*166,38,1162);p.y=back?p.zone.y:clamp(y+v/len*166,123,559);
   p.zone=null;p.burst=p.vx=p.vy=0;
  }else if(k===5)p.zone={x,y,left:4,r:39};
  if(k===6){if(p.stun)p.vx=p.vy=0;p.slow=p.stun=p.cd=p.sd=0}
  if(k===7){p.gold=2.4;p.slow=0}
  p.pulse={x,y,tx:p.x,ty:p.y,left:.48,r:k===2?226:k===3?285:84};
  event('rush',p,back?'回溯！':name,looks[k][1]);
 }
 // Resolve area effects only after both players have cast, including same-frame escapes.
 const ball=s.rule===6&&!s.ot?s.field.ball:null;
 for(const z of blasts){
  const b=s.p[1-z.i],d=dxy(z,b);
  if(d<=z.r&&!safeFromPower(b)){
   if(z.k===2&&!b.immune)knock(b,(b.x-z.x)/(d||1),(b.y-z.y)/(d||1),1160);
   if(z.k===3){b.slow=2.4;event('pick',b,'迟缓','#94d8ff')}
  }
  if(z.k===2){
   s.items=s.items.filter(o=>o.type!=='rock'||dxy(z,o)>z.r);
   if(ball&&s.field.owner<0&&dxy(z,ball)<=z.r){const a=Math.atan2(ball.y-z.y,ball.x-z.x);ball.vx=870*Math.cos(a);ball.vy=870*Math.sin(a)}
  }
 }
 for(let i=0;i<2;i++){
  const z=s.p[i].zone,b=s.p[1-i];if(!z||look(i)!==1)continue;
  if(!safeFromPower(b)&&!b.burst)pull(b,z,215,dt);
  for(const o of s.items)if(o.type==='star'||o.type==='big')pull(o,z,250,dt);
  if(ball)pull(ball,z,315,dt);
 }
}
function drawPowers(t){
 g.save();g.beginPath();g.rect(0,84,W,508);g.clip();
 for(let i=0;i<2;i++){
  const p=s.p[i],k=look(i),c=looks[k][1],z=p.zone,u=p.pulse;
  if(z){
   const token=k===5;
   disk(z.x,z.y,z.r,c+'10',c+'a0',2);glow(z.x,z.y,z.r,c+'33');
   if(token){lineTo(z,p,c+'85',true);local(z.x,z.y,0,1.35,()=>{g.translate(-12,-12);path(powers[k][4],null,c,2)});plate(z.x,z.y+46,'回溯 '+z.left.toFixed(1),c)}
   for(let j=0;j<4;j++)local(z.x,z.y,t*2+j*TAU/4,z.r/210,()=>{path('M0 -203Q156 -192 151 -64Q150 0 50 37',null,c+'90',3);glint(0,-203,8,'#fff')});
  }
  if(u){g.save();const a=u.left/.48,r=u.r*(1-a*a);g.globalAlpha=a;
   if(k===4||k===5){const L=dxy(u,{x:u.tx,y:u.ty});local(u.x,u.y,Math.atan2(u.ty-u.y,u.tx-u.x),1,()=>{path(`M0 0L${L*.31} -12L${L*.54} 9L${L} 0`,null,c,13);path(`M0 0L${L*.31} -12L${L*.54} 9L${L} 0`,null,'#fff',3)})}
   disk(u.x,u.y,r,c+'26',c,6);disk(u.x,u.y,r*.91,null,'#fff',2);
   if(k===2||k===3)for(let n=0;n<18;n++)local(u.x,u.y,n*TAU/18,1,()=>{g.translate(r,0);path(k===2?'M-31 -7L16 0L-27 7L-13 0Z':'M-23 0L0 -9L21 0L0 9Z',c,'#fff',1.4)});
   g.restore();
  }
  if(p.slow||p.wind||p.gold){
   const color=p.slow?'#a2e7ff':c;
   if(p.gold){glow(p.x,p.y,82,'#ffb82270');disk(p.x,p.y,49,'#ffdc4b1c',c,2)}
   for(let j=0;j<6;j++)local(p.x,p.y,t*(p.slow?-.9:3)+j*TAU/6,1,()=>{
    g.translate(p.gold?49:39,0);if(p.slow)path('M-6 0L0 -12 6 0 0 12Z','#99d8ff','#efffff',1.2);
    else if(p.gold)glint(0,0,9,'#fff3a8');else path('M0 2Q1 -13 -12 -27L4 -8Z',color);
   });
  }
 }
 g.restore();
}
function powerHUD(i){
 if(i===me){const title=withBall(i)?'射门':'冲刺';if($('rush').textContent!==title)$('rush').textContent=title}
 const p=s.p[i],k=look(i),[name,cd]=powers[k],col=looks[k][1],c=team[i],you=i===me;
 const recall=k===5&&p.zone,on=p.wind||p.gold||p.zone?.left||0,lock=s.ot;
 const row=[[withBall(i)?'射门':'冲刺',withBall(i)?0:p.cd,kit(i)[1],p.burst,'␣'],['护盾',p.sd,kit(i)[2],p.guard,'E'],[recall?'返回信标':name,p.qd,cd,on,'Q']];
 for(let j=0;j<3;j++){
  const [label,left,full,active,key]=row[j],special=j===2,base=special?col:c,st=left>0&&!active,ready=!left,disabled=special&&lock;
  const w=special?182:136,x=[14,158,302][j],a=i?W-x-w:x,muted=disabled||st,ink=muted?'#96a0ba':base;
  const status=disabled?'加时禁用':active?active.toFixed(1)+'s':ready?'就绪':(Math.ceil(left*10)/10).toFixed(1)+'s';
  rr(a,601,w,50,vectorGame?4:11,muted?'#85899c0c':base+(special?'22':'12'),muted?'#85899c3a':base+(special?'ad':'58'),1.25);
  if(you&&(vectorGame||!touchDuel)){rr(a+9,611,24,22,4,ink);if(!j)local(a+21,622,0,1,()=>path('M-7 -3v6H7v-6',null,'#0b1120',2));else text(key,a+21,623,16,'#0b1120')}
  else if(special)local(a+10,611,0,.92,()=>path(powers[k][4],null,ink,2));else{text('◆',a+21,623,18,ink)}
  text(label,a+40,622,16,muted?'#c1c5d3':'#fff','left');text(status,a+w-10,622,disabled?13:15,ink,'right');
  const progress=disabled?0:clamp(1-left/full,0,1);
  rr(a+11,640,w-22,3,1,'#ffffff20');if(progress>0)rr(a+11,640,(w-22)*progress,3,1,base);
 }
 if(p.mag||p.slow)text(p.slow?'减速 '+p.slow.toFixed(1):'磁力 '+p.mag.toFixed(1),i?647:553,646,13,p.slow?'#a8deff':'#d2ffb6');
}
function hitPowerBar(e){
 if(s.mode!=='fight')return false;
 const r=C.getBoundingClientRect(),v=(e.clientX-r.left)*W/r.width,x=me?W-v:v;
 if((e.clientY-r.top)*H/r.height<594||x<10||x>490)return false;
 skill(x<154?'dash':x<298?'block':'power');return true;
}
function powerHelp(){return '<p><b>Q · 角色专属技能</b>　点击底部技能栏也能释放。每小局重置，金星 / 金核加时禁用。护盾可抵抗负面效果。</p>'+powers.map(([name,cd,,tip],i)=>`<p><b>${looks[i][0]} · ${name}（${cd} 秒）</b>　${tip}</p>`).join('')}
function fillPowerInfo(i){
 const [name,cd,tag,tip,glyph]=powerOf(i),color=looks[look(i)][1];
 $('powerInfo').style.setProperty('--paint',color);$('powerGlyph').setAttribute('d',glyph);
 $('powerName').textContent=name+'　/　'+tag;$('powerCD').textContent='冷却 '+cd+' 秒';$('powerTip').textContent=tip;
}
