// 只读已经生效的状态。输入者仍走原 move / clash、护盾和皮肤技能冷却。
function zoneDrive(i,level,c){
 const r=s.field,p=s.p[i],b=s.p[1-i],spot=zoneSpot(r),seg=zoneSegment(r);
 const d=dxy(p,b),near=dxy(p,spot),other=dxy(b,spot),time=zoneETA(r),lock=zoneLock(r);
 const ready=!p.stun&&!p.burst,canRush=ready&&!p.cd&&!p.guard;
 const lead=Math.min(time,[.06,.26,.36][level]+Math.min(.63,near/570));
 let target=zoneSpot(r,lead),plan='hold';
 const chase=dxy(p,seg.pad),arrival=Math.max(0,chase-zoneSwitchRadius+6)/296;
 const unclaimed=r.by===-1,opportunity=unclaimed&&(p.cd>arrival+.46||p.sd>arrival+1.9)&&p.guard<arrival+.27;
 // 只在已经离站或贴近扳手一侧且有把握及时回切时出手。对手蓄势、有盾时不硬撞。
 // 反踩只改线，不再刷新冲撞；在半路不能因为上帧跨过了距离阈值而折回。
 const lever=level&&ready&&lock>arrival+.045&&r.cool<=0&&!r.inside&&r.by!==i&&s.t>arrival+.52;
 const crowded=other<158,flank=near>93&&chase<near+38;
 const worth=opportunity&&crowded&&chase<=(level===2?161:107)&&b.guard<arrival+.1&&b.sd>arrival+.24;
 const cutBack=flank&&unclaimed&&chase<101&&r.lane===0&&dxy(seg.pad,zoneSpot({...r,lane:1},lock+.56))<210;
 const quickExit=unclaimed&&r.lane===1&&r.bank[i]>r.bank[1-i]+3&&chase<115&&near>111;
 if(lever&&(worth||cutBack||quickExit)){
  target=seg.pad;plan='switch';
 }else if(level&&r.by===i&&r.cool>0&&near>80){
  target=zoneSpot(r,Math.min(time,Math.max(.19,(near-30)/344)));plan='cut';
 }else if(level&&near>zoneRadius&&other<142){
  target=zoneSpot(r,Math.min(time,.23+near/295));plan='cut';
 }else if(level===2&&near<90&&other<130){
  // 在前缘卡位，逼迫追击方从后追进。护盾尚在时不乱交冲撞。
  const a=zoneSpot(r,Math.min(time,.39));target={x:a.x+(spot.x-b.x)*.18,y:a.y+(spot.y-b.y)*.18};
 }
 const rock=s.items.some(o=>o.type==='rock'&&Math.hypot(o.x-p.x+o.vx*.16,o.y-p.y+o.vy*.16)<59);
 const imminent=b.burst&&d<224&&(p.x-b.x)*b.vx+(p.y-b.y)*b.vy>0;
 const guard=ready&&!p.sd&&!p.immune&&(rock||imminent||level===2&&time<.82&&near<94&&d<142&&!b.cd)&&Math.random()<[.19,.66,.97][level];
 if(guard){c.block=true;plan='shield'}
 if(!guard&&canRush&&plan!=='switch'){
  if(d<(r.by===i&&r.cool?252:219)&&other<156&&!b.gold&&!b.immune&&(!level||!b.guard)&&!b.burst&&Math.random()<[.09,.54,.96][level]){
   const aim=[0,.62,.95][level]*Math.max(0,d-47)/1180;
   target={x:b.x+b.vx*aim,y:b.y+b.vy*aim};c.dash=true;plan='bump';
  }else if(dxy(p,target)>253&&d>245&&Math.random()<[.015,.13,.41][level])c.dash=true;
 }
 const x=target.x-p.x,y=target.y-p.y,n=Math.max(Math.hypot(x,y),24);c.x=x/n;c.y=y/n;
 return plan;
}
