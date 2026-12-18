function showVoters(el,j){
 const row=el.querySelector('div');
 for(const p of s.p){
  if(isBot(p)||s.votes[p.i]!==j)continue;
  const voter=document.createElement('i');voter.style.color=inks[p.i];
  voter.textContent=partyName(p.i);voter.title=voter.textContent;row.append(voter);
 }
}
function voyageLobby(can,waiting){
 const on=voyage();$('modes').classList.toggle('campaign',on);if(!on)return;
 const a=vSlot(),v=a?.v,guest=!host;
 for(let m=6;m<=7;m++)portCover($('modes').children[m].firstChild,m,s.skins[me]??0);
 riftCover($('modes').children[8].firstChild,s.skins[me]??0);
 if(rift()){
  $('explain').textContent='六站连战 · 每人选枪，组队选芯片。生命跨站保留，本局不写入长篇存档。';
  $('roomTip').textContent='冲刺穿弹触发超频 · 顺路送件换取补给';
  if(can&&!waiting)$('start').textContent='进入武器库  →';
  return;
 }
 $('explain').textContent=guest?'在房主的远征存档上继续 · 可共同解谜、投票':a.msg+'　/　'+(v?`已完成 ${v.done} / ${lastPort(s.mode)} 站 · 击破 ${v.kills}`:'新航线 · 分站自动存档');
 $('roomTip').textContent='共同解谜 · 失败可重试本站 · 换队友也能续玩';
 if(!guest){
  const busy=a.loading||a.block;if(v)$('config').prepend(button('重开本篇',()=>start(true),undefined,can&&!busy&&!waiting));
  if(busy)$('start').disabled=true;
  if(can&&!waiting)$('start').textContent=busy?'存档未就绪':v?(v.done===lastPort(s.mode)?'查看通关档  →':v.loot?'继续选择芯片  →':`继续第 ${v.done+1} 站  →`):'进入远征  →';
 }
}
function dockKey(){return [s.turn,s.deck,s.votes?.join(','),s.puzzle?.rev,s.v?.bank,s.fight?.run?.stamps,s.boostNext,vSlot()?.msg].join('/')}
const canVote=()=>netReady&&pilot(me)&&!isBot(pilot(me));

