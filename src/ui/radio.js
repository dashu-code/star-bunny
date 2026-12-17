function renderRadio(panel,line,desc,foot){
 const p=s.puzzle,n=p.n,a=p.a,tag='tile'+s.turn+':'+p.rev,sendMove=k=>intent(tag,k);
 const info=[['转动导线，让所有节点连上左上角的电源。','点击旋转 90°。亮绿色表示已通电，先看四角的接口。'],['熄灭所有亮起的橙色警报灯。','每次点击会翻转自身和上下左右四邻的状态。试着从第一行推到末行。'],[`找出由 ${n} 个不同数字组成的密码。`,'绿：数字和位置都对。黄：数字正确但位置不对。可重复试验。']][p.type];
 panel.innerHTML=`<div class="vbrief"><b>${info[0]}</b><p>${info[1]}</p><em>奖励　+2 合金 · 本站敌人生命 −15%</em></div><div class="vgrid"></div>`;
 const grid=panel.lastChild;
 if(p.type===2){
  grid.classList.add('vcode');grid.innerHTML=`<div class="vlog">${p.rows.map(([str,x,y])=>`<span>${str}　<b>${x} 绿</b>　<em>${y} 黄</em></span>`).join('')||'等待首次试验'}</div><h2>${a.join('')+'–'.repeat(n-a.length)}</h2>`;
  for(let j=0;j<8;j++)dockButton(grid,j===6?'撤回':j===7?'试验':j,()=>sendMove(j),canVote()&&(j===7?a.length===n:j===6?a.length>p.known:a.length<n&&!a.includes(j)),j===7?'vradio':'');
 }else{
  grid.style.gridTemplateColumns=`repeat(${n},1fr)`;const live=p.type?null:flood(a,n);
  for(const [i,val] of a.entries()){
   const lit=p.type?val:live.has(i),el=dockButton(grid,'',()=>sendMove(i),canVote(),'vtile'+(lit?' lit':'')+(i===p.hint?' suggested':''));
   el.setAttribute('aria-label',`${Math.floor(i/n)+1} 行 ${i%n+1} 列${lit?' 亮':' 暗'}`);
   el.innerHTML=p.type?`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="${lit?amber:'#394d6b'}"/>${lit?'<path d="M32 4v8m0 40v8M4 32h8m40 0h8" stroke="#ffd470" stroke-width="4"/>':''}</svg>`:`<svg viewBox="0 0 64 64"><path stroke="currentColor" stroke-width="6" fill="none" d="${['V0','H64','V64','H0'].map((seg,j)=>val&dirBits[j]?'M32 32'+seg:'').join('')}"/><circle cx="32" cy="32" r="${i?8:13}" fill="${i?'currentColor':amber}"/></svg>`;
  }
 }
 line.textContent=(p.type===2?'尝试 ':'操作 ')+p.moves+' 次'+(p.last<0?'':'　/　上一步 '+(p.last+1)+'P');
 desc.textContent=p.hint>=0?'提示：试试白框标记的格子':host?'解不开？可以直接返回航线':'全队可操作 · 房主可返回航线';
 if(host){dockButton(foot,'提示',()=>sendMove(-1),netReady);dockButton(foot,'返回航线',()=>atDock(s.failed),true,'cta')}
}
