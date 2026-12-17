const chart=[2,1,0,1,2,3,4,3,2,2,1,3,4,2,0,1,2,4,3,2,1,0,2,3,4,3,1,0,2,4,3,1,2];
const melody=chart.map((lane,i)=>({i,x:240+180*lane,lane,at:2.75+i*1.29}));
function noteArt(x,y,c,k=1){local(x,y,.1,k,()=>{
 glow(0,0,53,c+'85');disk(0,0,25,'#101c3b',c,2);oval(-5,8,9,6,c,null,1,-.41);path('M2 6V-14L12 -10',null,c,4.4);
})}
function musicScene(p,t){
 for(let i=0;i<5;i++){
  const x=240+180*i,c=flowers[i],target=melody[p.index]?.lane===i;
  rr(x-83,102,166,458,16,c+(target?'20':'09'),c+(target?'85':'22'));disk(x,500,44,c+'0c',c+'85',2);text(['低','♪','♬','♪','高'][i],x,137,19,c);
  if(target)glow(x,500,129,c+'61');
 }
 line(150,500,1050,500,'#e9fffe81',2);
 for(const a of melody){const y=500+(s.elapsed-a.at)*163;if(a.i<p.index||y<105||y>558)continue;
  const c=flowers[a.lane];line(a.x,y-64,a.x,y,c+'54',9);noteArt(a.x,y,c,1.13);
 }
 for(let i=0;i<12;i++){const h=20+Math.sin(i*2.1+t*3)*14;for(const x of [70,1130])line(x-h,170+i*29,x+h,170+i*29,cyan+'56',4)}
}
const musicRules = {
 stage:startMellow, tick:mellowTick, draw:musicScene,
 target:p=>melody[p.index],
 collect(p,dt){
   const note=melody[p.index];if(!note)return;
   if(s.elapsed>note.at+.27)p.index++;
   else if(s.elapsed>=note.at-.23&&Math.abs(p.x-note.x)<82){reward(p,false,note.lane);p.index++}
 }
};
