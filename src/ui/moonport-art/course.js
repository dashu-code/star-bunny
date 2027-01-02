// 航标只读本席和已经由原规则公开的条目。复用原岔口和时差格的点击区域。
function bridgeCourse(r,self,p,n,sim,issue,lanes){
 const f=bridge.font,ink='#07182b',gap=trailRoutes.gap(...lanes,r.lag),count=r.crew.length;
 const jobs=r.signals.filter(c=>c.j%count===self||r.mark[c.j]===c.j%count+1);
 const signed=v=>(v>0?'+':'')+v,step='航段 '+(r.success+1)+'/3',ident=p?(s.p[self].i+1)+'P 你':'观战';
 bridge.bar(43,[[ident,mint],[step],['步 '+r.steps,amber],['余 '+r.life,cyan],[Math.ceil(r.time)+'s']],86);
 rr(921,90,270,475,20,ink,'#4c758a',3);
 const names=['○','◆','自选'];
 for(const [i,c] of jobs.entries()){
  const who=c.j%count,shared=r.mark[c.j]===who+1,k=inks[s.p[who].i],y=112+Math.min(42,296/Math.max(1,jobs.length-1))*i;
  const v=c.kind==='gap'?signed(c.value):c.kind==='free'?names[2]:c.link<0?names[+!!c.value]:(c.value?'反':'同')+(c.link+1);
  if(p?.cursor===c.j)rr(930,y-20,252,40,6,'#2c4b63');
  disk(947,y,10,shared?k:ink,k,3);text(c.j===n?'差':c.j+1,986,y,f,k);text(v,1095,y,f,'#f4f8ff');
 }
 rr(935,438,242,112,14,p?.cursor===n?'#594331':'#17354c',p?.cursor===n?amber:'#517380',3);
 text('黄 +'+r.lag+' 拍',1056,466,f,amber);text('到港差 '+signed(gap),1056,516,f,'#def6ff');
 const label=sim?sim.demo?'预演中':'执行中':issue?issue.why:p?.cursor===n?'时差':p?'岔口 '+(p.cursor+1):'观战';
 bridge.bar(619,[[label,issue?pink:mint],...r.crew.map((q,i)=>[r.ready.includes(i)?'✓':q.cursor===n?'差':'#'+(q.cursor+1),inks[s.p[i].i]]),['确认 '+r.ready.length+'/'+count,amber]],82);
 bridge.compass(ident+' · '+step,label+'   黄船晚 '+r.lag+' 拍','○ 直行   ◆ 变道   实心标记已共享');
}
