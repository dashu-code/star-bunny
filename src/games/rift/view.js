// 裂隙速递 · 武器、信件与稽查官均为本地绘制，不加载外部资源。
function riftGun(x,y,k,angle,scale=1){
 const c=riftArms[k].color;
 local(x,y,angle,scale,()=>{
  glow(8,0,59,c+'4a');
  path('M-37 -9H4L12 7H-7L-14 24H-28L-23 8H-37Z','#142035',c,1.6);
  path('M-37 -8H-5L2 2H-31Z',grad(-10,-8,-10,3,'#eff9ff','#748fb0'));
  if(k===0){
   path('M-4 -13H36L51 -3H11L4 4H51L37 14H-3L-10 7V-6Z','#183758',c,2);
   for(let j=0;j<3;j++)rr(9+j*8,-16,4,32,2,c);
   path('M31 0L39 -4L46 3L58 -2',null,'#f4ffff',2);
  }else if(k===1){
   for(const j of [-1,1]){
    rr(-9,j*8-6,53,12,3,grad(0,j*8-6,0,j*8+6,c,'#9c5232','#361e32'),c,1.5);
    rr(31,j*8-8,13,16,3,'#2a2739',c,2);line(41,j*8-4,41,j*8+4,'#fff8cb',2);
   }
   rr(-20,-14,21,28,5,'#302235',c,2);
  }else if(k===3){
   disk(18,0,26,'#092837',c,3);
   path('M-6 -20Q38 -43 56 2Q31 -25 -6 -5ZM-6 20Q38 43 56 -2Q31 25 -6 5Z',c);
   disk(18,0,9,null,'#dcfffa',2);
  }else if(k===4){
   rr(-14,-16,64,32,10,grad(0,-16,0,16,c,'#7d2755','#240f30'),c,2);
   oval(41,0,13,22,'#210f2b',c,3);oval(44,0,6,14,'#ffdeef');
   for(const x of [-2,9,20])rr(x,-11,5,22,2,'#ffbbd9');
  }else if(k===5){
   for(const [x,y] of [[5,0],[24,-11],[24,11],[43,0]])local(x,y,0,1,()=>{
    path('M-7 0L-3 -9H5L11 0L5 9H-3Z','#442842',c,2);disk(2,0,4,'#fff0bf');
   });
  }else{
   path('M-13 -13H22L37 -7H66L52 -2H9L2 9H-16Z','#453566',c,2);
   path('M-8 12L18 1H66L42 9H27L16 15Z',c);
   rr(-7,-21,27,7,2,'#111b35',c,2);line(9,0,69,0,'#fff',2);
  }
  disk(-10,0,8,'#061628',c,2);glint(-10,0,6,'#fff');
 });
}
function riftLetter(x,y,t,scale=1){
 local(x,y,.08*Math.sin(t*3),scale,()=>{
  glow(0,0,57,'#ffad4490');rr(-22,-15,44,30,5,grad(0,-15,0,15,'#fff5ab','#ff9a32'),'#fff8c9',2);
  path('M-20 -12L0 4L20 -12M-20 12L-6 0M20 12L6 0',null,'#a55332',2);
  disk(0,1,6,'#d54358','#fff6c9',1.5);glint(0,1,4,'#fff');
 });
}
function riftInspector(b,f,t,scale=1){
 const c=f.lock?amber:[pink,'#ed8cff','#ff6253'][f.phase];
 local(b.x,b.y,0,scale,()=>{
  glow(0,0,151,c+'87');
  for(let j=0;j<6;j++)local(0,0,j*pi/3+t*(f.lock?-.45:.3+.18*f.phase),1,()=>{
   path('M-10 -50L-23 -75L-14 -90L21 -67L7 -52Z','#2d1e41',c,2);
   path('M-12 -76L-9 -83L12 -68L-10 -73Z',c);
  });
  disk(0,0,55,'#120c29',c,2);disk(0,0,47,null,c+'8c',1.5);
  path('M-47 -13L-13 -47L0 -33L13 -47L47 -13L31 29L0 53L-31 29Z',grad(0,-38,0,45,'#ffd3ac',c,'#733163','#311e3b'),c,2);
  path('M-44 -15L0 5L44 -15L27 14L0 31L-27 14Z','#140f2b',c,1.6);
  disk(0,3,17,'#190d2a',c,3);glow(0,3,32,c+'cf');glint(0,3,15,'#ffffc9');
  if(b.hit)disk(0,0,52,'#fff6');
  if(f.lock){
   disk(0,0,88,'#ffb14822',amber,3);
   disk(0,0,33,'#211a33',amber,2);
   path('M-11 -3V-10A11 11 0 0 1 11 -10V-3',null,amber,5);
   rr(-17,-6,34,25,5,amber);disk(0,4,4,'#32133b');
  }
 });
}
function riftCover(el,skin){
 if(el.dataset.skin===String(skin))return;el.dataset.skin=skin;
 paint(el,()=>{
  g.scale(2,2);portSky(376,136,worlds[2],314,41,74);
  riftInspector({x:286,y:73},{phase:1},1,.68);
  line(122,96,231,70,cyan,4);rabbit(0,85,77,.54,1,.24,1,false,skin);
  riftGun(117,96,0,-.24,.59);riftLetter(182,37,1,.83);
 });
}
function riftBackdrop(){
 const p=pilot(me)||s.p[0],arm=s.deck==='armory',k=arm?(s.votes[p.i]??0):p.arm;
 portSky(W,H,worlds[2],1020,175,153);
 rr(0,0,W,H,0,grad(0,0,0,H,'#0514285c','#08132930','#060c1f','#070f1f'));
 for(let j=0;j<4;j++)line(712+j*47,253,934+j*47,163,'#cbabff38',j+1);
 rabbit(p.i,983,170,.82,-1,-.31,1,false,p.skin);
 local(931,191,0,1,()=>{g.scale(-1,1);riftGun(0,0,k,-.15,.9)});
 riftLetter(796,142,1,1.25);
 for(let i=0;i<=riftLast;i++){
  const x=60+92*i,y=218,c=i<s.stage?mint:i===s.stage?amber:'#92a5c5';
  if(i<riftLast)line(x,y,x+92,y,i<s.stage?mint:'#627599',2);
  if(i===s.stage)glow(x,y,34,c+'ac');
  disk(x,y,14,i===s.stage?c:'#101f39',c,1.5);
  text(i<s.stage?'✓':i===riftLast?'✦':i+1,x,y,15,i===s.stage?'#101b32':c);
 }
}
function riftWorkshop(run){
 const list=$('modList'),box=$('modBook');
 list.innerHTML=`<p>本轮改装 · 4 邮票 · 仅可选一项，深潜后清空。　余额 ${run.stamps} ◇</p>`;
 for(const [id,[name,desc]] of Object.entries(riftForges)){
  const button=dockButton(list,'',()=>{riftBuy(id);box.close()},host&&netReady&&!run.forge&&run.stamps>=4,'forgeItem');
  button.innerHTML=`<b>${run.forge===id?'✓ 已装配 · ':''}${name}</b>　${desc}`;
 }
 list.insertAdjacentHTML('beforeend','<h3>芯片共鸣 · 同系两枚激活</h3>');
 for(const [id,[name,keys,desc]] of Object.entries(riftSets)){
  const count=riftCount(run,id);
  const names=keys.map(k=>run.chips.includes(k)?`<b>✓ ${riftChips[k][0]}</b>`:riftChips[k][0]);
  list.insertAdjacentHTML('beforeend',`<p><b>${count>=2?'✦ ':''}${name}　${count}/3</b>　${names.join(' / ')}<br>${desc}</p>`);
 }
 if(run.chips.length){
  list.insertAdjacentHTML('beforeend','<h3>已装配</h3>'+run.chips.map(k=>`<p><b>${riftChips[k][0]}</b>　${riftChips[k][1]}</p>`).join(''));
 }
 box.showModal();box.scrollTop=0;
}
function renderRiftDock(){
 const d=$('dock'),run=s.fight.run,arm=s.deck==='armory',end=s.deck==='receipt',last=s.stage===riftLast;
 const valid=host&&netReady,turn=s.turn,chosen=s.votes[0];
 const trial=run.atlas;
 const title=end?s.failed?'信号中断':'最后一封，送达！':arm?'选择你的主炮':trial?riftGateName(trial.id)+' · 补给':last?'终点 · '+riftBossName(run):'选择下一张运单';
 let sub='每张运单绑定一枚全队芯片，出发即生效。危险航线多赚邮票。';
 if(end){
  sub=trial?'探索航迹　'+trial.path.join(' → ')+(trial.freight?'　护送 '+trial.freight.delivered+'/6':trial.defense?'　拦截 '+trial.defense.stops:''):'星门再次开启，失联船队终于收到了来自家乡的回信。';
  if(s.failed)sub=s.failed==='中枢失守'?'攻城舰击穿中枢 · 站进两侧炮位可以提高射速。':s.failed==='派送超时'?'派送超时。顺路投递能争取额外 6 秒。':'小队全员倒下。试试保留邮票，在决战前修复装甲。';
 }else if(arm){
  sub=run.lap?'限时深潜 · 送达 +6 秒。继承：'+run.chips.map(k=>riftChips[k][0]).join('、'):'选枪后选航线 · 试航探房、余烬护船、堡垒守炮。'+gradeNames[partyGrade(s)]+'预警 '+teamRules().warning.toFixed(2)+' 秒。';
 }else if(trial){
  sub='已穿过传送门 · 路线 '+trial.path.join(' → ')+'　选择一枚芯片，整队生效。';
 }else if(last){
  sub=run.lap&&s.p.length>1?'第二次锁盾时，请带上邮包，与一名队友同站绿环。':'装上最后一枚芯片，锁盾时将金色邮包送达绿环。';
 }
 d.dataset.deck=s.deck;d.style.setProperty('--accent',mint);
 d.innerHTML=`<div class="vhead"><strong>✧　${trial?riftTrip(trial):'裂隙速递'}</strong><span>${run.lap?'深潜 '+run.lap:'深空远征'}　 /　 0${s.stage+1}　—　06</span><em>◇ ${run.stamps} 邮票</em><span class="storage">${s.p.length===1?'备用舱 × '+s.spares:'小队 '+s.p.length+' 人'}　·　本局不存档</span></div>
  <div class="vintro"><h1>${title}</h1><p>${sub}</p></div><div class="vcontent riftCards"></div><div class="vline"></div><div class="vfoot"></div>`;
 riftBackdrop();
 const panel=d.querySelector('.vcontent'),line=d.querySelector('.vline'),foot=d.querySelector('.vfoot');
 if(host)dockButton(foot,'回大厅',()=>{if(end||arm||confirm('本趟速递将结束，确认返回大厅？'))goLobby()},valid,'vexit');
 const help=document.createElement('div');help.className='vsummary';foot.append(help);
 if(end){
  const time=Math.floor(run.seconds),stats=[['通过站点',(run.lap*6+s.stage+Number(!s.failed))+' / '+((run.lap+1)*6)],['击破敌舰',run.kills],['送达邮包',run.parcels],['战斗用时',Math.floor(time/60)+' : '+String(time%60).padStart(2,'0')]];
  panel.innerHTML=stats.map(([name,value])=>`<div class="riftStat">${name}<b>${value}</b></div>`).join('');
  help.textContent=!host?'等待房主选择下一趟速递':s.failed?'换一条航线，试试另一种武器组合。':'限时深潜：保留末两枚芯片，满血换枪；邮票清零，无备用舱。';
  if(trial&&!s.failed){
   const count=Object.values(trial.paid).filter(flags=>flags&4).length;
   help.textContent=(trial.sealed?'✦ 终印　':'')+'工房 '+count+'/6 · '+(host?'深潜仅保留最后两枚芯片，转入经典六站':'等待房主选择航线');
  }
  if(host){
   dockButton(foot,'新航程',newRift,valid,s.failed?'cta':'');
   if(!s.failed)dockButton(foot,'继续深潜  →',descendRift,valid,'cta');
  }
 }else{
  for(const [j,opt] of s.options.entries()){
   const gun=arm&&riftArms[j],color=arm?gun.color:[mint,amber,pink][j];
   const risk=['常规','火线','重围'][j],tag=arm?gun.tag:last?'终战  /  '+riftBossName(run):`${risk}  /  ${riftTaskName(opt.kind)}　+${j+1} 邮票`;
   const [name,info]=arm?[gun.name,gun.info]:riftChips[opt.chip];
   const family=!arm&&riftFamily(opt.chip),count=arm?0:riftCount(run,family);
   const trait=arm?'':riftSets[family][0]+(count===1?' · 共鸣激活':count?' · 已共鸣':' · 1/2');
   const detail=arm?`射程 ${gun.range}  ·  ${(1/gun.delay).toFixed(1)} 发/秒`:trait;
   const el=dockButton(panel,'',()=>intent('vote'+turn,j),canVote(),'vcard');
   el.setAttribute('aria-pressed',String(s.votes[me]===j));el.style.setProperty('--pc',color);
   el.innerHTML=`<span>${trial&&!arm?'补给 / '+riftSets[family][0]:tag}</span><b>${name}</b>${arm?'':'<p>'+info+'</p>'}<div>${detail}　</div>`;
   showVoters(el,j);
   el.title=arm?info:riftSets[family][2];
   if(!arm&&count===1)el.classList.add('linked');
   if(arm){const art=document.createElement('canvas');art.width=300;art.height=174;el.append(art);paint(art,()=>riftGun(124,95,j,-.38,2.18))}
   else el.insertAdjacentHTML('beforeend',`<strong>${['◈','✧','✹'][j]}</strong>`);
  }
  help.textContent=!canVote()?'观战中':!host?arm?'点击选择自己的武器，等待房主出发':'点击卡片投票，房主确认后出发':arm?'未选枪的队友跟随房主 · AI 自动配枪':chosen===undefined?'选择芯片和航线，队友可以投票':riftTasks[s.options[chosen].kind];
  if(arm){
   const gun=riftArms[s.votes[me]];
   line.innerHTML=gun?'<b>'+gun.special+'</b>　'+gun.info:'<b>超频</b>　选择主炮查看招式。开盾瞬间接弹也可蓄能，生命跨站保留。';
  }
  else{
   const health=document.createElement('span');line.append(health);
   for(const p of s.p){
    const name=document.createElement('span'),hp=document.createElement('b');
    name.title=partyName(p.i);name.textContent=partyTag(p.i,4);hp.style.color=p.hp<=3?pink:mint;hp.textContent=p.hp+'/'+maxHull();
    if(health.childNodes.length)health.append(' · ');health.append(name,' ',hp);
   }
   dockButton(line,'全队修复 +3　/ 3◇',()=>riftBuy('repair'),valid&&run.stamps>=3&&s.p.some(p=>!p.down&&p.hp<maxHull()));
   dockButton(line,run.reroll?'本站已刷新':'刷新芯片　/ 2◇',()=>riftBuy('roll'),valid&&!run.reroll&&run.stamps>=2);
  }
  if(!arm){
   const choice=s.options[s.votes[me]??chosen];
   if(trial){
    help.textContent=riftKit(trial)||'全队到同门 · 侧舱可跳过';
    help.title=Object.keys(trial.perks).map(k=>riftPerks[k].join('：')).join(' / ');
   }
   if(choice&&!trial){
    const family=riftFamily(choice.chip);
    if(riftCount(run,family)===1)help.textContent='✦ '+riftSets[family][2];
    else if(choice.kind===riftGates||choice.kind===riftCipher)help.textContent=riftTasks[choice.kind];
    else if(s.options.indexOf(choice)===2&&!last)help.textContent='重围：激光 + 重装增援，击破悬赏舰另得 2 邮票';
    else if(s.options.indexOf(choice)===1&&!last)help.textContent='火线：留意激光预警 · '+riftTasks[choice.kind];
    else if(last&&run.mirage)help.textContent='只打实心舰，虚影也会发射弹幕。';
   }
   dockButton(foot,run.forge?riftForges[run.forge][0]:'共鸣 / 改装 4◇',()=>riftWorkshop(run),true,'vradio');
  }
  if(host&&arm&&!run.lap){
   help.textContent='选择探索航线 · 本局不存档';
   for(const route of ['rift','ember','hold'])dockButton(foot,riftTrip({route}),()=>riftExploreStart(route),valid&&chosen!==undefined,route==='rift'?'cta':'vradio');
  }
  if(host)dockButton(foot,arm?(run.lap?'装备出发  →':'经典六站'):trial?'继续试航  →':last?'进入决战  →':'确认运单  →',commitVoyage,valid&&chosen!==undefined,'cta');
 }
 if(end)line.textContent='装配　/　'+riftArms[(pilot(me)||s.p[0]).arm].name+'　'+run.chips.map(k=>riftChips[k][0]).join(' · ');
}

