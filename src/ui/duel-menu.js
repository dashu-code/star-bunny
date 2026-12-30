$('mic').classList.toggle('guest',me===1);
const readyUI=bindReadyReminder('go',authority,()=>paired&&!live(),()=>[1],i=>friendRoom?names[i]:(i+1)+'P');
const practiceGrade=gradeControl($('gradeBar'),aiNames,n=>{
 if(online||s.mode!=='lobby')return;
 difficulty=n;writeGrade(circuits[s.load.kind].id,n);renderMenu();
});
let resultName='';
function renderMenu(){
  for(let i=0;i<2;i++){
   const el=$('runner'+i);names[i]=duelName(i);el.textContent=names[i];
   if(namedDuel){
    el.title=names[i];el.previousElementSibling.textContent=i===me?(practiceName||online?'你':'玩家'):online?i?'好友':'房主':'AI';
   }
  }
  micView();document.body.classList.toggle('after',openMic);syncPause();
  recordMatch();changed=true;if(s.mode!=='lobby')renderGarage();
  const play=active(),end=s.mode==='result',paused=s.mode==='pause',waiting=online&&(!paired||(!authority&&!guestAck)),mine=s.ready[me];
  if(authority&&friendRoom)friendRoom.switchable(!live(),paused);
  const practice=!online&&s.mode==='lobby';
  $('gradeBar').hidden=!practice;
  document.querySelector('footer .group').hidden=practice;
  if(practice)practiceGrade('陪练难度',difficulty,botNotes[difficulty]);
  if(live())manualBook.close();
  else if(manualBook.open&&me&&manualBook.dataset.context!=='duel/'+(play?s.rule:s.load.kind))openMatchBook();
  const status=friendRoom?shortName(names[me])+' · 已连接':'室友已连接 · '+(me?'2P':'1P');
  $('net').textContent=!online?aiNames[difficulty]+'陪练':!paired?linkState:guestAck||authority?status:'同步中';
  $('dot').style.setProperty('--light',waiting?'#ffda72':'#6af0cf');
  $('links').hidden=!(role==='host'&&links&&!play&&!paired);document.body.classList.toggle('invite',!$('links').hidden);
  document.body.classList.toggle('play',play);$('hubBack').hidden=play||!!friendRoom;$('pause').hidden=!play;$('pause').innerHTML=svg(paused?'play':'pause');
  $('menu').hidden=live();if(live()){readyUI.update();if($('info').open)$('info').close();return}
  $('menu').classList.toggle('result',end||paused);
  const actions=$('actions'),rematch=end&&!waiting;
  if(actions.classList.contains('rematch')!==rematch){
    actions.classList.toggle('rematch',rematch);
    actions.prepend($(rematch?'alt':'go'));
  }
  $('eyebrow').textContent=paused?`第 ${s.round} 局　·　${s.ot?(isRing()?'决胜一击':'金星加时'):Math.ceil(s.t)+' 秒'}`:end?seriesName(s.need)+'　·　比赛结束':'1 V 1　·　'+seriesName(s.load.need);
  const title=$('title');title.classList.toggle('winner',end&&namedDuel);
  if(!end)resultName='';
  if(end){
   const winner=document.createElement('span'),win=document.createElement('b');
   // 换人再战前，上场胜者不能随当前座位一起换名。
   resultName ||= names[s.winner];
   winner.textContent=winner.title=resultName;win.textContent='获胜！';title.replaceChildren(winner,win);
   if(namedDuel)title.style.setProperty('--letters',Math.min(10,Array.from(resultName).length+3));
  }else title.innerHTML=paused?'比赛<b>暂停</b>':'星星<b>争夺战</b>';
  $('subtitle').textContent=paused?'比分和技能已冻结，准备好后继续':end&&isRing()?`造成伤害 ${s.p[me].total}　·　命中 ${s.p[me].hits} 次`:end?`本场得分 ${s.p[me].total}　·　成功冲撞 ${s.p[me].hits} 次`:'抢星星，撞飞对手，守住你的分数！';
  $('vs').textContent=end?s.wins.join(' : '):paused?s.p.map(p=>isRing()?p.hp:p.score).join(' : '):'VS';
  for(let i=0;i<2;i++){
   const tag=namedDuel?(online&&!paired&&i!==me?'':looks[look(i)][0]):i===me?'你':!online?aiNames[difficulty]+' AI':paired?'室友':'待加入';
   $('tag'+i).textContent=tag+(s.ready[i]?' ✓':'');
  }
  function btn(id,icon,label,fn){$(id).hidden=!label;$(id).innerHTML=svg(icon)+label;$(id).disabled=!fn;$(id).onclick=()=>{initAudio();tone(480,.08,.03,650);$(id).blur();fn?.()}}
  let hint='每局 45 秒　·　最后 10 秒目标双倍';
  if(waiting){
    const canInvite=role==='host'&&links&&linkState!=='房间已满';
    btn('go',canInvite?'copy':'lan',canInvite?'复制邀请链接':linkState==='房间已满'?'房间已满':'等待连接',canInvite?invite:null);
    if(friendRoom){
      btn('alt','help','查看玩法',()=>explain());
      hint=authority?(touchDuel?'可在房间栏复制邀请链接，等待好友加入':'在顶部复制邀请链接，等待好友加入'):'正在等待房主同步，请勿刷新';
    }else{
      btn('alt','help','联机说明',()=>explain(true));
      hint=linkState==='房间已满'?'当前席位已被占用，请关闭重复打开的页面。':role==='host'?links?'复制邀请链接，让室友在同一 Wi-Fi 下打开':'未找到局域网地址，请联网后重新开房':'请保持房主的开房窗口和游戏页面开启';
    }
  }else if(online){
    btn('go',mine?'check':'play',mine?'已准备 · 等待对方':end?'再战一场':paused?'准备继续':'准备对战',mine?null:ready);
    btn('alt',mine?'back':'help',mine?'取消准备':'查看玩法',mine?ready:()=>explain());
    hint=s.ready[1-me]?'对方已准备，等你开打！':mine?'两人都准备好后自动开始':'双方准备就绪后自动开始';
  }else{
    btn('go','play',paused?'继续比赛':end?'再战一场':'开始陪练',ready);
    if(role==='hub'&&!paused&&!end)btn('alt','help','查看玩法',()=>explain());
    else btn('alt',paused||end?'back':'lan',paused||end?'对战准备':'联机说明',paused||end?resetRoom:()=>explain(true));
    if(paused)hint=touchDuel?'点击「继续比赛」返回对局':'按 P 或点击「继续比赛」';
  }
  $('hint').textContent=hint;readyUI.update();if(s.mode==='lobby')renderGarage();
}
function clearInput(){keys.clear();finger=padFinger=null;Object.assign(controls[me],empty())}
function resetRoom(){const load=s.load;s=fresh();s.load=load;clearInput();Object.assign(controls[1],empty());particles=[];flash=0;renderMenu()}
function mode(m){const flying=s.mode==="count"&&m==="fight";s.mode=m;if(!flying){clearInput();if(authority)Object.assign(controls[1],empty())}renderMenu()}
function ready(){if(live()||online&&!paired)return;if(me)input('ready'+s.load.kind+':'+s.load.need);else flag(0)}
function flag(i){if(live())return;s.ready[i]=!s.ready[i];if(!online||s.ready.every(Boolean)){
  s.ready=[false,false];if(s.mode==='pause'){s.count=1.9;s.next=s.was==='break'?'break':'fight';mode('count')}
  else{newMatch();particles=[];startRound()}
}else renderMenu()}
function pauseGame(){if(!live())return;if(me)input('pause');else{s.was=s.mode==='count'?s.next:s.mode;s.ready=[false,false];mode('pause');if(online)snapshot()}}
const syncPause=bindPauseGuard({playing:live,paused:()=>s.mode==='pause',stop:pauseGame,resume:ready,release:()=>{clearInput();input()},resumeLabel:online?'准备继续 (P)':'继续比赛 (P)'});
