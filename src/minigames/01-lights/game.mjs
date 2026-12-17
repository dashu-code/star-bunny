function toggle(a,i,n) {
  a[i] ^= 1;
  if (i>=n) a[i-n] ^= 1;
  if (i+n<a.length) a[i+n] ^= 1;
  if (i%n>0) a[i-1] ^= 1;
  if (i%n<n-1) a[i+1] ^= 1;
}
// Enumerate row one. Each following row is forced by the previous row.
function solution({a,n}) {
  let best;
  for (let bits=0; bits<2**n; bits++) {
    const copy = a.slice(), moves = [];
    for (let i=0; i<n*n; i++) if (i<n ? (bits>>i)&1 : copy[i-n]) {
      toggle(copy,i,n); moves.push(i);
    }
    if (!copy.some(Boolean) && (!best || moves.length<best.length)) best = moves;
  }
  return best;
}
export default {
  badge: ["连锁翻转","M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0"],
  name: '熄灭警报',
  instructions: () => ['熄灭所有亮起的橙色警报灯。','每次点击会翻转自身和上下左右四邻的状态。试着从第一行推到末行。'],
  setup({a,n},roll) {
    for (let i=0; i<n*n; i++) if (roll(2)) toggle(a,i,n);
    if (!a.some(Boolean)) toggle(a,n,n);
  },
  hint(p) { p.hint = solution(p)[0]; },
  move(p,k) {
    if (k<0 || k>=p.a.length) return;
    toggle(p.a,k,p.n); p.moves++; p.hint=-1;
    return !p.a.some(Boolean);
  },
  render(p,{tiles,amber}) {
    tiles(lit => ({lit, svg:`<circle cx="32" cy="32" r="14" fill="${lit?amber:'#394d6b'}"/>${lit?'<path d="M32 4v8m0 40v8M4 32h8m40 0h8" stroke="#ffd470" stroke-width="4"/>':''}`}));
  }
};
