// 目录只描述入口，不创建游戏、读取战绩或连接房间。客人只能回到房主的房间。
function gameDirectory(role){
 const room=role==='host',practice=role==='practice';
 if(role==='guest')return [
  {id:'duel',name:'双人竞技',brief:'回到双人房间',href:'#duel',players:'2 人',color:'#ff9b96'},
  {id:'party',name:'小队房间',brief:'远征、派对和轻松赛',href:'#party',players:'1–4 人',color:'#c8acff'}
 ];
 const single={ai:room?'solo#room':practice?'solo':'极夜疾驰-AI对战.html',classic:'经典单人.html'+(practice?'#practice':'')};
 const items=section=>Object.values(gameModules).flat().filter(g=>g.section===section)
  .sort((a,b)=>a.order-b.order).map(g=>({...g,name:g.lobbyName||g.name,
   href:g.engine==='local'?'#game/'+g.id:g.engine==='solo'?single[g.id]:'#'+g.engine+'/'+g.slot}));
 return [
  {id:'expedition',name:'深空远征',en:'EXPEDITION',players:'1–4 人',color:'#82fbe4',
   brief:'随机冒险 · 航线探索 · 守塔',intro:'单人或组队出发。选一条航线，再配置角色和队伍。',items:items('expedition')},
  {id:'versus',name:'双人竞技',en:'VERSUS',players:room?'2 人':'2 人 / AI',color:'#ffa391',
   brief:'球赛、擂台等 9 种玩法',intro:room?'选好玩法，再复制邀请链接。准备页可调整赛制和皮肤。':'当前为 AI 陪练。和室友单挑请用「双击开房.cmd」进入双人竞技。',items:items('versus')},
  {id:'squad',name:'小队派对',en:'PARTY',players:'1–4 人',color:'#ceadff',
   brief:'合作突围 · 2v2 · 自由混战',intro:'组队闯关或分队对抗。人不够时可以让 AI 补位。',items:items('squad')},
  {id:'casual',name:'轻松赛',en:'CHILL',players:'1–4 人',color:'#6df8b9',
   brief:'只需移动 · 不计胜负',intro:'每场 45 秒，不碰撞、不抢道具。刷新个人纪录，也能合作点亮三颗星。',items:items('casual')},
  {id:'solo',name:'单人挑战',en:'SOLO',players:'1 人',color:'#ffda82',
   brief:gameModules.local.length?'极夜疾驰 · 经典接星 · 更多单机':'极夜疾驰 · 经典接星',intro:'独自出发，挑战不同难度的 AI，或在经典模式里冲击高分。',items:items('solo')}
 ];
}
