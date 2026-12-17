const bits = [1,2,4,8];
const turn = mask => (mask*2 & 15) + (mask >> 3);
function adjacent(i,d,n) {
  return [i<n?-1:i-n, i%n===n-1?-1:i+1, i>=n*(n-1)?-1:i+n, i%n?i-1:-1][d];
}
function flood(a,n) {
  const lit = new Set([0]);
  for (const i of lit) for (let d=0; d<4; d++) {
    const j = adjacent(i,d,n);
    if (j>=0 && (a[i]&bits[d]) && (a[j]&bits[(d+2)%4])) lit.add(j);
  }
  return lit;
}
export default {
  badge: ["旋转接线","M3 4h5v8h8V4h5M12 12v9M2 2h3v4H2zM19 2h3v4h-3zM10 19h4v3h-4z"],
  name: '星链接驳',
  instructions: () => ['转动导线，让所有节点连上左上角的电源。','点击旋转 90°。亮绿色表示已通电，先看四角的接口。'],
  setup({a,n},roll) {
    const tree = [0];
    while (tree.length<n*n) {
      const edges = [];
      for (const i of tree) for (let d=0; d<4; d++) {
        const k = adjacent(i,d,n);
        if (k>=0 && !tree.includes(k)) edges.push([i,d,k]);
      }
      const [i,d,k] = edges[roll(edges.length)];
      a[i] |= bits[d]; a[k] |= bits[(d+2)%4]; tree.push(k);
    }
    const answer = a.slice();
    for (let i=0; i<a.length; i++) for (let r=roll(4); r>0; r--) a[i]=turn(a[i]);
    if (flood(a,n).size===a.length) a[0]=turn(a[0]);
    return answer;
  },
  hint(p,answer) { p.hint = p.a.findIndex((v,i) => v!==answer[i]); },
  move(p,k) {
    if (k<0 || k>=p.a.length) return;
    p.a[k]=turn(p.a[k]); p.moves++; p.hint=-1;
    return flood(p.a,p.n).size===p.a.length;
  },
  render({a,n},{tiles,amber}) {
    const live = flood(a,n);
    tiles((value,i) => {
      const d = ['V0','H64','V64','H0'].map((seg,j) => value&bits[j]?'M32 32'+seg:'').join('');
      return {lit:live.has(i), svg:`<path stroke="currentColor" stroke-width="6" fill="none" d="${d}"/><circle cx="32" cy="32" r="${i?8:13}" fill="${i?'currentColor':amber}"/>`};
    });
  }
};
