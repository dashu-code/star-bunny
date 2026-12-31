import{match}from'./engine.mjs';import assert from 'node:assert/strict';
for(let map=0;map<3;map++){
 const score=[0,0],wins=[0,0],plans={};let zeros=0,ties=0;
 for(let n=0;n<60;n++){
  const g=match(map,n),s=g.s;
  for(let t=0;t<=5400&&s.mode==='fight'&&!s.ot;t++){
   if(t%10===0)for(const i of [n%2,1-n%2]){
    const key=g.zoneDrive(i,2,g.controls[i]);plans[key]=(plans[key]||0)+1;
   }
   g.update(1/120);
  }
  assert.equal(s.field.clock,45);const [a,b]=s.p.map(q=>q.score);if(!a&&!b)zeros++;
  if(a===b)ties++;else wins[+(a<b)]++;score[0]+=a;score[1]+=b;
 }
 console.log('同策略',map,wins,'加时',ties,'双零',zeros,'平均分',score.map(v=>+(v/60).toFixed(1)),'决策',plans);
}
