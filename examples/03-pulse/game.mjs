// Tutorial only. Copy this directory into src/minigames/ to join the rotation.
export default {
  name: '追踪脉冲',
  instructions: n => ['点中亮起的信标。', `全队依次点亮 ${n} 个信标，点错不扣分。`],
  setup(p,roll) {
    p.a[roll(p.a.length)] = 1;
    return Array.from({length:p.n-1}, () => 1+roll(p.a.length-1));
  },
  hint(p) { p.hint = p.a.indexOf(1); },
  move(p,k,steps) {
    if (p.a[k] !== 1) return;
    p.a[k] = 0;
    p.hint = -1;
    if (++p.moves === p.n) return true;
    p.a[(k+steps[p.moves-1]) % p.a.length] = 1;
    return false;
  },
  render(p,{tiles}) {
    tiles(lit => ({lit, svg:`<circle cx="32" cy="32" r="${lit?20:6}" fill="currentColor"/>`}));
  }
};