function dockButton(parent,label,fn,enable=true,style=''){
 const el=button(label,fn,undefined,!!enable);el.className=style;parent.append(el);return el;
}
function renderDock(){
 if(rift())return renderRiftDock();
 const v=s.v,d=$('dock'),w=world(),loot=s.deck==='loot',map=s.deck==='map',final=s.deck==='final',ch=worldAt(s.mode,s.stage),radio=s.deck==='puzzle',num=s.stage+1,can=host&&netReady;
 const title=radio?radioNames[s.puzzle.type]:final?'航程完成':loot?'本站通关 · 选择芯片':w[0];
 const caption=final?(hold()?'反应堆重新点火。六道防线，全部守住。':'船队穿过最后一道星门。你们把所有人带回了家。'):s.failed?s.failed+' · 已保留进度，可换路线或补给再战。':loot?'芯片全队共享，保留到本篇结束，同一种可叠加 4 次。':w[hold()?5:4];
 d.style.setProperty('--accent',w[2]);d.dataset.deck=s.deck;
 d.innerHTML=`<div class="vhead"><strong>✧　${modeNames[s.mode]}</strong><span>第 ${ch+1} 章　·　第 ${num} / ${lastPort(s.mode)} 站</span><em>◇ ${v.bank} 合金</em><span class="storage">${host?vSlot().msg:'存档归房主'}</span></div><div class="vintro"><h1>${title}</h1><p>${radio?'全队共享棋盘 · 无倒计时':caption}</p></div><div class="vcontent"></div><div class="vline"></div><div class="vfoot"></div>`;
 const panel=d.querySelector('.vcontent'),line=d.querySelector('.vline'),foot=d.querySelector('.vfoot');
 if(host)dockButton(foot,'回大厅',goLobby,vSlot().msg!=='保存中…','vexit');
 const desc=document.createElement('div');desc.className='vsummary';foot.append(desc);
 if(radio){renderRadio(panel,line,desc,foot);drawChart();return}
 if(final){
  panel.innerHTML=`<div class="vscore"><b>${v.done} 站全通</b><b>${v.path.toString(2).split("1").length-1} 条精英航线</b><b>${v.kills} 击破</b><b>${Math.round(v.seconds/60)} 分钟战斗</b><b>${v.lost} 次重试</b></div>`;
  line.textContent='通关记录已保留 · 回大厅点击「重开本篇」可挑战全新路线';
  desc.textContent='远征结束　/　按 1–6 发送大表情';drawChart();return;
 }
 const turn=s.turn;
 for(const [j,k] of s.options.entries()){
  const name=loot?upgrades[k][0]:k===6?w[1]:assignments[k][0];
  const tag=loot?upgrades[k][2]+'  /  Lv.'+(v.mods[k]+1):k===6?'章末首领':j?'精英航线 · 额外增援':'常规航线';
  const el=dockButton(panel,'',()=>intent('vote'+turn,j),canVote(),'vcard');el.style.setProperty('--pc',loot?[cyan,violet,amber][j]:j||k===6?'#ff986e':mint);
  el.setAttribute('aria-pressed',String(s.votes[me]===j));
  el.innerHTML=`<span>${tag}</span><b>${name}</b><p>${loot?upgrades[k][1]:assignments[k][1]}</p><div>${loot?'全队装配':`完成 +${coinFor(k,j)} 合金`}　</div><strong>${loot?['✧','⚡','✦'][j]:k===6?'✹':j?'◇':'◈'}</strong>`;
  showVoters(el,j);
 }
 if(map){
  if(v.hack){const solved=document.createElement('b');solved.textContent='✓ 已破译 · 敌人生命 −15%';line.append(solved)}
  else dockButton(line,'解谜支线 · '+radioNames[radioType()]+' +2',showRadio,can,'vradio');
  if(hold())for(let i=0;i<3;i++){
   const l=v.guns[i],cost=l+4,b=dockButton(line,`${towers[i][0]} ${l+1} ${l<5?'↑ '+cost+'◇':'已满'}`,()=>payVoyage(i),can&&v.bank-(s.boostNext?4:0)>=cost&&l<5);b.title=towers[i][1]+' · 永久提升火力和射程';
  }
  const stock=dockButton(line,s.boostNext?'取消补给 · 4◇':'生命 +3 · 4◇',()=>payVoyage(3),can&&v.bank>=4);stock.title='仅本站生效，过关才扣费；堡垒中枢额外 +6 耐久';
 }else{
  line.textContent='本站收获已入库 · 下站生命与技能全满';dockButton(line,v.reroll?'本次已刷新':'刷新芯片 · 2◇',()=>payVoyage(-1),can&&v.bank>=2&&!v.reroll);
 }
 const mods=v.mods.map((n,i)=>n?upgrades[i][0]+' ×'+n:'').filter(Boolean);
 const picked=s.options[s.votes[0]];
 desc.textContent=!canVote()?'观战中 · 返回大厅后可加入':!host?'点击卡片投票，房主确认后出发':picked===undefined?loot?'点击一枚芯片，再确认装配':'点击卡片选择航线 · 解谜可选':loot?'本篇全队生效':'靠近自动射击 · WASD 移动';
 if(mods.length){const details=dockButton(foot,'芯片 ×'+v.mods.reduce((a,b)=>a+b,0),()=>{
  const box=$('modBook');$('modList').replaceChildren();v.mods.forEach((n,i)=>{if(n){const p=document.createElement('p');p.innerHTML=`<b>${upgrades[i][0]}　Lv.${n}</b>　${upgrades[i][1]}`;$('modList').append(p)}});box.showModal();
 });details.title=mods.join('　')}
 if(host)dockButton(foot,loot?'确认装配  →':'出发  →',commitVoyage,can&&picked!==undefined,'cta');
 drawChart();
}
