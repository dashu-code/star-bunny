// 两段连续演出共用镜头坐标，所有运动只看经过时间；不消耗模拟随机数。
function drawBunnyFlight(c,shot,progress,actor){
  const {won,skin,colors}=shot, [accent,glass,shade]=colors;
  const tau=Math.PI*2, t=progress, clamp=x=>Math.max(0,Math.min(1,x));
  const ramp=(a,b)=>clamp((t-a)/(b-a)),ease=(a,b)=>{const v=ramp(a,b);return v*v*(3-2*v)};
  const ink='#111732',amber='#ffcc71',white='#fffcf1',mint='#7ff9de',coral='#ff856b';
  const base=Math.min(c.canvas.width/1140,c.canvas.height/620);
  const width=c.canvas.width/base,height=c.canvas.height/base;
  const move=(x,y,r,k,paint)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);paint();c.restore()};
  function pen(fill,line,l=3){if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}}
  function path(d,fill,line,l=3){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke(p)}}
  function oval(x,y,w,h,fill,line,l=3){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);pen(fill,line,l)}
  function band(y,h,...colors){const a=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
  function flare(x,y,r,tint){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,tint+'99');a.addColorStop(1,tint+'00');oval(x,y,r,r,a)}
  function star(x,y,r,color,rot=0){move(x,y,rot,r,()=>path('M0 -1 Q.14 -.12 .83 0 Q.14 .1 0 1 Q-.16 .14 -.83 0 Q-.14 -.13 0 -1',color))}
  c.setTransform(base,0,0,base,c.canvas.width/2,c.canvas.height/2);c.lineJoin=c.lineCap='round';
  c.fillStyle=won?band(-height/2,height,'#071838','#193b65','#348c9b'):band(-height/2,height,'#100f28','#342649','#995062');
  c.fillRect(-width/2,-height/2,width,height);
  // 客席从第一帧就在右侧。画面镜像，文字在自身坐标系翻回，绝不在落点换人。
  const side=shot.seat%2?-1:1,landing=shot.landing;
  const dock=landing?ease(shot.handoff,1):0;
  const blend=(a,b)=>a+(b-a)*dock;
  c.save();c.scale(side,1);
  const fly=ease(.02,.56),jump=Math.sin(Math.PI*ramp(.27,.73)),crash=ease(.13,.57),burst=ramp(.18,.67);
  flare(-217,-100,370,won?'#258da0':'#884e79');
  for(let i=0;i<106;i++){
    const a=i%5+1,x=((i*131.79+width*3-(won?fly*53:t*5)*a)%width)-width/2,y=((i*273.31+t*8*a)%height)-height/2;
    if(i%7===0)star(x,y,2+a,white,t*.75);else oval(x,y,a*.36+(won?jump*a:0),1.18,'#e0f6ff95');
  }
  // 背景星球、云层与飞船的轨道速度不同。
  move(357-(won?fly:crash)*85,271+t*27,-.34,1,()=>{
    const r=247;
    oval(0,0,437,59,null,won?'#7bd5ec66':'#e5b9ee45',14);oval(0,0,421,52,null,'#edd2e667',2);
    oval(0,0,r,r,band(-r,r*1.55,...(won?['#e1f7ff','#77d4df','#2b7499','#123d65']:['#ffddd0','#df8b81','#8a4966','#482750'])),'#ffe6df96',4);
    c.save();c.clip();for(let i=0;i<11;i++)oval(-99+Math.sin(i*42)*70,-226+i*32,170+65*Math.cos(i),6+i%4*2,'#ffead526');c.restore();
    path('M-438 0C-398 83 395 83 438 0',null,'#ffdab879',10);
  });
  if(won){
    move(-210+fly*90,-42+fly*76,-.55,1+fly*.21,()=>{
      c.globalAlpha=1-.76*dock;
      oval(0,0,245,164,null,'#142343',34);oval(0,0,247,166,null,'#659ac5',15);oval(0,0,233,152,null,mint,5);
      for(let i=0;i<16;i++){const a=tau*i/16+.22*t;move(246*Math.cos(a),166*Math.sin(a),a,.9,()=>path('M-19 -6H12L21 0L12 6H-19Z',i%4?white:amber,ink,3))}
    });
  }else{
    move(-116,-54,-.14,1,()=>{
      c.globalAlpha=1-burst;
      for(let i=0;i<12;i++)move(0,0,i*tau/12,1,()=>{
        c.translate(0,-(128+burst*(83+43*Math.sin(i*3.4))));c.rotate(burst*(i%2?2:-2));
        path('M-32 -4L0 -11L32 -4L20 20L4 11L-9 27Z','#b5deff44','#acdcff',3);
      });
      for(let i=0;i<5;i++)move(0,0,i*1.25,1,()=>path('M6 -10L12 -45L3 -61L25 -80L20 -118',null,'#fff7e4',1+3*burst));
    });
  }
  // 获胜：穿环、起跳、落在舱沿。战败：护盾开裂、失速翻身、缓冲舱接住再回弹。
  const bounce=Math.sin(15*ramp(.56,1))*Math.exp(-6*ramp(.56,1));
  const impact=Math.sin(Math.PI*ramp(.51,.69)),breath=ease(.71,.92);
  // 耳尖在落舱后才垂下，双手抓住安全带，最后慢慢睁眼。头饰仍取本人皮肤。
  function rescued(){
    const fur=band(-60,106,white,'#e4edff','#bad0f1'),edge='#241d59';
    oval(0,43,46,44,band(0,84,accent,glass,shade),edge,5);
    for(const side of [-1,1])move(side*26,-52,side*(.29+1.84*ease(.18,.62)+.39*bounce),1,()=>{
      oval(0,-37,21,53,fur,edge,5);oval(0,-42,11,36,'#ffadc0');oval(-3,-65,4,9,'#ffdfec');
    });
    move(0,-9+10*impact-6*breath,.13*(1-breath),1,()=>{
      oval(0,-6,75,58,band(-65,114,white,accent,shade),edge,5);
      oval(0,-5,66,51,band(-56,83,'#7978d6','#252653'),edge,3);
      oval(6,-3,56,44,fur,edge,3);
      for(const d of [-1,1]){
        oval(6+d*33,12,10,5,'#ffa2b5');
        move(6+d*21,-1,-d*.13,1,()=>{
          if(breath<.22)path('M-8 -1 Q0 6 8 -1',null,edge,4);
          else{oval(0,0,6.7,breath*8,edge);oval(2,-3,2,2,white)}
          path(`M${d*-8} -15 q${d*5} 6 ${d*15} 5`,null,edge,3);
        });
      }
      oval(6,8,3.5,2,'#ed7797');path('M-2 20 Q6 12 14 20',null,edge,3);
      oval(-63,0,14,22,glass,edge,4);oval(-65,-3,7,15,accent);
      c.save();c.translate(0,8);actor(c,skin,t*4,false,0);c.restore();
    });
    for(const d of [-1,1])move(0,0,0,1,()=>{
      c.scale(d,1);path('M49 29L4 63L12 74L55 39Z',amber,edge,3);oval(37,47,15,14,fur,edge,4);
    });
  }
  // 以舱心为原点，兔子、座舱、手势、喷口一起接进真实席位的空间，星海不切镜。
  c.save();
  if(dock){
    const scale=blend(1,landing.k);
    c.translate(blend(-145,landing.x*side),blend(118,landing.y));
    c.scale(scale,scale);c.translate(145,-118);
  }
  const x=won?-555+412*fly:-116-34*crash,y=won?178-68*fly:310-176*ease(.19,.56)+34*bounce;
  const k=won?.39+.61*fly:.77+.23*crash;
  move(x,y,won?-.31*(1-fly):.09*bounce,k,()=>{
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      path('M58 2L137 -46Q166 -57 162 -23L137 74L49 87Z',band(-42,116,white,'#8d9ac9','#555488'),ink,6);
      path('M105 11L150 -27L132 51L102 54Z',glass,ink,4);
      flare(89,80,59,won?mint:coral);oval(89,73,27,15,won?mint:amber,ink,4);
      path(`M68 80Q89 ${126+12*Math.cos(t*74)} 110 80Q88 87 68 80`,won?'#cafff5':'#ffe6b1');c.restore();
    }
    oval(0,10,121,65,band(-57,92,white,'#6978a3'),ink,6);oval(0,-3,105,54,'#162847',ink,5);
    if(!won){oval(0,4,98,49,null,amber,6);flare(0,-39,88,'#f4995d')}
  });
  const ax=won?x+25*jump:-116-34*crash,ay=won?y-72-98*jump:-91+165*crash+39*bounce+17*impact-7*breath;
  move(ax,ay,won?-.13-.35*jump:.47*(1-crash)+.14*bounce,won?k*.92:.84,()=>{
    c.scale(1+(won?.07*jump:.15*impact),1+(won?.10*jump:-.19*impact-.09*bounce));
    if(shot.ship){c.scale(1.36,1.36);actor(c,skin,t*4,won,jump)}
    else if(won)actor(c,skin,t*4,won,jump);else rescued();
  });
  move(x,y,won?-.31*(1-fly):.09*bounce,k,()=>{
    path('M-115 -18Q0 29 115 -18L101 55Q91 85 0 87Q-88 85 -101 55Z',band(-10,110,'#fffefc','#a7c3e4','#67749f'),ink,6);
    path('M-111 -5Q0 36 111 -5L105 18Q0 53 -105 18Z',glass,ink,4);
    path('M-34 19H34L42 56L0 77L-42 56Z',shade,ink,4);
    if(won)star(0,44,24,amber);else path('M-7 25H7V37H20V51H7V64H-7V51H-20V37H-7Z',coral);
    for(const d of [-1,1])oval(d*78,44,12,7,accent,ink,3);
  });
  if(won){
    const u=ramp(.33,.94);c.save();c.globalAlpha=Math.sin(u*Math.PI);
    for(let i=0;i<42;i++){
      const a=i*2.39996,l=(83+i%9*39)*Math.sqrt(u),xx=-153+Math.cos(a)*l,yy=-49+Math.sin(a)*l+89*u*u;
      if(Math.abs(xx+153)<102&&Math.abs(yy)<131)continue;
      star(xx,yy,4+i%5*3,[white,mint,amber,accent][i%4],t*3+i);
    }c.restore();
  }else{
    if(impact>0){
      c.save();c.globalAlpha=impact;
      for(let j=0;j<3;j++)oval(x,y+78+j*12,145+58*ramp(.51,.69)-j*24,14+j*2,null,'#ffdfa2',4-j);
      c.restore();
    }
    for(let i=0;i<4;i++)star(-306+Math.cos(i*1.4+t*8)*29,-118+Math.sin(i*1.4+t*8)*15,5+i%2*4,amber);
  }
  c.restore();
  if(landing?.other&&dock>.20){
    const q=landing.other;
    move(q.x*side,q.y+44*(1-dock),0,q.k,()=>{
      c.globalAlpha=clamp((dock-.20)/.80);
      oval(0,34,103,14,'#12244494',shot.rivalColor,3);
      // 对手落位只做整段平移和淡入。整件着色后再合成，不给每个半透明渐变逐层叠加 alpha。
      c.scale(-1,1);c.drawImage(shot.badge,-144,-176,288,312);
    });
  }
  move(211+73*(1-ease(.33,.61))+58*dock,-29-90*dock,0,1-.25*dock,()=>{
    c.scale(side,1);
        // dock 是平滑插值，不能把它当线性进度和 DOM 标题同时淡入淡出。
    // 前 20% 完全收起演出标题；战报标题在 22% 才出现，不与对手或战报叠字。
    c.globalAlpha=ease(.27,.57)*clamp(1-5*ramp(shot.handoff,1));
    path('M-134 -76H107L136 -47V77H-134Z','#101931da','#dbf2ff3d',2);
    const a=won?mint:'#ffaf9b';path('M-134 -76H-37L-45 -67H-134Z',a);
    c.fillStyle=a;c.textAlign='center';c.font='bold 16px system-ui';c.fillText(won?'V I C T O R Y':'R E C O V E R Y',0,-36);
    c.fillStyle=white;c.font='900 55px system-ui';c.fillText(won?'整场获胜':'整场落败',0,26);
    for(let i=0;i<5;i++)star((i-2)*23,54,5+(2-Math.abs(i-2))*2,a);
  });
  c.restore();
}
