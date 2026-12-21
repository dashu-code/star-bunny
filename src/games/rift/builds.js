// 两件形成共鸣。把流派定义、运单预览、实际触发条件放在一起，战斗中只读每站缓存。
const riftSets={
 salvo:['星火',['echo','cross','cycle'],'每 6 枪在目标处引爆，波及周围敌人。'],
 winter:['极寒',['frost','nova','hail'],'击破敌舰会冰封附近小怪 1.6 秒。'],
 comet:['彗尾',['blade','surge','wake'],'冲刺留下两秒离子尾迹，持续切割沿途敌人。'],
 guard:['壁垒',['mirror','hull','shell'],'开盾时附近队友获得短暂无敌，自身护盾冷却减半。'],
 arc:['蓄电',['cell','leech','spark'],'进入超频时从两座电容各释放一道闪电。'],
 post:['驿站',['relay','express','cargo'],'投递时全队超频，投递点升起一座持续 12 秒的哨炮。']
};
const riftFamily=chip=>Object.keys(riftSets).find(id=>riftSets[id][1].includes(chip));
const riftCount=(run,id)=>riftSets[id][1].filter(k=>run.chips.includes(k)).length;
const riftForges={
 anchor:['驻防机库','每站开局在出生点布置永久哨炮。拉怪回防，利用交叉火力。'],
 turbo:['脉冲引擎','冲过电容立刻刷新护盾，电容充电只要 4 秒。'],
 hunter:['猎手准镜','距离主目标超过 240 时主炮威力 +40%，贴身 120 内 −20%。']
};
function riftBuildRoom(f){
 f.links={};f.fields=[];
 for(const id of Object.keys(riftSets))if(riftCount(f.run,id)>=2)f.links[id]=true;
 for(const p of s.p){
  p.shell=riftHas('shell');p.wake=false;p.tag=null;p.tags=0;
  if(riftHas('spark'))riftCharge(p);
 }
 if(f.run.forge==='anchor')riftField(s.p[0],'turret',99999);
}
// 场效坐标只保留一份；每位玩家每类至多一个，驿站与驻防哨炮各一个。
function riftField(o,kind,t,owner=-1){
 const fields=s.fight.fields;
 const previous=fields.find(a=>a.kind===kind&&a.owner===owner);
 const field={kind,owner,x:o.x,y:o.y,t,cd:0};
 if(previous)return Object.assign(previous,field);
 fields.push(field);return field;
}
function riftPulse(o,r,dmg){
 for(const e of aliveEnemies())if(e.k!==4&&dxy(o,e)<r)hitEnemy(e,dmg);
}
function riftFields(f,dt){
 for(const a of f.fields){
  a.t-=dt;
  if((a.cd-=dt)>0)continue;
  if(a.kind==='well'){
   a.cd=.1;
   for(const e of f.foes)if(e.k!==4&&dxy(e,a)<212){
    e.x+=(a.x-e.x)*.2;e.y+=(a.y-e.y)*.2;
   }
   riftPulse(a,212,2.3);
  }else if(a.kind==='trail'){
   a.cd=.22;
   for(const e of aliveEnemies()){
    const x=e.x-a.x,y=e.y-a.y,along=clamp(x*a.dx+y*a.dy,0,172);
    if(e.k!==4&&Math.hypot(x-along*a.dx,y-along*a.dy)<50)hitEnemy(e,4);
   }
  }else if(a.kind==='orbit'){
   a.cd=.25;riftPulse(a,155,8);
   s.bolts=s.bolts.filter(b=>dxy(a,b)>155);
  }else{
   a.cd=.37;
   const target=nearest(a,aliveEnemies().filter(e=>e.k!==4));
   if(target&&dxy(a,target)<490){hitEnemy(target,6+2*s.p.length);ray(a,target,amber,3)}
  }
 }
 if(f.fields.some(a=>a.t<=0))f.fields=f.fields.filter(a=>a.t>0);
}
function riftOnKill(f,e){
 if(e.siege&&++f.run.atlas.defense.stops%3===0){f.run.stamps++;effect(e,'拦截 +1◇',mint,65)}
 if(f.links.winter){
  for(const q of f.foes)if(q.hp>0&&q.k!==4&&dxy(e,q)<153)q.ice=1.6;
  effect(e,'',cyan,153);
 }
 if(e.bounty){f.run.stamps+=2;effect(e,'追猎 +2 邮票',amber,115)}
}
function riftOnPost(f){
 if(riftHas('express')){
  if(!f.lock)f.run.stamps++;
  for(const p of s.p)if(!p.down)p.cd=p.sd=0;
 }
 if(f.links.post){
  for(const p of s.p)if(!p.down)riftCharge(p);
  riftField(f.mail.to,'post',12);
 }
}
