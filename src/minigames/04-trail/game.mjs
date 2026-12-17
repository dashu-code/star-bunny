function neighbours(a,b,n){return Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1}
export default {
  badge: ["一笔走完","M3 4h18v16H3v-9h11M10 7l4 4-4 4"],
  name:'单线巡航',
  instructions:()=>['从金色飞船出发，一笔走完全部圆点。','只走上下左右，不能重复。点击已经走过的格子可以退回那一步。'],
  setup(p,roll){
    const {n,a}=p;
    // 从蛇形全覆盖路径出发。尾部接回相邻的内部点，再反转后缀，始终保留一条解。
    let path=a.map((_,i)=>Math.floor(i/n)%2?i+n-1-2*(i%n):i);
    for(let i=0;i<n*n*3;i++){
      if(roll(2))path.reverse();
      const cuts=[];
      for(let j=0;j<path.length-2;j++)if(neighbours(path[j],path.at(-1),n))cuts.push(j+1);
      if(cuts.length)path.push(...path.splice(cuts[roll(cuts.length)]).reverse());
    }
    p.at=path[0];a[p.at]=1;
    return path;
  },
  hint(p,path){
    const j=path.findIndex((k,i)=>p.a[k]!==i+1);
    p.hint=p.a[p.at]===j?path[j]:path[j-1];
  },
  move(p,k){
    const {at,a,n}=p;
    if(k<0||k>=a.length||k===at)return;
    if(a[k]){for(let i=0;i<a.length;i++)if(a[i]>a[k])a[i]=0}
    else if(neighbours(at,k,n))a[k]=a[at]+1;
    else return;
    p.at=k;p.moves++;p.hint=-1;
    return a[k]===a.length;
  },
  render({a,n,at},{tiles,amber}){
    tiles((v,i)=>{
      const d=[[-n,'V0'],[1,'H64'],[n,'V64'],[-1,'H0']].map(([step,line])=>
        a[i+step]&&neighbours(i,i+step,n)&&Math.abs(v-a[i+step])===1?'M32 32'+line:'').join('');
      const dot=i===at?`<path fill="${amber}" d="M32 10l17 41-17-8-17 8Z"/>`:
        `<circle cx="32" cy="32" r="${v?10:6}" fill="${!v&&neighbours(i,at,n)?amber:'currentColor'}"/>`;
      return {lit:!!v,svg:(v?`<path d="${d}" stroke="currentColor" stroke-width="6"/>`:'')+dot};
    });
  }
};
