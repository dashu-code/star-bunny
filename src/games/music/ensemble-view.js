// 房主的拍面就是判定时间。长按条的头与尾分别穿过下方判定盘，不在显示侧加分。
function ensembleDraw(r,t,self){
 const n=r.crew.length,cols=Math.max(n,2),dx=Math.min(244,956/cols),at=j=>600+(j-(n-1)*.5)*dx,hit=485;
 const speed=clamp(113/r.beat,181,259),y=time=>hit-(time-r.t)*speed,phase=(r.t-2.2)/r.beat;
 const accent=inks[s.p[self]?.i??0],pulse=(1+Math.cos(phase*TAU))*.5;
 rr(0,0,W,H,0,grad(0,0,W,H,'#0e122b','#2e1747','#111332'));
 for(let i=0;i<88;i++){const u=i*593%1200,v=i*113%660;disk(u,v,1+i%2,'#fffdee48');if(i%7===0)glint(u,v,5+2*pulse,'#959cff99')}
 for(const sign of [-1,1])for(let k=0;k<16;k++){
  const h=29+Math.abs(95*Math.sin(k*.93+t*2))*pulse;rr((sign>0?1112:22)+k%4*15,132+(k>>2)*103-h*.125,9,h,4,accent+'52');
 }
 rr(0,0,W,81,0,'#090f24');text('流光合奏',46,41,32,'#f3faff','left');text('连击 '+r.combo,329,41,26,amber);text('交接 '+r.passes,520,41,25,mint);
 text('共鸣',682,41,22,pink);meter(735,32,209,16,r.energy/100,pink);text(Math.ceil(r.time)+' s',1142,41,32,'#fff','right');
 g.save();g.beginPath();g.rect(0,87,W,490);g.clip();
 for(const [i,p] of r.crew.entries()){
  const x=at(i),c=inks[s.p[i].i],mine=i===self;
  rr(x-dx*.455,94,dx*.91,475,25,grad(x,92,x,557,'#0c1430',mine?c+'42':'#18203e'),mine?c:'#574d87',mine?4:2);
  for(let j=Math.floor(phase)-1;j<phase+7;j++){const Y=y(2.2+j*r.beat);line(x-dx*.41,Y,x+dx*.41,Y,j%4?'#8995c238':c+'77',j%4?2:4)}
  glow(x,hit,68+16*pulse,c+'73');disk(x,hit,33+4*pulse,p.pressed?c:'#101b36',c,4);disk(x,hit,14,p.pressed?'#102040':c);
 }
 for(const [j,a] of r.notes.entries()){
  const x=at(a.i),Y=y(a.at),end=y(a.at+a.hold),c=inks[s.p[a.i].i];
  if(a.grade||end>576||Y<56)continue;
  if(a.hold){const held=r.crew[a.i].holding===j;rr(x-16,end,32,Math.max(1,(held?hit:Y)-end),14,held?amber:c+'a9',c,2);disk(x,end,17,'#211437',c,4);if(held)continue}
  if(a.pass){
   const v=r.notes[j-1],u=at(v.i);if(u!==x){g.save();g.setLineDash([5,8]);line(u,y(v.at),x,Y,'#ffdf9aa8',4);g.restore()}
   local(x,Y,0,1,()=>path('M-38 0L0 -19 38 0 0 19Z',amber,'#fff6db',4));
  }else{rr(x-36,Y-12,72,24,12,c,'#e5ffff',3);rr(x-23,Y-8,37,5,3,'#ffffffa7')}
 }
 for(const [i,p] of r.crew.entries()){
  const x=at(i),c=inks[s.p[i].i],mine=i===self;
  if(p.word&&r.t-p.at<.45){const q=p.word==='漏'||p.word==='空拍';rr(x-62,354,124,45,18,'#091431dc');text(p.word,x,375,27,q?pink:amber)}
  const a=s.p[i];rabbit(a.i,x-43,538-pulse*4,.29,1,0,t,true,a.skin);text((a.i+1)+'P'+(mine?' · 你':p.bot?' AI':''),x+23,538,21,c);
 }
 g.restore();rr(0,583,1200,77,0,'#0b1126');
 text('命中 '+r.hits+' / '+r.notes.length,55,620,25,'#cddaff','left');
 const target=Math.ceil(r.notes.length*r.quota);meter(319,611,437,15,(r.hits-r.noise*.75)/target,accent);
 text(self<0?'观战':r.crew[self].holding>=0?'按住 · 尾环到底松手':'仅点自己的拍 · 菱形接力',1144,618,23,accent,'right');
}
const musicRefit={name:'流光合奏 · 接力声部',get rules(){return musicEnsemble},draw:ensembleDraw,
 brief:'击打自己声部的落点，长条按住到尾环，金色菱形接力。',keys:'空格 / D / 触屏按下并松开 · 只打自己的声部 · 大厅可校准',
 grades:['88 BPM · 基本节拍','109 BPM · 切分与交接','129 BPM · 密集错拍与双交接'],
 help:['开局前可点节奏校准，听到短音、看见亮光时敲六次。每人看准自己的发光声部，按空格、D、拍键或游戏画面任意位置。','短音在色块中心落到圆环时轻触，长条按到尾环再松开。菱形必须接住上一位的命中，才能累计有效交接。','漏拍和空拍会断连、掉共鸣。三档目标为 54%、71%、81%，空拍扣分。标准与挑战还要求交接成功和共鸣。'],
 buttons:()=>['打拍 ␣'],ending:r=>(r.done===1?'合奏达成':'合奏中断')+' · 命中 '+r.hits+' / '+r.notes.length+' · 交接 '+r.passes+' · 最大连击 '+r.chain
};
