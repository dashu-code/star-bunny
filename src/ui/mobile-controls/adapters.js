// 只读原引擎状态。按钮上的时间、能量、可用性和按下时的判断共用同一份描述。
const bunnyPads=(()=>{
 const coarse=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
 const seconds=t=>t>0?(Math.ceil(t*10)/10).toFixed(1):'';
 function action(id,label,icon,status='',title=label){return {id,label,icon,status,title}}
 function trait(p,skin,power,locked,party=false){
  const back=skin===5&&p.zone;
  return action(party?'q':'power',back?'回溯':power[2],power[4],
   locked?'锁定':p.stun&&skin!==6?'眩晕':back?'':seconds(p.qd),back?'返回信标':power[0]);
 }
 function arena(p,skin,power,ot,motion){
  // ringMove 的一次性请求只保留 160ms。只在确认撑不到恢复时禁用，不能截掉衔接窗口。
  // 连斩为连续 held，解控由 trait 独立判断，不与一次性招式共用限制。
  const window=.16,recover=p.swing&&motion?.[p.swing.kind]?.base-p.swing.time;
  const wait=p.stun>window?'硬直':p.guard>window?'格挡中':p.burst>window?'闪避中':recover>window?'收招':'';
  return [action('slash','连斩','slash','','按住连斩'),
   action('leap',p.ground?'跳跃':'二跳','leap',!p.ground&&p.jumps>=2?'落地':wait),
   action('dash','闪避','dash',seconds(p.cd)||wait),action('block','格挡','block',seconds(p.sd)||wait),
   action('heavy','破防','heavy',wait),trait(p,skin,power,ot),
   action('nova','终结','nova',p.meter<100?Math.floor(p.meter)+'%':wait,'终结技')];
 }
 function duel(s,me,skin,power,motion){
  if(!['fight','count','break'].includes(s.mode))return {stage:false,key:s.mode};
  const ring=s.rule===8,ball=s.rule===6&&!s.ot,own=ball&&s.field.owner===me;
  const p=s.p[me],count=s.mode==='count',fight=s.mode==='fight';
  const open=(fight||count&&s.next==='fight')&&!s.field?.ko&&!(ball&&s.field.serve>0);
  const lock=p.stun?'眩晕':p.burst?'冲刺中':'';
  const buttons=ring?arena(p,skin,power,s.ot,motion):[
   action('dash',own?'射门':ball?'抢球':'冲刺',own?'shot':'dash',
    lock||(own?'':seconds(p.cd)||(p.guard?'护盾':''))),
   action('block',ball&&!own?'解围':'护盾','block',seconds(p.sd)||lock),
   trait(p,skin,power,s.ot)];
  return {stage:count||fight||s.mode==='break',open,count,players:s.p,
   key:`${s.round}/${s.rule}/${s.ot}/${open}`,kind:ring?'ring':'flight',buttons,
   hint:ring?(s.ot?'决胜一击':p.meter>=100?'终结技已就绪':'下拉穿台 · 按住连斩'):
    ball?(own?'上下瞄准 · 点射门':'冲刺抢球 · 开盾解围'):''};
 }
 function party(s,p,canPlay,power){
  const gentle=s.mode>=3&&s.mode<=5,stage=['play','count','rest'].includes(s.phase);
  if(!stage)return {stage:false,key:s.phase};
  const open=!!(s.phase==='play'&&!s.paused&&canPlay&&p&&!p.down);
  const lock=p?.stun?'眩晕':'';
  return {stage,paused:s.paused,open,players:s.p,key:`${s.match}/${s.stage}/${s.mode}/${open}`,
   kind:s.mode===5?'music':gentle?'walk':'flight',buttons:gentle||!p?[]:[
    action('dash',s.mode===8&&p.armed?'超频冲刺':'冲刺','dash',seconds(p.cd)||lock),
    action('guard','护盾','block',seconds(p.sd)||lock),trait(p,p.skin,power,false,true)]};
 }
 // 输入只输出 [-1,1] 轴和原命令。中心留死区；横移时轻微斜按不会误下穿。
 function axis(kind,x,y){
  const r=Math.hypot(x,y),gain=r>.16?Math.min(1,(r-.16)/.62)/r:0;
  if(kind==='ring')return [Math.sign(x)*Math.min(1,Math.max(0,(Math.abs(x)-.17)/.49)),+(y>.53&&y>Math.abs(x)*.82)];
  return [x*gain,y*gain];
 }
 // 原技能条也携带了战术信息；收栏后保留对手冷却和自己的异常状态。
 function status(s,me,skin){
  const q=s.p[1-me],p=s.p[me],cd=v=>seconds(v)||'好';
  const effect=p.slow?'减速 '+seconds(p.slow):p.mag?'磁力 '+seconds(p.mag):p.gold?'金身 '+seconds(p.gold):p.wind?'加速 '+seconds(p.wind):'';
  return (effect?effect+'　':'')+'对手　冲 '+cd(q.cd)+'　盾 '+cd(q.sd)+'　技 '+(s.ot?'锁':skin===5&&q.zone?'回':cd(q.qd));
 }
 // 只改显示文案；房主发来的状态、角色名和规则元数据均不写回。
 function circuit(m){
  if(m.slot!==6||!coarse())return m;
  return {...m,brief:'靠近自动带球，上下瞄准后点射门',
   tip:'靠近自动带球，左手上下选角，右手点射门。贴身抢断，开盾解围。每球 +50，进球后重新开球。'};
 }
 function notice(text){return text==='靠近带球 · 空格射门'?'靠近带球 · 点按射门':text}
 return {coarse,duel,party,axis,status,circuit,notice};
})();
