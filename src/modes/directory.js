// 房型和协议分组与大厅分开：旧 casual 是计分赛，relax 才是无目标的休闲。
function directorySection(hash){
 if(hash==='#casual')return 'squad';
 if(hash==='#arcade')return 'solo';
 return hash.slice(1);
}
function gameDirectory(role){
 const web=role==='friends'||role==='public';
 const room=web||role==='host',practice=role==='practice';
 if(role==='guest')return [
  {id:'duel',name:'双人对抗',brief:'回到双人房间',href:'#duel',players:'2 人',color:'#ff9b96'},
  {id:'party',name:'小队房间',brief:'多人对抗或深空远征',href:'#party',players:'1–4 人',color:'#c8acff'}
 ];
 const single=web?{ai:'ai',classic:'classic'}:{ai:room?'solo#room':practice?'solo':'极夜疾驰-AI对战.html',classic:'经典单人.html'+(practice?'#practice':'')};
 const items=section=>Object.values(gameModules).flat().filter(g=>g.section===section)
  .sort((a,b)=>a.order-b.order).map(g=>({...g,name:g.lobbyName||g.name,
   href:g.engine==='local'?'#game/'+g.id:g.engine==='solo'?single[g.id]:'#'+g.engine+'/'+g.slot}));
 // 街机是本机选关入口，不分配联机或存档编号。
 const arcade={id:'arcade/library',engine:'arcade',name:'益智街机',tag:'计时解谜',href:'#arcade',skin:1,color:'#cbb0ff',
  icon:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7',
  brief:'单题挑战最佳用时，或参加每日三连，比一比总用时。',hint:'无提示通关才记单题最佳用时。每日三连按 UTC 日期换题。',
  controls:[['点击 / 轻触','选择谜题，按题目说明操作'],['提示','查看下一步建议']]};
 return [
  {id:'expedition',name:'深空远征',en:'EXPEDITION',players:'1–4 人',color:'#82fbe4',
   brief:'随机冒险 · 航线探索 · 守塔',intro:'单人或组队出发。选一条航线，再配置角色和队伍。',items:items('expedition')},
  {id:'solo',name:'单人单机',en:'SOLO',players:'1 人',color:'#ffda82',
   brief:'挑战 AI · 接星 · 解谜',intro:'独自挑战 AI、刷新接星纪录，或到益智街机比拼解谜用时。',items:[...items('solo'),arcade]},
  {id:'versus',name:'双人对抗',en:'DUEL',players:role==='host'?'2 人':'1 对 1 / AI',color:'#ffa391',
   brief:'球赛 · 擂台 · 竞速',intro:web?'两人都准备好后自动开打。房主可在准备页调整赛制。':room?'选好玩法，再复制邀请链接。准备页可调整赛制和皮肤。':'这里由 AI 陪练。和好友单挑，请在好友大厅选「双人对抗」建房。',items:items('versus')},
  {id:'squad',name:'多人对抗',en:'MULTIPLAYER',players:'1–4 人',color:'#ceadff',
   brief:'组队 · 混战 · 冲分',intro:'可以单人练习，也可以和好友组队。人数不够时可由 AI 补位。',items:[...items('squad'),...items('casual')]},
  {id:'relax',name:'休闲',en:'RELAX',players:'1 人',color:'#6df8b9',
   brief:'自由种花 · 不计分',intro:'没有倒计时，不比成绩，也没有通关目标。想玩多久都可以。',items:items('relax')}
 ];
}
