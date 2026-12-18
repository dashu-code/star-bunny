let muted=false,audio=null,timer=0,keys=new Set(),finger=null,view='',lastPhase='',lastBeat=-1;
const readyUI=bindReadyReminder('start',host,()=>netReady&&s.phase==='lobby',()=>seats.filter(i=>i&&s.roster[i]),partyName);
function initAudio(){if(muted)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
function note(msg){$('note').textContent=msg;$('note').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('note').hidden=true,2200)}
function button(label,fn,selected,enabled=true){const el=document.createElement('button');el.textContent=label;el.disabled=!enabled;if(selected!==undefined)el.setAttribute('aria-pressed',String(selected));el.onclick=()=>{initAudio();tone(670,.08);fn();el.blur()};return el}
function thumb(canvas,k){paint(canvas,()=>rabbit(0,75,69,.445,1,-.12,0,true,k))}
function option(key,value){
 if(!host||!netReady||s.phase!=='lobby'||s[key]===value)return;
 s[key]=value;
 if(key==='mode')setPartyGrade(s,teamPreference(s.mode));
 resetReady();
}
const teamGradeView=gradeControl($('gradeBar'),gradeNames,n=>{
 if(!host||!netReady||s.phase!=='lobby'||n===partyGrade(s))return;
 setPartyGrade(s,n);writeGrade(partyGames[s.mode].id,n);resetReady();
});
const tips=partyGames.map(g=>g.card);
const lastChoice=[0,3,6],family=k=>Math.floor(k/3);
function lobbyNameNode(i){const el=document.createElement('span');el.className='party-name';el.textContent=partyName(i);el.title=el.textContent;return el}
function lobbySeatLabel(i,suffix){
 if(!friendRoom)return document.createTextNode(partyName(i)+' · '+suffix);
 const fragment=document.createDocumentFragment();fragment.append(lobbyNameNode(i));
 if(suffix){const role=document.createElement('span');role.className='party-role';role.textContent=' · '+suffix;fragment.append(role)}
 return fragment;
}
function fillLobby(){
 const k=s.mode,people=countPeople(),n=seats.filter(inLine).length,can=host&&netReady;
 const category=$('families').children[family(k)].textContent;
 $('familyTitle').textContent=' / '+category;
 document.title=category+' · 星际兔兔';
 $('chooseMode').disabled=!can;
 if(manualBook.open&&manualBook.dataset.context!==teamContext())openTeamBook();
 $('presence').textContent=online?people+' / 4 在线':'本地练习';
 const roleLine=$('roleLine'),roleTip=host?'房主设置玩法':'等待房主开局';
 if(netReady){roleLine.replaceChildren(lobbySeatLabel(me,`你　/　${roleTip}`));if(friendRoom)roleLine.title=partyName(me);else roleLine.removeAttribute('title')}
 else{roleLine.textContent='连接中';roleLine.removeAttribute('title')}
 $('count').textContent=`${people} 真人  +  ${n-people} AI`;
 $('roomTip').textContent=mellow()?'每人独立计分 · 合力点亮三颗星':k===1?'蓝队向右推，红队向左推':k===2?'所有人各自为战':n===1?(s.hard?'挑战 · 无备用舱':'单人 · 全程可复活 '+teamRules().spares+' 次'):'同一小队 · 靠近倒地队友即可救援';
 const aiOnly=k===1||k===2,allHuman=aiOnly&&people===n;
 const caption=mellow()?'星级目标':aiOnly?'AI 难度':'游戏难度';
 const detail=allHuman?'当前全员真人，不改变双方属性':gradeNote(k,partyGrade(s),n);
 teamGradeView(caption,partyGrade(s),(!host?'房主设置 · ':'')+detail,can&&!allHuman);
 lastChoice[family(k)]=k;
 [...$('families').children].forEach((b,i)=>{b.disabled=!can;b.setAttribute('aria-pressed',String(i===family(k)))});
 [...$('modes').children].forEach((el,i)=>{el.hidden=family(i)!==family(k);el.disabled=!can||$('families').hidden;el.setAttribute('aria-pressed',String(i===k))});
 $('explain').textContent=mellow()?'45 秒 · '+softRule().hint+'。个人冲高分，全队争星级。':['连续三关 · 全员倒下或超时则失败，每过一关恢复生命和技能。','60 秒争夺 · 圈内人数多的一方推车，抢金晶增加推力。','六轮积分 · 躲过爆炸 +3，捡晶体 +1。两人也能玩。'][k];
 const cfg=$('config');cfg.replaceChildren();
 if(k===1){cfg.append('与房主同队',...[1,2,3].map(j=>{const label=partyName(j),b=button(label,()=>option('mate',j),s.mate===j,can);if(friendRoom){b.classList.add('name-btn');b.title=label}return b}))}
 else{
  if(mellow())cfg.append('个人最佳 '+bestFor(k)+' 分');
  cfg.append(button(s.fill?'AI 补满四人 ✓':'AI 补满四人',()=>option('fill',!s.fill),s.fill,can));
 }
 $('lineup').replaceChildren();
 for(const i of seats){
  const h=s.roster[i],entry=document.createElement('div'),c=side(i),open=!inLine(i);
  entry.style.setProperty('--c',open?'#8897af':c);const who=i===me?'你':i?(h?'室友':open?'等待加入':'AI'):'房主';
  const sub=h?i===0?'房主':s.ready[i]?'已准备 ✓':'未准备':open?'空位':'电脑补位';
  entry.innerHTML='<canvas width="150" height="120"></canvas><div><b></b><span></span></div>';
  const body=entry.lastChild,b=body.firstChild,meta=body.lastChild;
  if(friendRoom){body.className='seat-body';b.className='seat-id';b.title=partyName(i)}
  b.append(lobbySeatLabel(i,friendRoom&&i!==me?'':who));meta.textContent=`${k===1?(blue(i)?'蓝':'红')+'队 / ':''}${sub}`;
  if(!open)thumb(entry.firstChild,s.skins[i]);else paint(entry.firstChild,()=>{disk(75,60,38,null,'#687c9d88',3);text('+',75,55,50,'#687c9d')});
  $('lineup').append(entry);
 }
 const mine=s.skins[me]??0;
 [...$('skins').children].forEach((el,i)=>{el.disabled=!netReady;el.setAttribute('aria-pressed',String(i===mine))});
 let trait=powers[mine][3];if([1,2,3].includes(mine))trait=(!k?['','放出旋涡，吸取晶体并吞噬附近弹幕。','清除附近的红圈与弹幕，近身重创守卫。','冰封附近的红圈与弹幕，近身重创守卫。']:['','在原地吸引附近对手和晶体，持续 2.4 秒。','击退范围内对手。护盾可抵抗。','使范围内的对手减速 50%，持续 2.4 秒。'])[mine];
 if(voyage())trait=['加速 45%，持续 2.2 秒。','吸引附近小怪、晶体并清除弹幕。','清除弹幕与红圈，重创身边的敌人。','清除弹幕与红圈，冰封附近小怪。','位移','留下信标，4 秒内再按 Q 回到原位。','刷新冲刺与护盾，附近队友和自己回复 2 点生命。','金身'][mine];if(mine===4)trait='沿移动方向瞬移，未移动时向面朝的方向闪现。';if(mine===6&&!k)trait='解控并刷新冲刺和护盾，自己与身边队友回复 1 点生命。';if(mine===7)trait='2.4 秒内免伤、免控，也能防止被传核。';
 $('trait').innerHTML=mellow()?`<b style="color:${looks[mine][1]}">${looks[mine][0]}　/　合作冲分</b>只需${k===5?'左右移动':'移动'} · 不碰撞、不抢道具，角色仅影响外观。`:`<b style="color:${looks[mine][1]}">Q　${powers[mine][0]}　/　${powers[mine][1]} s</b>${trait}`;
 $('laneTitle').textContent=friendRoom&&host?'使用顶部房号或邀请链接 · 房主请保持页面在前台':online?(host?links?'把同一条小队链接发给室友，最多再加入 3 人':'未发现局域网地址，请联网后重新开房':'你已进入小队 · 选好角色后点准备'): '想和室友一起玩？双击「双击开房.cmd」→ 选择玩法 → 复制邀请链接';
 $('linkZone').hidden=!(online&&host&&links);
 const waiting=s.roster.filter((id,i)=>id&&i&&!s.ready[i]).length;
 $('start').disabled=!netReady||!!(host&&waiting);$('start').textContent=!netReady?'等待连接':host?waiting?`等 ${waiting} 位室友准备`:people===1?'开始练习  →':'全队出发  →':s.ready[me]?'已准备 · 点击取消':'准备出战';voyageLobby(can,waiting);
}
function goLobby(){if(!host)return;s.puzzle=s.fight=s.v=null;s.deck='';s.boostNext=false;phase('lobby');s.stamps=[];s.p=[];s.fx=[];resetReady()}
function bestFor(mode,except=''){
 let peak=0;for(const r of cache.values())if(r[2]===mode&&r[0]!==except)peak=Math.max(peak,r[4]);return peak;
}
function mellowFinish(board,watched){
 const rank=medal(tally(),s.goal),title=['未达星级目标','一星达成','点亮双星','三星满载'][rank];
 board.innerHTML=`<h1>${title} <span style="color:#ffe298">${'★'.repeat(rank)}${'☆'.repeat(3-rank)}</span></h1><p></p><section></section><p>个人得分 · 团队评星　·　按 1–6 发表情　·　${host?'回大厅可换项目':'等待房主返回大厅'}</p>`;
 board.querySelector('p').textContent=modeNames[s.mode]+'　/　'+s.reason;
 for(const a of s.p){
  const i=a.i,self=!watched&&i===me,old=bestFor(s.mode,s.match),card=document.createElement('article');card.style.setProperty('--c',side(i));
  const stat=self?(a.score>old?'个人新纪录！':'个人最佳 '+old+' 分'):softRule().unit+' × '+a.got;
  card.innerHTML='<canvas width="150" height="120"></canvas><b></b>';
  const b=card.children[1];if(friendRoom){b.className='result-id';b.title=partyName(i)}
  b.append(lobbySeatLabel(i,!a.id?(friendRoom?'':'AI'):self?'你':looks[a.skin][0]));
  b.after(document.createTextNode(`${a.score} 分`));const statEl=document.createElement('span');statEl.textContent=stat;card.append(statEl);
  thumb(card.firstChild,a.skin);board.querySelector('section').append(card);
 }
}
function finishView(){
 const p=pilot(me),watched=!p||isBot(p);
 const board=$('results');if(mellow())mellowFinish(board,watched);else{board.innerHTML=`<h1>${s.draw?'双方战平':watched?'本场结束':s.winners.includes(me)?s.mode?'拿下胜利！':'全队通关！':s.mode?'下场再战':'突围失败'}</h1><p></p><section></section><p>按 1–6 发表情　·　${host?'返回大厅可切换模式':'等待房主返回大厅'}</p>`;
 board.querySelector('p').textContent=modeNames[s.mode]+'　/　'+playerMessage(s.reason,partyName);
 const order=s.p.slice().sort((a,b)=>s.winners.includes(b.i)-s.winners.includes(a.i)||b.score-a.score||a.heat-b.heat);
 for(const p of order){const i=p.i,c=side(i),win=s.winners.includes(i),card=document.createElement('article');card.style.setProperty('--c',c);
  const stat=s.mode===0?`交付 ${p.deliver} · 救援 ${p.rescues} · 伤害 ${p.dmg}`:s.mode===1?`推车 ${p.score} 秒 · 冲撞 ${p.hits} 次`:`过载 ${p.burn} 次 · 持核 ${p.heat.toFixed(1)} 秒`;
  card.innerHTML=faceArt(s.draw?1:win?5:3);
  const b=document.createElement('b');if(friendRoom){b.className='result-id';b.title=partyName(i)}
  b.append(lobbySeatLabel(i,!p.id?(friendRoom?'':'AI'):i===me&&!watched?'你':looks[p.skin][0]));
  card.append(b,document.createTextNode(`${s.draw?'平局':win?'胜利':'落败'}　${p.score} ${s.mode===1?'秒':'分'}`));
  const statEl=document.createElement('span');statEl.textContent=stat;card.append(statEl);board.querySelector('section').append(card);
 }
 }if(host){const b=button(friendRoom?'再玩一次  →':'返回大厅  →',goLobby);b.className='cta';board.append(b)}
}
function stamps(){
 const can=netReady&&canStamp(me);for(const b of $('faces').children)b.disabled=!can;
 for(const i of seats){const a=s.stamps[i],slot=$('emotes').children[i];const id=(!quiet||i===me)&&a&&s.clock-a.at<1.72?`${s.match}-${a.at}-${a.k}`:'';
  if(id===slot.dataset.key)continue;slot.dataset.key=id;slot.replaceChildren();if(!id)continue;
  const b=document.createElement('b');b.style.setProperty('--c',reactions[a.k].color);b.innerHTML=faceArt(a.k);
  if(friendRoom){b.title=partyName(i);b.append(lobbyNameNode(i),document.createTextNode(' '+reactions[a.k].word))}
  else b.append(document.createTextNode(`${i+1}P ${reactions[a.k].word}`));
  slot.append(b);tone(450+a.k*85,.13,.03,710)
 }
}
let heard=0,beatTime=0;
function refresh(){
 if(rift()&&s.phase==='play'&&!s.paused)riftAudio();
 const fx=s.fx.at(-1);
 if(fx&&fx.seq!==heard){heard=fx.seq;if(performance.now()-beatTime>105&&fx.msg){
   beatTime=performance.now();const hit=fx.msg==='−1'||fx.msg==='击退';tone(hit?180:635,.13,.026,hit?64:1010);
 }}
 const k=[socketStatus,netReady,me,s.phase,s.paused,s.stage,s.mode,s.rev,s.roster.join(),s.ready.join(),s.skins.join(),s.match,s.phase==="dock"?dockKey():"",friendRoom?.rosterVersion].join('|');
 if(view!==k){view=k;const lobby=s.phase==='lobby';
  if(host&&friendRoom)friendRoom.switchable(lobby||s.phase==='end');
  if(lastPhase!==s.phase){$('modBook').close();if(s.phase==='count'||s.phase==='lobby'||s.phase==='dock')window.scrollTo(0,0);if(s.phase!=='play'){keys.clear();finger=null}lastPhase=s.phase;if(!lobby){manualBook.close();$('book').close()}
   if(s.phase==='play')tone(850,.18,.04,1250);if(s.phase==='end')tone(660,.65,.05,mellow()||s.draw||s.winners.includes(me)?1320:220)}
  document.body.classList.toggle('playing',!lobby);
  $('lobby').hidden=!lobby;$('arena').hidden=$('controls').hidden=lobby;$('field').style.visibility=s.phase==='end'?'hidden':'';$('results').hidden=s.phase!=='end';
  $('status').hidden=!socketStatus;$('status').textContent=socketStatus;
  $('back').hidden=!!friendRoom||!host&&netReady||active()||s.phase==='dock';$('logBtn').hidden=!lobby&&s.phase!=='end';$('help').hidden=active()&&!s.paused;if($('help').hidden)manualBook.close();$('pause').hidden=!host||!active();$('pause').textContent=s.paused?'继续 P':'长按暂停 P';syncPause();$('abandon').hidden=!host||!s.paused;
  $('dock').hidden=s.phase!=='dock';if(s.phase==='dock')renderDock();if(lobby)fillLobby();else if(s.phase==='end')finishView();
  readyUI.update();
  $('keysHint').textContent=s.phase==='dock'?'远征通讯 · 1–6 发表情':mellow()?(s.mode===5?'A / D 或 ← → 移动，自动接音符':'WASD / 方向键移动 · 无碰撞'):'WASD / 方向键移动';
  $('actions').hidden=mellow()||!active()||!pilot(me)||isBot(pilot(me));
  if(!lobby){$('ability').textContent=(powers[s.skins[me]]?.[0]||'专属')+' Q'}
 }
 if(s.phase!=='lobby')stamps();const beat=s.phase==='count'?Math.ceil(s.wait):s.phase==='play'&&s.time<=4?Math.ceil(s.time):-1;
 if(beat!==lastBeat&&beat>0)tone(430+45*(4-beat),.08);lastBeat=beat;
}
