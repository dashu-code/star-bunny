// 只读已经生效的状态。输入者仍走原 move / clash、护盾和皮肤技能冷却。
function zoneDrive(i,level,c){
 const r=s.field,p=s.p[i],b=s.p[1-i],spot=zoneSpot(r),seg=zoneSegment(r);
 const d=dxy(p,b),near=dxy(p,spot),other=dxy(b,spot),time=zoneETA(r),lock=zoneLock(r);
 const ready=!p.stun&&!p.burst,canRush=ready&&!p.cd&&!p.guard;
 const lead=Math.min(time,[.06,.26,.36][level]+Math.min(.63,near/570));
 let target=zoneSpot(r,lead),plan='hold';
 const chase=dxy(p,seg.pad),until=chase/295;
 // 有积累、就要被截时改快线；空仓落后或对方在前面蹲闸时，改道多守一程。
 const pressure=other<215||dxy(b,seg.gate)<155;
 const wantLong=r.bank[i]+2<r.bank[1-i]||other>260&&dxy(b,seg.gate)<160;
 const lever=lock>until+.09&&lock<2.35&&!r.cool&&!r.inside&&r.by!==i&&chase<385;
 if(level&&lever&&r.lane!==Number(wantLong)&&pressure&&
    (level===1?near>155:near>118||other<112&&p.cd>1.2&&r.bank[i]<4||r.by===1-i&&chase<181)){
  target=seg.pad;plan='switch';
 }else if(level&&near>zoneRadius&&other<142){
  target=zoneSpot(r,Math.min(time,.23+near/295));plan='cut';
 }else if(level===2&&near<90&&other<130){
  // 在前缘卡位，逼迫追击方从后追进。护盾尚在时不乱交冲撞。
  const a=zoneSpot(r,Math.min(time,.39));target={x:a.x+(spot.x-b.x)*.18,y:a.y+(spot.y-b.y)*.18};
 }
 const rock=s.items.some(o=>o.type==='rock'&&Math.hypot(o.x-p.x+o.vx*.16,o.y-p.y+o.vy*.16)<59);
 const imminent=b.burst&&d<224&&(p.x-b.x)*b.vx+(p.y-b.y)*b.vy>0;
 const guard=ready&&!p.sd&&(rock||imminent||level===2&&time<.82&&near<94&&d<142&&!b.cd)&&Math.random()<[.19,.66,.97][level];
 if(guard){c.block=true;plan='shield'}
 if(!guard&&canRush){
  if(d<219&&other<156&&!b.gold&&!b.immune&&(!level||!b.guard)&&!b.burst&&Math.random()<[.09,.54,.96][level]){
   const aim=[0,.62,.95][level]*Math.max(0,d-47)/1180;
   target={x:b.x+b.vx*aim,y:b.y+b.vy*aim};c.dash=true;plan='bump';
  }else if(dxy(p,target)>253&&d>245&&Math.random()<[.015,.13,.41][level])c.dash=true;
 }
 const x=target.x-p.x,y=target.y-p.y,n=Math.max(Math.hypot(x,y),24);c.x=x/n;c.y=y/n;
 return plan;
}
