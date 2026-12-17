// Only the host evaluates moves. The answer is never part of the replicated game state.
const radioNames = radioGames.map(game => game.name);
const radioType = () => stageAt(s.v,s.stage).puzzle ?? (s.stage + (hold() ? 1 : 0)) % radioGames.length;
let radioKey;
function buildPuzzle() {
  const type = radioType(), n = Math.min(5, 3 + Math.floor(s.stage / 7));
  const p = {type, n, a:Array(n*n).fill(0), rev:0, moves:0, last:-1, hint:-1};
  let counter = 1000 + s.stage * 200;
  radioKey = radioGames[type].setup(p, limit => randPort(s.v.seed,counter++) % limit);
  return p;
}
function showRadio() {
  if (!host || !netReady || s.deck !== 'map' || s.v.hack) return;
  s.puzzle ??= buildPuzzle();
  s.turn++; s.deck = 'puzzle'; s.votes = []; s.options = []; dirty = true;
}
function puzzleMove(i,k) {
  const player = pilot(i), p = s.puzzle;
  if (!host || s.deck !== 'puzzle' || !p || !player || isBot(player) || !Number.isInteger(k)) return;
  const game = radioGames[p.type];
  let solved = false;
  if (k === -1) {
    if (i !== 0) return;
    game.hint(p, radioKey);
  } else {
    if (k < 0) return;
    solved = game.move(p, k, radioKey);
    if (typeof solved !== 'boolean') return; // illegal move; no revision change
  }
  p.rev++; p.last = i; dirty = true;
  if (solved) {
    s.puzzle = null; radioKey = undefined;
    s.v.hack = true; s.v.bank += 2;
    checkpoint(); atDock();
  }
}
