// 仅在临时副本替换可见说明、美术与排版；历史记录仍引用旧目录，回放不重命名。
import {readFileSync} from 'node:fs';
export function league({src,read,edit,style}){
 const home='ui/hub.js',root='ui/moonport-art/',lobby='ui/lobby.js',input='ui/party-input.js',crew='ui/crew-preview.js',squad='ui/squad.js';
 const clip=(f,start,end,value)=>{
  const text=read(f),i=text.indexOf(start),j=text.indexOf(end,i+start.length);
  if(i<0||j<0||i!==text.lastIndexOf(start))throw Error('接点变化 '+f+' '+start);
  edit(f,text.slice(i,j),value);
 };
 // 主网页的两条路由不能各嵌六张相同的图片。
 const data={};for(const key of ['engine','tram','relay','dispatch','market','concert']){
  const bytes=readFileSync(src(root+'plates/'+key+'.webp'));if(bytes.toString('ascii',8,12)!=='WEBP')throw Error(key);
  data[key]='data:image/webp;base64,'+bytes.toString('base64');
 }
 const manual={};
 for(const [id,name] of [[0,'ark/rescue'],[3,'trail/routes'],[4,'garden/greenhouse'],[5,'music/ensemble']]){
  const body=read('games/'+name+'-view.js'),part=body.match(/brief:'([^']+)',keys:'([^']+)',\s*grades:\[([^\]]+)\],\s*help:\[([^\]]+)\]/);
  if(!part)throw Error(name+' 说明格式变化');
  const words=t=>t.split(',').map(v=>{const m=v.trim().match(/^'([^']+)'$/);if(!m)throw Error('未知文本');return m[1]});
  manual[id]={brief:part[1],keys:part[2],grades:words(part[3]),help:words(part[4])};
 }
 const shared=read(root+'checkin.js').replace('/*原画*/{}',()=>JSON.stringify(data)).replace('/*手册*/{}',()=>JSON.stringify(manual));
 const guide='ui/handbook.js';
 edit(guide,'const entries=guideEntries(options),book=manualBook;',`const rows=guideEntries(options),entries=typeof crewManual==='function'?rows.map(crewManual):rows,book=manualBook;`);
 edit(guide,'const casual=key>=3&&key<=5;', 'const casual=!current.grades&&key>=3&&key<=5;');
 edit(guide,'${gradeNote(key,i,playerCount)}','${current.grades?.[i]??gradeNote(key,i,playerCount)}');
 edit(crew,'for(const line of [a.name,...a.help])','for(const line of [a.name,...a.help.map(t=>crewExplain(s.mode,t))])');
 edit(crew,"write($('explain'),scenario.brief)","write($('explain'),crewExplain(s.mode,scenario.brief))");
 edit(crew,"'房主恢复后继续':scenario.brief", "'房主恢复后继续':crewExplain(s.mode,scenario.brief)");
 edit('entry/main.js','const initialRoute=',shared+'\nconst initialRoute=');
 // 双人模板比游戏脚本先解析。首屏改成有界的邮戳底，不让选关到开房间闪过无关的对战按钮。
 edit('ui/main.html','<html lang="zh-CN">','<html lang="zh-CN" data-port-loading>');
 edit('ui/main.html','@@duel.css@@','@@duel.css@@\n'+read(root+'stamp.css'));
 edit('entry/main.js','// @bundle hub\n}',"// @bundle hub\n}\ndocument.documentElement?.removeAttribute?.('data-port-loading');");
 edit('ui/art-direction/port.js','const source=postArt[name];','const source=postArt[name]||crewPrints[name];');
 clip(root+'catalog.js',' const crew={'," if(game.engine==='duel'",` const row=game.engine==='party'&&crewCards[game.slot];
 if(row)return {...game,plate:row[0],name:row[1],tag:row[2],brief:row[3]};
`);
 edit(home,"const scene=area.id==='solo'", "const scene=game.plate||area.id==='solo'");
 edit(home,'if(scene&&postArt[scene])','if(scene&&(postArt[scene]||crewPrints[scene]))');
 edit(home,'${recent.name}','${moonEntry(recent).name}');
 edit(home,"if(section==='casual')h.id='casual';","if(section==='casual')h.id='casual';h.className='crewSection';");
 style(root+'tickets.css');
 edit('entry/party.list','// @part ui/squad','// @part ui/moonport-art/posters\n// @part ui/moonport-art/teamwork\n// @part ui/squad');
 edit(input,'if(i<6)cover(b.firstChild,i);','');
 // 原合作图只作为加载失败的后备；1、2 对抗图也只在失败时调用。
 edit(crew,'const crewStyle=`','const crewStyle=`'+read(root+'counter.css')+'\n');
 edit(lobby,"const category=$('families').children[family(k)].textContent;",`const category=k<6?crewCards[k][1]:$('families').children[family(k)].textContent;
 $('families').children[0].textContent='抢修与对抗';$('families').children[1].textContent='小队协作';`);
 edit(lobby,'const cfg=$(\'config\');','outfitCards();const cfg=$(\'config\');');
 edit(lobby,"document.body.classList.toggle('playing',!lobby);",`document.body.classList.toggle('playing',!lobby);
  document.body.classList.toggle('union',s.mode<6);`);
 edit(lobby,'readyUI.update();',`readyUI.update();
  if(onGlass()){
   $('hush').textContent=quiet?'已屏蔽':'屏蔽';$('pause').textContent=s.paused?'继续':'长按暂停';
   if(lobby&&!refit.game()&&$('trait').lastChild)$('trait').textContent=crewNotice()+' · '+powers[s.skins[me]??0][0]+'：'+$('trait').lastChild.textContent.replaceAll(' Q ','专属');
  }`);
 edit(lobby,'refit.update();',`refit.update();
 if(onGlass()&&active()&&!refit.game()){
  for(const id of ['dash','shield','ability']){const b=$(id),next=crewKey(b.textContent);if(b.textContent!==next)b.textContent=next}
  if($('keysHint').textContent!==crewNotice())$('keysHint').textContent=crewNotice();
 }`);
 edit(input,"quiet?'已屏蔽':'屏蔽 M'","quiet?'已屏蔽':onGlass()?'屏蔽':'屏蔽 M'");
 edit(crew,"write($('trait'),scenario.keys)","write($('trait'),onGlass()?crewNotice():scenario.keys)");
 edit(crew,"write($('keysHint'),scenario.keys)","write($('keysHint'),onGlass()?crewNotice():scenario.keys)");
 edit(crew,'write(b,labels[i])','write(b,crewKey(labels[i]))');
 edit(crew,"write($('roomTip'),scenario.name+' · 同队协作')","write($('roomTip'),'同队协作 · 角色仅影响外观')");
 edit(squad,"text(name,x+14,622,16,c,'left')","text(onGlass()?name.replace(/^(Space|E|Q) /,''):name,x+14,622,16,c,'left')");
 edit(squad,"'下一轮即将开始 · 按 1–6 发送表情'","onGlass()?'下一轮即将开始 · 可发表情':'下一轮即将开始 · 按 1–6 发送表情'");
 edit(squad,"'按 P 继续，或点击上方返回大厅'","onGlass()?'点继续，或点击上方返回大厅':'按 P 继续，或点击上方返回大厅'");
 const trail='games/trail/routes-view.js';
 edit(trail,"' · ↓ 标记共享'","(onGlass()?' · 点标记共享':' · ↓ 标记共享')");
 edit(crew,'function cards(){','function cards(fallback){');
 edit(crew,'const id=Number(key),el=', 'if(+key!==fallback)continue;const id=Number(key),el=');
 clip(crew,'   sub.textContent=({0:',"   paint(el.querySelector('canvas')",'');
 edit(crew,",b=el.querySelector('b'),sub=document.createElement('em');",';');
 edit(crew,'  cards();','');edit(crew,'return {snapshot,receive,game','return {fallback:cards,snapshot,receive,game');
 edit(lobby,"board.querySelector('p').textContent=modeNames[s.mode]+'　/　'+playerMessage", "board.querySelector('p').textContent=(crewCards[s.mode]?.[1]||modeNames[s.mode])+'　/　'+playerMessage");
 edit(lobby,'<p>按 1–6 发表情　·　','<p>${onGlass()?"点表情发送":"按 1–6 发表情"}　·　');
 edit('ui/guards.js',"const label=document.body.classList.contains('touchDuel')?", "const label=(document.body.classList.contains('touchDuel')||document.getElementById('field')&&globalThis.matchMedia?.('(pointer:coarse)').matches)?");
 edit(lobby,'slot.append(b);tone(',`b.dataset.voice=String(i+1)+'P';slot.append(b);tone(`);
 // #31 对战仍使用原来的画面按住移动与三按钮。只把横屏已有侧栏排版也给两场对抗。
 edit(lobby,"document.body.classList.toggle('union',s.mode<6);",`document.body.classList.toggle('union',s.mode<6);
  document.body.classList.toggle('rushPlay',active()&&(s.mode===1||s.mode===2));
  const voices=$('emotes'),bar=document.querySelector('#shell header');
  if(s.mode<6&&active()){
   if(voices.parentNode!==bar)bar.append(voices);
  }else if(voices.parentNode!==$('arena'))$('arena').append(voices);`);
 const css=read(crew).split('const crewStyle=`')[1].split('`;')[0];
 edit(crew,css,css.replaceAll('.crewPlay',':is(.crewPlay,.rushPlay)'));
 edit(squad,'function mapArt(){','function mapArt(){if(s.mode===1||s.mode===2)return harbourStage.ground(s.mode);');
 // 小队争车时车身可能完全被脚下遮住；只在圈沿画四个短刻度，标清原圆心，不盖兔脸。
 edit(squad,' for(const o of s.fx){g.globalAlpha',` if(s.mode===1)harbourStage.position(s.cart);
 for(const o of s.fx){g.globalAlpha`);
 edit(squad,'function objectives(t){','function objectives(t){\n harbourStage.tags();');
 clip(squad,'   rr(x-35,201,70,266','   label(j?', '');
 clip(squad,'  track(v=>({x:104+v*992,',"  label(s.push?",`  ring(o,126,c,t);harbourStage.trolley(o,c);\n`);
 edit(squad,'  label(s.push?', '  harbourStage.tag(s.push?');
 clip(squad,"  text('0'+(s.stage+1)+' / 06'",'\n }','  harbourStage.pressure(t);');
 edit(squad,"if(p.skin===5)label('Q',","if(p.skin===5)label(onGlass()?'回': 'Q',");
 edit(squad,"if(hot){core(x+(x>1125?-35:35),y-19,t,.61);if(s.lock)disk(x,y,48,null,amber,3)}",`harbourStage.shield(p,c);if(hot)harbourStage.carry(p,t);`);
 edit(squad," label(partyTag(i)+(self?", " harbourStage.tag(partyTag(i)+(self?");
 edit(squad,"if(o.msg)label(o.msg,", "if(o.msg)harbourStage.tag(o.msg,");
 edit(squad,"me===s.hot?'你持核！碰到别人转移'", "me===s.hot?s.lock?'接核锁定 '+s.lock.toFixed(1)+' 秒':p?.stun?'眩晕中 · 暂不能传核':'你持核！碰到别人转移'");
 edit(squad,"p.burst?p.face*.48:0,t,true,p.skin)","p.burst?p.face*.48:0,t,true,p.skin,harbourStage.pose(p,t))");
 const actor='characters/party.js';
 edit(actor,"mini=false,skin=look(i)){","mini=false,skin=look(i),pose=null){\n const stride=pose?.step||0,push=pose?.push||0;");
 edit(actor,"light='#f1ffff',ink='#241d59',fur=grad(-35,-63,6,33,'#ffffff','#fffafd',skin===1?'#ffcddd':'#c2d6fc')", "light='#ffefd1',ink='#10283a',fur=grad(-35,-63,6,33,'#fff1d1','#fffbee',skin===1?'#fdc9ba':'#aac3ca')");
 edit(actor,"grad(0,-67,0,38,'#7473dd','#363074','#242654')","grad(0,-67,0,38,'#799997','#2f4a59','#132936')");
 edit(actor,'local(-37,67,.74,1,','local(-37+stride,67-Math.max(stride,0),.74-stride*.026,1,');
 edit(actor,'local(29,69,-.53,1,','local(29-stride,69+Math.min(stride,0),-.53+stride*.026,1,');
 edit(actor,'j*(j>0?56:50),j>0?27:47,j>0?1.11:.76','j*(j>0?56+push:50),j>0?27-stride+push*.29:47+stride,j>0?1.11-stride*.01:.76+stride*.018');
 edit(actor,'  headgear(skin,a,mid,ink);',`  if(mini){path('M-36 40Q-10 77 27 56',null,'#ed783b',9);disk(-57,1,12,'#e07036',ink,3);path('M-64 -3H-50V5H-64Z M-64 -3L-57 2L-50 -3',null,light,2)}
  headgear(skin,a,mid,ink);`);
 const ark='games/ark/rescue-view.js',garden='games/garden/greenhouse-view.js',music='games/music/ensemble-view.js';
 clip(ark,' rr(0,0,W,H,0,grad',' function cabin(j)',` harbourStage.ground(0);\n`);
 clip(ark,'   rr(-176,-113,352,226','   if(cold||hot>40)',`   harbourStage.repair(j,lit,t,r);\n`);
 edit(ark,"rabbit(player.i,x,y-.5+Math.sin(t*4+i)*2,.4,1,0,t,true,player.skin);",`const act=harbourStage.pose(q,t,i);rabbit(player.i,x,y-.5+Math.sin(t*4+i)*2,.4,act.dir,q.flash>0?.12:0,t,true,player.skin,act);`);
 edit(ark,"text('方舟抢修'","text('暮光方舟'");
 clip(trail,' rr(0,0,W,H,0,grad'," text('星图漫游'",` harbourStage.ground(3);\n`);
 edit(trail,"line(x,y,u,v,c+'35',15);line(x,y,u,v,c,3);", "line(x,y,u,v,'#081927',17);line(x,y,u,v,c+'75',11);line(x,y,u,v,c,3);");
 edit(trail,"  disk(x,y,32,'#213458'", "  harbourStage.junction(x,y,c,p?.cursor===j);disk(x,y,31,'#213a49'");
 clip(trail,"()=>{glow(0,0,44,c+'79');",'\n }',`()=>harbourStage.ferry(i,c,!!sim&&a>0&&a<track.length-1,t));`);
 clip(garden,' rr(0,0,W,H,0,grad',' rr(0,0,W,66,0,bg)',` harbourStage.ground(4);\n`);
 clip(garden,' rr(54,78,558,502',' const a=r.crew[r.turn]','');
 clip(garden,'rr(x-40,y-35,80,72,14','  if(v){gardenBlossom',`if(v)rr(x-39,y-34,78,68,9,'#579451b0');\n`);
 edit(garden,"text('本季 · '","harbourStage.weather(r.sky,t);text('本季 · '");
 edit(garden,"'空格无花可收'","'空地无花可收'");
 edit(garden,"'#092739eb','#7bc4a2'","'#112f38fa','#ebba73'");
 clip(music,' rr(0,0,W,H,0,grad',' for(const sign of [-1,1])',` harbourStage.ground(5);\n`);
 edit(music,"'#0c1430',mine?c+'42':'#18203e'","'#111a2ef8',mine?'#1d3941ed':'#1c203bee'");
 edit(music,"glow(x,hit,68+16*pulse,c+'73');","harbourStage.drum(x,hit,p,c,pulse);");
 edit(music,'rabbit(a.i,x-43,538-pulse*4,.29,1,0,t,true,a.skin);',`rabbit(a.i,x-48,538-pulse*4,.29,1,p.pressed?.19:0,t,true,a.skin);
  harbourStage.mallet(x,538,p,c,r.t);`);
}
