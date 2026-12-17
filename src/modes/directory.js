// 目录只描述入口，不创建游戏、读取战绩或连接房间。客人只能回到房主的房间。
function gameDirectory(role){
 const room=role==='host',practice=role==='practice';
 if(role==='guest')return [
  {id:'duel',name:'双人竞技',brief:'回到双人房间',href:'#duel',players:'2 人',color:'#ff9b96'},
  {id:'party',name:'小队房间',brief:'远征、派对和轻松赛',href:'#party',players:'1–4 人',color:'#c8acff'}
 ];
 const party=(id,tag,brief,color,icon,skin)=>({name:modeNames[id],href:'#party/'+id,tag,brief,color,icon,skin});
 const duel=id=>{
  const {name,brief,tag,color,icon}=circuits[id];
  return {name:id===0?'星星争夺':name,href:'#duel/'+id,tag,brief,color,icon};
 };
 return [
  {id:'expedition',name:'深空远征',en:'EXPEDITION',players:'1–4 人',color:'#82fbe4',
   brief:'随机冒险 · 航线探索 · 守塔',intro:'单人或组队出发。选一条航线，再配置角色和队伍。',items:[
    party(8,'6 站 · 单局不存档','六把武器、六系芯片共鸣。组队穿环、破译、投递，击败首领后限时深潜。','#75f7e0','M22 2 2 10l8 4 4 8ZM10 14 22 2',0),
    party(6,'15 站 · 可续玩','组队投票选航线，协作破解谜题。组合芯片，迎战三大首领。','#ffb17c','M4 17l5-7 6 4 5-10M2 17h4v4H2zm5-10h4v4H7zm6 5h4v4h-4zm4-10h5v5h-5z',2),
    party(7,'36 站 · 可续玩','升级三座炮塔，拦截来袭的攻城舰。在六个章节里守住基地中枢。','#bcadff','M4 21V9L2 7V3h4v3h4V3h4v3h4V3h4v4l-2 2v12h-6v-5a2 2 0 0 0-4 0v5ZM8 10v1m8-1v1',5)
   ]},
  {id:'versus',name:'双人竞技',en:'VERSUS',players:room?'2 人':'2 人 / AI',color:'#ffa391',
   brief:'球赛、擂台等 9 种玩法',intro:room?'选好玩法，再复制邀请链接。准备页可调整赛制和皮肤。':'当前为 AI 陪练。和室友单挑请用「双击开房.cmd」进入双人竞技。',
   items:[0,1,2,3,5,6,7,8,4].map(duel)},
  {id:'squad',name:'小队派对',en:'PARTY',players:'1–4 人',color:'#ceadff',
   brief:'合作突围 · 2v2 · 自由混战',intro:'组队闯关或分队对抗。人不够时可以让 AI 补位。',items:[
    party(0,'三关 · 合作','收集能源，护送移动方舟，和队友一起击破守卫。','#8bddff','M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',3),
    party(1,'2v2 · 推车','争夺车圈，把车推到对方终点。捡起金晶，反超对手。','#ffb977','M2 12h20m-4-5 5 5-5 5M6 7l-5 5 5 5M12 3v18',7),
    party(2,'六轮 · 混战','碰到别人就能传核。倒计时结束前，把烫手的熔核送走！','#ec95ff','M12 2 4 14h7l-1 8 10-13h-8Z',4)
   ]},
  {id:'casual',name:'轻松赛',en:'CHILL',players:'1–4 人',color:'#6df8b9',
   brief:'只需移动 · 不计胜负',intro:'每场 45 秒，不碰撞、不抢道具。刷新个人纪录，也能合作点亮三颗星。',items:[
    party(3,'连线','跟着虚线穿过金色星环，连完 8 颗星还能拿额外分数。','#ffda77',circuits[0].icon,7),
    party(4,'种花','自由探索云端花园。在花苞边停留片刻，等它绽放。','#81ffb8','M20 4Q3 3 4 15q1 7 10 4 7-2 6-15ZM2 22 15 9M8 16h6M11 13V9',6),
    party(5,'音乐','左右移动接住下落的音符，和队友一起奏响旋律。','#ff9ac5','M9 18V6l12-3v13M9 10l12-3M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm12-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Z',1)
   ]},
  {id:'solo',name:'单人挑战',en:'SOLO',players:'1 人',color:'#ffda82',
   brief:'极夜疾驰 · 经典接星',intro:'独自出发，挑战不同难度的 AI，或在经典模式里冲击高分。',items:[
    {name:'极夜疾驰',href:room?'solo#room':practice?'solo':'极夜疾驰-AI对战.html',tag:'AI 对战',brief:'调整 AI 难度，选择玩法、赛制和双方角色，练出自己的打法。',color:'#ccff6d',icon:'M12 3v4m-2-4h4M3 7h18v14H3zM8 12v2m8-2v2M10 17h4',skin:5},
    {name:'经典单人',href:'经典单人.html'+(practice?'#practice':''),tag:'街机无尽',brief:'左右移动接住星星，躲过陨石。每 28 秒完成一份新订单。',color:'#ffcc66',icon:circuits[0].icon,skin:0}
   ]}
 ];
}
