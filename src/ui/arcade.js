// 纯本地的练习入口，不连接房间、不读写远征槽。每日挑战使用 UTC 日期，便于异地比成绩。
if(!guest){
  const launcher=document.createElement('button'),box=document.createElement('dialog');
  launcher.id='openArcade';launcher.setAttribute('aria-haspopup','dialog');
  launcher.innerHTML=glyph('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7')+`益智街机 · ${radioGames.length}`;
  $('shuffle').after(launcher);box.id='arcade';box.setAttribute('aria-labelledby','arcTitle');document.body.append(box);
  const badges=[
    ['旋转接线','M3 4h5v8h8V4h5M12 12v9M2 2h3v4H2zM19 2h3v4h-3zM10 19h4v3h-4z'],
    ['连锁翻转','M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0'],
    ['数字推理','M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3'],
    ['翻牌记忆','M3 6h13v16H3zM8 2h13v15M6 14l3.5-4 3.5 4-3.5 4z'],
    ['一笔走完','M3 4h18v16H3v-9h11M10 7l4 4-4 4'],
    ['棋盘布局','M7 21l5-13 5 13M5 3q-6 5 0 10M19 3q6 5 0 10M10 8a2 2 0 1 1 4 0 2 2 0 1 1-4 0'],
    ['顺序搬运','M2 20h20M4 15h16M7 10h10M10 5h4'],
    ['反应挑战','M14 2 4 14h7l-1 8 10-12h-7z'],
    ['推箱路线','M3 6l9-4 9 4v12l-9 4-9-4zM3 6l9 5 9-5M12 11v11M8 4l9 5v4'],
    ['心算组合','M3 7h8M7 3v8m7-4h7M4 15l6 6m0-6-6 6m10-5h7m-7 4h7'],
    ['邻格侦察','M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M6 12a6 6 0 1 1 12 0 6 6 0 1 1-12 0M12 12l8-8']
  ];
  const tiers=['轻松','标准','挑战'];
  let n=4,timer,series;
  const clock=ms=>(ms/1000).toFixed(1)+' 秒';
  const recordKey=i=>'starBunny.arcade.v1.'+radioGames[i].name+'.'+n;
  function best(i){
    try{const v=Number(localStorage.getItem(recordKey(i)));if(Number.isFinite(v)&&v>0)return v}catch{}
    return 0;
  }
  function frame(title,caption){
    clearInterval(timer);
    box.innerHTML=`<div class="arcTop"><div><small>${caption}</small><h2 id="arcTitle">${title}</h2></div><button id="arcClose" aria-label="退出街机">×</button></div>`;
    $('arcClose').onclick=()=>box.close();box.scrollTop=0;
  }
  function menu(){
    series=null;
    frame('益智街机','STAR BUNNY　 /　 ARCADE');
    box.insertAdjacentHTML('beforeend',`<div class="arcTools">${tiers.map((v,i)=>`<button aria-pressed="${i===n-3}">${v}</button>`).join('')}<span>本机单人</span></div><div class="arcLibrary"></div>
      <p class="arcNote">无提示通关才记本机最佳用时。想和室友一起解？进入「深空远征」的长篇航线，选择解谜支线。</p>`);
    box.querySelectorAll('.arcTools button').forEach((el,i)=>el.onclick=()=>{n=i+3;menu()});
    const list=box.querySelector('.arcLibrary');
    const daily=document.createElement('button');daily.id='arcDaily';
    daily.innerHTML=`${glyph('M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z')}<span>每日三连<small>全球同题 · 比总时长</small></span>`;
    daily.onclick=()=>{
      const day=Math.floor(Date.now()/86400000),roll=random(day),bag=radioGames.map((_,i)=>i);
      const order=Array.from({length:Math.min(3,bag.length)},()=>bag.splice(roll(bag.length),1)[0]);
      series={order,day,index:0,total:0,helped:false};round(order[0],day*31);
    };
    list.append(daily);
    radioGames.forEach((game,i)=>{
      const el=document.createElement('button'),[tag,icon]=badges[i]||['新关卡','M3 12h18M12 3v18'];
      const ms=best(i);
      el.style.setProperty('--ink',['#83ebff','#ffbd83','#b8a1ff','#73f6cc'][i%4]);
      el.innerHTML=`${glyph(icon)}<span>${game.name}<small>${tag}${ms?' · '+clock(ms):''}</small></span>`;
      el.onclick=()=>round(i);list.append(el);
    });
  }
  function random(seed){
    return limit=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(limit*seed/4294967296)};
  }
  function round(type,seed=Math.floor(Math.random()*4294967296)){
    const game=radioGames[type],p={type,n,a:Array(n*n).fill(0),rev:0,moves:0,last:-1,hint:-1};
    const key=game.setup(p,random(seed)),[goal,rules]=game.instructions(n);
    let helped=false,done=false;
    frame(game.name,tiers[n-3]+'　 /　 '+(series?`每日三连　${series.index+1} / ${series.order.length}`:'自由挑战'));
    box.insertAdjacentHTML('beforeend',`<div class="arcPlay"><div class="arcCopy"><b>${goal}</b><p>${rules}</p>
      <div class="arcStats"><span id="arcTime"></span><span id="arcMoves"></span></div>
      <p id="arcMsg" role="status">${series?'同一难度每天同题，UTC 零点换题。':'无限时 · 可以请求提示'}</p>
      <div class="arcTools"><button id="arcBack">选关</button><button id="arcHint">提示</button><button id="arcNext">换一题</button></div></div><div id="arcBoard"></div></div>`);
    $('arcBack').onclick=menu;$('arcNext').hidden=!!series;$('arcNext').onclick=()=>round(type);
    const msg=$('arcMsg'),start=performance.now();
    const tick=()=>$('arcTime').textContent=clock(performance.now()-start);
    timer=setInterval(tick,100);tick();
    $('arcHint').onclick=()=>{
      game.hint(p,key);helped=true;paintBoard();
      msg.textContent=p.hint<0?'已补全一位，填满后点「试验」。':'试试白框位置 · 本局不计最佳';
    };
    function finish(){
      const elapsed=Math.max(1,Math.round(performance.now()-start));
      done=true;clearInterval(timer);tick();$('arcHint').hidden=true;
      const next=$('arcNext');next.hidden=false;next.className='arcGo';next.textContent='再来一局';
      let result='签收成功！';
      if(series){
        series.total+=elapsed;series.helped||=helped;series.index++;
        result=(series.index===series.order.length?'三连完成！':'签收成功！')+' 总用时 '+clock(series.total)+(series.helped?' · 有提示':' · 无提示');
        if(series.index<series.order.length){
          next.textContent='下一关 →';next.onclick=()=>round(series.order[series.index],series.day*31+series.index);
        }else{next.textContent='完成';next.onclick=menu}
      }else if(helped)result+=' 使用过提示，不计最佳。';
      else if(!best(type)||elapsed<best(type)){
        try{localStorage.setItem(recordKey(type),elapsed);result+=' 本机新纪录！'}catch{}
      }else result+=' 最佳 '+clock(best(type));
      msg.textContent=result;msg.classList.add('arcWin');next.focus({preventScroll:true});
    }
    function paintBoard(){
      const grid=$('arcBoard');grid.className='';grid.replaceChildren();
      drawPuzzle(p,grid,(k,label,enabled=true,style='')=>{
        const el=document.createElement('button');el.className=style;el.textContent=label;el.disabled=done||!enabled;
        el.onclick=()=>{
          const win=game.move(p,k,key);
          if(typeof win!=='boolean'){msg.textContent='这一步不可用，换个位置试试。';return}
          if(win)finish();else msg.textContent=helped?'提示已使用 · 本局不计最佳':'继续挑战';
          paintBoard();
        };
        grid.append(el);return el;
      },'#ffcf73');
      $('arcMoves').textContent=(game.counter||'操作')+' '+p.moves+' 次';
    }
    paintBoard();
  }
  launcher.onclick=()=>{menu();box.showModal()};
  box.onclose=()=>{clearInterval(timer);box.replaceChildren()};
  addEventListener('hashchange',()=>box.close());
}
