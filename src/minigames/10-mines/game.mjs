function around(k,n){
  const near=[];
  for(let i=0;i<n*n;i++)if(k!==i&&Math.abs(k%n-i%n)<=1&&Math.abs(Math.floor(k/n)-Math.floor(i/n))<=1)near.push(i);
  return near;
}
function reveal(p,k,mines){
  if(p.a[k])return;
  const near=around(k,p.n),count=near.filter(i=>mines.includes(i)).length;
  p.a[k]=1+count;
  if(!count)for(const i of near)reveal(p,i,mines);
}
export default {
  badge: ["邻格侦察","M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M6 12a6 6 0 1 1 12 0 6 6 0 1 1-12 0M12 12l8-8"],
  name:'星尘排雷',
  instructions:n=>[`翻开全部安全区，避开 ${n-1} 枚暗雷。`,'数字表示周围八格的雷数。踩雷会标红，多计三次操作，但可以继续。'],
  setup(p,roll){
    const pool=p.a.map((_,i)=>i),start=pool.splice(roll(pool.length),1)[0];
    const mines=Array.from({length:p.n-1},()=>pool.splice(roll(pool.length),1)[0]);
    reveal(p,start,mines);
    // 避免开局已经全部展开。
    if(p.a.filter(Boolean).length===p.a.length-mines.length){
      p.a.fill(0);reveal(p,mines.flatMap(i=>around(i,p.n)).find(i=>!mines.includes(i)),mines);
    }
    return mines;
  },
  hint(p,mines){p.hint=p.a.findIndex((v,i)=>!v&&!mines.includes(i))},
  move(p,k,mines){
    if(p.a[k]!==0)return;
    if(mines.includes(k)){p.a[k]=-1;p.moves+=3}
    else reveal(p,k,mines);
    p.moves++;p.hint=-1;
    return p.a.filter(v=>v>0).length===p.a.length-mines.length;
  },
  render(p,{tiles}){
    tiles(v=>({lit:v>0,svg:`<text x="32" y="43" font-size="31" text-anchor="middle" fill="${v<0?'#ff788d':v>2?'#ffc785':'currentColor'}">${v<0?'✹':v===1?'·':v?v-1:'?'}</text>`}));
  }
};
