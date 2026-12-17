// 裂隙速递是一趟临时航程。沿用小队投票和房主模拟；不创建第 3 个存档槽。
const riftLast=5;
const riftArms=[
 {name:'霜弧线圈',tag:'电弧 / 连锁',color:cyan,range:420,delay:.22,damage:5,special:'电网',info:'电弧跳跃打击三艘敌舰。蓄能冲刺向四周释放电网。'},
 {name:'日珥霰炮',tag:'扇面 / 贴身',color:'#ffb266',range:285,delay:.53,damage:13,special:'震爆',info:'扇面扫射，贴身伤害翻倍。蓄能冲刺在落点引爆。'},
 {name:'贯星长钉',tag:'轨道 / 贯穿',color:'#ce9dff',range:735,delay:.84,damage:22,special:'裂光',info:'贯穿直线，超频射束加宽。蓄能冲刺沿移动方向斩击。'}
];
const riftChips={
 echo:['回声弹匣','每第三枪伤害提升 70%，覆盖整次攻击。'],
 frost:['低温墨水','命中冰缓敌人；再次命中冰缓目标增伤 35%。'],
 nova:['碎星邮戳','击破小怪引爆周围；冰缓目标的爆炸伤害翻倍。'],
 blade:['破风翼','冲刺起步震击 +18 伤害，冷却缩短 24%。'],
 surge:['闪充继电器','每次冲刺都能超频；穿弹仍可刷新超频。'],
 mirror:['镜面签收','开盾时清空身边红弹，命中周围敌人并触发超频。'],
 cell:['蓄能背包','超频延长至 5 秒，触发瞬间重置主炮间隔。'],
 leech:['回流阀','超频时每开 6 枪修复 1 点生命。'],
 relay:['急件联保','队伍送达邮包时全员修复 3 点并刷新专属技能。'],
 hull:['钛合金舱','全员生命上限 +4，并立即修复 4 点。'],
 cross:['跨线打击','主炮额外攻击附近另一艘敌舰，造成 65% 伤害。'],
 cycle:['速冷核心','主炮射速 +25%，角色专属技能冷却缩短 30%。']
};
const riftTasks=[
 '击退两波拦截舰','依次点亮三座绿灯塔','贴近运输舰完成两段护送',
 '拾取金晶送回中央，每次最多三枚','进入紫圈，击破三枚巢核','','锁盾时将金色邮包送进绿环'
];
const riftBoss='零时稽查官';
const riftHas=key=>s.fight.run.chips.includes(key);
const riftOrder=(items,n)=>items.map((v,i)=>[v,randPort(s.v.seed,n+i)]).sort((a,b)=>a[1]-b[1]).map(([v])=>v);
function newRift(){
 s.v=makeRun(8);s.stage=0;s.spares=+(s.p.length===1);s.puzzle=null;s.boostNext=false;
 const run={lap:0,chips:[],stamps:0,parcels:0,kills:0,seconds:0,reroll:false};
 showRiftDock(run,'armory');
}
// 签收后可继续深入。只继承最近两枚，避免数值无限叠加并保证仍有六个新候选。
function descendRift(){
 if(!host||!netReady||!rift()||s.phase!=='dock'||s.deck!=='receipt'||s.failed)return;
 const run=s.fight.run;
 run.lap++;run.chips=run.chips.slice(-2);run.stamps=0;run.reroll=false;
 s.v=makeRun(8);s.stage=0;s.spares=0;
 for(const chip of run.chips)applyRiftChip(chip);
 showRiftDock(run,'armory');
}
function applyRiftChip(chip){
 if(chip==='hull')s.v.mods[4]=2;
 if(chip==='blade')s.v.mods[7]=2;
 if(chip==='cycle')s.v.mods[6]=3;
}
function showRiftDock(run,deck,fail=''){
 s.deck=deck;s.failed=fail;s.fight={run};s.boss=s.ark=null;
 s.fx=[];s.bolts=[];s.ground=[];s.drops=[];s.stamps=[];s.votes=[];s.turn=(s.turn||0)+1;
 if(deck==='fork'){
  const n=100*s.stage,choices=Object.keys(riftChips).filter(k=>!run.chips.includes(k));
  const tasks=riftOrder([0,1,2,3,4].filter(k=>k!==run.previous),n);
  // 刷新只换芯片，不换已侦察的航线；两次候选互不重复。
  const first=run.reroll?3:0;
  s.options=riftOrder(choices,n+10).slice(first,first+3).map((chip,i)=>({chip,kind:s.stage===riftLast?6:tasks[i]}));
 }else s.options=deck==='armory'?[0,1,2]:[];
 phase('dock');
}
function riftBuy(item){
 if(!host||!netReady||!rift()||s.phase!=='dock'||s.deck!=='fork')return;
 const run=s.fight.run;
 if(item==='repair'&&run.stamps>=3&&s.p.some(p=>p.hp<maxHull())){
  run.stamps-=3;for(const p of s.p)p.hp=Math.min(p.hp+3,maxHull());dirty=true;
 }else if(item==='roll'&&run.stamps>=2&&!run.reroll){
  run.stamps-=2;run.reroll=true;showRiftDock(run,'fork');
 }
}
function launchRift(k){
 const run=s.fight.run;
 if(s.deck==='armory'){
  for(const p of s.p){
   p.arm=isBot(p)?(k+p.i)%3:s.votes[p.i]??k;
   p.hp=maxHull();
  }
  beginVoyage(0,0,run);
 }else if(s.deck==='fork'){
  const {kind,chip}=s.options[k];run.chips.push(chip);
  applyRiftChip(chip);
  if(chip==='hull')for(const p of s.p)p.hp+=4;
  beginVoyage(kind,kind===6?0:k,run);
 }
}
function finishRiftRoom(fail){
 const f=s.fight,r=f.run;
 r.seconds+=s.elapsed;r.kills+=f.kills;
 if(fail||s.stage===riftLast){showRiftDock(r,'receipt',fail);return}
 r.stamps+=1+f.risk;r.reroll=false;r.previous=f.kind;
 for(const p of s.p){p.hp=Math.max(p.hp,1);p.down=0}
 s.stage++;showRiftDock(r,'fork');
}
function setupRiftRoom(f){
 const n=s.p.length,j=s.stage;
 const depth=Math.min(8,f.run.lap);
 f.scale=(1+.19*j)*(1+.95*(n-1))*(f.risk===2?1.35:1)*(1+.23*depth)*teamRules().enemy;
 f.intensity=1+.16*depth+.07*(n-1);
 // 只有自选深潜有时限。以不同任务的完成时间为基准，暂停、选卡时停表。
 if(depth)s.time=[42,52,52,31,44,0,62][f.kind]+4*(6-depth)-(n-1);
 f.spawn=.23;f.alert=3;f.beat=1.5;
 // 电容阻挡敌弹。冲过电容可主动放电，之后它需要一段时间才能恢复。
 const flip=randPort(s.v.seed,900+j)%2;
 f.cells=[{x:363,y:flip?225:439,t:0},{x:837,y:flip?439:225,t:0}];
 f.sweep=5;f.beams=[];f.mail=null;
 if(f.kind!==6){
  f.goal=[2,3,2,6+2*n,3][f.kind];
  riftParcel(f);
  if(f.kind===0)for(let i=0;i<n+1;i++){spawnFoe(i%2);riftReinforce(f,f.arrived++,true)}
 }else{
  const max=Math.round(1420*(1+1.05*(n-1))*(1+.21*depth)*teamRules().enemy);
  Object.assign(s.boss,{x:883,y:334,max,hp:max});f.goal=max;f.spawn=6;
 }
}
function riftParcel(f){
 // 邮件与巢核、灯塔分开摆放，避免一个光圈挡住另一个目标。
 const i=(f.offset+2*f.phase)%4;
 const point=([x,y])=>({x,y});
 const spots=f.kind===1||f.kind===4?[[173,334],[1027,334],[417,167],[783,500]]:hardPoints;
 f.mail={from:point(spots[i]),to:point(spots[i^1]),carrier:-1};
}
