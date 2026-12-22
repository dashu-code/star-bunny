// 晨邮栈桥的设备都是只读画面；主光从左上来，底面沿屏幕 Y 轴挤出。
function riftPortFoot(x,y,w,h){
 oval(x+5,y+4,w+5,h+3,'#02071c66');
 oval(x,y+1,w,h,'#02071acc');
}
function riftPortDrum(y,r,depth,h,side,top,rim){
 path(`M${-r} ${y}v${h}a${r} ${depth} 0 0 0 ${2*r} 0v${-h}Z`,side,'#071428',2);
 oval(0,y,r,depth,top,rim,1.7);
}
// 只取现有倒计时：头半秒两侧电极连弧，随后玻璃退暗，底座分段回充。
function riftPortCell(cell,t,period){
 const ready=cell.t<=0,age=period-cell.t,fire=age<.52;
 const lit=ready||fire,light=lit?'#71f5ff':'#55728c';
 local(cell.x,cell.y,0,1,()=>{
  if(lit){
   glow(0,7,80,fire?'#60faffad':'#009eff66');
   for(const i of [-1,1])local(0,0,0,1,()=>{
    g.scale(i,1);
    path('M20 9L68 28L50 35L13 15Z',grad(22,12,59,33,'#55edff70','#18bfff00'));
   });
  }
  riftPortFoot(0,12,46,22);
  // 下层锚环、扇形电量窗与两侧陶瓷绝缘座。
  riftPortDrum(0,43,21,10,grad(-43,0,43,0,'#203453','#647fa0','#122944','#071426','#395876'),
   grad(-24,-16,12,21,'#d7f1ff','#758aa9','#1c3c60'),'#142c4a');
  oval(0,0,36,16,'#0a1e38','#91bbd0',2);
  for(let i=0;i<8;i++){
   const x=(i-3.5)*8,y=25-x*x*.0065;
   local(x,y,-x*.015,1,()=>rr(-3,-2,6,4,1,i<Math.floor(8*age/period)?light:'#1d344b','#071525'));
  }
  for(const sign of [-1,1])local(sign*33,2,0,1,()=>{
   const shell=grad(-8,0,8,0,'#35405a','#e0f3ff','#71869e','#19395e');
   riftPortDrum(-8,9,5,10,shell,'#446886','#13273e');
   rr(-5,-26,10,17,2,'#122b4a');
   for(const y of [-23,-16])riftPortDrum(y,7,3,4,shell,'#375774','#132944');
   riftPortDrum(-31,6,3,6,grad(-6,0,6,0,'#965739','#ffde8e','#ac623e'),'#ffdfa4','#522a24');
   disk(0,-31,3,light);
  });
  // 内筒带铜箍，导电标志嵌进玻璃正面，顶部压环与内芯有视差。
  const brass=grad(-25,0,25,0,'#6c3b32','#ffe4a9','#d88b44','#85402e','#e69d5f');
  riftPortDrum(-3,26,13,7,brass,'#244364','#09192b');
  riftPortDrum(-32,22,10,30,lit?grad(-22,0,22,0,'#00789b','#64fcff','#0278aa','#003878','#2bdfff'):
   grad(-22,0,22,0,'#192c44','#50728a','#19334f','#12223c'),'#081832',light);
  path('M-18 -24L-15 -22V-1L-18 -3Z','#ffffff76');
  path('M2 -19L-10 -5H-2L-6 6L11 -10H3L8 -19Z',lit?'#f3ffff':'#718ca1','#07274b',2);
  riftPortDrum(-36,25,12,5,brass,'#526882','#132337');
  oval(0,-36,20,9,'#061630','#c9e6f8',2);
  oval(0,-35,14,6,light,'#164767',2);
  if(lit){
   glow(0,-36,34,fire?'#ddffff':'#47faffaa');
   oval(0,-36,10,4,'#edffff');glint(-10,-39,5+2*Math.sin(t*4),'#fff');
  }
  if(fire)for(const sign of [-1,1])local(0,0,0,1,()=>{
   g.scale(sign,1);
   const z=Math.sin(Math.floor(age*26)*7+sign)*8;
   const arc=`M33 -31L${53+z} -59L35 -56L${39+z} -76L12 -58L24 -60L0 -36`;
   path(arc,null,'#009aff9c',6);path(arc,null,'#edffff',2);glint(33,-31,9,'#fff');
  });
 });
}
// 换轨室的接点压入后仍可看见负载环；状态以房主的接力剩余时间为准。
function riftPortSwitch(x,number,down,active){
 const c=down?mint:active?amber:cyan;
 local(x,342,0,1,()=>{
  glow(0,6,86,c+'44');riftPortFoot(0,13,59,32);
  riftPortDrum(4,58,31,9,grad(-58,0,58,0,'#304764','#819cb4','#15223e','#42647d'),
   grad(-31,-28,22,31,'#c7dbea','#4d6a84','#28415a'),'#0b1427');
  oval(0,3,47,25,'#09122b','#142138',3);
  for(let j=0;j<8;j++){
   const a=TAU*j/8;
   disk(Math.cos(a)*52,4+Math.sin(a)*27,2.5,'#091528','#a6c1cc');
  }
  const y=down?1:-10;
  riftPortDrum(y,42,23,5-y,grad(-42,0,42,0,'#114667',c,'#34556c','#091b38',c),
   grad(-24,y-21,21,y+19,'#557595','#192745','#14273a'),c);
  oval(0,y,32,17,'#0e2236','#648ab0');
  for(const i of [-1,1])for(let j=-1;j<=1;j++)line(i*21-2,y+j*5+1,i*21+3,y+j*5-1,c,2);
  if(down)local(0,y,0,1,()=>path('M-11 -1L-3 7L12 -8',null,c,4));
  else text(number,0,y,23,c);
 });
}
function riftPortTrack(h,t,done){
 const power=h.relay>0||done;
 for(let x=415;x<802;x+=32){
  rr(x-3,316,8,53,2,'#0e182c','#526e86');
  for(const y of [320,364])disk(x+1,y,2,'#93aac2');
 }
 for(const y of [323,361]){
  line(365,y+2,835,y+2,'#060e25',14);line(365,y,835,y,'#587895',8);line(365,y-3,835,y-3,'#9dbad0',1);
  if(power){g.save();g.setLineDash([28,10]);g.lineDashOffset=-t*132;line(365,y,835,y,mint,4);g.restore()}
 }
 riftPortSwitch(365,'1',power,!power);riftPortSwitch(835,'2',done,power);
 if(h.relay)meter(407,300,386,6,h.relay/2.1,amber);
}
function riftPortLift({x,y,to},t){
 local(x,y,0,1,()=>{
  const c=to==='A2'?mint:violet;
  glow(0,0,133,c+'61');riftPortFoot(0,41,98,27);
  const steel=grad(-95,0,95,0,'#273550','#86a9bf','#203550','#111d39','#586a88');
  riftPortDrum(27,97,25,14,steel,grad(0,2,0,52,'#172e4b','#7992ae','#274060'),'#0a152c');
  oval(0,26,84,20,'#07192b',c,2);
  for(let j=-4;j<=4;j++){
   const px=j*18,py=57-px*px*.00165;
   local(px,py,-px*.0033,1,()=>rr(-6,-2,12,4,1,c,'#061324'));
  }
  // 后缘厚壁、静止的承重框和内侧旋转的感应线圈。
  disk(0,-5,71,'#15243b','#091427',4);
  disk(0,-15,71,grad(-21,-85,33,49,'#dbeafa','#567593','#253754','#4d6782'),'#13213c',2);
  disk(0,-15,60,'#0d1933',c,2);
  disk(0,-15,53,grad(0,-68,0,41,'#0a1127','#282555',c),'#486890',3);
  for(let j=0;j<8;j++)local(0,-15,j*TAU/8,1,()=>{
   path('M-18 -69L-14 -59H14L18 -69Z','#101e37','#213b56',2);
   line(-11,-64,11,-64,c,3);disk(23,-61,2,'#101d28','#c7dce6');
  });
  for(let j=0;j<3;j++)local(0,-15,j*TAU/3+t,1,()=>{
   path('M-40 -25Q-3 -68 41 -21Q-9 -53 -40 -25Z',c);glint(21,-38,5,'#fff');
  });
  for(let j=0;j<3;j++)oval(0,17-(j*17+t*19)%51,28,7,null,'#ffffff83',2);
  for(const i of [-1,1])local(i*68,20,0,1,()=>{
   path('M-8 -26H8L15 20H-15Z',grad(-12,0,12,0,'#334967','#a4bccb','#263a58'),'#121c33',2);
   rr(-5,-14,10,28,3,'#0b1c38');rr(-2,-10,4,18,1,c);
  });
  // 站牌固定在外圈侧架上，路名属于读图信息，保持正立。
  rr(-156,19,85,13,4,steel,'#0c132c',2);
  rr(-209,-32,126,70,8,'#23324b','#0b152c',3);
  rr(-209,-38,126,69,8,grad(0,-38,0,30,'#7594ad','#10203b','#35516e'),'#081627',2);
  rr(-203,-32,114,58,5,'#0a182e');
  text(to,-146,-14,26,c);text(to==='A2'?'转运带 · 涡轮':'浮冰坞 · 长镜',-146,12,15,'#fff');
 });
}
function riftPortMedkit(drop,t){
 local(drop.x,drop.y,0,1,()=>{
  riftPortFoot(0,19,27,8);glow(0,0,53,mint+'74');
  rr(-12,-27,24,14,5,'#071b30','#92c8ce',3);
  rr(-24,-17,48,37,6,'#1b5e69','#072031',2);
  path('M-24 -12L-18 -21H18L24 -12Z','#e3fffb','#12495e',2);
  for(const j of [-1,1])rr(j*20-3,-10,6,24,2,'#a1ead7','#093444',1.5);
  // 中央留给通用治疗标识，拾取后和箱体一起移除。
  for(let j=0;j<3;j++)glint((j-1)*23,-24-(t*22+j*8)%22,3,mint);
 });
}
