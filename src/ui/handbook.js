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
function guideEntries({scope,role,vector,friends,touch=friends&&matchMedia('(pointer:coarse)').matches}){
 const results=[];
 for(const area of gameDirectory(role==='guest'?'file':role))for(const item of area.items){
  const code=item.href.startsWith('#')?item.href.slice(1):item.id;
  const [kind,id]=code.split('/'),n=Number(id);
  const team=kind==='party',duel=kind==='duel';
  if(scope==='classic'&&kind!=='classic'||scope==='party'&&!team||scope==='versus'&&!duel)continue;
  let name=item.name,goal=item.brief,tip='',controls=[],more=[];
  const move=['WASD / 方向键','移动 · 也可拖动'],dash=['空格','冲刺'],guard=['E','护盾'],skill=['Q','角色专属技'];
  if(item.engine==='local'||item.engine==='arcade'){
   const {name,brief:goal,hint:tip,controls}=item,group=area.name;
   const search=[name,group,item.tag,goal,tip,...controls.flat()].join(' ').toLowerCase();
   results.push({item,code,group,name,goal,tip,controls,more:[],key:'local',search});
   continue;
  }
  if(team){
   [goal,tip]=partyGames[n].lesson;
   if(n>=3&&n<=5){
    controls=[n===5?['A / D 或 ← →','左右移动 · 可拖动']:move];
    more.push(['合作冲分','45 秒一场，个人比最高分，全队合计评星。角色只影响外观。难度只改变团队摘星目标，个人计分不变。']);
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
   goal=circuits[n].tip;tip=circuits[n].hint;
   controls=n===8?[['A / D','移动'],['W / S','二段跳 / 下穿'],['J / K','按住连斩 / 重击破防'],['L','格挡'],['U','闪避'],['I / O','角色技 / 终结技']]:[move,n===6?['空格','带球射门 / 冲刺']:dash,n===6?['E','解围 / 护盾']:guard,skill];
   if(touch){
    if(n===8){
     goal='击倒对手，或在 45 秒结束时保留更多生命。平手进入决胜。';
     controls=[['拖动画面','左右移动，向下拖可下穿平台'],['二段跳','轻点跳跃，空中再点一次'],['连斩','按住连续攻击'],['破防 / 格挡','重击破防，精准格挡可反击'],['闪避 / 角色技','点按底部对应招式'],['终结技','能量满后点按释放']];
     tip='一只手拖动移动，另一只手按底部招式。对手格挡时点破防，留一次闪避躲终结技。';
    }else controls=[['拖动画面','跟随手指移动'],['冲刺',n===6?'带球射门 / 冲刺':'快速移动'],['护盾',n===6?'解围 / 护盾':'防御反击'],['角色技','点按专属技能按钮']];
   }
   more.push(['胜负与赛制',n===8?'击倒对手或 45 秒后剩余生命更高者胜，平手进入决胜。闪避和格挡冷却减半。':'每局 45 秒，最后 10 秒目标分翻倍。平分时先抢到中央金星者胜。准备页点击玩法名称，选择一局定胜负到九局五胜。']);
   if(n===8&&!touch)more.push(['备用按键','方向键可代替 WASD。空格连斩，E 格挡，Shift 闪避，Q 角色技，R 终结技。']);
   else if(n!==8)more.push(['冲刺和反击','不按方向冲刺可自动瞄准。开盾后 0.25 秒内反弹冲撞可刷新冲刺。陨石只在争夺玩法扣 10 分。加时禁用角色技。']);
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
   more.push(['角色与战术','在准备页点击「更换角色」，可查看每个角色的专属技能。均衡 / 突袭 / 坚守的冲刺与护盾冷却分别是 3 / 5 秒、2.2 / 6.5 秒、3.6 / 3.6 秒。擂台冷却减半。']);
  }
  if(kind==='classic')more.push(['补给道具','胡萝卜护盾挡伤 5 秒，磁力吸星 6 秒，时钟减速 5 秒。冲刺冷却 3.1 秒，撞到陨石或彗星时可免伤。']);
  if(duel&&touch)more.push(['表情与互动','对局中点选表情，赛后可点选喊话。点击屏蔽按钮可隐藏对方的表情和喊话。'],['暂停与横屏','长按暂停按钮半秒，轻点恢复。联机时双方都要准备继续。长按全屏按钮 0.6 秒后松开，进入或退出横屏。']);
  else {
   if(kind!=='classic')more.push(['表情与互动',team?'战斗、关间或结算时按 1–6 发表情，间隔 1.8 秒。按 M 屏蔽或恢复。':'对局和局间按 1–6 发表情，分别冷却 3 秒和 1.6 秒。赛后按 1–4 带大表情喊话，冷却 2.5 秒。按 M 屏蔽或恢复。']);
   more.push(['暂停与操作','长按 P 或暂停按钮 0.5 秒，恢复时轻按即可。'+(kind==='classic'?'':'长按全屏 0.6 秒后松开。')+(team?'小队仅房主能暂停。':duel?'双人联机时双方都需准备继续。':'')]);
  }
  if(friends&&(team||duel))more.push(['好友房','使用上方房号或邀请链接加入，密码请另发。断线请勿刷新，席位保留 30 秒。两篇远征进度保存在房主当前浏览器。']);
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
   <div class="hbTip"><b>${item.section==='relax'?'玩法提示':'实战提示'}</b>${tip}</div>
   <h3>${key==='local'?'本机单人':pvp?'真人对战':key==='duel'?'AI 难度':casual?'星级目标 · '+playerCount+' 人':'难度对照'}</h3>
   ${key==='local'?'<div>仅在本机运行，不使用联机房间。</div>':pvp?'<div>双方属性公平，不套用陪练难度。房主选玩法和赛制，双方准备后开始。</div>':names.map((label,i)=>`<div class="hbLevel ${matched&&i===grade?'chosen':''}"><b>${label}</b><span>${gradeNote(key,i,playerCount)}</span>${matched&&i===grade?'<em>当前</em>':''}</div>`).join('')}
   ${more.map(([title,body])=>`<details><summary>${title}</summary><div>${body}</div></details>`).join('')}
   ${skills&&code!=='duel/8'?`<details><summary>八种角色专属技能</summary>${skills()}</details>`:''}
   `;
  if(launch){
   action.href=item.href;action.textContent=item.engine==='arcade'?'选择谜题　→':key==='local'?'开始游戏　→':'进入准备　→';
   action.setAttribute('aria-label',item.engine==='arcade'?'选择益智街机谜题':'进入'+name+(key==='local'?'':'准备'));
   if(options.blocked?.(item)){
    action.removeAttribute('href');action.setAttribute('aria-disabled','true');
    action.textContent='双人限 2 人';action.setAttribute('aria-label','房内超过 2 人，无法选择双人对抗');
   }else action.removeAttribute('aria-disabled');
   action.onclick=()=>{const follow=launch(item);book.close();return follow};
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
