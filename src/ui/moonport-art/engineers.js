// 屏幕坐标只在画面上拉开，脚下的连线一直指回真实操作点。上下两条仪表带是保留区。
function bridgeEngineers(r,t,self,plates){
 const {pos,room}=arkRescue,panels=Array.from({length:6},()=>[]),ink='#0b1928';
 for(const [i,p] of r.crew.entries())panels[room(p.x,p.y)].push({i,p});
 for(const [j,group] of panels.entries()){
  const [x,y]=pos(j);
  group.sort((a,b)=>a.p.x-b.p.x||a.i-b.i);
  // 位置相近的四人稳定按席位排列，不在同一坐标交换闪烁。
  if(group.length>1&&group.at(-1).p.x-group[0].p.x<40)group.sort((a,b)=>a.i-b.i);
  let left=x-119;
  for(const [n,a] of group.entries()){
   a.x=clamp(a.p.x,left,x+119-76*(group.length-1-n));left=a.x+76;
   // 兔耳最高点在身体上方约 42，给上沿铭牌再留 3 个单位，不被覆顶。
   a.y=clamp(a.p.y-13,y-9,y-5);
   const tint=inks[s.p[a.i].i];
   line(a.p.x,a.p.y,a.x,a.y+17,tint,3);disk(a.p.x,a.p.y,6,tint,ink,2);
   if(a.i===self&&Math.hypot(a.p.x-a.x,a.p.y-a.y-17)>22)disk(a.p.x,a.p.y,14,null,'#ffea9a',4);
  }
  for(const {i,p:q,x:u,y:v} of group){
   const a=s.p[i],c=inks[a.i],mine=i===self,act=harbourStage.pose(q,t,i);
   oval(u,v+17,29,8,ink,mine?'#ffea9a':c,3);
   if(q.flash>0)disk(u,v,31+(1-q.flash/.6)*18,null,c+'99',3);
   rabbit(a.i,u,v+Math.sin(t*4+i),.30,act.dir,q.flash>0?.12:0,t,true,a.skin,act);
   if(q.part){rr(u+8,v+2,23,18,3,'#ffac52',ink,3);rr(u+16,v+2,6,18,1,'#ffebb9')}
   const size=Math.max(24,bridge.font),w=mine?72:64;
   rr(u-w/2,y+32-size/2-1,w,size+2,8,mine?'#ffe7b5':ink,c,2);
   text((a.i+1)+'P',u,y+32,size,mine?ink:c);
  }
 }
 for(const {j,air,c,job,active,lit}of plates){
  const [x,y]=pos(j),size=Math.max(24,bridge.font),k=active?amber:'#466981';
  rr(x-153,y-101,306,46,8,ink);text(arkRescue.names[j],x-142,y-78,size,'#eef7f8','left');
  text(Math.ceil(air)+'%',x+142,y-78,size,c,'right');
  if(size<33)meter(x+4,y-82,48,8,air/100,c);
  rr(x-142,y+54,284,47,10,active?'#52392f':ink,k,active?4:2);
  text(job,x,y+77,size,active?'#fff2c1':lit?c:'#c9dfe6');
  if(active)for(const sign of [-1,1])local(x+sign*126,y+77,0,sign,()=>path('M3 -7L-4 0 3 7',null,'#ffea99',4));
 }
}
