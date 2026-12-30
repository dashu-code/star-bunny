// Original vector artwork. Keep the static nebula and distant planets off the hot path.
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
function star(x,y,r,type='star',rot=0){local(x,y,rot,r/20,()=>{
  const big=type==='big';glow(0,0,39,big?'#79ffec80':'#ffce5260');const d='M-3 -17 Q0 -23 3 -17 L8 -9 L17 -7 Q23 -6 19 -1 L12 6 L13 16 Q14 21 8 18 L0 14 L-8 18 Q-14 21 -13 16 L-12 6 L-19 -1 Q-23 -6 -17 -7 L-8 -9Z';
  path(d,grad(0,-18,4,18,...(big?['#fcfffd','#8effed','#8c81ff']:['#fff8b6','#ffdb39','#ff951c'])),big?'#eaffff':'#fff5b5',1.8);
  path('M-14 -4 L-5 -6 L0 -15 L-1 -3 Z','#ffffffa1');if(big||type==='gold')glint(1,1,10,'#fff');else{oval(-4,2,1.35,2.6,'#985134');oval(4,2,1.35,2.6,'#985134')}
})}
// 只跟随实际显示区域，保留原画布、模拟坐标、攻防判定和联机数据。
// 菜单装饰按短边等比绘制；擂台放大后的纵坐标以顶部血条下沿为基准。
const backdrops=[];
let stageAspect=1;
if(touchDuel&&typeof ResizeObserver!=='undefined')new ResizeObserver(([{contentRect:{width,height}}])=>{
 if(!width||!height)return;
 stageAspect=width*H/(height*W);
 backdrops[0]=null;
}).observe(C);
function menuArt(x,y,paint){
 const k=Math.min(1,1/stageAspect);
 g.save();g.translate(x,y);g.scale(k,k*stageAspect);paint();g.restore();
}
function scene(menu){
  g.fillStyle=grad(0,0,0,H,...(menu?['#151846','#3d338c','#643991','#151744']:['#11153d','#202052','#252055','#111636']));g.fillRect(0,0,W,H);
  glow(122,335,449,menu?'#225ff5cc':'#285eff38');glow(1110,404,468,menu?'#f03eaaaa':'#e7468b2e');glow(576,56,375,menu?'#9959eaa0':'#653bf338');
  let seed=26;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  if(menu){for(let i=0;i<45;i++){
    const x=rnd()*1300-50,y=330+Math.sin(x/200)*80+rnd()*210;glow(x,y,rnd()*200+40,['#c480ed1b','#8ebefa21','#bc6fff1c'][i%3])}
    for(let j=0;j<2;j++){g.save();if(j){g.translate(W,0);g.scale(-1,1)}
      const col=j?'#ff91c8':'#76dfff';
      for(let i=0;i<30;i++){const x=rnd()*490,y=rnd()*630;path(`M${x} ${y}l-260 ${135+rnd()*25}`,null,grad(x,y,x-247,y+150,col+'5a',col+'00'),rnd()*2+.4)}
      menuArt(j?116:76,j?134:164,()=>local(0,0,-.39,j?.69:1,()=>{
        const radius=j?65:82;glow(0,0,141,col+'32');disk(0,0,radius,grad(-21,-radius,25,radius,...(j?['#fd9ac8','#ba5db2','#562b8f']:['#66c2ff','#6556d4','#24226d'])),col+'80',2);
        g.save();g.beginPath();g.arc(0,0,radius,0,TAU);g.clip();
        for(let i=0;i<7;i++)oval(0,-70+i*16,116,9,null,i%2?'#372a7333':'#f9ccff31',i%3+3);g.restore();
        path('M-80 -10 C-207 19 -57 35 71 18 C156 7 163 -4 77 -11',null,col+'8a',6);path('M-83 -14 C-230 30 -33 44 82 23 C161 9 179 -11 84 -14',null,col+'77',1.5)
      }));g.restore()}
    path('M-10 595 Q600 335 1210 595 L1210 670 H-10Z',grad(0,459,0,661,'#8077f4','#42337f','#1a1c53'),'#b9afff8f',3);
    path('M-10 607 Q600 347 1210 607',null,'#a0a9ff66',2);
    for(let i=0;i<15;i++)oval(600,697,780,64+i*i*.91,null,'#b79afe20',1);
    for(let x=-500;x<1800;x+=110)path(`M600 442 L${x} 700`,null,'#d8e1ff14',1);
    g.fillStyle=grad(0,450,0,660,'#10123c00','#14123dc9');g.fillRect(0,450,W,210);
  }else{
    for(let i=-400;i<1500;i+=75)path(`M${i} 91 l300 500 M${i} 91 l-300 500`,null,'#9995ff10',1);
    for(let r of [103,129,135])disk(600,338,r,null,'#c7c5ff14',2);
    path('M600 98V574',null,'#e4e0ff16',2);
    rr(6,91,1188,494,28,null,grad(0,0,W,0,'#52e0ff94','#7587ec46','#ffa0bf93'),2);
    for(let i=0;i<2;i++){const lx=i?1193:7;glow(lx,340,180,team[i]+'20');for(let y=155;y<=520;y+=46)rr(lx-2,y,4,25,2,team[i]+'8c')}
  }
  for(let i=0;i<(menu?410:187);i++){
    let x=rnd()*W,y=rnd()*H;g.globalAlpha=(menu?.3:.12)+rnd()*(menu?.6:.38);if(i%14===0)glint(x,y,rnd()*5+3,'#fff');else disk(x,y,.45+rnd()*1.45,'#dedbff')
  }g.globalAlpha=1;
}
function backdrop(id){if(!backdrops[id]){g.save();g.setTransform(1,0,0,1,0,0);scene(id===0);const a=document.createElement('canvas');a.width=W;a.height=H;a.getContext('2d').drawImage(C,0,0,W,H,0,0,W,H);backdrops[id]=a;g.restore()}g.drawImage(backdrops[id],0,0)}
// Two little space couriers, with colour-matched suits, parcels, visor and expressive ears.
function rabbit(i,x,y,k,face,tilt,t,mini=false,skin=look(i)){
 const [,a,mid,shade]=looks[skin],light='#f1ffff',ink='#241d59',fur=grad(-35,-63,6,33,'#ffffff','#fffafd',skin===1?'#ffcddd':'#c2d6fc');
 local(x,y,tilt,k,()=>{
  g.scale(face,1);g.lineWidth=4;
  if(!mini){
   for(let m=0;m<3;m++)local(-54,52+m*12,-.28,1,()=>path(`M0 -12 Q-45 -22 ${-132+18*m+Math.sin(t*12+m)*8} 0 Q-58 12 0 12Z`,grad(-140,0,0,0,a+'00',mid+'ab',light)));
   local(-64,29,-.21,1,()=>{rr(-33,-35,57,66,10,'#ae583d',ink,5);rr(-32,-36,56,58,8,grad(0,-36,0,22,'#ffda84','#f38c48'),ink,4);rr(-14,-35,14,57,1,'#fff0ae');rr(-27,-12,22,17,3,'#fff7d3');path('M-24 -8l8 6 8-6',null,'#d07651',2)})
  }
  local(-37,67,.74,1,()=>{oval(0,0,19,27,fur,ink,4);oval(0,13,17,12,mid,ink,3);oval(0,18,14,6,a)});
  local(29,69,-.53,1,()=>{oval(0,0,19,29,fur,ink,4);oval(0,16,18,13,mid,ink,3);oval(0,20,14,7,a)});
  oval(0,44,45,37,grad(-26,33,17,77,a,mid,shade),ink,5);oval(7,47,27,24,fur,ink,3);
  rr(-8,36,34,20,6,'#423477',ink,2);rr(-3,41,17,5,2,a);disk(20,43,2,'#ffd66c');
  path('M-29 16Q-85 12 -115 38L-91 40L-100 55 Q-72 56 -29 35Z',mid,ink,4);
  for(let j of [-1,1])local(j*(j>0?56:50),j>0?27:47,j>0?1.11:.76,1,()=>{oval(0,0,16,24,a,ink,4);oval(0,j>0?-12:13,17,18,fur,ink,4)});
  oval(0,20,49,15,mid,ink,4);
  for(let j of [-1,1])local(j*23,-55,j*(.26+.08*Math.sin(4*t+i+j))-.075,1,()=>{
    oval(0,-31,20,52,fur,ink,4.6);oval(0,-35,10,36,grad(0,-63,0,-6,'#ff99b5','#ffcad9'));oval(-4,-57,3,8,'#ffdae8')});
  oval(0,-15,74,58,grad(0,-68,0,40,light,a,shade),ink,5);
  oval(1,-14,66,52,grad(0,-67,0,38,'#7473dd','#363074','#242654'),ink,3);
  oval(7,-10,56,44,fur,ink,3.5);
  oval(10,-5,49,36,'#fffefa83');
  for(let j of [-1,1]){
    oval(10+j*34,3,10,5,'#ff9fb8');const xx=j*21+11;
    if(!mini&&Math.sin(t*2.3+i)> .994)path(`M${xx-6} -7q6 -5 12 0`,null,ink,3);
    else{oval(xx,-8,6.6,10,ink);disk(xx+1,-12,2.6,'white');disk(xx-2,-4,1.45,'#9ca6ff')}
  }
  path('M7 0 Q11 -2 15 0 Q11 7 7 0Z','#f6728c');path('M4 5 Q7 10 11 4 Q16 10 19 5',null,ink,2.5);
  if(!mini){path('M-52 -28Q-40 -57 1 -54Q-24 -46 -32 -29Q-47 -12 -52 -28Z','#ffffff6b');oval(46,-38,5,10,'#fff9',null,0,-.7)}
  local(-62,-11,-.15,1,()=>{rr(-15,-22,27,45,11,mid,ink,4);rr(-13,-17,17,30,8,a);rr(-9,-11,7,15,3,light)});
  headgear(skin,a,mid,ink);
 });
}
function lobby(t){
 backdrop(0);
 // 竖持时让角色利用标题和昵称之间的空白；横屏及桌面保持原比例。
 const size=clamp(.78/stageAspect,1,1.36);
 for(let i=0;i<2;i++){
  const f=i?-1:1;
  menuArt(288+i*624,331+40*(size-1),()=>{
   g.scale(size,size);glow(0,15,226,team[i]+'44');
   for(let n=0;n<3;n++)oval(0,108,116-n*17,12-n*2,n===2?team[i]+'26':null,team[i]+(n?'9d':'5c'),1.6);
   rabbit(i,0,-4+5*Math.sin(t*2.9+i*2.5),1.04,f,-f*.12,t);
   star(-156*f,-27+10*Math.cos(t*2+i),19,'star',-.24*f);star(151*f,58+7*Math.sin(t*2.4+i),12,'star',.19);
   star(115*f,-87+6*Math.sin(t*2+i*1.7),10,'big',.13);
   for(let n=0;n<7;n++){const a=n*1.4+i;glint(Math.cos(a)*141,-14+Math.sin(a)*124,6+3*Math.sin(t*3+a),n%2?team[i]:'#fff2bd')}
  });
 }
 glint(600,265,11+4*Math.cos(t*3),'#fff9bd');
}
function drawItem(o,t){const {x,y,type}=o;const bob=3*Math.sin(t*3+o.id);
 if(type==='rock'){
   const dir=Math.atan2(o.vy,o.vx);local(x,y,dir,1,()=>{path('M0 -20 Q-32 -16 -89 0 Q-34 16 0 20Z',grad(-90,0,0,0,'#ff4d5000','#ff762bc2'));path('M-24 -10L-65 0L-21 10Z','#ffd88088')});
   local(x,y,t*2,1,()=>{path('M-21 -14L-8 -24L10 -22L24 -9L20 13L7 23L-13 19L-23 6Z',grad(0,-22,0,19,'#ff987e','#c85167','#753857'),'#ffb298',2.8);disk(-8,-7,6,'#97445c');disk(10,4,6,'#813955');disk(-8,11,3,'#a1485d')});return;
 }
 g.save();if(type!=='gold'&&o.age>(type==='star'?9.8:7.8))g.globalAlpha=.6+.38*Math.sin(t*17);
 if(type==='carrot')local(x,y+bob,.56,1,()=>{glow(0,0,41,'#70ff9c99');oval(-6,-15,5,11,'#affb6d',null,0,-.56);oval(5,-17,6,12,'#6fe982',null,0,.51);path('M-12 -6Q0 -14 12 -6 Q11 9 1 23Q-8 18 -12 -6Z','#ff8b39','#ffe2a0',2.4);path('M-10 0h8M6 7H0',null,'#ffd390',2.5)});
 else{const r=type==='star'?14:type==='gold'?35:23;if(type!=='star'){glow(x,y,55,type==='gold'?'#ffd54d75':'#9dafff55');glint(x+22,y-18,6+bob,'#fff')}
 star(x,y+bob,r,type,Math.sin(o.id+t*2)*.19)}g.restore();
}
function courier(p,i,t){fluxTrail(p,i,t);const c=team[i],x=p.x,y=p.y;
 if(p.mag){g.save();g.setLineDash([5,8]);g.lineDashOffset=-t*31;disk(x,y,157,'#a4ffa910','#a1ffb278',1.5);g.restore()}
 if(p.burst){const u=p.dx,v=p.dy;local(x,y,Math.atan2(v,u),1,()=>{path('M-13 -28L-160 -10L-99 -4L-191 6L-5 31Z',grad(-168,0,0,0,c+'00',c+'cc'));path('M0 -12L-116 0L0 11Z','#fffcd9b8')})}
 if(p.guard>=.75)disk(x,y,49,null,'#fff5a8',2.8);if(p.guard){glow(x,y,60,c+'92');disk(x,y,45,c+'22',c,3);disk(x,y,41,null,'#fff9',1)}
 glow(x,y,54,c+'80');oval(x,y+23,26,7,'#100f34a6',c,2);
 g.save();if(p.immune&&!p.stun)g.globalAlpha=.7+.28*Math.sin(t*36);
 rabbit(i,x,y,.299,p.face,p.stun?Math.sin(t*34)*.6:clamp(p.vx*.00052,-.32,.32),t,true);g.restore();
 if(p.stun)for(let k=0;k<3;k++)star(x+21*Math.sin(t*14+2*k),y-27+4*Math.cos(t*14+2*k),5);
 const pill=namedDuel?(i===me?'▼ ':'')+shortName(names[i]):i===me?'▼ 你':(i+1)+'P';
 const w=namedDuel?Math.max(40,Array.from(pill).length*13+14):i===me?52:36,yy=y<154?y+44:y-54,xx=clamp(x,w/2+3,W-w/2-3);
 rr(xx-w/2,yy-10,w,20,9,i===me?c:'#191744',c,1);text(pill,xx,yy,13,i===me?'#161639':c);
}
function hud(){
 rr(0,0,W,83,0,'#101332ec');rr(0,592,W,68,0,'#111536ee');
 for(let i=0;i<2;i++){
  const p=s.p[i],c=team[i],f=i?-1:1,X=n=>i?W-n:n,align=i?'right':'left';
  rr(i?722:13,10,465,63,17,grad(X(13),0,X(478),0,c+'32',c+'09'),c+'55',1.5);
  disk(X(49),42,25,c+'2a');rabbit(i,X(49),47,.207,f,-.07*f,0,true);
  text(shortName(names[i],me===i?5:8)+(me===i&&names[i]!=='你'?' · 你':''),X(86),29,18,c,align);for(let n=0;n<s.need;n++){
   const won=s.wins[i]>n;local(X(94+19*n),55,pi/4,.78,()=>rr(-7,-7,14,14,3,won?'#ffdc5f':'#141834',won?'#fff7ba':c+'66',2))}
  text(kit(i)[0],X(195),55,15,c,align);if(p.chain>1)text(p.chain+' 连击',X(246),41,18,'#ffe17e',align);
  text(p.score,X(448),39,42,'#fff',i?'left':'right',900);
  powerHUD(i);
 }
 text(`R${s.round} · ${circuits[s.rule].name} · 先${s.need}胜`,600,21,16,'#c9ccff');text(s.ot?'加时':('0:'+String(Math.ceil(s.t)).padStart(2,'0')),600,53,s.ot?30:36,s.t<=10?'#ffcc70':'#fff');
 text(s.ot?'金星决胜':modeStatus(),600,625,18,s.t<=10?'#ffdc80':'#c2c7f0');
 if(s.mode==='fight'&&s.ttl>0){const msg=playerMessage(s.label,i=>names[i],namedDuel),w=msg.length*19+42;rr(600-w/2,106,w,37,15,'#161740dc','#ffe497a3');text(msg,600,124,19,'#ffe68e')}
 if(s.mode==='count'||s.mode==='break'){
   const br=s.mode==='break';rr(0,84,1200,507,0,'#11113566');
   rr(385,260,430,156,29,'#191942f0','#999cf39e',2);
   text(br?shortName(names[s.winner],10)+' 拿下本局':s.ot?'抢到金星即获胜':s.t>=45?'第 '+s.round+' 局 · '+circuits[s.rule].name:'即将继续',600,298,24,br?team[s.winner]:'#dfe6ff');
   if(br)text(touchDuel?'局间可点选表情':'局间表情 · 按 1–6 发送',600,450,19,'#ffec9a');
   text(br?s.wins.join('  :  '):Math.ceil(s.count),600,358,61,'#ffdf74')
 }
}
function draw(dt){g.lineJoin='round';g.lineCap='round';if(!live()){lobby(cinema);return}
 if(isRing())return drawRing(dt);backdrop(1);g.save();if(flash>0){flash-=dt;g.translate(rand(-2,2),rand(-2,2))}
 drawObjective(cinema);drawPowers(cinema);for(const o of s.items)drawItem(o,cinema);for(const i of [1-me,me])courier(s.p[i],i,cinema);drawCarrier();
 for(let k=particles.length-1;k>=0;k--){const p=particles[k];p.life-=dt;if(p.life<=0){particles.splice(k,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,p.life*4);if(p.txt){g.shadowColor='#100e31';g.shadowBlur=5;text(p.txt,p.x,Math.max(p.y,109),20,p.color);g.shadowBlur=0}else glint(p.x,p.y,p.size,p.color)}g.globalAlpha=1;g.restore();stampWaves();hud();
}
let last=performance.now(),acc=0,netAcc=0,renderAt=0,lastCount=0;
function tick(now){const dt=clamp((now-last)/1000,0,.1);last=now;cinema+=dt;netAcc+=dt;
 if(live()){
  axes();if(authority){acc+=dt;while(acc>=1/120){update(1/120);acc-=1/120}}
  if(s.mode==='count'&&Math.ceil(s.count)!==lastCount){lastCount=Math.ceil(s.count);tone(530,.1,.04)}else if(s.mode!=='count')lastCount=0;
 }else acc=0;
 if(online&&paired&&(changed||netAcc>=.03&&live())){if(authority)snapshot();else if(live())input();netAcc=0;changed=false}
 if(live()||now-renderAt>30){draw(dt);renderAt=now}requestAnimationFrame(tick)
}
document.body.classList.toggle('namedDuel',namedDuel);
initGarage();
if(authority&&initialRoute.choice!==null)s.load.kind=initialRoute.choice;
difficulty=practiceLevel(s.load.kind);
renderMenu();connect();draw(0);requestAnimationFrame(tick);
if(authority&&friendRoom?.reopenRules){friendRoom.reopenRules=false;$('modeLaunch').click()}
