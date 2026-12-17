// The host resolves all scoring and character abilities.
const circuits=[
 {name:'星核争夺',tag:'连击',color:'#ffda68',brief:'连收 5 颗刷新冲刺，撞击偷分',tip:'小星 +10，大星 +30。2.25 秒内续连，每 5 连击奖励 20 分并刷新冲刺。撞击最多夺 15 分，磁力能吸星。',goal:'连收 5 颗刷新冲刺',icon:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'},
 {name:'移动据点',tag:'控场',color:'#6af3e5',brief:'独占光圈得分，撞出对手抢点',tip:'独占光圈每半秒 +5，连续守满 3 秒额外 +15。两人在圈内就停分。每 9 秒换点，虚线圈提前预告下一站。',goal:'独占光圈 · 注意换点',icon:'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 .01 0M9 12h6'},
 {name:'夺芯速递',tag:'攻防',color:'#ff98ca',brief:'抢芯送回己方基地，撞击可截胡',tip:'把晶芯送回自己的基地 +60，先经过金色环额外 +30。持芯减速，成功冲撞持有者能直接夺芯。交付后晶芯回到中央。',goal:'抢晶芯 · 送回己方基地',icon:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M8 4l9 5'},
 {name:'闪电竞速',tag:'路线',color:'#adabff',brief:'追着箭头穿门，跑完一圈拿大分',tip:'跟随自己颜色的箭头，按顺序穿过 6 道门。每门 +15，冲刺冷却减少 0.8 秒，完圈额外 +40。虚线提示下一个弯。',goal:'按顺序穿门 · 完圈加分',icon:'M4 21V3m0 1h8l2 2h7v10h-7l-2-2H4m4-10v10m4-10v10m4-8v10M4 9h8l2 2h7'},
 {name:'随机全能',tag:'混战',color:'#c7fa64',brief:'每局随机，一轮七项不重复',tip:'从七种玩法中依次抽取，抽完才会再次入池。相邻两局不会重复，倒计时揭晓目标。再战重新抽取。',goal:'每局切换玩法',icon:'M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3'},
 {name:'霓虹涂地',tag:'占领',color:'#69d7ff',brief:'途经格子染色，抢回对手领地',tip:'飞过地砖即可染色，敌方地砖也可覆盖。每 2 秒按地盘结算，每格 +3 分，金框格额外 +9。金框每次结算后换位，冲刺可以快速刷过整排。',goal:'飞过染色 · 金框多拿 9 分',icon:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'},
 {name:'星际球赛',tag:'射门',color:'#ffac67',brief:'靠近自动带球，空格瞄准射门',tip:'靠近自动带球，按空格自动瞄准射门，按住 ↑ / ↓ 选角。贴身能抢断，E 解围。每球 +50，进球后重新开球。',goal:'靠近带球 · 空格射门',icon:'M12 2a10 10 0 1 0 .01 0M12 7l5 4-2 6H9l-2-6zM12 7V2M7 11 3 9m14 2 4-2M9 17l-2 3m8-3 2 3'},
 {name:'王冠追逐',tag:'追逃',color:'#ffc746',brief:'持冠得分，靠近对手抢走王冠',tip:'抢中央王冠，持有时每半秒 +5，连续持有 4 秒再奖 25 分。戴冠者移动稍慢，接触即转手；金圈保护期和护盾能阻止抢夺。',goal:'抢王冠 · 躲开追兵',icon:'M3 6l5 5 4-8 4 8 5-5-2 12H5ZM6 21h12'},
 {name:'星港擂台',tag:'横版格斗',color:'#ffad72',brief:'二段跳、三连斩，攒满能量放终结技',tip:'A/D 移动，W 二段跳，S 下穿。按住 J 或空格三连斩，空中出刀可追击。K 重击破防，E 格挡，Shift 闪避，Q 角色技，满能量按 R。先击倒对手或 45 秒后血量更高者胜。',goal:'按住 J 连斩 · K 破防',icon:'M3 3l5 1 11 11-4 4L4 8ZM13 21l8-8M17 17l5 5M15 8l3-4 4-1-1 5-3 3M4 14l6 6M3 21l6-6'}
];
const vectorGame=!!$('app');
if(!vectorGame)circuits[0].name='星星争夺';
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
function buildSchedule(kind,need){
 const order=[];let bag=[];
 for(let i=0;i<need*2-1;i++){
  if(kind!==4){order.push(kind);continue}
  if(!bag.length)bag=circuits.map((_,j)=>j).filter(j=>j!==4&&j!==RING);
  const available=bag.filter(k=>k!==order[i-1]);
  const k=available[Math.floor(Math.random()*available.length)];bag.splice(bag.indexOf(k),1);order.push(k);
 }
 return order;
}
function newMatch(){
 const load=s.load;s=fresh();s.load=load;s.matchId=uniqueMatch();s.need=load.need;s.kind=load.kind;
 s.order=buildSchedule(s.kind,s.need);
}
function roundSetup(){
 s.rule=s.order[s.round-1];const m=s.rule;
 s.field={};
 if(!m)return;if(m===RING){ringSetup();return}if(m>=5){initSideGame(m);return}
 const r=s.field;
 if(m===1){
  const left=Math.random()<.5?300:900,up=Math.random()<.5?232:446;
  r.zones=[[600,340],[left,up],[1200-left,680-up],[1200-left,up],[left,680-up]];
  r.idx=0;r.owner=-1;r.held=0;r.ticks=0;
 }else if(m===2){
  Object.assign(r,{holder:-1,cool:0,boost:false,top:Math.random()<.5,drop:0});
 }else{
  const side=Math.random()<.5?1:-1,flip=Math.random()<.5;
  const shapes=[[[600,180],[990,245],[860,500],[600,336],[220,218],[300,495]],[[600,180],[1000,330],[820,500],[600,335],[380,500],[200,330]],[[600,180],[320,495],[175,230],[600,500],[1020,235],[865,495]]];
  r.gates=shapes[(s.round-1)%shapes.length].map(([x,y])=>({x:600+(x-600)*side,y:flip?680-y:y}));r.pass=[0,0];
 }
}
const station=n=>{const z=s.field.zones[n];return {x:z[0],y:z[1]}};
const depot=i=>({x:i?1095:105,y:340});
const centerPoint={x:600,y:340};
const ring=()=>({x:600,y:s.field.top?164:515});
const nextGate=(i,n=0)=>s.field.gates[(s.field.pass[i]+n)%6];
function scoreObjective(i,base,txt){
 const p=s.p[i],points=base*(s.t<=10?2:1);p.score+=points;p.picks++;
 if((s.rule!==1&&s.rule!==7)||base>5)event('pick',p,txt+' +'+points,team[i]);
}
function takeCore(i,steal){
 const r=s.field;r.holder=i;event('pick',s.p[i],steal?'截获晶芯':'晶芯到手',team[i]);
}
function objectiveTick(dt){if(s.rule>=5){tickSideGame(dt);return}
 const r=s.field;
 if(s.rule===1){
  const idx=Math.min(4,Math.floor((45-s.t)/9));
  if(idx!==r.idx){r.idx=idx;r.owner=-1;r.held=r.ticks=0;label('据点转移！',.85)}
  const zone=station(idx),inZone=s.p.map(p=>dxy(p,zone)<=109&&!p.stun);
  const owner=inZone[0]?(inZone[1]?-2:0):inZone[1]?1:-1;
  if(r.owner!==owner){r.owner=owner;r.held=r.ticks=0}
  if(owner>=0){
   r.held+=dt;
   if(r.held+1e-6>=(r.ticks+1)*.5){r.ticks++;scoreObjective(owner,r.ticks%6?5:20,'固守')}
  }
 }else if(s.rule===2){
  if(r.cool>0){r.cool=Math.max(0,r.cool-dt);return}
  if(r.holder===-1){
   const dist=s.p.map(p=>p.stun?Infinity:dxy(p,centerPoint));
   if(Math.min(...dist)<47)takeCore(dist[0]===dist[1]?+(Math.random()<.5):+(dist[0]>dist[1]),false);
   return;
  }
  const i=r.holder,p=s.p[i];
  if(!r.boost&&dxy(p,ring())<=58){r.boost=true;event('pick',p,'晶芯充能！','#ffda61')}
  if(!p.stun&&dxy(p,depot(i))<76){scoreObjective(i,r.boost?90:60,r.boost?'超额送达':'送达');r.holder=-1;r.top=!r.top;r.boost=false;r.cool=1.25;r.drop++}
 }else if(s.rule===3){
  for(let i=0;i<2;i++){
   const p=s.p[i];if(p.stun||dxy(p,nextGate(i))>55)continue;
   r.pass[i]++;const lap=r.pass[i]%6===0;p.cd=Math.max(0,p.cd-.8);scoreObjective(i,lap?55:15,lap?'完圈':'过门');
  }
 }
}
function extraCombo(p,i){
 if(p.chain%5===0){p.cd=0;p.score+=s.t<=10?40:20;event('rush',p,'连击 · 冲刺就绪',team[i])}
}
// The bot follows the same targets, cooldowns, physical constraints and scoring checks.
function arenaBot(dt){
 aiTick-=dt;if(aiTick>0)return;
 const lvl=vectorGame?difficulty:1,p=s.p[1],rival=s.p[0],c=controls[1],r=s.field,d=dxy(p,rival);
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
