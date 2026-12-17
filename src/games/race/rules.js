const nextGate=(i,n=0)=>s.field.gates[(s.field.pass[i]+n)%6];
const raceRules = {
 setup(r){
  const side=Math.random()<.5?1:-1,flip=Math.random()<.5;
  const shapes=[[[600,180],[990,245],[860,500],[600,336],[220,218],[300,495]],[[600,180],[1000,330],[820,500],[600,335],[380,500],[200,330]],[[600,180],[320,495],[175,230],[600,500],[1020,235],[865,495]]];
  r.gates=shapes[(s.round-1)%shapes.length].map(([x,y])=>({x:600+(x-600)*side,y:flip?680-y:y}));r.pass=[0,0];
 },
 tick(dt,r){
  for(let i=0;i<2;i++){
   const p=s.p[i];if(p.stun||dxy(p,nextGate(i))>55)continue;
   r.pass[i]++;const lap=r.pass[i]%6===0;p.cd=Math.max(0,p.cd-.8);scoreObjective(i,lap?55:15,lap?'完圈':'过门');
  }
 }
};
