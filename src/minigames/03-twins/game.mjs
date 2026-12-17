const symbols=['◆','★','●','✚','▲','☀','☽','♥','♠','♣','⌘','∞'];
export default {
  badge: ["翻牌记忆","M3 6h13v16H3zM8 2h13v15M6 14l3.5-4 3.5 4-3.5 4z"],
  name:'双生邮票',
  instructions:()=>['翻开两枚相同的邮票，集齐所有配对。','绿色表示已收集。两枚不同的邮票会在下一次翻牌时盖回。'],
  setup(p,roll){
    const deck=[];
    for(let i=1;i<=p.a.length/2;i++)deck.push(i,i);
    if(p.a.length%2)deck.push(0);
    const answer=p.a.map(()=>deck.splice(roll(deck.length),1)[0]);
    p.open=[];
    if(answer.includes(0))p.a[answer.indexOf(0)]=-1;
    return answer;
  },
  hint(p,answer){
    const first=p.open.length===1?p.open[0]:-1;
    p.hint=p.a.findIndex((v,i)=>!v&&(first<0||answer[first]===answer[i]));
  },
  move(p,k,answer){
    if(p.a[k]!==0)return;
    if(p.open.length===2){for(const i of p.open)p.a[i]=0;p.open=[]}
    p.a[k]=answer[k];p.open.push(k);
    if(p.open.length===2&&p.a[p.open[0]]===p.a[k])p.open=[];
    p.moves++;p.hint=-1;
    return !p.open.length&&!p.a.includes(0);
  },
  render({open},{tiles,amber}){
    tiles((v,i)=>({lit:v!==0&&!open.includes(i),svg:v===0?
      '<path d="M10 17h44v30H10zM10 17l22 18 22-18" fill="none" stroke="currentColor" stroke-width="4"/>':
      `<text x="32" y="43" text-anchor="middle" font-size="34" fill="${open.includes(i)?amber:'currentColor'}">${v<0?'✓':symbols[v-1]}</text>`}));
  }
};
