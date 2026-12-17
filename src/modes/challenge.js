// 每种玩法单独记偏好。标准档保留原参数；不使用战绩或远征存档保存难度。
const gradeNames=['轻松','标准','挑战'];
const aiNames=['新手','标准','高手'];
function readGrade(id,legacyKey='starBunny.level.'+id){
 const v=gameStore(id).read('grade',1,legacyKey);
 return v===0||v===2?v:1;
}
function writeGrade(id,n){gameStore(id).write('grade',n)}
const teamPreference=k=>readGrade(partyGames[k].id,'starBunny.level.party.'+k);
const challenge=[
 {hull:10,enemy:.8,arkTime:6,alarm:2.1,warning:1.4,wave:3.25,arkBoss:.85,spares:3,botSpeed:188,react:1.7,block:.26,cast:.14,duelSpeed:201,think:1.9,defense:.22,attack:.12,rush:.12,order:6,hazard:.8},
 {hull:8,enemy:1,arkTime:0,alarm:1.68,warning:1.15,wave:2.7,arkBoss:1,spares:2,botSpeed:233,react:1,block:.67,cast:.38,duelSpeed:252,think:1,defense:.73,attack:.5,rush:.35,order:8,hazard:1},
 {hull:7,enemy:1.2,arkTime:-6,alarm:1.12,warning:.9,wave:2,arkBoss:1.13,spares:0,botSpeed:268,react:.55,block:.87,cast:.7,duelSpeed:292,think:.6,defense:.9,attack:.76,rush:.63,order:10,hazard:1.2}
];
// 只调整团队奖牌线，个人得分、时间和道具位置完全相同。
const casualGoal=(mode,grade,count)=>partyGames[mode].casual.targets[grade]*count;
const botNotes=['反应较慢，较少主动进攻','均衡反应，适合熟悉规则','更快判断，积极进攻和防守'];
function gradeNote(key,n,count=1){
 const d=challenge[n];
 if(key==='classic')return `首单 ${d.order} 颗星 · 陨石和彗星速度 ${Math.round(d.hazard*100)}%`;
 if(key==='duel')return botNotes[n];
 if(key===0)return `三关时限 ${[35,38,47].map(t=>t+d.arkTime).join(' / ')} 秒 · 单人 ${d.spares} 次复活`;
 if(key===1||key===2)return '仅影响 AI · '+botNotes[n];
 if(key<6){const goal=casualGoal(key,n,count);return `团队一 / 二 / 三星：${goal} / ${goal*1.5} / ${goal*2} 分`}
 return `基础生命 ${d.hull} · 敌人生命 ${Math.round(d.enemy*100)}% · ${key===8?'单局不存档':'续玩可重新选'}`;
}
// 可选辅助标记只存在于轻松房间的临时快照。旧房主没有它时，仍按原 hard 布尔值解释。
const partyGrade=state=>state.hard?2:state.assist?0:1;
function setPartyGrade(state,n){
 state.hard=n===2;
 if(n===0)state.assist=true;else delete state.assist;
}
