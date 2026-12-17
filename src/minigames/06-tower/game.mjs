// a[d] 为盘 d 所在的柱号，最小盘编号为 0。从任意局面递归推导下一步。
function next(a,d,to){
  const from=a[d];
  if(from===to)return next(a,d-1,to);
  const spare=3-from-to;
  return a.slice(0,d).every(x=>x===spare)?[from,to]:next(a,d-1,spare);
}
export default {
  badge: ["顺序搬运","M2 20h20M4 15h16M7 10h10M10 5h4"],
  name:'引力货塔',
  instructions:n=>[`把 ${n} 个货盘全部搬到金色柱。`,'点一根柱子，再点另一根，移动最上方货盘。大盘不能压小盘。再点原柱取消。'],
  setup(p,roll){
    const from=roll(3);p.to=(from+1+roll(2))%3;
    p.a=Array(p.n).fill(from);p.from=-1;
  },
  hint(p){
    const [from,to]=next(p.a,p.n-1,p.to);
    p.hint=p.from<0?from:p.from===from?to:p.from;
  },
  move(p,k){
    if(k<0||k>2)return;
    const top=p.a.indexOf(k);
    if(p.from===-1){if(top<0)return;p.from=k}
    else if(p.from===k)p.from=-1;
    else{
      const d=p.a.indexOf(p.from);
      if(top>=0&&top<d)return;
      p.a[d]=k;p.from=-1;p.moves++;
    }
    p.hint=-1;
    return p.a.every(x=>x===p.to);
  },
  render({a,to,from},{tiles,amber}){
    tiles((_,i)=>{
      const c=i===to?amber:'currentColor';
      let svg=`<path stroke="${c}" stroke-width="3" d="M32 6v51M2 57h60"/>`;
      let y=48;
      for(let d=a.length-1;d>=0;d--)if(a[d]===i){
        const r=8+5*d;
        svg+=`<rect x="${32-r}" y="${y}" width="${2*r}" height="7" rx="3" fill="${from===i&&a.indexOf(i)===d?'white':['#6bffcf','#53c8fc','#938efe','#da84ff','#fc7f9e'][d]}"/>`;
        y-=9;
      }
      return {lit:from===i,svg};
    },[0,1,2],3);
  }
};
