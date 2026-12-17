function step(a,n,from,box,k){
  if(a[k]!==0||Math.abs(k%n-from%n)+Math.abs(Math.floor(k/n)-Math.floor(from/n))!==1)return;
  if(k!==box)return box;
  const dest=k+k-from;
  if(a[dest]===0&&Math.abs(dest%n-k%n)<=1)return dest;
}
// 在「兔子位置 × 箱子位置」上广度优先搜索。最大棋盘仅有 25×24 种状态。
function solve({a,n,at,box,to}){
  const queue=[[at,box,[]]],seen=new Set([at*25+box]);
  for(const [i,b,path] of queue){
    for(const k of [i-n,i-1,i+1,i+n]){
      const dest=step(a,n,i,b,k),key=k*25+dest;
      if(dest===undefined||seen.has(key))continue;
      if(dest===to)return [...path,k];
      seen.add(key);queue.push([k,dest,[...path,k]]);
    }
  }
}
export default {
  badge: ["推箱路线","M3 6l9-4 9 4v12l-9 4-9-4zM3 6l9 5 9-5M12 11v11M8 4l9 5v4"],
  name:'月港推箱',
  instructions:()=>['把金色货箱推入绿环。','点击身边的格子行走，点击相邻的箱子推动。卡住时点兔子复位。'],
  setup(p,roll){
    const {n,a}=p;
    let best=0,start;
    for(let i=0;i<32;i++){
      const box=(1+roll(n-2))*n+1+roll(n-2),at=roll(a.length),to=roll(a.length);
      if(box===to||box===at)continue;
      const walls=a.map((_,j)=>+(![at,to,box].includes(j)&&roll(12)<n-2));
      const path=solve({a:walls,n,box,at,to});
      if(path&&path.length>best){best=path.length;start={a:walls,box,at,to}}
      if(best>=3*n)break;
    }
    Object.assign(p,start||{box:n+1,at:n,to:n*n-1});
    return {at:p.at,box:p.box};
  },
  hint(p){p.hint=solve(p)?.[0]??p.at},
  move(p,k,start){
    if(k===p.at)Object.assign(p,start);
    else{
      const dest=step(p.a,p.n,p.at,p.box,k);
      if(dest===undefined)return;
      p.at=k;p.box=dest;
    }
    p.hint=-1;p.moves++;
    return p.box===p.to;
  },
  render({at,box,to},{tiles,amber}){
    tiles((v,i)=>({lit:i===at||i===to,svg:v?'<path d="M8 8h48v48H8Z" fill="currentColor"/>':
      (i===to?'<circle cx="32" cy="32" r="28" fill="none" stroke="#74ffd2" stroke-width="5"/>':'')+
      (i===at?'<path d="M20 30Q10 1 22 7L30 26H34L42 7Q54 1 44 30Q61 54 32 54T20 30" fill="white"/><path stroke="#07132c" stroke-width="4" d="M25 36v7m14-7v7"/>':
       i===box?`<rect x="10" y="10" width="44" height="44" rx="6" fill="${amber}"/><path d="M16 16l32 32M16 48l32-32" stroke="#79401c" stroke-width="4"/>`:'')}));
  }
};
