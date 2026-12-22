// 专用静态封面。共享大厅由维护端接线：在 360×160 逻辑画布调用一次。
function bunnyWorldPoster(c,w=360,h=160){
  c.save();c.scale(w/360,h/160);
  const sky=c.createLinearGradient(0,0,0,160);
  ['#272660','#b777ac','#ffbd93'].forEach((color,i)=>sky.addColorStop(i/2,color));
  c.fillStyle=sky;c.fillRect(0,0,360,160);
  function oval(x,y,a,b,color,tilt=0){c.beginPath();c.ellipse(x,y,a,b,tilt,0,Math.PI*2);c.fillStyle=color;c.fill();}
  function box(x,y,a,b,col,r=2){c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=col;c.fill();}
  for(let i=0;i<54;i++)oval((i*83)%360,(i*i*17)%135,1,.94,'#fff5d5');
  oval(267,39,28,28,'#ffe9ad');oval(174,150,161,59,'#416895');oval(174,138,164,57,'#86d7b5');
  for(const x of [67,279,304]){box(x,68,8,47,'#935966');oval(x+3,74,24,27,'#547e94');oval(x,69,24,26,x<200?'#9fd79f':'#ef9eae');}
  box(192,54,81,58,'#ffd39c');box(223,79,21,33,'#585184');
  for(let i=0;i<4;i++)box(183+i*7,57-8*i,99-14*i,11,i%2?'#748fd3':'#506ab1');
  box(215,43,34,22,'#fff7c9');c.beginPath();c.moveTo(215,43);c.lineTo(232,57);c.lineTo(249,43);c.fillStyle='#e48373';c.fill();
  oval(132,133,37,13,'#539a8e');oval(132,110,27,28,'#426fbd');
  for(const d of [-1,1]){oval(132+d*18,42,11,32,'#fff8ec',d*.19);oval(132+d*18,41,5,21,'#ffb5ae',d*.19);}
  oval(132,77,38,33,'#fff8ec');oval(132,52,34,9,'#467ec4');oval(132,52,6,6,'#ffdf79');
  for(const d of [-1,1]){oval(132+d*12,80,3,5,'#422c49');oval(132+d*22,89,5,3,'#ffacb6');}
  box(100,104,63,9,'#f25769');box(105,110,14,18,'#f57869');
  for(let i=0;i<11;i++){
    const x=42+i*27,y=145+Math.sin(i*3.74)*9;
    for(let j=0;j<5;j++)oval(x+7*Math.cos(j*1.257),y+7*Math.sin(j*1.257),6,6,['#ff819b','#ffc350','#a48cff'][i%3]);
    oval(x,y,5,5,'#fff1b0');
  }
  c.restore();
}
