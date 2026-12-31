// 一页一个播放器。私有标签页记忆不写入跨设备履历；动画故障只关闭动画。
function mountBunnyResult(page,actor,cooperative=()=>false){
  let store;
  try{store=window.sessionStorage}catch{}
  const first=bunnyResultHistory(store);
  let current=null,joined='',lastTerminal='';
  function stop(){current?.end()}
  function play(shot){
    const layer=document.createElement('dialog'),canvas=document.createElement('canvas');
    const hint=document.createElement('button'),scope=new AbortController();
    const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:scope.signal,capture:true,passive:false});
    let raf=0,timeout=0,started=0;
    function end(){
      if(current?.end!==end)return;
      current=null;scope.abort();clearTimeout(timeout);cancelAnimationFrame(raf);
      if(layer.open)layer.close();layer.remove();
    }
    current={end,id:shot.id};
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration=still?680:wonDuration(shot.won);
    function wonDuration(won){return won?1990:2130}
    layer.className='bunny-result-flight';layer.dataset.outcome=shot.won?'won':'lost';layer.dataset.skin=String(shot.skin);
    layer.setAttribute('aria-label',shot.won?'整场获胜':'整场落败');
    layer.style.cssText='position:fixed;inset:0;margin:0;border:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;background:#111732;color:white;touch-action:none;user-select:none;box-sizing:border-box;opacity:1;transform:none;animation:none';
    canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;border-radius:0;pointer-events:none';
    hint.type='button';hint.textContent='跳过  ›';hint.autofocus=true;
    hint.style.cssText='position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));min-width:86px;min-height:44px;background:#101731bd;color:#fff;border:1px solid #c0d9f777;border-radius:24px;box-shadow:none;padding:5px 16px;font:600 14px system-ui;cursor:pointer;z-index:1';
    layer.append(canvas,hint);document.body.append(layer);layer.showModal();
    const ctx=canvas.getContext('2d');if(!ctx){end();return}
    const size=()=>{
      const w=layer.clientWidth,h=layer.clientHeight,k=Math.min(2,devicePixelRatio||1,1920/Math.max(w,h));
      canvas.width=Math.max(1,Math.round(w*k));canvas.height=Math.max(1,Math.round(h*k));
    };
    size();on(window,'resize',size);on(window,'pagehide',end);
    on(document,'visibilitychange',()=>{if(document.hidden)end()});
    const block=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
    // 按下和松开均由本层接住；不在 pointerdown 时移除，避免底下「再战」吃到合成 click。
    let held='',pending=false;
    on(window,'keydown',e=>{block(e);if(!e.repeat&&!held)held=e.code||e.key});
    // 先前按住的方向键要让游戏收到释放，不然再战会一直走。阻止按键的默认点击即可。
    on(window,'keyup',e=>{if(held&&(e.code||e.key)===held){e.preventDefault();end()}});
    on(layer,'cancel',e=>{block(e);end()});
    on(window,'pointerdown',e=>{block(e);pending=true;try{layer.setPointerCapture(e.pointerId)}catch{}});
    on(window,'pointerup',e=>{block(e);if(pending){pending=false;setTimeout(end,65)}});
    on(window,'pointercancel',e=>{block(e);pending=false});
    on(window,'click',e=>{block(e);end()});
    function animate(now){
      if(current?.end!==end)return;
      try{
        if(!started)started=now;
        const t=Math.min(1,(now-started)/duration);
        if(t===1){if(!held&&!pending)end();return}
        drawBunnyFlight(ctx,shot,still?.79:t,actor);
        if(!still)layer.style.opacity=String(Math.min(1,.4+12*t,10*(1-t)));
        raf=requestAnimationFrame(animate);
      }catch{end()}
    }
    timeout=setTimeout(end,duration+300);animate(performance.now());
  }
  return function updateResult(s,seat,connected,colors,duelJoined){
    try{
      const party=page==='party',id=party?bunnyPartyTrip(s):s.matchId;
      const member=party?s.p?.find(a=>a.i===seat):null;
      const passenger=party?bunnyPassenger(s,seat,id):id;
      if(party&&connected){
        if(!passenger||s.phase==='lobby')joined='';
        else if(['count','play','rest'].includes(s.phase))joined=passenger;
      }
      const terminal=party?(s.phase==='end'||s.phase==='dock'&&['final','receipt'].includes(s.deck)):s.mode==='result';
      if(!terminal||!connected||!passenger){lastTerminal='';stop();return}
      if(lastTerminal===passenger)return;
      const shot=bunnyResult(s,seat,page,connected,passenger===(party?joined:duelJoined),party&&cooperative(s));
      if(!shot)return;
      lastTerminal=passenger;stop();if(!first(shot.id)||document.hidden)return;
      shot.ship=page==='ai';shot.skin=party?member.skin:s.load.skins[seat];shot.colors=colors[shot.skin].slice(1,4);
      play(shot);
    }catch{stop()}
  };
}
