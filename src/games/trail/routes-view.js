function trailCell(n){return [121+n%10*121,143+Math.floor(n/10)*94]}
function trailChart(r,t,self){
 const m=trailRoutes.maps[r.level],n=m.switches.length,p=r.crew[self],sim=r.sim,ink='#081127';
 rr(0,0,W,H,0,grad(0,0,W,H,'#0a2037','#182045','#221833'));glow(514,359,476,'#31478c75');
 for(let i=0;i<150;i++)disk((i*457)%1200,(i*i*23+75)%653,i%4*.51+.35,i%6?'#fff7dd55':'#c7e2ff98');
 text('星图漫游',51,48,33,'#edfaff','left');text('航段 '+(r.success+1)+' / 3',318,49,24,mint);text('步数 '+r.steps,548,49,25,r.steps?amber:pink);
 text('试飞余量 '+r.life,744,49,23,'#a6d9ee');text(Math.ceil(r.time)+' s',1152,48,34,'#fff','right');
 for(const [i,track] of [m.a,m.b].entries()){
  const c=i?amber:cyan;
  for(let j=1;j<track.length;j++){
   const [x,y]=trailCell(track[j-1]),[u,v]=trailCell(track[j]);
   line(x,y,u,v,c+'35',15);line(x,y,u,v,c,3);
   local((x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),.9,()=>path('M-7 -8L7 0 -7 8',null,c,3));
  }
  for(const k of track){const [x,y]=trailCell(k);disk(x,y,13,ink,c,3);disk(x,y,4,c)}
  const [x,y]=trailCell(track.at(-1));disk(x,y,24,ink,c,3);glint(x,y,17,c);
 }
 for(const [j,q] of m.switches.entries()){
  const [x,y]=trailCell(q.cell),c=q.owner?amber:cyan,rot=q.turn*pi/2+(r.mask>>j&1?pi:0);
  disk(x,y,32,'#213458',p?.cursor===j?'#fff9d5':'#5272a4',p?.cursor===j?6:2);
  local(x,y,rot,1,()=>path('M-17 -4H1V-14L19 0 1 14V4H-17Z',c));
  if(q.pair>=0){const [a,b]=trailCell(m.switches[q.pair].cell);g.save();g.setLineDash([6,9]);line(x+20,y-27,a+20,b-27,violet,3);g.restore();disk(x+20,y-27,7,violet);disk(a+20,b-27,7,violet)}
  text(j+1,x-31,y-28,20,'#def6ff');if(r.mark[j]){disk(x+31,y+28,16,inks[s.p[r.mark[j]-1].i]);text('!',x+31,y+29,22,ink)}
 }
 for(const [i,track] of [m.a,m.b].entries()){
  const c=i?amber:cyan,a=clamp((sim?.t||0)-(i?r.lag:0),0,track.length-1),k=Math.floor(a),[x,y]=trailCell(track[k]),[u,v]=trailCell(track[k+1]??track[k]);
  local(x+(u-x)*(a-k),y+(v-y)*(a-k),Math.atan2(v-y,u-x),1,()=>{glow(0,0,44,c+'79');path('M-21 -22L31 0 -21 22 -11 0Z','#e9f9ff',ink,3);path('M-17 -17L18 0 -17 17 -6 0Z',c);oval(5,0,8,6,'#13345d')});
 }
 const issue=sim?.stop&&sim.t>=sim.stop.t?sim.stop:r.bad;
 if(issue){const [x,y]=trailCell(issue.cell);disk(x,y,38+4*Math.cos(t*9),'#ff567728',pink,5)}
 rr(932,101,233,459,23,'#07132cde','#405289',2);text('我的航标',1048,143,24,'#fff');
 const jobs=m.switches.map((q,i)=>({...q,i})).filter(q=>q.i%r.crew.length===self);
 for(const [j,q] of jobs.entries()){
  const y=184+j*35;text('岔口 '+(q.i+1),965,y,21,'#bddff6','left');local(1114,y,q.turn*pi/2,1,()=>path('M-15 -4H0V-12L16 0 0 12V4H-15Z',q.owner?amber:cyan));
 }
 rr(949,445,200,80,14,p?.cursor===n?'#4c4352':'#1e3049',p?.cursor===n?amber:'#416384',2);
 text('黄船 +'+r.lag+' 拍',1049,473,23,amber);text(self===(n%r.crew.length)?'落闸要求 +'+m.lag:'对照队友航标',1049,504,18,'#bee3f5');
 rr(0,578,W,82,0,ink);text(sim?sim.demo?'预演中 · 任意指令退出':'执行航线':issue?issue.why+' · 可撤销':p?.cursor===n?'当前：起航时差':'当前：岔口 '+((p?.cursor??0)+1),51,620,24,issue?pink:mint,'left');
 for(const [i,q] of r.crew.entries()){const x=472+121*i,j=s.p[i];rabbit(j.i,x,623,.28,1,0,t,true,j.skin);text(r.ready.includes(i)?'✓':q.cursor===n?'时差':'#'+(q.cursor+1),x+48,620,21,inks[j.i])}
 text('确认 '+r.ready.length+'/'+r.crew.length,1147,620,23,'#ffddb4','right');
}
const trailRefit={name:'星图漫游 · 双航道',get rules(){return trailRoutes},draw:trailChart,
 brief:'交换航标，校准岔口和黄船时差，预演后全员确认。',keys:'左右选岔口　空格旋转　↑ 预演　↓ 标记　E 撤销　Q 执行',
 grades:['基础航道 · 额外 4 步','定时闸门 · 额外 2 步','互锁岔口 · 刚好够用的步数'],
 help:['每人只能看自己分到的航标。告诉队友岔口方向，或标记要处理的格子。紫色虚线表示转动时会连动另一格。','用左右方向选岔口，或者点选后再点一次旋转。最后一项调整黄船延迟，不要撞船或错过落闸。','预演不扣试飞次数，错误时圈住出错位置。改动取消所有已投票，全部确认后正式飞行；连续完成三段。'],
 pick(r,x,y){if(x>936&&y>=433&&y<546)return trailRoutes.maps[r.level].switches.length;
  return trailRoutes.maps[r.level].switches.findIndex(q=>{const [a,b]=trailCell(q.cell);return Math.hypot(x-a,y-b)<55})},
 buttons:()=>['旋转 ␣','撤销 E','执行 Q',true],ending:r=>r.done===1?'两船安全到达，三段航线已贯通':r.life?'航窗已过，缩短讨论后先预演':'试飞余量耗尽，注意相位与互锁'
};
