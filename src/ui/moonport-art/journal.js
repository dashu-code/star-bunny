// 只读当前作品：空街时展示三处藏品；近桌时在既有空隙同步画出真正插入的花。
// 近景花梗有时在横屏上沿之外，不靠移镜头或把场地上的花挪到别处来展示。
function travelNote(root){
 const paper=document.createElement('canvas');paper.className='travelNote';paper.hidden=true;paper.height=88;paper.setAttribute('role','img');
 const actions=root.querySelector('.actions'),panel=root.querySelector('.context');actions.before(paper);
 const c=paper.getContext('2d');let prior='';
 function oval(x,y,w,h,color,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function box(x,y,w,h,color,r=1){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
 function text(word,x,y,color){c.fillStyle=color;c.font='600 13px system-ui';c.fillText(word,x,y)}
 function petal(x,y,color,r){
  for(let i=0;i<5;i++){const a=1.256637*i;oval(x+Math.sin(a)*r,y+Math.cos(a)*r,.84*r,1.11*r,color,-a)}
  oval(x,y,r*.74,r*.74,'#ffe38e');oval(x-1,y-1,r*.33,r*.33,'#fff4cb');
 }
 function posy(x,y,color,r){
  c.save();c.translate(x,y);c.scale(r,r);box(-1,1,2,14,'#54b49d');oval(-4,10,5,2.5,'#8ec97b',.5);oval(4,7,5,2.5,'#6dc596',-.58);petal(0,0,color,4);c.restore();
 }
 function paintTable(s){
  oval(27,39,23,3,'#071b25');
  for(const [i,n] of s.vase.entries()){
   const offset=i-(s.vase.length-1)/2;
   c.save();c.translate(27,26);c.rotate(offset*.72);posy(0,-15,palette[n],1);c.restore();
  }
  oval(27,31,10,9,'#246987');oval(27,30,10,8,'#7acdcd');oval(23,29,2,3,'#d3f8db',.51);
  box(21,21,12,4,'#e8a351');box(19,20,16,2,'#ffdfa1');
  const label='插花  '+s.vase.length+' / 3';text(label,60,26,'#ffe2ad');
  return label+' · '+(s.vase.map(n=>names[n]).join('、')||'空瓶');
 }
 function paintStreet(n,a,h){
  const dark='#192c39',gold='#ffc26c';
  for(const dx of [0,111,222]){oval(dx+21,22,19,19,dark);oval(dx+21,21,17,17,'#446060');oval(dx+21,21,15,15,'#1a3540')}
  posy(21,18,'#ff9480',1.09);
  c.save();c.translate(132,22);c.rotate(-.19);box(-12,-9,24,18,'#f0ac6b');box(-10,-8,20,14,'#ffefbf');
  c.beginPath();c.moveTo(-10,-7);c.lineTo(0,.5);c.lineTo(10,-7);c.lineWidth=1.6;c.strokeStyle='#cf7457';c.stroke();oval(0,1,3,3,'#ee8357');c.restore();
  box(242,9,2,26,gold);oval(243,21,9,10,'#e7714f');oval(243,21,5,10,gold);oval(243,21,2,8,'#ffe699');box(237,10,12,3,'#eca65d');box(237,29,12,3,'#e6ad61');
  const lines=['花园 '+n,'相册 '+a,'花灯 '+h];lines.forEach((v,i)=>text(v,46+i*111,26,'#f2e6c8'));
  return lines.join('，');
 }
 return (s,garden,free)=>{
  const table=free&&nearby(s,'vase')&&s.rest===-1&&panel.childElementCount<=2;
  const street=free&&!garden&&!inside(s)&&s.z<4.2&&!panel.childElementCount;
  paper.hidden=!(table||street);if(paper.hidden)return;
  const entries=table?s.vase:[s.meadow.length+s.flowers.filter(colorId).length,s.album.length,s.tide.hung.filter(v=>v>=0).length];
  const key=(table?'v':'s')+entries.join(':');if(prior===key)return;prior=key;
  paper.dataset.kind=table?'table':'street';paper.width=table?316:668;c.setTransform(2,0,0,2,0,0);
  paper.setAttribute('aria-label',table?paintTable(s):paintStreet(...entries));
 };
}
