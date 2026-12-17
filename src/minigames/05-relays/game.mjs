function attacks(i,j,n){
  const x=Math.abs(i%n-j%n),y=Math.abs(Math.floor(i/n)-Math.floor(j/n));
  return i!==j&&(!x||!y||x===y);
}
const conflict=(a,i,n)=>a.some((v,j)=>v&&attacks(i,j,n));
const goal=n=>n===3?2:n;
export default {
  badge: ["棋盘布局","M7 21l5-13 5 13M5 3q-6 5 0 10M19 3q6 5 0 10M10 8a2 2 0 1 1 4 0 2 2 0 1 1-4 0"],
  name:'静默天线',
  instructions:n=>[`部署 ${goal(n)} 座天线，任意两座不能同行、同列或同斜线。`,'金色主站固定。点击空位架设，再点拆除。红色表示有干扰。'],
  setup({a,n},roll){
    const layouts=[];
    function visit(row,placed){
      if(placed.length===goal(n)){layouts.push(placed);return}
      if(row===n)return;
      if(n===3)visit(row+1,placed);
      for(let col=0;col<n;col++){
        const i=row*n+col;
        if(!placed.some(j=>attacks(i,j,n)))visit(row+1,[...placed,i]);
      }
    }
    visit(0,[]);
    const solution=layouts[roll(layouts.length)];a[solution[roll(solution.length)]]=2;
    return solution;
  },
  hint(p,solution){
    const wrong=p.a.findIndex((v,i)=>v&&!solution.includes(i));
    p.hint=wrong>=0?wrong:solution.find(i=>!p.a[i]);
  },
  move(p,k){
    if(k<0||k>=p.a.length||p.a[k]===2)return;
    p.a[k]^=1;p.moves++;p.hint=-1;
    return p.a.filter(Boolean).length===goal(p.n)&&p.a.every((v,i)=>!v||!conflict(p.a,i,p.n));
  },
  render({a,n},{tiles,amber}){
    tiles((v,i)=>{
      const bad=conflict(a,i,n),c=v===2?amber:bad?'#ff798e':'currentColor';
      return {lit:!!v&&!bad,svg:v?`<path d="M18 52h28M24 51l8-27 8 27M21 12q-12 11 0 22M43 12q12 11 0 22" fill="none" stroke="${c}" stroke-width="4"/><circle cx="32" cy="23" r="7" fill="${c}"/>`:
        `<circle cx="32" cy="32" r="5" fill="${bad?'#492940':'currentColor'}"/>`};
    });
  }
};
