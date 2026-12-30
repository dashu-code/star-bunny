let painting=me;
const slotKey='rush2.'+(vectorGame?'solo':online?'room'+me:'practice')+'.';
function remembered(name,max,fallback){try{const n=localStorage.getItem(slotKey+name);if(n!==null&&Number.isInteger(+n)&&+n>=0&&+n<max)return +n}catch{}return fallback}
function saveSelection(name,k){try{localStorage.setItem(slotKey+name,k)}catch{}}
function iconFor(k){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${circuits[k].icon}"/></svg>`}
function editable(){return (s.mode==='lobby'||s.mode==='result')&&(!me||paired&&guestAck)}
function setupChanged(){renderMenu();if(online&&!me)snapshot()}
function applySeries(n){
 if(me||!editable()||!Number.isInteger(n)||n<1||n>formats.length||s.load.need===n)return;
 s.load.need=n;saveSelection('series',n-1);if(online)s.ready=[false,false];setupChanged();
}
function applyKind(k){
 if(me||!editable()||!Number.isInteger(k)||!circuits[k]||s.load.kind===k)return;
 if(friendRoom){friendRoom.select('duel/'+k);return}
 s.load.kind=k;if(!online&&!vectorGame)difficulty=practiceLevel(k);saveSelection('rule',k);if(online)s.ready=[false,false];setupChanged();
}
function applyLook(i,k){
 if(!editable()||!Number.isInteger(k)||!looks[k])return;
 if(i===me)saveSelection('look',k);else if(!online)saveSelection('bot',k);
 if(me){input('skin'+k);return}
 if(s.load.skins[i]===k)return;
 s.load.skins[i]=k;if(online)s.ready=[false,false];setupChanged();
}
function applyMod(i,k){
 if(!editable()||!Number.isInteger(k)||!kits[k])return;
 if(i===me)saveSelection('kit',k);else if(!online)saveSelection('botKit',k);
 if(me){input('mod'+k);return}
 if(s.load.mods[i]===k)return;
 s.load.mods[i]=k;if(online)s.ready=[false,false];setupChanged();
}
function syncGuestLook(){
 if(!me||!editable())return;
 const pref=remembered('kit',3,0);if(s.load.mods[1]!==pref)input('mod'+pref);const saved=remembered('look',8,1);if(look(1)!==saved)input('skin'+saved);
}
function renderGarage(){document.body.classList.toggle('ringPlay',isRing()&&active());if(s.load)$('cast').textContent=powerOf(me)[0];
 const touch=!vectorGame&&touchDuel;
 const bar=$('loadbar'),dlg=$('garage');bar.hidden=!editable();
 if(bar.hidden){if(dlg.open)dlg.close();return}
 const k=s.load.kind,m=circuits[k],mine=looks[look(me)];
 const powerKey=k===RING?'I':'Q';
 $('powerInfo').querySelector('kbd').textContent=powerKey;
 for(const [id,key,label] of k===RING?[['rushKey','J','连斩'],['guardKey','L','格挡']]:[['rushKey','Space','冲刺'],['guardKey','E','护盾']]){
  $(id).querySelector('kbd').textContent=key;$(id).querySelector('span').textContent=label;
 }
 $('modeIcon').innerHTML=iconFor(k);$('modeName').textContent=m.name;$('skinName').textContent=mine[0];
 $('modeLaunch').style.setProperty('--paint',m.color);$('skinLaunch').style.setProperty('--paint',mine[1]);
 $('modeLaunch').querySelector('small').textContent=(s.mode==='result'?'下场 · ':'')+seriesName(s.load.need);
 if(vectorGame){
  document.querySelector('.hero .tagline').textContent=m.brief+'。';
  const art=document.querySelector('.splash');
  art.querySelectorAll('[data-suit]').forEach(n=>n.setAttribute(n.dataset.suit,mine[1]));
 }else{
  if(s.mode==='lobby'){
   $('title').innerHTML=m.name.slice(0,2)+'<b>'+m.name.slice(2)+(k===0?'战':'')+'</b>';
   $('subtitle').textContent=m.brief+'！';
   if(!online)$('hint').textContent=k!==RING?'每局 45 秒　·　最后 10 秒目标分数双倍':touch?'拖动移动　·　按住连斩　·　点按底部招式':'按住 J 连斩　·　K 重击　·　L 格挡　·　U 闪避　·　I 技能　·　O 终结技';
  }
 }
  $('modeOwner').textContent=me?'玩法和赛制由房主选择':online?'房主设置':'每局 45 秒 · 先赢 '+s.load.need+' 局';
 [...$('seriesList').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i+1===s.load.need)));
 $('whoTabs').hidden=online;$('seatTag').hidden=!online;
 $('seatTag').textContent=friendRoom?shortName(names[me])+' · 你　/　'+shortName(names[1-me]):`${me+1}P · 你　/　${2-me}P · ${paired?looks[look(1-me)][0]:'待加入'}`;
 $('botTab').setAttribute('aria-pressed',String(painting===1));$('mineTab').setAttribute('aria-pressed',String(!painting));
 Array.from($('circuitList').children).forEach((el,i)=>{el.setAttribute('aria-pressed',String(k===+el.dataset.kind));el.disabled=!!me});
 Array.from($('paintList').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(look(painting)===i)));
 const portrait=k===RING?'fighter':'classic';
 if($('paintList').dataset.preview!==portrait){
  $('paintList').dataset.preview=portrait;
  [...$('paintList').querySelectorAll('canvas')].forEach((canvas,id)=>previewSkin(canvas,id,k===RING));
 }
 fillPowerInfo(painting);
 if(k===RING)$('powerTip').textContent=[
  '2.2 秒内移动加速 45%，适合在对手重击落空后贴身连斩。',
  '放置 2.4 秒旋涡，把对手拉向你的落点。趁机用'+(touch?'重击':' K ')+'破防。',
  '震退近身对手，打断出招。护盾或金身可以抵抗。',
  '使附近对手减速 50%，持续 2.4 秒。格挡可抵抗或解除。',
  '沿移动方向闪现，可穿身。未按方向键时朝对手闪现。',
  '留下信标，4 秒内再'+(touch?'点技能':'按 I ')+'返回。可用来骗出对方的终结技。',
  '受击时也能使用，立即解除硬直和减速，刷新闪避与格挡。',
  '2.4 秒内受到的伤害减半，免疫硬直、击退和减速。'
 ][look(painting)];
 $('kitTitle').nextElementSibling.textContent=k===RING?'闪避 / 格挡冷却':'冲刺 / 护盾冷却';
 [...$('modList').children].forEach((el,j)=>{const f=k===RING?.5:1;el.lastElementChild.textContent=`${kits[j][1]*f}s / ${kits[j][2]*f}s`});
 $('kitTitle').textContent=painting===me?'我的战术':'AI 战术';Array.from($('modList').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(s.load.mods[painting]===i)));
 $('briefBlock').style.setProperty('--paint',m.color);$('briefTitle').textContent=m.name+'　/　'+m.tag;$('ruleTip').textContent=touch&&k===RING?'拖动画面移动，点底部招式跳跃或攻击。按住连斩，重击破防，能量满后点终结技。':m.tip;
 $('loadNotice').textContent=(touch?'点按技能按钮':powerKey)+' 释放专属技能 · '+(online?(me?'换角色或战术后需重新准备。':'更改配置后需重新准备。'):'选择自动保存');
}
function previewSkin(target,k,fighter=false){
 // Reuse the same vector artwork at higher resolution, with no simulation mutation.
 const gameContext=g;
 try{
  g=target.getContext('2d');g.lineJoin='round';g.lineCap='round';
  g.clearRect(0,0,target.width,target.height);
  if(fighter)ringFighter({x:117,y:131,ground:true,vx:0,face:1,hp:HP},0,0,k);
  else if(vectorGame)local(128,100,-.35,2.24,()=>hull(k,51));
  else rabbit(0,120,113,.71,1,-.12,0,true,k);
 }finally{g=gameContext}
}
function initGarage(){initBook();
 s.load={kind:me?0:remembered('rule',circuits.length,0),need:me?2:1+remembered('series',5,1),skins:[0,1],mods:[0,0]};s.load.mods[me]=remembered('kit',3,0);if(!online)s.load.mods[1]=remembered('botKit',3,0);s.load.skins[me]=remembered('look',8,me);if(!online)s.load.skins[1]=remembered('bot',8,1);
 if(vectorGame){
  const art=document.querySelector('.splash');
  for(const key of ['fill','stroke','stop-color'])art.querySelectorAll(`[${key}]`).forEach(n=>{if(/^#[bcde][0-9a-f]f[f9][0-7][0-9a-f]$/i.test(n.getAttribute(key)))n.dataset.suit=key});
 }
 formats.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.disabled=!!me;b.onclick=()=>{applySeries(i+1);tone(500+i*40,.1)};$('seriesList').append(b)});
 [...circuits].sort((a,b)=>a.order-b.order).forEach(m=>{const i=m.slot;
  const el=document.createElement('button');el.innerHTML=`<span class="circuitIcon">${iconFor(i)}</span><span><b>${m.name}<em>${m.tag}</em></b><small>${m.brief}</small></span>`;
  el.dataset.kind=i;el.style.setProperty('--paint',m.color);el.onclick=()=>{applyKind(i);tone(500+i*50,.1)};$('circuitList').append(el);
 });
 looks.forEach(([name,c],i)=>{
  const b=document.createElement('button');b.title=powers[i][0]+' · '+powers[i][3];b.innerHTML=`<canvas aria-hidden="true" width="240" height="200"></canvas>${name}<small>${powers[i][0]}</small>`;
  b.style.setProperty('--paint',c);b.onclick=()=>{applyLook(painting,i);tone(640+i*50,.08)};$('paintList').append(b);
 });
 kits.forEach(([name,dash,shield],i)=>{
  const b=document.createElement('button');b.innerHTML=`<b>${name}</b><span>${dash}s / ${shield}s</span>`;
  b.onclick=()=>{applyMod(painting,i);tone(430+i*160,.11)};$('modList').append(b);
 });
 const open=skin=>{
  if(!editable())return;painting=me;initAudio();clearInput();renderGarage();const box=$('garage');box.showModal();box.scrollTop=0;
  if(skin&&box.scrollHeight>box.clientHeight)box.querySelector('.skinPanel').scrollIntoView({block:'center'});
 };
 $('modeLaunch').onclick=()=>open(false);$('skinLaunch').onclick=()=>open(true);
 $('mineTab').onclick=()=>{if(!online){painting=0;renderGarage()}};$('botTab').onclick=()=>{if(!online){painting=1;renderGarage()}};
 $('loadDone').onclick=$('loadClose').onclick=()=>$('garage').close();$('garage').onclose=()=>document.activeElement?.blur();
}
function openMatchBook(){
 const k=active()?s.rule:s.load.kind;
 showHandbook({friends:!!friendRoom,touch:!vectorGame&&touchDuel,scope:'versus',selected:'duel/'+k,context:'duel/'+k,grade:online?null:difficulty,vector:vectorGame,online,
  skills:powerHelp});
}
