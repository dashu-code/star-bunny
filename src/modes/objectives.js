// The host resolves all scoring and character abilities.
const vectorGame=!!$('app');
if(!vectorGame)for(const m of circuits)m.name=m.lobbyName||m.name;
const looks=[
 [vectorGame?'极光':'薄荷',vectorGame?'#ceff36':'#70f2ff','#19bbde','#215bc4'],
 [vectorGame?'余烬':'蜜桃',vectorGame?'#ff8457':'#ff9bbe','#ff669b','#b43180'],
 ['赤焰','#ff715a','#ef3d35','#941535'],['冰川','#77c4ff','#458bff','#4331aa'],
 ['紫电','#c994ff','#9159eb','#51298e'],['墨影','#bbc6de','#526685','#202739'],
 ['翡翠','#56ffba','#09bf98','#106a6e'],['鎏金','#ffdb5e','#ff9b21','#a94826']
];
const kits=[['均衡',3,5],['突袭',2.2,6.5],['坚守',3.6,3.6]];
const kit=i=>kits[s.load.mods[i]];
function look(i){return s.load.skins[i]}
const formats=['一局定胜负','三局两胜','五局三胜','七局四胜','九局五胜'];
function seriesName(n){return formats[n-1]}
function newMatch(){
 const load=s.load;s=fresh();s.load=load;s.matchId=uniqueMatch();s.need=load.need;s.kind=load.kind;
 s.order=duelRules[s.kind].schedule?.(s.need) ?? Array(2*s.need-1).fill(s.kind);
}
function roundSetup(){
 s.rule=s.order[s.round-1];s.field={};
 duelRules[s.rule].setup?.(s.field);
}
const centerPoint={x:600,y:340};
function scoreObjective(i,base,txt){
 const p=s.p[i],points=base*(s.t<=10?2:1);p.score+=points;p.picks++;
 if((s.rule!==1&&s.rule!==7)||base>5)event('pick',p,txt+' +'+points,team[i]);
}
function objectiveTick(dt){duelRules[s.rule].tick(dt,s.field)}
// The bot follows the same targets, cooldowns, physical constraints and scoring checks.
function arenaBot(dt){
 aiTick-=dt;if(aiTick>0)return;
 const lvl=difficulty,p=s.p[1],rival=s.p[0],c=controls[1],r=s.field,d=dxy(p,rival);
 aiTick=[.34,.16,.085][lvl]*rand(.88,1.12);
 let aim,attack=false,travel=true;
 if(s.rule>=5){({aim,attack,travel}=sideBot(lvl,p,rival,d))}else if(s.rule===1){
  const z=station(r.idx),next=9*(r.idx+1)-(45-s.t);
  aim=z;
  if(lvl&&r.idx<4&&next<[0,.55,1.1][lvl]&&r.owner!==1)aim=station(r.idx+1);
  else if(dxy(p,z)<85){travel=false;aim={x:z.x+clamp(z.x-rival.x,-44,44),y:z.y+clamp(z.y-rival.y,-44,44)}}
  attack=dxy(rival,z)<132;
 }else if(s.rule===2){
  if(r.holder===1){
   aim=depot(1);
   if(!r.boost&&lvl&&d>230&&s.t>3&&p.x<690&&rival.x<p.x+70)aim=ring();
  }else if(r.holder===0){
   const lead=clamp(d/640,0,.55)*[0,.7,1][lvl];
   aim={x:clamp(rival.x+Math.min(-120,rival.vx)*lead,90,1150),y:clamp(rival.y+rival.vy*lead,125,555)};attack=true;
  }else{aim=centerPoint;attack=dxy(rival,centerPoint)<115&&r.cool<.35}
 }else{
  aim=nextGate(1);attack=lvl>0&&d<145&&dxy(rival,aim)+50<dxy(p,aim);
 }
 const hazard=s.items.some(o=>o.type==='rock'&&Math.hypot(o.x-p.x+o.vx*.17,o.y-p.y+o.vy*.17)<64);
 if(!p.sd&&!p.burst&&(s.rule===7&&r.king===1&&r.lock<.15&&d<130||hazard||rival.burst&&d<238||s.rule===2&&r.holder===1&&d<155&&!rival.cd)&&Math.random()<[.18,.58,.9][lvl])c.block=true;
 if(!c.block&&!p.cd&&!p.guard&&!p.stun&&!p.burst){
  if(attack&&d<246&&!rival.guard&&!rival.immune&&Math.random()<[.33,.72,.94][lvl]){
   const lead=[0,.55,1][lvl]*Math.max(0,d-48)/1180;
   aim={x:rival.x+rival.vx*lead,y:rival.y+rival.vy*lead};c.dash=true;
  }else if(travel&&dxy(p,aim)>215&&!(s.rule===2&&r.holder===0&&d<420)&&Math.random()<[.035,.19,.56][lvl])c.dash=true;
 }
 const x=aim.x-p.x,y=aim.y-p.y,len=Math.max(19,Math.hypot(x,y));c.x=x/len;c.y=y/len;
}
