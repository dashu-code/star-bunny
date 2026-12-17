// 一个手册，目录和对局共用同一份玩法名、赛制说明、难度表。仅打开时创建索引。
const manualBook=document.createElement('dialog');
manualBook.id='manualBook';manualBook.setAttribute('aria-label','玩法手册');
// 搜索时不要让数字、P、空格和回车传给游戏；搜索框有内容时 Esc 也能一次关闭。
manualBook.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();manualBook.close()}
});
function bindHelpKey(open){
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyH'||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  if(e.target.isContentEditable||e.target.matches?.('input,textarea,select')||document.querySelector('dialog[open]'))return;
  e.preventDefault();open();
 });
}
const teamLessons=[
 ['回收能源送到中央，站进绿圈护送方舟，最后靠近守卫自动射击。三关都要在倒计时内完成。',
  '红圈快填满时再冲刺。队友倒下时在身旁停留 1.2 秒可救援。每关恢复生命和技能。全队倒下或超时就失败。难度还影响守卫生命与危险区频率。'],
 ['蓝队向右，红队向左。车圈里人数更多的一方推车。推到底直接获胜，否则 60 秒后比较位置。',
  '一人守圈，一人拿金晶。己方有人在圈内时，金晶让推力多算一人，持续 4 秒。僵持或反推时最多加时 12 秒。'],
 ['碰到别人就能传出熔核。每轮结束时没有持核的人各得 3 分，捡金晶另加 1 分。六轮后总分最高者胜。',
  '接核后有 1.35 秒不能传回。用护盾或金身防接核，不要一直追同一个人。同分比较累计持核时间，越短越好。'],
 ['按虚线提示穿过金色星环。每环 10 分，每连完 8 环再加 20 分。', '飞进当前环时就朝下一个环转弯，目标各自独立，不用避让队友。'],
 ['任选一朵花苞，靠近并停留 0.6 秒。每朵 10 分，每开满 7 朵再加 20 分。','从最近的花开始，等花开了再往下一朵移动。提前离开会重置这朵花的进度。'],
 ['左右移动，在判定线接住音符。每个 10 分，漏接不扣分。','看下一颗音符的落点，提前换道。站对位置就会自动演奏，不需要按键打拍。'],
 ['3 章 15 站。选路线、完成任务、装配芯片，击败三大首领。靠近敌机自动射击，紫色巢核要进圈打。',
  '精英路线敌人更强、合金翻倍。可选解谜成功加 2 合金并降低本站敌人生命 15%。首领锁盾时先击破两枚巢核。'],
 ['6 章 36 站。守住中央反应堆，拦截橙色攻城舰。中枢耐久耗尽就要重试本站。',
  '靠近炮塔小圈可加速射击。用合金升级三座塔，或购买本站补给。首领锁盾时先击破两枚巢核；站间可解谜、投票。'],
 ['自选六种武器之一，六站连战。捡金色邮包送进绿环，赚邮票维修、改装或刷新芯片。首领锁盾时必须送件。全队倒下即结束。',
  '武器自动瞄准。冲刺穿红弹、开盾瞬间接弹或冲过蓝色电容可超频，下次冲刺放绝招。橙色虚线是敌人突进路线。生命跨站保留。']
];
const duelHints=[
 '先沿边缘收星。连到第 5 颗会刷新冲刺，留一次冲刺去抢大星。',
 '对方也在圈里时先把他撞出去。换点前沿虚线提前占位。',
 '带芯会减速。对手靠近时用护盾挡住冲撞，有空再绕金环。',
 '看下一道门的虚线，过门前就开始转弯。直路上再冲刺。',
 '倒计时先看本局目标。随机池包含七种飞行玩法，星港擂台需要单独选择。',
 '结算前优先覆盖金框格。顺着对手刚走过的路反向染色。',
 '足球会自动跟随。带球接近球门，按住上或下再按空格选角。回防时先挡射门线路。',
 '追冠时不要一直跟在身后，先抄近路。拿到王冠后用护盾挡住追兵。',
 '对方格挡时用 K 破防，腾空后用 J 追击。留一次闪避躲开对面的终结技。'
];
function guideEntries({scope,role,vector,friends}){
 const results=[];
 for(const area of gameDirectory(role==='guest'?'file':role))for(const item of area.items){
  const code=item.href.startsWith('#')?item.href.slice(1):item.name==='经典单人'?'classic':'ai';
  const [kind,id]=code.split('/'),n=Number(id);
  const team=kind==='party',duel=kind==='duel';
  if(scope==='classic'&&kind!=='classic'||scope==='party'&&!team||scope==='versus'&&!duel)continue;
  let name=item.name,goal=item.brief,tip='',controls=[],more=[];
  const move=['WASD / 方向键','移动 · 也可拖动'],dash=['空格','冲刺'],guard=['E','护盾'],skill=['Q','角色专属技'];
  if(team){
   [goal,tip]=teamLessons[n];
   if(n>=3&&n<=5){
    controls=[n===5?['A / D 或 ← →','左右移动 · 可拖动']:move];
    more.push(['轻松赛','45 秒一场，不碰撞、不计胜负，角色只影响外观。难度只改变团队摘星目标，个人计分不变。']);
   }else controls=[move,dash,guard,skill];
   if(n>=6){
    more.push(['组队出发','靠近倒地队友 1.2 秒可救援。点击路线或芯片投票，由房主确认。难度对全队生效。']);
    if(n===8)more.push(
     ['共鸣与改装','18 枚芯片分六系，选中同系任意两枚激活共鸣。站间查看「共鸣 / 改装」，可用 4 邮票购买全队改装，三选一。一轮仅能买一次。'],
     ['任务与风险','跃迁穿环：用冲刺穿过高亮环，虚线指向下一环。星图校验：按顶部算式选数字，站圈 1.2 秒；答错快离开红圈！重围路线击破悬赏舰再赚 2 邮票。'],
     ['终战','零时稽查官：末阶段侧移避开交叉激光。折光领航员：虚影能射击但不能被打中，末阶段可在平行激光之间躲避。两位首领都要完成两次破盾投递。'],
     ['深潜与存档','不写入长篇存档。通关后可带最后两枚芯片进入限时深潜，每次送件加 6 秒。深潜首领第二次锁盾时，多人需带信和队友一起站进绿环。']);
    else more.push(['断点续玩','单人每站有一次备用舱。两篇进度由房主分别保存，可换队友或难度续玩。未完成的战斗或谜题从本站重来。直接打开 HTML 仅存当前浏览器。']);
   }
  }else if(duel){
   if(vector)name=circuits[n].name;
   goal=circuits[n].tip;tip=duelHints[n];
   controls=n===8?[['A / D','移动'],['W / S','二段跳 / 下穿'],['J / 空格','连斩'],['K','重击破防'],['Shift / E','闪避 / 格挡'],['Q / R','角色技 / 终结技']]:[move,n===6?['空格','带球射门 / 冲刺']:dash,n===6?['E','解围 / 护盾']:guard,skill];
   more.push(['胜负与赛制',n===8?'击倒对手或 45 秒后剩余生命更高者胜，平手进入决胜。闪避和格挡冷却减半。':'每局 45 秒，最后 10 秒目标分翻倍。平分时先抢到中央金星者胜。准备页点击玩法名称，选择一局定胜负到九局五胜。']);
   if(n!==8)more.push(['冲刺和反击','不按方向冲刺可自动瞄准。开盾后 0.25 秒内反弹冲撞可刷新冲刺。陨石只在争夺玩法扣 10 分。加时禁用角色技。']);
  }else if(kind==='classic'){
   goal='左右移动接星星，28 秒结算一次订单。达标获得额外分数和护盾，超时不会结束游戏。三颗心耗尽才结束。';
   controls=[['A / D 或 ← →','左右移动 · 可滑动'],['Shift / 空格','短暂无敌冲刺']];
   tip='星星 10 分、宝石 35 分，2.8 秒内续连。每 5 连有额外奖励，擦过危险物加 5 分。每完成 3 份订单恢复一颗心，最多三颗。';
   more.push(['高分记录','各难度分别记最高分。旧纪录保留在标准档。每段订单目标增加 2 颗，最多增加 16 颗。']);
  }else{
   goal='独自挑战 AI。点击玩法选择规则和赛制，再选择双方角色与战术。荧光绿标记是你，橙色是 AI。';
   controls=[move,dash,guard,skill];tip='从新手开始练习路线，再挑战高手。进入后打开对战手册，就能查看所选玩法的规则和专用按键。';
  }
  const key=team?n:kind==='classic'?'classic':'duel';
  if(duel){
   more.push(['皮肤和战术','在准备页点击「更换皮肤」，可预览 Q 技。均衡 / 突袭 / 坚守的冲刺与护盾冷却分别是 3 / 5 秒、2.2 / 6.5 秒、3.6 / 3.6 秒。擂台冷却减半。']);
  }
  if(kind==='classic')more.push(['补给道具','胡萝卜护盾挡伤 5 秒，磁力吸星 6 秒，时钟减速 5 秒。冲刺冷却 3.1 秒，撞到陨石或彗星时可免伤。']);
  if(kind!=='classic')more.push(['表情与互动',team?'战斗、关间或结算时按 1–6 发表情，间隔 1.8 秒。按 M 屏蔽或恢复。':'对局和局间按 1–6 发表情，分别冷却 3 秒和 1.6 秒。赛后按 1–4 带大表情喊话，冷却 2.5 秒。按 M 屏蔽或恢复。']);
  more.push(['暂停与操作','长按 P 或暂停按钮 0.5 秒，恢复时轻按即可。'+(kind==='classic'?'':'长按全屏 0.6 秒后松开。')+(team?'小队仅房主能暂停。':duel?'双人联机时双方都需准备继续。':'')]);
  if(friends)more.push(['好友房','使用上方房号或邀请链接加入，密码请另发。断线请勿刷新，席位保留 30 秒。两篇远征进度保存在房主当前浏览器。']);
  else if((duel&&!vector)||team)more.push(['局域网联机','同一局域网下仅房主运行「双击开房.cmd」，选好玩法再复制邀请链接，室友用浏览器打开。改规则后需重新准备。'+(team?'请保留 #party。开局后新加入者先观战，断线由 AI 暂代。':'联机对战不套用 AI 难度。')]);
  const group=area.name;
  const search=[group,name,item.tag,item.brief,goal,tip,'难度',...controls.flat(),...more.flat(),n===6&&duel?'足球':'',key==='duel'?'AI 陪练':''].join(' ').toLowerCase();
  results.push({item,code,group,name,goal,tip,controls,more,key,search});
 }
 return results;
}
function showHandbook(options){
 const {scope,selected,grade,count=1,launch,online,skills}=options;
 const entries=guideEntries(options),book=manualBook;
 let current=entries.find(e=>e.code===selected||e.item.href===selected)||entries[0];
 const initial=current;
 function scrollToSelection(){list.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
 const one=entries.length===1;
 book.dataset.context=options.context||'';book.classList.toggle('oneGuide',one);
 book.innerHTML=`<div class="hbTop"><div><b>玩法手册</b><span>PILOT GUIDE</span></div><a class="hbLaunch" hidden></a><button type="button" class="hbClose" aria-label="关闭手册">×</button></div>
 <div class="hbBody"><div class="hbSide" ${one?'hidden':''}><input type="search" autocomplete="off" aria-label="搜索玩法和操作" placeholder="搜索玩法、操作或目标"><div class="hbList"></div></div><div class="hbPage" tabindex="0" aria-live="polite"></div></div>`;
 const q=selector=>book.querySelector(selector),list=q('.hbList'),page=q('.hbPage'),input=q('input');
 q('.hbClose').onclick=()=>book.close();
 function paint(){
  for(const button of list.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.code===current?.code));
  page.scrollTop=0;
  const action=q('.hbLaunch');action.hidden=!current||!launch;
  if(!current){page.innerHTML='<div class="hbEmpty">没有找到匹配玩法。试试「足球」「投递」或「冲刺」。</div>';return}
  const {code,item,name,group,goal,controls,tip,more,key}=current;
  const playerCount=initial===current?count:1;
  const matched=initial===current&&Number.isInteger(grade);
  const pvp=key==='duel'&&(online||code.startsWith('duel/')&&['host','guest'].includes(options.role));
  const names=key==='duel'?aiNames:gradeNames;
  const casual=key>=3&&key<=5;
  book.style.setProperty('--accent',item.color);
  page.innerHTML=`<div class="hbMeta">${group}　/　${item.tag}</div><h2>${name}</h2>
   <div class="hbGoal">${goal}</div><h3>基本操作</h3><div class="hbKeys">${controls.map(([k,a])=>`<div><kbd>${k}</kbd>${a}</div>`).join('')}</div>
   <div class="hbTip"><b>实战提示</b>${tip}</div>
   <h3>${pvp?'真人对战':key==='duel'?'AI 难度':casual?'星级目标 · '+playerCount+' 人':'难度对照'}</h3>
   ${pvp?'<div>双方属性公平，不套用陪练难度。房主选玩法和赛制，双方准备后开始。</div>':names.map((label,i)=>`<div class="hbLevel ${matched&&i===grade?'chosen':''}"><b>${label}</b><span>${gradeNote(key,i,playerCount)}</span>${matched&&i===grade?'<em>当前</em>':''}</div>`).join('')}
   ${more.map(([title,body])=>`<details><summary>${title}</summary><div>${body}</div></details>`).join('')}
   ${skills&&code!=='duel/8'?`<details><summary>八种角色专属技能</summary>${skills()}</details>`:''}
   `;
  if(launch){
   action.href=item.href;action.textContent='进入准备　→';
   action.setAttribute('aria-label','进入'+name+'准备');
   action.onclick=()=>{launch(item);book.close()};
  }
  const term=input.value.trim().toLowerCase();
  if(term.length>=2&&![name,goal,tip,...controls.flat()].some(str=>str.toLowerCase().includes(term))){
   const match=[...page.querySelectorAll('details')].find(d=>d.textContent.toLowerCase().includes(term));
   if(match){match.open=true;page.scrollTop=match.getBoundingClientRect().top-page.getBoundingClientRect().top-18}
  }
 }
 function filter(){
  const words=input.value.trim().toLowerCase().split(/\s+/);
  const rows=entries.filter(r=>words.every(w=>r.search.includes(w)));
  if(!input.value.trim())current=initial;else if(!rows.includes(current))current=rows[0];
  list.replaceChildren();let section='';
  for(const row of rows){
   if(row.group!==section){section=row.group;const h=document.createElement('div');h.textContent=section;list.append(h)}
   const b=document.createElement('button');b.type='button';b.textContent=row.name;b.dataset.code=row.code;
   b.onclick=()=>{current=row;paint()};list.append(b);
  }
  paint();if(book.open)scrollToSelection();
 }
 input.oninput=filter;filter();
 if(!book.isConnected)document.body.append(book);
 // 桌面按 H 后可以直接打字；触屏不自动弹出键盘，也不让回车误进准备页。
 const focus=!one&&matchMedia('(pointer:fine)').matches?input:q('.hbClose');
 if(!book.open){focus.autofocus=true;book.showModal()}else focus.focus({preventScroll:true});
 scrollToSelection();
}
