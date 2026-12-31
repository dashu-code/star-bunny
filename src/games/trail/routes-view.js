function trailCell(n){return [121+n%10*121,143+Math.floor(n/10)*94]}
function trailHint(c){
 if(c.kind==='gap')return '到港差 '+(c.value>0?'+':'')+c.value;
 if(c.kind==='free')return '#'+(c.j+1)+'  自选';
 return '#'+(c.j+1)+(c.link<0?(c.value?'  ◆ 变道':'  ○ 直行'):(c.value?'  反于 #':'  同于 #')+(c.link+1));
}
function trailChart(r,t,self){
 const m=trailRoutes.maps[r.level],n=m.switches.length,p=r.crew[self],sim=r.sim,ink='#081127';
 const lanes=trailRoutes.tracks(m,r.mask);
 rr(0,0,W,H,0,grad(0,0,W,H,'#0a2037','#182045','#221833'));glow(514,359,476,'#31478c75');
 for(let i=0;i<150;i++)disk((i*457)%1200,(i*i*23+75)%653,i%4*.51+.35,i%6?'#fff7dd55':'#c7e2ff98');
 text('星图漫游',51,48,33,'#edfaff','left');text('航段 '+(r.success+1)+' / 3',318,49,24,mint);text('步数 '+r.steps,548,49,25,r.steps?amber:pink);
 text('试飞余量 '+r.life,744,49,23,'#a6d9ee');text(Math.ceil(r.time)+' s',1152,48,34,'#fff','right');
 for(const [i,track] of lanes.entries()){
  const c=i?amber:cyan;
  for(const [j,q] of m.switches.entries())if(q.owner===i&&q.via.length===2){
   const other=[q.cell,...(r.mask>>j&1?[]:q.via),q.end];
   g.save();g.setLineDash([8,8]);
   for(let k=1;k<other.length;k++)line(...trailCell(other[k-1]),...trailCell(other[k]),c+'68',4);
   g.restore();
  }
  for(let j=1;j<track.length;j++){
   if(track[j]===track[j-1])continue;
   const [x,y]=trailCell(track[j-1]),[u,v]=trailCell(track[j]);
   line(x,y,u,v,c+'35',15);line(x,y,u,v,c,3);
   local((x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),.9,()=>path('M-7 -8L7 0 -7 8',null,c,3));
  }
  for(const k of track){const [x,y]=trailCell(k);disk(x,y,13,ink,c,3);disk(x,y,4,c)}
  const [x,y]=trailCell(track.at(-1));disk(x,y,24,ink,c,3);glint(x,y,17,c);
 }
 for(const [j,q] of m.switches.entries()){
  const [x,y]=trailCell(q.cell),c=q.owner?amber:cyan,branch=r.mask>>j&1;
  disk(x,y,32,'#213458',p?.cursor===j?'#fff9d5':'#5272a4',p?.cursor===j?6:2);
  if(branch){
   local(x,y,0,1,()=>path('M0 -23L23 0 0 23 -23 0Z',c));text('+'+q.via.length,x,y+1,17,ink);
  }else disk(x,y,16,ink,c,4);
  if(q.pair>=0){const [a,b]=trailCell(m.switches[q.pair].cell);g.save();g.setLineDash([6,9]);line(x+20,y-27,a+20,b-27,violet,3);g.restore();disk(x+20,y-27,7,violet);disk(a+20,b-27,7,violet)}
  disk(x-29,y-26,16,'#07132c',c,2);text(j+1,x-29,y-25,21,'#def6ff');if(r.mark[j]){disk(x+31,y+28,16,inks[s.p[r.mark[j]-1].i]);text('!',x+31,y+29,22,ink)}
 }
 for(const [i,track] of lanes.entries()){
  const c=i?amber:cyan,a=clamp((sim?.t||0)-(i?r.lag:0),0,track.length-1),k=Math.floor(a),[x,y]=trailCell(track[k]),[u,v]=trailCell(track[k+1]??track[k]);
  local(x+(u-x)*(a-k),y+(v-y)*(a-k),Math.atan2(v-y,u-x),1,()=>{glow(0,0,44,c+'79');path('M-21 -22L31 0 -21 22 -11 0Z','#e9f9ff',ink,3);path('M-17 -17L18 0 -17 17 -6 0Z',c);oval(5,0,8,6,'#13345d')});
 }
 const issue=sim?.stop&&sim.t>=sim.stop.t?sim.stop:r.bad;
 if(issue){const [x,y]=trailCell(issue.cell);disk(x,y,38+4*Math.cos(t*9),'#ff567728',pink,5)}
 const signed=v=>(v>0?'+':'')+v;
 const gap=trailRoutes.gap(...lanes,r.lag),count=r.crew.length;
 rr(930,86,247,475,23,'#07132cf2','#405289',2);
 text(p?'我的航标 · '+(s.p[self].i+1)+'P':'观战 · 已公开',1053,118,23,'#fff');
 const jobs=r.signals.filter(c=>c.j%count===self||r.mark[c.j]===c.j%count+1);
 for(const [j,c] of jobs.entries()){
  const owner=c.j%count,shared=r.mark[c.j]===owner+1,y=158+j*33;
  const color=inks[s.p[owner].i];
  if(p?.cursor===c.j)rr(940,y-15,225,30,7,'#344068');
  disk(958,y,10,shared?color:ink,color,3);text(trailHint(c),981,y,22,color,'left');
 }
 text('○ 原路  ◆ 绕行 / 等拍',1053,422,18,'#c2d4ef');
 rr(944,441,218,101,14,p?.cursor===n?'#514359':'#1e3049',p?.cursor===n?amber:'#416384',2);
 text('黄船 +'+r.lag+' 拍',1053,469,24,amber);
 text('黄到 − 蓝到  '+signed(gap),1053,501,20,'#def6ff');
 text('含绕行 +2 / 等待 +1',1053,526,16,'#a5bddb');
 rr(0,578,W,82,0,ink);text(sim?sim.demo?'预演中 · 任意指令退出':'执行航线':issue?issue.why+' · 可撤销':p?.cursor===n?'当前：起航时差':'岔口 '+((p?.cursor??0)+1)+' · ↓ 标记共享',51,620,24,issue?pink:mint,'left');
 for(const [i,q] of r.crew.entries()){const x=472+121*i,j=s.p[i];rabbit(j.i,x,623,.28,1,0,t,true,j.skin);text(r.ready.includes(i)?'✓':q.cursor===n?'时差':'#'+(q.cursor+1),x+48,620,21,inks[j.i])}
 text('确认 '+r.ready.length+'/'+r.crew.length,1147,620,23,'#ffddb4','right');
}
const trailRefit={name:'星图漫游 · 错峰航道',get rules(){return trailRoutes},draw:trailChart,
 brief:'选择自己的航标按 ↓ 共享。○ 直行，◆ 绕行或等待。',keys:'左右选岔口　空格旋转　↑ 预演　↓ 标记　E 撤销　Q 执行',
 grades:['分席航标 · 额外 4 步','关联与自选 · 额外 2 步','联锁与相位 · 最短步数'],
 help:['每人拿到不同航标。选中自己负责的编号或时差再按 ↓ 标记，实心圆表示共享给队友；空心圆是仅自己可见。紫色虚线会连动下一门。','左右选岔口，空格切换；也可点选再点一次。○ 原路，◆ 走虚线绕行两拍或等一拍。同于 / 反于只看 ○ 和 ◆ 是否相同。自选门要自己权衡剩余步数和避碰。','最后一格切换黄船晚 0–3 拍出发。到港差 = 黄船到达拍 − 蓝船到达拍，例如 +2 表示黄晚两拍。预演只查同格和对穿，不会泄露别人的条件；可撤销重排，改动清票，全员确认后飞行。'],
 pick(r,x,y){if(x>936&&y>=433&&y<546)return trailRoutes.maps[r.level].switches.length;
  return trailRoutes.maps[r.level].switches.findIndex(q=>{const [a,b]=trailCell(q.cell);return Math.hypot(x-a,y-b)<55})},
 buttons:()=>['切换 ␣','撤销 E','执行 Q',true],ending:r=>r.done===1?'两船安全到达，三段航线已贯通':r.life?'航窗已过，缩短讨论后先预演':'试飞余量耗尽，注意相位与互锁'
};
