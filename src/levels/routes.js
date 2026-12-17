// A run contains decisions, never live enemies, socket IDs, or browser-specific data.
const hold=()=>s.mode===7, chapterSize=m=>campaigns[m][0].length, lastPort=m=>chapterSize(m)*campaigns[m].length;
const worlds=[
 ['暮光海','赤翼巡猎者','#ffaf76','#f04f74','听见了吗？失联船队的求救信号，就在行星背面。','第一座烽火台亮了。别让蜂群撞上中央反应堆。'],
 ['白鲸冰带','极寒棱镜','#8eeaff','#567aff','他们把坐标刻进了浮冰。追着那束蓝光走。','冰带吞没了旧哨站。雷达显示，敌人的火炮已就位。'],
 ['幽兰星云','裂隙织者','#cf9bff','#9355ec','最后一扇门后是回家的航道。带所有人穿过去。','裂隙正在增殖。把火力集中在最先发亮的那一道。'],
 ['翡翠环','蚀光母巢','#69ffd0','#218ead','','废弃穹顶里还有人。守住这片最后的绿色。'],
 ['熔铁群岛','日冕熔炉','#ffcf73','#ff5028','','恒星风暴逼近。看清地面的火线再冲刺。'],
 ['无光之眼','终夜主宰','#ff98cb','#805de8','','黎明前最后一次广播：所有防线，向零号堡垒集结。']
];
const upgrades=[
 ['高能弹头','主炮伤害 +22%','火力'],['脉冲连发','自动射速 +18%','火力'],['弧光分流','命中时向第二个敌人放电，每级 +25% 伤害','连锁'],['星环爆破','击破敌人时爆炸，每级造成 5 点范围伤害','连锁'],
 ['加固装甲','生命上限 +2，每站满血出击','生存'],['巡航维修','自动修复 1 点生命，升级缩短间隔','生存'],['超导回路','角色专属技能冷却 −10%','技能'],['相位刃','冲刺冷却 −12%，起步震击伤害 +9','技能'],
 ['长焦瞄具','射程 +45，远射伤害 +10%','火力'],['寒霜弹','命中使小怪减速，减速幅度每级 +14%','控制'],['聚能护盾','开盾释放震波，每级 +12 点伤害','技能'],['过载协议','连续射击每 6 发触发一次额外重击','火力']
];
const towers=[['蜂巢炮','速射'],['寒潮塔','减速'],['裂地炮','溅射']];
const assignments=[
 ['猎杀编队','消灭四波敌舰，每波末尾会出现重装旗舰','击破全部敌舰'],['灯塔接力','依次进入信标光圈充能，离开不会丢进度','站进绿圈点亮信标'],['穿越封锁','贴近运输船，沿航道护送它穿越三个航段','留在绿圈内护送运输船'],['能源回收','击杀敌舰拾取金晶，带回中枢，每次可带 3 枚','捡金晶 → 送回中央'],['裂隙清扫','进入紫色裂隙的光圈，自动锁定并摧毁巢核','进入紫圈摧毁巢核'],['钢铁洪流','拦截四波攻城舰，守住中央反应堆','击破攻城舰，保护中枢'],['星门决战','击破首领，锁血时先摧毁两枚紫色护盾核心','自动开火 · 躲开红色预警']
];
const worldAt=(m,n)=>Math.min(Math.floor(n/chapterSize(m)),campaigns[m].length-1);
const world=()=>worlds[rift()?s.fight.ch:worldAt(s.mode,s.stage)];
const randPort=(seed,n)=>{let x=seed+Math.imul(0x9e3779b9,n);x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return (x^x>>>16)>>>0};
const coinFor=(k,n)=>k===6?5:n?4:2;
// Zero-based station. A saved seed always selects the same variant on retry.
function stageAt(v, n) {
  const choices = campaigns[v.mode][worldAt(v.mode,n)][n % chapterSize(v.mode)];
  return choices[randPort(v.seed, 5000+n) % choices.length];
}
function routes(v,n){
  const {normal,elite} = stageAt(v,n);
  if(normal===6)return [6];
  return [normal,elite[randPort(v.seed,n) % elite.length]];
}
function drafts(v){
 const choices=upgrades.map((_,i)=>i).filter(k=>v.mods[k]<4);
 const key=i=>randPort(v.seed,40+v.done*32+v.reroll*16+i);
 choices.sort((a,b)=>key(a)-key(b));return choices.slice(0,3);
}
