// 站内解谜与大厅街机复用同一个渲染器。操作由宿主分派，联机时不在访客端判题。
function drawPuzzle(p,grid,action,amber){
  function tiles(draw,values=p.a,columns=p.n){
    grid.style.gridTemplateColumns=`repeat(${columns},minmax(0,1fr))`;
    grid.style.alignContent='center';
    values.forEach((value,i)=>{
      const {lit,svg,label}=draw(value,i);
      const el=action(i,'',true,'vtile'+(lit?' lit':'')+(i===p.hint?' suggested':''));
      el.setAttribute('aria-label',label||`${Math.floor(i/columns)+1} 行 ${i%columns+1} 列${lit?' 亮':' 暗'}`);
      el.innerHTML=`<svg viewBox="0 0 64 64">${svg}</svg>`;
    });
  }
  radioGames[p.type].render(p,{grid,action,tiles,amber});
}
