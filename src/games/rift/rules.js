// 裂隙速递是一趟临时航程。沿用小队投票和房主模拟；不创建第 3 个存档槽。
const riftLast=5;
const riftArms=[
 {name:'霜弧线圈',tag:'电弧 / 连锁',color:cyan,range:420,delay:.22,damage:5,special:'电网',info:'电弧跳跃打击三艘敌舰。蓄能冲刺向四周释放电网。'},
 {name:'日珥霰炮',tag:'扇面 / 贴身',color:'#ffb266',range:285,delay:.53,damage:13,special:'震爆',info:'扇面扫射，贴身伤害翻倍。蓄能冲刺在落点引爆。'},
 {name:'贯星长钉',tag:'轨道 / 贯穿',color:'#ce9dff',range:735,delay:.84,damage:22,special:'裂光',info:'贯穿直线，超频射束加宽。蓄能冲刺沿移动方向斩击。'},
 {name:'月蚀环刃',tag:'环形 / 近战',color:'#73ffd1',range:214,delay:.38,damage:13,special:'月轮',info:'旋扫身边所有敌人。蓄能冲刺留下持续清弹的月轮。'},
 {name:'引潮重炮',tag:'爆破 / 聚怪',color:'#ff82b5',range:530,delay:.82,damage:20,special:'引力井',info:'命中溅射并牵引敌群。蓄能冲刺在前方展开引力井。'},
 {name:'蜂巢信标',tag:'标记 / 部署',color:'#ffe16f',range:465,delay:.31,damage:6,special:'哨炮',info:'连续命中同一目标四次引爆标记。蓄能冲刺放置哨炮。'}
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
 cycle:['速冷核心','主炮射速 +25%，角色专属技能冷却缩短 30%。'],
 hail:['急冻弹头','每 4 枪冰封小怪 1 秒，命中首领则追加 12 点伤害。'],
 wake:['尾焰喷口','冲刺结束时震击落点，造成 16 点范围伤害。'],
 shell:['缓冲舱壁','每人每站免疫首次受伤，触发时清除附近弹幕。'],
 spark:['预热电池','每站开始即超频并储存一次武器绝招。'],
 express:['加急回执','投递刷新全队冲刺和护盾；普通站投递额外 +1 邮票。'],
 cargo:['磁力邮袋','扩大邮件、掉落物拾取范围；携带邮包时主炮威力 +50%。']
};
const riftTasks=[
 '击退两波拦截舰','依次点亮三座绿灯塔','贴近运输舰完成两段护送',
 '拾取金晶送回中央，每次最多三枚','进入紫圈，击破三枚巢核','','锁盾时将金色邮包送进绿环',
 '冲刺穿过高亮星环 · 虚线指向下一环','算出答案，在对应数字圈停留 1.2 秒'
];
const riftBossName=run=>run.mirage?'折光领航员':'零时稽查官';
const riftHas=key=>s.fight.run.chips.includes(key);
const riftOrder=(items,n)=>items.map((v,i)=>[v,randPort(s.v.seed,n+i)]).sort((a,b)=>a[1]-b[1]).map(([v])=>v);
function newRift(){
 s.v=makeRun(8);s.stage=0;s.spares=+(s.p.length===1);s.puzzle=null;s.boostNext=false;
 const run={lap:0,mirage:!!(s.v.seed%2),chips:[],stamps:0,parcels:0,kills:0,seconds:0,reroll:false};
 showRiftDock(run,'armory');
}
// 签收后可继续深入。只继承最近两枚，避免数值无限叠加并保证仍有六个新候选。
function descendRift(){
 if(!host||!netReady||!rift()||s.phase!=='dock'||s.deck!=='receipt'||s.failed)return;
 const run=s.fight.run;
 delete run.atlas;
 run.lap++;run.mirage=!run.mirage;run.forge=null;run.chips=run.chips.slice(-2);run.stamps=0;run.reroll=false;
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
  const tasks=riftOrder([0,1,2,3,4,riftGates,riftCipher].filter(k=>k!==run.previous),n);
  // 刷新只换芯片，不换已侦察的航线；两次候选互不重复。
  const first=run.reroll?3:0;
  const draft=riftOrder(choices,n+10);
  // 若至少有一系恰好持有一枚，首轮保证看到一条可激活的路线。刷新仍从同一序列取后 3 枚。
  const pair=draft.findIndex(chip=>riftCount(run,riftFamily(chip))===1);
  if(pair>=3){const j=randPort(s.v.seed,n+40)%3;[draft[j],draft[pair]]=[draft[pair],draft[j]]}
  s.options=draft.slice(first,first+3).map((chip,i)=>({chip,kind:s.stage===riftLast?6:tasks[i]}));
 }else s.options=deck==='armory'?riftArms.map((_,i)=>i):[];
 phase('dock');
}
function riftBuy(item){
 if(!host||!netReady||!rift()||s.phase!=='dock'||s.deck!=='fork')return;
 const run=s.fight.run;
 if(Object.hasOwn(riftForges,item)&&!run.forge&&run.stamps>=4){
  run.stamps-=4;run.forge=item;dirty=true;
 }else if(item==='repair'&&run.stamps>=3&&s.p.some(p=>!p.down&&p.hp<maxHull())){
  run.stamps-=3;for(const p of s.p)if(!p.down)p.hp=Math.min(p.hp+3,maxHull());dirty=true;
 }else if(item==='roll'&&run.stamps>=2&&!run.reroll){
  run.stamps-=2;run.reroll=true;showRiftDock(run,'fork');
 }
}
function launchRift(k){
 const run=s.fight.run;
 if(s.deck==='armory'){
  for(const p of s.p){
   p.arm=isBot(p)?(k+p.i)%riftArms.length:s.votes[p.i]??k;
   p.hp=maxHull();
  }
  if(run.atlas)return riftExploreLaunch(run);
  beginVoyage(0,0,run);
 }else if(s.deck==='fork'){
  const {kind,chip}=s.options[k];run.chips.push(chip);
  applyRiftChip(chip);
  if(chip==='hull')for(const p of s.p)if(!p.down)p.hp+=4;
  if(run.atlas)return riftExploreLaunch(run);
  beginVoyage(kind,kind===6?0:k,run);
 }
}
function finishRiftRoom(fail){
 const f=s.fight,r=f.run;
 if(r.atlas&&!fail)return; // 选做巢核完成后留在原图，只有实体门能推进。
 r.seconds+=s.elapsed;r.kills+=f.kills;
 if(fail||s.stage===riftLast){showRiftDock(r,'receipt',fail);return}
 r.stamps+=1+f.risk;r.reroll=false;r.previous=f.kind;
 for(const p of s.p){p.hp=Math.max(p.hp,1);p.down=0}
 s.stage++;showRiftDock(r,'fork');
}
function setupRiftRoom(f){
 if(f.run.atlas)return riftExploreSetup(f);
 const n=s.p.length,j=s.stage;
 const depth=Math.min(8,f.run.lap);
 f.scale=(1+.19*j)*(1+.95*(n-1))*(f.risk===2?1.35:1)*(1+.23*depth)*teamRules().enemy;
 f.intensity=1+.16*depth+.07*(n-1);
 // 只有自选深潜有时限。以不同任务的完成时间为基准，暂停、选卡时停表。
 if(depth)s.time=[42,52,52,31,44,0,62,39,48][f.kind]+4*(6-depth)-(n-1);
 f.spawn=.23;f.alert=3;f.beat=1.5;
 // 电容阻挡敌弹。冲过电容可主动放电，之后它需要一段时间才能恢复。
 const flip=randPort(s.v.seed,900+j)%2;
 f.cells=[{x:363,y:flip?225:439,t:0},{x:837,y:flip?439:225,t:0}];
 f.sweep=5;f.beams=[];f.mail=null;
 // 重围有一艘悬赏舰，会蓄力轰炸。非歼灭任务也可选择绕过它直接完成目标。
 if(f.risk===2&&f.kind!==6){
  spawnFoe(5);const e=f.foes.at(-1);
  e.bounty=true;e.hp=e.max=Math.ceil(e.max*2.4);e.t=2.1;
 }
 if(f.kind!==6){
  f.goal=[2,3,2,6+2*n,3][f.kind];
  setupContract(f);riftParcel(f);
  if(f.kind===0)for(let i=0;i<n+1;i++){spawnFoe(i%2);riftReinforce(f,f.arrived++,true)}
 }else{
  const max=Math.round(1420*(1+1.05*(n-1))*(1+.21*depth)*teamRules().enemy);
  Object.assign(s.boss,{x:883,y:334,max,hp:max});f.goal=max;f.spawn=6;
 }
 riftBuildRoom(f);
}
function riftParcel(f){
 // 邮件与巢核、灯塔分开摆放，避免一个光圈挡住另一个目标。
 const i=(f.offset+2*f.phase)%4;
 const point=([x,y])=>({x,y});
 const spots=f.quiz?[[202,460],[1006,460],[460,148],[774,156]]:f.kind===1||f.kind===4||f.gates?[[173,334],[1027,334],[417,167],[783,500]]:hardPoints;
 f.mail={from:point(spots[i]),to:point(spots[i^1]),carrier:-1};
}

const riftRules = {start:newRift,tick(dt){if(s.fight.run.atlas)riftExploreTick(dt);else voyageTick(dt)}};
