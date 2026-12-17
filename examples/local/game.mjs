// 只在玩家进入本游戏时调用。store 已按目录 ID 隔离，计时器在离开时清理。
export default function mount({root,store}) {
  const label=document.createElement('p'),button=document.createElement('button');
  root.append(label,button);
  label.setAttribute('aria-live','polite');
  let timer,litAt,best=store.read('best',null);
  label.textContent=Number.isFinite(best)?`本机最佳：${best} 毫秒`:'还没有纪录';
  button.textContent='开始';
  button.onclick=()=>{
    if(litAt){
      const ms=Math.round(performance.now()-litAt);
      let result=`用时 ${ms} 毫秒`;
      if(!Number.isFinite(best)||ms<best){
        best=ms;
        result+=store.write('best',best)?' · 本机新纪录！':' · 本次纪录未保存';
      }
      label.textContent=result;
    }else if(timer){
      clearTimeout(timer);label.textContent='抢跑了！';
    }else{
      button.textContent='等待信号…';
      timer=setTimeout(()=>{
        litAt=performance.now();button.textContent='信标亮了，快按！';
        button.style.background='#ffda76';
      },1000+Math.random()*2000);
      return;
    }
    timer=litAt=null;
    button.style.background='';button.textContent='再来一次';
  };
  return ()=>clearTimeout(timer);
}
