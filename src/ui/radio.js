function renderRadio(panel,line,desc,foot) {
  const p = s.puzzle, game = radioGames[p.type];
  const tag = 'tile' + s.turn + ':' + p.rev;
  const sendMove = k => intent(tag,k);
  const [title, help] = game.instructions(p.n);
  panel.innerHTML = '<div class="vbrief"><b></b><p></p><em>奖励　+2 合金 · 本站敌人生命 −15%</em></div><div class="vgrid"></div>';
  panel.querySelector('b').textContent = title;
  panel.querySelector('p').textContent = help;
  const grid = panel.lastChild;
  const action = (k, label, enabled = true, style = '') =>
    dockButton(grid, label, () => sendMove(k), enabled && canVote(), style);
  function tiles(draw) {
    grid.style.gridTemplateColumns = `repeat(${p.n},1fr)`;
    p.a.forEach((value,i) => {
      const {lit,svg} = draw(value,i);
      const el = action(i,'',true,'vtile'+(lit?' lit':'')+(i===p.hint?' suggested':''));
      el.setAttribute('aria-label',`${Math.floor(i/p.n)+1} 行 ${i%p.n+1} 列${lit?' 亮':' 暗'}`);
      el.innerHTML = `<svg viewBox="0 0 64 64">${svg}</svg>`;
    });
  }
  game.render(p, {grid,action,tiles,amber});
  line.textContent = (game.counter || '操作') + ' ' + p.moves + ' 次' + (p.last<0?'':'　/　上一步 '+(p.last+1)+'P');
  desc.textContent = p.hint>=0?'提示：试试白框标记的格子':host?'解不开？可以直接返回航线':'全队可操作 · 房主可返回航线';
  if (host) {
    dockButton(foot,'提示',()=>sendMove(-1),netReady);
    dockButton(foot,'返回航线',()=>atDock(s.failed),true,'cta');
  }
}
