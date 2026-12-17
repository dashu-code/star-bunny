// Decorative attachments stay inside the original collider footprint.
function headgear(k,a,mid,ink){
 if(!k){star(-43,-51,13,'star',-.28);return}
 if(k===1){local(-43,-56,.1,.9,()=>{path('M0 0Q-30 -30 -23 -1 Q-29 25 0 6Q28 24 24 -1 Q30 -28 0 0Z','#ff78ae',ink,4);disk(0,1,9,'#ffda64',ink,3)});return}
 if(k===2){
  path('M-38 -63Q-67 -85 -47 -111Q-48 -94 -31 -95L-16 -126Q-13 -101 4 -97L14 -109Q31 -72 12 -62Z',mid,ink,4);
  path('M-33 -66Q-38 -81 -20 -97L-13 -80L1 -90L0 -65Z','#ffdf57');
  path('M-40 -29L9 -22L59 -29L51 -5L21 -2L10 -9L0 -2L-28 -5Z','#351731',ink,3);path('M-26 -22L-6 -18M28 -18L47 -22',null,'#ffb157',4);return;
 }
 if(k===3){
  path('M-69 -33L-102 -81L-73 -70L-79 -89L-40 -66L-10 -108L10 -68L48 -87L38 -59L64 -55L47 -41L1 -53Z',a,ink,4);
  path('M-38 -59L-10 -108L-9 -56L-4 -72L40 -80L8 -58Z','#edffff');path('M-22 -59L-7 -76L9 -59L-7 -42Z','#227deb',ink,3);glint(-7,-61,9,'white');return;
 }
 if(k===4){
  path('M-60 -45L-100 -88L-58 -81L-77 -110L-17 -68Z',a,ink,4);
  path('M-42 -24Q12 -43 64 -24L51 4L24 1L9 -8L-7 1L-35 3Z',grad(-20,-32,0,2,'#1e123d','#9254ff'),ink,4);
  path('M-16 -25L-29 -7M0 -29L-14 -8M51 -27L39 -7',null,'#fff9',5);path('M-30 -70L-58 -49H-38L-47 -27L-11 -54H-31L-16 -70Z','#ffed6d',ink,2);return;
 }
 if(k===5){
  path('M-66 -41Q0 -75 60 -40L61 -28Q4 -50 -64 -27Z',mid,ink,4);path('M-50 -5Q9 9 64 -6Q48 48 3 37Q-32 34 -50 -5Z','#1b253d',ink,4);
  path('M-21 8L11 25L44 7M-34 -19L0 -12M22 -12L51 -19',null,'#8cf9ff',4);path('M-3 -56L10 -68L24 -54L10 -42Z',a,ink,3);return;
 }
 if(k===6){
  path('M-32 -55Q-74 -58 -76 -106Q-35 -103 -32 -55Q-26 -113 26 -102Q13 -55 -32 -55Z',mid,ink,4);
  path('M-62 -91L-32 -55L7 -92',null,'#c0ff85',4);
  for(let j of [-1,1]){oval(11+j*21,-8,19,17,'#69ebb74d',ink,4);disk(6+j*21,-15,3,'white')}path('M8 -11h5',null,ink,4);return;
 }
 path('M-38 -52L-56 -99L-26 -84L-6 -119L14 -84L45 -103L34 -52Z',grad(0,-110,1,-51,'#ffffa4',a,mid),ink,4);
 path('M-40 -63H35',null,'#fff8bd',5);path('M-17 -79L-6 -94L5 -79L-6 -65Z','#ff4672',ink,3);
 for(const [x,y] of [[-56,-99],[-6,-119],[45,-103]])disk(x,y,6,'#fff1a6',ink,2);
}
const fins=[
 'M14 6L-13 24H-23L-15 14 -39 23 -29 12 -6 4Z',
 'M16 5Q5 22 -34 28L-17 15L-35 18L-23 9L-5 4Z',
 'M15 5L-31 31L-23 18L-43 22L-28 11L-29 6L-7 4Z',
 'M21 3L10 23L-13 28L-8 18L-38 15L-27 6Z',
 'M9 3L-33 26L-12 24L-32 35L1 26L19 12L-3 15Z',
 'M24 4L-4 25L-32 27L-26 17L-41 18L-28 7Z',
 'M13 6Q-3 35 -35 24Q-22 24 -16 14L-32 14Q-25 4 13 6Z',
 'M22 4L4 23L-11 18L-34 30L-24 14L-39 21L-27 6Z'
];
function hull(k,r){
 const [,c,mid,dark]=looks[k];
 for(const f of [-1,1]){
  g.save();g.scale(1,f);
  path(`M-12 3L-${r+17} 12L-18 15Z`,grad(-r,0,-17,0,c+'00',c+'be'));
  path(`M-18 7L-${r} 10L-18 11Z`,grad(-r,0,-17,0,c+'00','#fcfff8'));
  path(fins[k],grad(-26,18,-6,4,c,'#f5fcff'),'#0c1519',1.4);
  path(k===3||k===4?'M-5 19L10 11L1 19Z':'M-27 20L-6 9L-16 18Z',k===2?'#ffcf46':'#131b2b');
  if(k>=2)path('M-21 11L4 7L-12 14Z',mid);g.restore();
 }
 path('M35 0L-10 -13 -23 -10 -14 0 -23 10 -10 13Z',grad(0,-14,0,15,'#ffffff',c,c,k>1?dark:'#778488'),'#0a1218',1.9);
 path('M28 0L-7 -9 -16 -8 -8 0 -16 8 -7 9Z','#0a1015');path('M14 0L-6 -6 -11 0 -6 6Z',grad(0,-5,0,6,c,'#141f2c'));path('M-8 -3L4 -1 -6 -5Z','#f9fff4');
 path('M-23 -5L-18 0 -23 5H-29L-25 0 -29 -5Z',c);
 if(k===7)path('M14 0L20 -3L26 0L20 3Z','#ff5f68');
}
function fluxTrail(p,i,t){
 const k=look(i),v=Math.hypot(p.vx,p.vy);if(v<30||p.stun)return;
 const a=looks[k][1];local(p.x,p.y,Math.atan2(p.vy,p.vx),1,()=>{
  for(let j=0;j<5;j++){
   const u=((t*2)+.2*j)%1,x=-22-u*(p.burst?172:74),y=10*Math.sin(u*6+k)*((j%2)*2-1);
   g.globalAlpha=(1-u)*.92;
   local(x,y,t+j,1,()=>{if(k===7||k===0)glint(0,0,6,a);else if(k%2)rr(-3,-3,6,6,1,a);else path('M-5 0L0 -3L6 0L0 3Z',a)});
  }
 });
}
function plate(x,y,str,c,w=str.length*15+20){x=clamp(x,w/2+6,W-w/2-6);rr(x-w/2,y-13,w,26,6,'#0b1226ee',c+'88',1);text(str,x,y,15,c)}
function lineTo(a,b,col,dashed=false){
 g.save();if(dashed){g.setLineDash([7,10]);g.lineDashOffset=-(cinema*24)%17}
 path(`M${a.x} ${a.y}L${b.x} ${b.y}`,null,col,dashed?2:3);g.restore();
}
function guideArrow(i,z){
 const p=s.p[i],len=dxy(p,z),c=team[i];if(len<78)return;
 local(p.x,p.y,Math.atan2(z.y-p.y,z.x-p.x),1,()=>{
  const v=Math.min(63,len*.52)+Math.sin(cinema*6)*3;g.translate(v,0);
  path('M-12 -12L6 0L-12 12H-2L16 0L-2 -12Z',c,'#11182e',1.6);
 });
}
function crystal(x,y,k=1,boost=false){
 const c=boost?'#ffda68':'#ff83df';local(x,y,0,k,()=>{
  glow(0,0,62,c+'80');path('M0 -25L21 -6L13 12L0 26L-13 12L-21 -6Z',c,'#fff9fa',2.2);
  path('M0 -25L9 -6H-21Z','#fff9df');path('M9 -6L0 26L-10 -6Z',boost?'#ff9723':'#952bc5');path('M9 -6H21L0 26Z','#32104b66');glint(14,-12,8,'#fff');
 });
}
function drawObjective(t){
 if(s.rule>=5&&!s.ot){drawSideGame(t);return}
 if(!s.rule||s.ot)return;
 const r=s.field,hot=s.t<=10,pulse=Math.sin(t*4);
 g.save();g.beginPath();g.rect(0,84,1200,508);g.clip();
 if(s.rule===1){
  const {x,y}=station(r.idx),owner=r.owner,c=owner>=0?team[owner]:owner===-2?'#ff9475':'#7bfff3',remain=9*(r.idx+1)-(45-s.t);
  if(r.idx<4&&remain<3.25){const n=station(r.idx+1);lineTo({x,y},n,'#ffffff55',true);g.save();g.setLineDash([8,10]);disk(n.x,n.y,108,'#c2e5ff09','#c4efffa1',2);g.restore();plate(n.x,n.y,'下个据点','#e0f6ff')}
  glow(x,y,155,c+'33');disk(x,y,109,c+'20',c,3.5);disk(x,y,99,null,c+'70',1.5);
  local(x,y,0,1,()=>{
   for(let j=0;j<36;j++)local(0,0,j*TAU/36,1,()=>rr(-2,-120,4,7,1,j<remain*4?c:'#fff2'));
   local(0,0,t*.3,1,()=>path('M-30 0H30M0 -30V30',null,c+'65',3));
   if(owner>=0){g.beginPath();g.arc(0,0,92,-Math.PI/2,TAU*((r.held%3)/3)-Math.PI/2);g.lineWidth=5;g.strokeStyle='#ffea8d';g.stroke()}
  });
  plate(x,y<294?y+99:y-99,(owner===-2?'争夺中':owner<0?'待占领':owner===me?'我方占领':'对手占领')+' · '+Math.ceil(remain)+'s',c,140);
 }else if(s.rule===2){
  for(let i=0;i<2;i++){
   const z=depot(i),c=team[i];disk(z.x,z.y,76,c+'19',c,3);disk(z.x,z.y,63,null,c+'75',1.5);glow(z.x,z.y,100,c+'40');
   plate(z.x,z.y+99,i===me?'我方基地':'对方基地',c);
   local(z.x,z.y,0,1,()=>{g.scale(i?1:-1,1);path('M-26 -25L-3 0L-26 25H-11L13 0L-11 -25ZM-4 -25L19 0L-4 25H11L35 0L11 -25Z',c+'ab')});
  }
  const q=ring();if(!r.boost){disk(q.x,q.y,56,'#ffb74119','#ffda61',3);disk(q.x,q.y,49+pulse*3,null,'#ffe58a95',2);text('充能',q.x,q.y-11,15,'#fff9cc');text('+'+(hot?60:30),q.x,q.y+13,22,'#ffda61')}
  if(r.holder<0){disk(600,340,52,null,'#ff93df7f',2);if(r.cool>0)text(r.cool.toFixed(1),600,340,25,'#ffd4fa');else{crystal(600,340+4*pulse);plate(600,412,'夺取晶芯','#ffb0e9')}}
  else{const p=s.p[r.holder];lineTo(p,depot(r.holder),team[r.holder]+'9e',true);guideArrow(r.holder,depot(r.holder));disk(p.x,p.y,38,null,r.boost?'#ffe078':'#ff82ca',3)}
 }else{
  for(let j=0;j<6;j++)lineTo(r.gates[j],r.gates[(j+1)%6],'#b2caff30',true);
  for(let i=0;i<2;i++){
   lineTo(s.p[i],nextGate(i),team[i]+(i===me?'99':'50'));if(i===me)lineTo(nextGate(i),nextGate(i,1),team[i]+'ba',true);
  }
  r.gates.forEach((z,j)=>{
   const mine=nextGate(me)===z,theirs=nextGate(1-me)===z,c=mine?team[me]:theirs?team[1-me]:'#9caec8';
   if(mine||theirs){glow(z.x,z.y,87,c+'59');disk(z.x,z.y,56,c+'1f',c,3);disk(z.x,z.y,49+2*pulse,null,c+'88',1.6)}
   if(mine&&theirs)disk(z.x,z.y,63,null,team[1-me],2.4);
   disk(z.x,z.y,27,'#111a2be0',c,2);text('0'+(j+1),z.x,z.y,22,c);
   if(mine||theirs)plate(z.x,z.y+(z.y>460?-64:64),mine&&theirs?'共同目标':mine?'下一道门':'对手目标',c);
  });
  for(let i=0;i<2;i++)guideArrow(i,nextGate(i));
 }
 g.restore();
}
function drawCarrier(){if(s.rule>=5&&!s.ot)drawSideToken(cinema);if(s.rule!==2||s.ot||s.field.holder<0)return;const p=s.p[s.field.holder];crystal(clamp(p.x+35,20,1177),p.y-16,.68,s.field.boost)}
function modeStatus(){
 const r=s.field;
 if(s.ot)return '加时决胜';if(s.rule>=5)return sideStatus();
 if(s.rule===1)return r.owner===-2?'争夺中 · 不计分':s.t<=10?'占领分数 ×2':'独占每秒 +10';
 if(s.rule===2)return r.holder<0?'抢芯送回基地':r.holder!==me?'冲撞夺芯！':r.boost?'充能 · 快回家':'回家或充能';
 if(s.rule===3)return `${Math.floor(r.pass[me]/6)+1} 圈  /  ${r.pass[me]%6+1} 号门`;
 return s.t<=10?'双倍时间':'五连刷新冲刺';
}
