// 月港货运分拣场。材质离屏烘焙，一次仅持有当前场地底板；动态部件只用局部图形。
let zoneDeck=null;
function zoneFloor(id){
 if(zoneDeck?.id===id)return zoneDeck.image;
 const image=document.createElement('canvas');image.width=1200;image.height=508;
 const c=image.getContext('2d');c.translate(0,-84);
 const colors=[['#294454','#355362','#172e3f','#77c5be'],['#264653','#386068','#1c3649','#67ced3'],['#484752','#505363','#262d3d','#efab7f']][id];
 const tile=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const mark=(d,color,width=1,fill)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}c.strokeStyle=color;c.lineWidth=width;c.stroke(p)};
 const bed=c.createLinearGradient(180,90,760,680);colors.slice(0,3).forEach((v,j)=>bed.addColorStop(j*.5,v));tile(0,84,1200,508,bed);
 c.save();c.translate(600,340);c.rotate(-.18);
 for(let k=-5;k<6;k++){
  tile(-740,k*94,1480,2,'#11243255');tile(-740,k*94+2,1480,1,'#cbeaf11f');
  for(let j=-3;j<4;j++){
   const x=j*284+(k%2)*142,y=k*94;
   tile(x,y,2,94,'#0d2b3940');for(const a of [7,84])tile(x+8,y+a,4,3,'#142b3659');
  }
 }
 c.restore();
 let seed=2189;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<5400;j++)tile(noise()*1200,84+noise()*508,noise()*6,.4+noise()*1.2,j%2?'#e7f6dd0e':'#0d172315');
 c.save();c.translate(600,340);c.rotate(-.21);c.globalAlpha=.17;
 mark('M-93 18 Q-168 -20 -136 -112 Q-115 -129 -69 -27 Q-68 -145 -33 -149 Q-4 -136 -29 -32 Q60 -3 37 38 Q1 89 -64 63Z','#ffead1',7);
 mark('M-29 11L136 -29L78 53L-29 57Z M-29 11L46 34L136 -29 M-79 33H-46 M-106 53H-43','#ffe6c5',7);
 c.restore();
 // 两端为装卸泊位，场地内不放看似可碰撞的箱子。
 for(let side=0;side<2;side++){
  c.save();if(side){c.translate(1200,676);c.rotate(Math.PI)}
  tile(0,84,1200,14,'#101f2a');tile(0,98,1200,3,'#658699');tile(0,101,1200,5,'#0e202c88');
  for(const x of [32,389,746,1103]){tile(x,86,64,8,colors[3]);tile(x,86,42,3,'#dff9ed')}
  for(let x=90;x<1100;x+=26)tile(x,111,14,2,'#fcdfac77');
  mark('M4 589V146L58 96H160L116 111H67L20 151V589Z','#648697',2,'#192e3d');
  for(let y=156;y<549;y+=29)tile(8,y,5,17,'#f29c50');
  c.save();c.translate(47,340);c.rotate(-Math.PI/2);c.fillStyle='#dde7db77';c.font='bold 22px monospace';c.textAlign='center';c.fillText(['X / POST  03','TIDE  12','PORT  07'][id],0,0);c.restore();c.restore();
 }
 const shade=c.createRadialGradient(565,305,115,584,328,660);shade.addColorStop(0,'#13223500');shade.addColorStop(1,'#061b2b5e');tile(0,84,1200,508,shade);
 zoneDeck={id,image};return image;
}
function zoneStatus(r){
 if(!r.bank)return '';
 const lock=zoneLock(r);return (s.t<=10?'×2':zoneMaps[r.map])+' · '+(r.lane?'长':'快')+' · '+(lock>0?'锁 '+(Math.ceil(lock*10)/10).toFixed(1):'闸 '+Math.max(0,zoneETA(r)).toFixed(1))+'s';
}
function zoneDraw(r,t){
 if(!r.bank)return;
 g.drawImage(zoneFloor(r.map),0,84);
 const a=zoneSegment(r),z=zoneSpot(r),lock=zoneLock(r),eta=zoneETA(r),c=r.owner>=0?team[r.owner]:r.owner===-2?'#ffbf7c':'#d4e9ed';
 const at=(x,y,fn,angle=0)=>{g.save();g.translate(x,y);g.rotate(angle);fn();g.restore()};
 const draw=(p,fill,border,width=1)=>{if(fill){g.fillStyle=fill;g.fill(p)}if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke(p)}};
 const shape=(d,...v)=>draw(new Path2D(d),...v);
 const disc=(x,y,rx,ry,...v)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);draw(p,...v)};
 const box=(x,y,w,h,...v)=>{const p=new Path2D();p.roundRect(x,y,w,h,Math.min(7,h/2));draw(p,...v)};
 const words=(str,x,y,size,color)=>{g.fillStyle=color;g.font=`900 ${size}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y)};
 const coat=(...colors)=>{const gradient=g.createLinearGradient(-20,-22,15,28);colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));return gradient};
 function rail(path,lit){
  const points=path.line,p=new Path2D();p.moveTo(points[0].x,points[0].y);for(const q of points)p.lineTo(q.x,q.y);
  g.save();g.lineCap='round';g.lineJoin='round';
  draw(p,null,lit?'#102436':'#102736a6',lit?23:17);
  draw(p,null,lit?'#82a4ae':'#486271',lit?16:12);draw(p,null,lit?'#2a5363':'#263c4b',lit?11:8);
  g.setLineDash(lit?[18,27]:[6,15]);g.lineDashOffset=lit?-t*55:0;draw(p,null,lit?'#8ef2da':'#9cb0bd',lit?4:2);g.restore();
  for(let k=45;k<path.total-28;k+=105){
   const p=zoneLocation(path,k),n=zoneLocation(path,k+4);at(p.x,p.y,()=>shape('M-10 -10L6 0L-10 10H0L15 0L0 -10Z',lit?'#d8fff2':'#cfe1e17a','#153744',2),Math.atan2(n.y-p.y,n.x-p.x));
  }
 }
 g.save();g.globalAlpha=lock>0?.85:.32;rail(a.lanes[1-r.lane],false);g.restore();rail(a.stem,true);rail(a.lanes[r.lane],true);
 // 候选线同样画出，岔口的实心箭头和轨道流向永远指向当前选项。
 const q=a.stem.line.at(-1),n=zoneLocation(a.lanes[r.lane],20);
 at(q.x,q.y,()=>{disc(0,3,26,26,'#0d2333');disc(0,0,24,24,lock<=0?'#405463':'#ef9146','#ffe0a4',2);shape('M-12 -5H0V-13L16 0L0 13V5H-12Z','#14293a')},Math.atan2(n.y-q.y,n.x-q.x));
 if(lock>0){
  g.save();g.setLineDash([2,9]);g.lineCap='round';shape(`M${a.pad.x} ${a.pad.y}L${q.x} ${q.y}`,null,'#f9c875aa',4);g.restore();
  at(a.pad.x,a.pad.y,()=>{
   const tone=r.cool?'#9a8160':'#ffad55';disc(0,7,48,45,'#102232ba');disc(0,3,45,44,'#213646',tone,3);disc(0,-1,38,37,'#5e493c','#f4cb93',2);
   for(let i=0;i<8;i++)at(0,0,()=>box(-3,-40,6,6,'#fff2cb'),i*Math.PI/4);
   box(-24,-8,48,21,'#1a2934','#231d22',3);const dx=r.lane?14:-14;
   shape(`M0 4L${dx} -13`,null,'#f0cfac',10);disc(dx,-12,14,13,coat('#fff2be',tone,'#9c4929'),'#392637',3);disc(dx-3,-17,6,3,'#fff5ca');
   // 充能只给首扳者。实心闪电变为空槽，路线翻回也不会恢复。
   box(-17,13,34,22,r.by===-1?'#193745':'#433938','#dbb487',1.5);
   if(r.by===-1)shape('M-1 12L-10 26H-2L-5 37L11 20H4L8 12Z','#fff596','#e09b37',1.4);
   else for(const x of [-7,0,7])box(x-2,20,4,8,'#967664');
   const y=a.pad.y<202?53:-83;box(-55,y,110,34,'#132533');words((r.lane?'切快 ':'切长 ')+(Math.ceil(lock*10)/10).toFixed(1),0,y+17,22,'#ffdb8d');
  });
 }
 // 护航时用两侧短弧表示剩余保护，既不覆盖脚下计分，也不冒充能弹人的护盾。
 for(const p of s.p)if(p.wind&&p.immune&&!p.stun){
  const f=Math.min(1,p.immune/1.2,p.wind/1.2);
  for(const a of [0,Math.PI]){
   const arc=new Path2D();arc.arc(p.x,p.y,51,a-.93*f,a+.93*f);
   draw(arc,null,'#193542',8);draw(arc,null,'#ffe595',4);
  }
 }
 // 双翼闸机按到站余时分开，不是实体障碍。
 at(a.gate.x,a.gate.y,()=>{
  const gap=22+Math.max(0,1-eta/.85)*40;
  disc(0,10,74,37,'#15273596');disc(0,5,58,29,'#264059','#9eb3b8',3);
  for(const sign of [-1,1])at(sign*gap,0,()=>{
   box(-16,-35,32,78,'#172333','#0b1c2c',3);box(-16,-41,32,72,coat('#f8eed5','#b7c8c6','#6b869c'),'#081923',3);
   box(-11,-26,22,50,'#263c4a');for(const yy of [-21,-6,9])box(-8,yy,16,9,eta<.8?'#8ef2da':'#faa35b');
  });
  const y=a.gate.y>475?-64:54;box(-40,y-16,80,34,'#142331');words(eta.toFixed(1)+'s',0,y,23,'#fff3cf');
 });
 at(z.x,z.y,()=>{
  disc(5,11,94,94,'#071a2857');disc(0,0,94,94,c+'17',c,4);disc(0,0,85,85,'#14324a57','#d3e3eb66',1.8);
  if(r.owner>=0){const p=new Path2D();p.arc(0,0,88,-Math.PI/2,-Math.PI/2+Math.min(1,r.held/.8)*2*Math.PI);draw(p,null,'#ffdc85',6)}
  for(let i=0;i<12;i++)at(0,0,()=>{
   const live=r.owner>=0&&i<Math.ceil(12*Math.min(1,r.held/.8));
   box(-7,-81,14,7,live?'#ffe2a2':i%3?'#537988':'#b0cbd5');
  },i*Math.PI/6);
  disc(2,15,56,42,'#0d2339');disc(0,4,55,44,coat('#f9efd0','#96aeb7','#586b84'),'#0b2237',3);
  for(let i=0;i<6;i++){const angle=Math.PI/3*i;disc(46*Math.cos(angle),4+35*Math.sin(angle),3,3,'#213751')}
  disc(0,1,39,31,'#153245','#77909d',3);disc(0,-5,34,28,coat('#ffffff',c,'#336075'),'#182e42',3);
  shape('M-19 -16H19L0 -1Z M-19 -11L0 4L19 -11V9H-19Z','#173043');
  const y=z.y<207?76:-109;box(-84,y,168,36,'#0e2131ed',c+'b8',2);
  for(let i=0;i<2;i++){
   const x=i?42:-42;words((i?'◆':'▲')+Math.round(r.bank[i]),x,y+18,24,team[i]);
  }
  words(r.owner===-2?'Ⅱ':'·',0,y+18,19,'#fff6dc');
 });
}
