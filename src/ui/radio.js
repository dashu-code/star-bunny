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
  drawPuzzle(p,grid,action,amber);
  line.textContent = (game.counter || '操作') + ' ' + p.moves + ' 次' + (p.last<0?'':'　/　上一步 '+partyTag(p.last,10));
  desc.textContent = p.hint>=0?'提示：试试白框标记的格子':host?'解不开？可以直接返回航线':'全队可操作 · 房主可返回航线';
  if (host) {
    dockButton(foot,'提示',()=>sendMove(-1),netReady);
    dockButton(foot,'返回航线',()=>atDock(s.failed),true,'cta');
  }
}
