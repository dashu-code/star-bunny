const station=n=>{const z=s.field.zones[n];return {x:z[0],y:z[1]}};
const zoneRules = {
 setup(r){
  const left=Math.random()<.5?300:900,up=Math.random()<.5?232:446;
  r.zones=[[600,340],[left,up],[1200-left,680-up],[1200-left,up],[left,680-up]];
  r.idx=0;r.owner=-1;r.held=0;r.ticks=0;
 },
 tick(dt,r){
  const idx=Math.min(4,Math.floor((45-s.t)/9));
  if(idx!==r.idx){r.idx=idx;r.owner=-1;r.held=r.ticks=0;label('据点转移！',.85)}
  const zone=station(idx),inZone=s.p.map(p=>dxy(p,zone)<=109&&!p.stun);
  const owner=inZone[0]?(inZone[1]?-2:0):inZone[1]?1:-1;
  if(r.owner!==owner){r.owner=owner;r.held=r.ticks=0}
  if(owner>=0){
   r.held+=dt;
   if(r.held+1e-6>=(r.ticks+1)*.5){r.ticks++;scoreObjective(owner,r.ticks%6?5:20,'固守')}
  }
 }
};
