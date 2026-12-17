const courses=[
 [[210,341],[356,168],[590,258],[797,158],[1004,333],[840,493],[624,405],[376,510]],
 [[179,290],[395,183],[563,355],[759,488],[1021,324],[797,162],[606,317],[356,493]],
 [[219,347],[389,494],[600,326],[827,475],[984,316],[782,189],[595,280],[392,179]]
].map(path=>path.map(([x,y])=>({x,y})));
const courseFor=p=>courses[Math.floor(p.got/8)%courses.length];
function portal(x,y,k,t){local(x,y,t*.4,k,()=>{
 glow(0,0,91,'#ffbe6855');disk(0,0,57,'#ffc44914',amber,3);disk(0,0,49,null,'#fff5c488',1.5);
 for(let i=0;i<4;i++)glint(57*Math.sin(i*pi/2),57*Math.cos(i*pi/2),9,'#fffbd2');star(0,0,22,'star',-t*.4)
})}
function skyTrail(p,t){
 const pts=courseFor(p),idx=p.got%8,o=pts[idx],next=idx===7?courses[(Math.floor(p.got/8)+1)%courses.length][0]:pts[idx+1];
 for(let i=1;i<8;i++){const a=pts[i-1],b=pts[i];line(a.x,a.y,b.x,b.y,i<idx?violet:'#c49fff3b',i<idx?4:2)}
 for(let i=0;i<8;i++)if(i!==idx){const a=pts[i];disk(a.x,a.y,28,i<idx?'#633b98':'#162845',i<idx?violet:'#b0bcef80',1.8);if(i<idx)glint(a.x,a.y,19,'#fff8ed');else text(i+1,a.x,a.y,21,'#aec0da')}
 g.save();g.setLineDash([9,8]);g.lineDashOffset=-t*17;line(o.x,o.y,next.x,next.y,'#ffdf94c9',3);g.restore();
 portal(o.x,o.y,1,t);const [u,v]=towards(p,o);if(dxy(o,p)>125)local(p.x+68*u,p.y+68*v,Math.atan2(v,u),1,()=>path('M-9 -10L6 0 -9 10',null,amber,5));
}
const trailRules = {
 stage:startMellow, tick:mellowTick, draw:skyTrail,
 target:p=>courseFor(p)[p.got%8],
 collect(p,dt){
   if(dxy(p,courseFor(p)[p.got%8])<61)reward(p,p.got%8===7);
 }
};
