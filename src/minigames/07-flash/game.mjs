export default {
  badge: ["反应挑战","M14 2 4 14h7l-1 8 10-12h-7z"],
  name:'闪排序列',
  instructions:n=>[`按 1 到 ${n*n} 的顺序尽快签收。`,`点错会多计一次操作。${n===3?'从左上角附近开始扫视。':`每签收 ${7-n} 件，剩余号码会换位。`}`],
  setup(p,roll){
    const bag=p.a.map((_,i)=>i+1);
    p.a=p.a.map(()=>bag.splice(roll(bag.length),1)[0]);p.next=1;p.miss=-1;
    return roll;
  },
  hint(p){p.hint=p.a.indexOf(p.next)},
  move(p,k,roll){
    if(!p.a[k])return;
    p.hint=-1;p.moves++;p.miss=-1;
    if(p.a[k]!==p.next){p.miss=k;return false}
    p.a[k]=0;
    if(p.n>3&&p.next%(7-p.n)===0){
      const bag=p.a.filter(Boolean);
      p.a=p.a.map(v=>v?bag.splice(roll(bag.length),1)[0]:0);
    }
    return p.next++===p.a.length;
  },
  render({miss,next},{tiles}){
    tiles((v,i)=>({lit:!v,svg:`<text x="32" y="42" text-anchor="middle" font-size="${v?29:19}" fill="${i===miss?'#ff788d':v?'#eef5ff':'currentColor'}">${v||'→'+next}</text>`}));
  }
};
