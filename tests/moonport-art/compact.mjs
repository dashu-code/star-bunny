// 仅修改装配树。命中坐标、I/S、原计时和命令目标都不替换。
export function compact({edit,read}){
 const dir='ui/moonport-art/',crew='ui/crew-preview.js',squad='ui/squad.js';
 const clip=(file,a,b,v)=>{
  const text=read(file),i=text.indexOf(a),j=text.indexOf(b,i+a.length);
  if(i<0||j<i||i!==text.lastIndexOf(a))throw Error('接点变化 '+file+' '+a);
  edit(file,text.slice(i,j),v);
 };
 const wrap=(file,a,b,change)=>{
  const t=read(file),i=t.indexOf(a),j=t.indexOf(b,i+a.length);
  if(i<0||j<i)throw Error(a);
  const head=change?`if(bridge.small()){${change}}else`:`if(!bridge.small())`;
  clip(file,a,b,` ${head}{\n${t.slice(i,j)}\n }\n`);
 };
 edit('entry/party.list','// @part ui/moonport-art/teamwork',['bridge','engineers','course','teamwork'].map(k=>'// @part ui/moonport-art/'+k).join('\n'));
 edit(crew,'style.textContent=crewStyle;','style.textContent=crewStyle+`'+read(dir+'bridge.css')+'`;');
 edit('ui/lobby.js',' refit.update();',' refit.update();bridge.sync();');
 edit(squad,'function scoreHud(){',`function scoreHud(){if(bridge.small()){bridge.badges();bridge.rush();return}`);
 for(const start of ["label(j?'蓝队终点'","harbourStage.tag(s.push?",'label((s.boostSide?',"harbourStage.tag(partyTag(i)","harbourStage.tag(o.msg,","label(onGlass()?'回'"])edit(squad,start,'if(!bridge.small())'+start);
 // 以大席标和顶条替换小字，并保留完整双向轨道及持核图标。
 edit(squad,'rr(0,82,1200,504',`if(bridge.small()){
  rr(225,215,750,237,28,'#0b1e33f2',mint,3);
  text(s.paused?'已暂停':s.mode===1?'轨道拉锯':'过载派对',600,264,43,mint);
  text(s.paused?'Ⅱ':Math.ceil(s.wait),600,331,55,amber);
  text(s.paused?'等待继续':rest?'下一轮即将开始':s.mode===1?'进车圈 · 向本队终点推':'碰人传核 · 避开爆炸',600,402,bridge.font,'#fff');return;
 }
 rr(0,82,1200,504`);
 edit(crew,"text(s.paused?'已暂停':scenario.name",`if(bridge.small()){
    text(s.paused?'已暂停':crewCards[s.mode][1],600,266,44,mint);
    text(s.paused?'Ⅱ':Math.ceil(s.wait),600,332,55,amber);
    text(s.paused?'等待房主继续':['维修舱室 · 启动引擎','','','协调两船错峰','拼花交订单','跟拍 · 注意长按'][s.mode],600,394,bridge.font,'#edf8fa');
   }else text(s.paused?'已暂停':scenario.name`);
 // 倒计时除第一句外的两行，也只渲染对应字号的一套。
 edit(crew,"text(s.paused?'Ⅱ':Math.ceil(s.wait),600,333,58", "if(!bridge.small())text(s.paused?'Ⅱ':Math.ceil(s.wait),600,333,58");
 edit(crew,"text(s.paused?'房主恢复后继续':crewExplain", "if(!bridge.small())text(s.paused?'房主恢复后继续':crewExplain");
 const engine='games/ark/rescue-view.js';
 edit(engine,' function cabin(j){',' const plates=[];\n function cabin(j){');
 clip(engine,'   text(arkRescue.names[j]','   const ax=', '');
 clip(engine,'   rr(-120,49,240','   if(hot>0)', '   plates.push({j,air,c,job,active,lit});\n');
 clip(engine,' for(const [i,q] of r.crew.entries()){',' rr(0,0,W,90',' bridgeEngineers(r,t,self,plates);\n');
 wrap(engine,' rr(0,0,W,90',' rr(0,579,W,81',`bridge.bar(46,[[p?(s.p[self].i+1)+'P 你':'观战',mint],['氧 '+Math.ceil(r.air)+'%'],['水 '+Math.floor(r.cool),cyan],['引擎 '+r.engine+'/2',amber],[Math.ceil(r.time)+'s']],90);`);
 edit(engine," text(p?hint:'观战中'",` if(bridge.small()){
  const supply=p?.part?'带件':'空手',time='升压 '+Math.floor(r.charge)+'%';
  bridge.bar(620,[[p?hint:'观战中',p?.deny>0?amber:mint],[time,amber],[supply]],80);
  bridge.compass(p?(s.p[self].i+1)+'P 你 · '+supply:'观战',p?hint:'协作抢修','引擎 '+r.engine+'/2   ·   保险'+(r.fuse?'已复位':'待复位')+'   ·   '+time);return;
 }
 text(p?hint:'观战中'`);
 const trail='games/trail/routes-view.js';
 wrap(trail," text('星图漫游'",' for(const [i,track]', '');
 edit(trail,' const signed=v=>',' if(bridge.small())return bridgeCourse(r,self,p,n,sim,issue,lanes);\n const signed=v=>');
 edit(trail,"text('+'+q.via.length,x,y+1,17,ink)",`if(bridge.small()){disk(x,y,25,c);text(q.via.length,x,y,bridge.font,ink)}else text('+'+q.via.length,x,y+1,17,ink)`);
 edit(trail,"disk(x-29,y-26,16,'#07132c',c,2);text(j+1,x-29,y-25,21,'#def6ff');",`if(bridge.small()){
   disk(x-39,y-25,bridge.font*.65,'#081427',c,3);text(j+1,x-39,y-24,bridge.font,'#fff');
  }else{disk(x-29,y-26,16,'#07132c',c,2);text(j+1,x-29,y-25,21,'#def6ff');}`);
 edit(trail,"text('!',x+31,y+29,22,ink)","if(!bridge.small())text('!',x+31,y+29,22,ink)");
 const garden='games/garden/greenhouse-view.js';
 wrap(garden,' rr(0,0,W,66,0,bg)',' const a=r.crew',`bridge.bar(34,[[self<0?'观战':(s.p[self].i+1)+'P 你',mint],['季 '+Math.min(4,r.season+1)+'/4'],['余 '+r.left+' 步',amber],['水 '+r.water,cyan],[Math.ceil(r.time)+'s']],66);`);
 edit(garden,"text('花市订单'",`const font=v=>bridge.small()?Math.max(v,bridge.font):v;text('花市订单'`);
 for(const sample of ['680,118,27','1114,118,28','820,y,22','1098,y,21','771,498,23','771,535,21','1094,514,25']){
  const idx=sample.lastIndexOf(',')+1;edit(garden,sample,sample.slice(0,idx)+'font('+sample.slice(idx)+')');
 }
 edit(garden,"if(j===1)text('+ 异色'","if(j===1&&!bridge.small())text('+ 异色'");
 edit(garden,"ready?'可收获'","ready?(bridge.small()?'可收':'可收获')");
 edit(garden,"'邻格授粉'","bridge.small()?'邻异色':'邻格授粉'");
 edit(garden,"771,498,",'761,495,');edit(garden,"771,535,",'761,536,');
 wrap(garden,"text('本季 · '",' rr(665,471',`text(gardenHouse.weather[r.sky],753,407,bridge.font,mint);text(['省 1 水','多 1 水','全授粉'][r.sky],934,407,bridge.font,paper);`);

 wrap(garden,' for(const [j,p] of r.crew.entries()){',' const ok=self', '');
 edit(garden," text(self!==r.turn?'等队友",` if(bridge.small()){
  const guide=self!==r.turn?'等队友落子':tip||(quote.blocked?'重叠或越界，移一格':!ok?'缺水，先收获':'可种植 · 异色相邻授粉');
  bridge.bar(625,[[guide,ok?mint:amber],['下季 '+(r.season===3?'终盘':gardenHouse.weather[r.forecast])]],70);
  bridge.compass('花市订单  '+r.stars+' / '+r.target,guide,'本季 '+gardenHouse.weather[r.sky]+'  ·  余 '+r.left+' 步');return;
 }
 text(self!==r.turn?'等队友`);
 const music='games/music/ensemble-view.js';
 wrap(music,' rr(0,0,W,81',' g.save();g.beginPath();g.rect(0,87',`bridge.bar(41,[[self<0?'观战':(s.p[self].i+1)+'P 你',mint],['连击 '+r.combo,amber],['交接 '+r.passes],['共鸣 '+Math.ceil(r.energy),pink],[Math.ceil(r.time)+'s']],82);`);
 edit(music,"text(p.word,x,375,27,",'text(p.word,x,375,bridge.small()?bridge.font:27,');
 edit(music,"text((a.i+1)+'P'+(mine?' · 你':p.bot?' AI':''),x+23,538,21,c);",`if(bridge.small()){
   const f=bridge.font;rr(x+5,540-f/2-3,86,f+6,10,mine?'#ffe4ac':'#0b192af0',c,2);
   text((a.i+1)+'P',x+48,540,f,mine?'#142437':c);
  }else text((a.i+1)+'P'+(mine?' · 你':p.bot?' AI':''),x+23,538,21,c);`);
 edit(music," text('命中 '",` if(bridge.small()){
  const call=self<0?'观战':r.crew[self].holding>=0?'尾环到底再松手':'点自己的拍 · 菱形接力';
  bridge.bar(620,[['命中 '+r.hits+'/'+r.notes.length,amber],[call,accent]]);
  bridge.compass('共鸣 '+Math.ceil(r.energy)+'%',call,'目标 '+Math.ceil(r.notes.length*r.quota)+'  ·  连击 '+r.combo);return;
 }
 text('命中 '`);
}
