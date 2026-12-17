export default {
  badge: ["数字推理","M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3"],
  name: '频段破译',
  counter: '尝试',
  instructions: n => [`找出由 ${n} 个不同数字组成的密码。`,'绿：数字和位置都对。黄：数字正确但位置不对。可重复试验。'],
  setup(p,roll) {
    const pool = [0,1,2,3,4,5];
    p.a = []; p.rows = []; p.known = 0;
    return Array.from({length:p.n}, () => pool.splice(roll(pool.length),1)[0]);
  },
  hint(p,answer) {
    p.known = Math.min(p.n,p.known+1);
    p.a = answer.slice(0,p.known);
  },
  move(p,k,answer) {
    if (k===6 && p.a.length>p.known) p.a.pop();
    else if (k===7 && p.a.length===p.n) {
      let exact=0, moved=0;
      p.a.forEach((v,i) => {
        if (v===answer[i]) exact++;
        else if (answer.includes(v)) moved++;
      });
      p.moves++; p.rows.push([p.a.join(''),exact,moved]);
      if (p.rows.length>6) p.rows.shift();
      p.a = answer.slice(0,p.known);
      return exact===p.n;
    } else if (k>=0 && k<6 && p.a.length<p.n && !p.a.includes(k)) p.a.push(k);
    else return;
    return false;
  },
  render({a,n,rows,known},{grid,action}) {
    grid.classList.add('vcode');
    grid.innerHTML = `<div class="vlog">${rows.map(([str,x,y])=>`<span>${str}　<b>${x} 绿</b>　<em>${y} 黄</em></span>`).join('')||'等待首次试验'}</div><h2>${a.join('')+'–'.repeat(n-a.length)}</h2>`;
    for (let j=0; j<8; j++) action(j, j===6?'撤回':j===7?'试验':j,
      j===7?a.length===n:j===6?a.length>known:a.length<n&&!a.includes(j), j===7?'vradio':'');
  }
};
