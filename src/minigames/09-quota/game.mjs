const sum=a=>a.reduce((n,v)=>n+Math.max(v,0),0);
export default {
  badge: ["心算组合","M3 7h8M7 3v8m7-4h7M4 15l6 6m0-6-6 6m10-5h7m-7 4h7"],
  name:'精准配重',
  instructions:n=>[`选出恰好 ${n} 件货物，凑出金色目标重量。`,'点一下装载，再点卸下。左上角显示当前 / 目标，允许多种解法。'],
  setup(p,roll){
    const pool=p.a.map((_,i)=>1+i);
    p.a=p.a.map((_,i)=>i?-pool.splice(roll(pool.length),1)[0]:0);
    const slots=p.a.map((_,i)=>i).slice(1);
    const chosen=Array.from({length:p.n},()=>slots.splice(roll(slots.length),1)[0]);
    p.goal=-chosen.reduce((s,i)=>s+p.a[i],0);
    return chosen;
  },
  hint(p,chosen){
    const extra=p.a.findIndex((v,i)=>v>0&&!chosen.includes(i));
    p.hint=extra<0?chosen.find(i=>p.a[i]<0):extra;
  },
  move(p,k){
    if(!p.a[k])return;
    p.a[k]*=-1;p.moves++;p.hint=-1;
    return p.a.filter(v=>v>0).length===p.n&&sum(p.a)===p.goal;
  },
  render({a,goal,n},{tiles,amber}){
    tiles(v=>({lit:v>0,svg:v?`<text x="32" y="43" text-anchor="middle" font-size="30" fill="${v>0?'currentColor':'#dae6ff'}">${Math.abs(v)}</text>`:
      `<text x="32" y="26" font-size="16" text-anchor="middle" fill="${amber}">${sum(a)}/${goal}</text><text x="32" y="48" font-size="15" text-anchor="middle" fill="white">${a.filter(v=>v>0).length}/${n} 件</text>`}));
  }
};
