const depot=i=>({x:i?1095:105,y:340});
const ring=()=>({x:600,y:s.field.top?164:515});
function takeCore(i,steal){
 const r=s.field;r.holder=i;event('pick',s.p[i],steal?'截获晶芯':'晶芯到手',team[i]);
}
const coreRules = {
 setup(r){
  Object.assign(r,{holder:-1,cool:0,boost:false,top:Math.random()<.5,drop:0});
 },
 tick(dt,r){
  if(r.cool>0){r.cool=Math.max(0,r.cool-dt);return}
  if(r.holder===-1){
   const dist=s.p.map(p=>p.stun?Infinity:dxy(p,centerPoint));
   if(Math.min(...dist)<47)takeCore(dist[0]===dist[1]?+(Math.random()<.5):+(dist[0]>dist[1]),false);
   return;
  }
  const i=r.holder,p=s.p[i];
  if(!r.boost&&dxy(p,ring())<=58){r.boost=true;event('pick',p,'晶芯充能！','#ffda61')}
  if(!p.stun&&dxy(p,depot(i))<76){scoreObjective(i,r.boost?90:60,r.boost?'超额送达':'送达');r.holder=-1;r.top=!r.top;r.boost=false;r.cool=1.25;r.drop++}
 }
};