// 击破碎光从既有事件派生，不发送粒子坐标。
function riftSparks(o){
 const age=.68-o.life;if(o.msg||age>.4||o.r<50)return;
 for(let i=0;i<7;i++){
  const a=o.seq+i*TAU/7,d=age*(94+i*17),x=Math.cos(a),y=Math.sin(a);
  line(o.x+x*d,o.y+y*d,o.x+x*(d+9),o.y+y*(d+9),o.color,2.4-age*5);
 }
}
function riftNavigator(b,f,t){
 const draw=(o,ghost)=>{
  const c=ghost?'#8ebaff':f.lock?amber:'#75ffe9';
  local(o.x,o.y,0,1,()=>{
   if(ghost)g.globalAlpha=.47;
   glow(0,0,131,c+'62');
   local(0,0,t*.48,1,()=>{
    for(const a of [0,pi/2,pi,pi*1.5])local(0,0,a,1,()=>{
     path('M-36 -47L-14 -81L0 -58L37 -50L9 -43L0 -34Z','#112443',c,2);
     disk(-13,-61,4,c);
    });
   });
   path('M0 -45L54 0L0 45L-54 0Z',grad(0,-45,0,45,c,'#2a426a','#11132e'),c,2.5);
   path('M-45 0Q-4 -34 45 0Q4 34 -45 0Z','#070e26',c,2);
   disk(0,0,15,'#19324e',c,3);glint(0,0,14,'#fff');
   if(ghost)text('虚影',0,48,17,'#fff');
   else if(f.lock){disk(0,0,87,'#ffb14822',amber,3);label('锁盾',0,40,amber)}
   else if(b.hit)disk(0,0,49,'#fff6');
  });
 };
 if(f.ghost)draw(f.ghost,true);draw(b,false);
}
function drawRiftFields(f,t){
 for(const a of f.fields){
  if(a.kind==='trail'){
   const u=a.x+a.dx*172,v=a.y+a.dy*172;
   line(a.x,a.y,u,v,'#80dbff2b',50);line(a.x,a.y,u,v,cyan,3*a.t);
  }else if(a.kind==='orbit'||a.kind==='well'){
   const well=a.kind==='well',c=well?pink:mint,r=well?212:155;
   disk(a.x,a.y,r,c+'0c',c+'88',2);
   const blades=well?5:4;
   for(let i=0;i<blades;i++)local(a.x,a.y,t*(well?-2:4)+i*TAU/blades,1,()=>{
    if(well){g.scale(r/100,r/100);path('M0 -92Q105 -56 6 0Q79 -55 0 -92',c+'68')}
    else path('M-66 -118Q14 -176 81 -103Q17 -138 -66 -118',c);
   });
  }else{
   local(a.x,a.y,t*.7,1,()=>{
    disk(0,0,24,'#2c253e',amber,2);
    for(let i=0;i<3;i++)local(0,0,i*TAU/3,1,()=>rr(8,-4,23,8,2,amber));
    glint(0,0,14,'white');
   });
   if(a.t<20)text(Math.ceil(a.t),a.x,a.y+39,14,amber);
  }
 }
}
function drawRiftContract(f,t){
 if(f.gates){
  const a=f.gates[f.part],next=f.gates[f.part+1];
  if(next){
   g.save();g.setLineDash([12,12]);g.lineDashOffset=-36*t;
   line(a.x,a.y,next.x,next.y,cyan+'84',2);g.restore();
   disk(next.x,next.y,43,'#09173781',cyan+'77',2);
   text('下一环',next.x,next.y,15,cyan);
  }
  ring(a,66,cyan,t);ring(a,55,mint,-t);label('冲刺穿环',a.x,a.y,cyan);
 }
 if(f.quiz)for(const a of f.quiz.nodes){
  const c=f.quiz.wait>0?'#a3b5d0':a.time?mint:violet;
  ring(a,70,c,t);disk(a.x,a.y,40,'#0e1837dd',c,2);
  text(String(a.value),a.x,a.y,30,c);
  if(a.time)meter(a.x-48,a.y+46,96,7,a.time/1.2,mint);
 }
}
function drawRiftFloor(f,t){
 if(f.run.atlas)drawRiftAtlas(f,t);
 drawRiftFields(f,t);
 drawRiftContract(f,t);
 for(const e of f.foes){
  if(e.twin)for(const x of [-23,23])disk(e.x+x,e.y,4,'#ffb170');
  if(!e.dart)continue;
  const a=e.lunge;
  if(!a){disk(e.x,e.y,22,null,'#ffbe78',1.5);continue}
  if(a.t>0){
   g.save();g.setLineDash([11,7]);g.lineDashOffset=-t*46;
   line(e.x,e.y,e.x+434*a.dx,e.y+434*a.dy,'#ff946f',2.6);g.restore();
   disk(e.x,e.y,23+13*a.t,null,'#ff946f',2);
  }else line(e.x,e.y,e.x-65*a.dx,e.y-65*a.dy,'#ff8b7a9c',13);
 }
 for(const b of f.beams){
  const x=b.vertical?b.at:600,y=b.vertical?334:b.at;
  local(x,y,b.vertical?pi/2:0,1,()=>{
   const heat=1-clamp(b.t/(f.run.atlas?teamRules().warning:1.16),0,1);
   rr(-620,-35,1240,70,1,b.t>0?'#ff304031':'#ff5d78a9','#ff747b',2);
   rr(-620,-34*heat,1240,68*heat,1,0,b.t>0?'#ff888e':'#fff3c9',b.t>0?2:9);
   for(let j=-5;j<=5;j++)text(b.t>0?'!':'✦',106*j,0,20,'#ffccab');
  });
 }
 for(const o of f.cells){
  const c=o.t>0?'#748aa9':cyan;
  local(o.x,o.y,0,1,()=>{
   if(o.t<=0)glow(0,0,70,cyan+'60');
   path('M-41 0L-21 -35H21L41 0L21 35H-21Z','#0b2238',c,2);
   local(0,0,t*.36,1,()=>path('M-30 0L-15 -26H15L30 0L15 26H-15Z',c+'1a',c+'99',1.5));
   if(o.t>0)text(Math.ceil(o.t),0,0,18,c);
   else path('M1 -19L-13 2H-2L-7 19L14 -4H3L9 -19Z',c);
  });
 }
 const m=f.mail;if(!m)return;
 const courier=pilot(m.carrier),o=courier||m.from;
 const [dx,dy]=towards(o,m.to);
 if(courier||f.lock){
  g.save();g.setLineDash([6,16]);g.lineDashOffset=-t*39;line(o.x,o.y,m.to.x,m.to.y,mint+'85',2);g.restore();
  local(o.x+dx*75,o.y+dy*75,Math.atan2(dy,dx),1,()=>path('M-6 -8L3 0L-6 8',null,mint,4));
 }
 ring(m.to,69,mint,t);text(riftDual(f)?'双人签收':'投递',m.to.x,m.to.y,18,mint);
 if(!courier){ring(o,46,amber,t);riftLetter(o.x,o.y+Math.sin(t*3)*5,t);text(f.lock?'破盾急件':riftHas('express')?'+3 邮票':'+2 邮票',o.x,o.y+58,15,amber)}
}
function drawRiftArm(p,f,t){
 const a=p.rounds?p.aim:(p.face>0?0:pi),x=Math.cos(a),y=Math.sin(a);
 if(p.shell)disk(p.x,p.y,46,'#91fffb0c',cyan+'bb',1.8);
 if(p.arm===5)for(let j=0;j<p.tags;j++)glint(p.x-12+j*12,p.y-41,6,amber);
 if(p.over){
  g.save();g.setLineDash([15,7]);g.lineDashOffset=-t*36;disk(p.x,p.y,40,null,mint,2.2);g.restore();
 }
 if(p.armed)glint(p.x+30,p.y-25,11,amber);
 if(f.mail?.carrier===p.i)riftLetter(p.x-30,p.y-22,t,.65);
 const kick=Math.max(0,p.shot/riftArms[p.arm].delay-.68)*18;
 riftGun(p.x+x*(31-kick),p.y+6+y*(31-kick),p.arm,a,.43);
}
function riftHud(f,p,mine){
 if(f.run.atlas)drawRiftRoute(f.run);
 const m=f.mail;
 const primary=riftDual(f)?'带信与队友同站绿环':f.lock?'锁盾 · 送信解除':s.boss?(f.run.mirage?'瞄准实心舰 · 躲避虚影':'击破稽查官 · 闪避红弹'):riftTasks[f.kind];
 const bonus=!m?'':m.carrier<0?'拿金色信封':m.carrier===me?'沿虚线送到绿环':partyTag(m.carrier)+' 投递中';
 const text1=f.run.atlas?riftAtlasHint(f,p,mine):!mine?'观战中':p.down?'倒地 · 等待队友靠近救援':primary+(bonus?'　/　'+bonus:'');
 text(text1,22,609,Math.min(19,(f.run.lap?462:526)/text1.length),f.lock?amber:'#fff','left');
 if(f.run.lap)text(Math.ceil(s.time)+'s',549,609,20,s.time<12?pink:amber,'right');
 if(!mine)return;
 const c=p.over?mint:riftArms[p.arm].color;
 const status=(p.over?'超频 '+p.over.toFixed(1)+'s　':'')+(p.armed?'冲刺 · '+riftArms[p.arm].special+'就绪':'穿红弹 / 蓝电容蓄能');
 text(`${riftArms[p.arm].name}　·　${status}　·　◇ ${f.run.stamps}　${s.p.length===1?'备用舱 × '+s.spares:''}`,22,636,16,c,'left');
}
let riftSoundAt='',riftSoundTime=0;
function riftAudio(){
 const p=pilot(me);if(!p||!p.rounds||isBot(p))return;
 const key=s.turn+':'+p.rounds;
 if(key===riftSoundAt)return;riftSoundAt=key;
 if(performance.now()-riftSoundTime<100)return;riftSoundTime=performance.now();
 const [hz,duration,end]=[[620,.09,191],[172,.15,48],[870,.24,83],[442,.16,1160],[112,.26,38],[714,.09,525]][p.arm];
 tone(hz,duration,.023,end);if(p.over)tone(hz*1.42,.13,.014,hz*.65);
}
