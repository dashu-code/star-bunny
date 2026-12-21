// 仅裂隙出现，不把新任务编号写入长篇关卡表或存档。
const riftGates=7,riftCipher=8;
const riftTaskName=k=>s.fight?.harbor?riftPortRooms[s.fight.harbor.id].name:s.fight?.run?.atlas?riftTrip(s.fight.run.atlas)+' · 悬赏':k===riftGates?'跃迁穿环':k===riftCipher?'星图校验':assignments[k][0];
let riftAnswer; // 仅房主判题，快照只发算式和选项。
function riftQuestion(f){
 const key=4000+s.stage*100+f.part*12;
 const pick=(i,n)=>randPort(s.v.seed,key+i)%n;
 const x=3+pick(0,7),y=3+pick(1,7),z=1+pick(2,6);
 const formulas=[[`${x} + ${y}`,x+y],[`${x} × ${y}`,x*y],[`${x*y+z} − ${z}`,x*y],
  [`${x} × ${y} − ${z}`,x*y-z],[`${x+y} − ? = ${x}`,y]];
 const [question,answer]=formulas[(f.part+f.offset)%formulas.length];
 const values=riftOrder([answer,answer-(1+pick(3,2)),answer+1+pick(4,3)],key+5);
 riftAnswer=answer;
 return {question,wait:0,nodes:[[201,223],[603,475],[994,223]].map(([x,y],i)=>({x,y,value:values[i],time:0}))};
}
function setupContract(f){
 if(f.kind===riftGates){
  f.gates=riftOrder(hardPoints,3100+s.stage*10).map(([x,y])=>({x,y}));
  f.goal=f.gates.length;
 }
 if(f.kind===riftCipher){f.goal=4;f.quiz=riftQuestion(f)}
}
// 有真人时由真人校验，AI 只护航；全部掉线转 AI 才可代答。
const riftAutoSolve=()=>s.p.every(isBot);
function riftContractTick(f,dt,alive){
 if(f.gates){
  const gate=f.gates[f.part];
  const courier=alive.find(p=>p.burst&&dxy(p,gate)<66);
  if(!courier)return;
  f.part++;riftCharge(courier);
  s.bolts=s.bolts.filter(b=>dxy(gate,b)>145);
  effect(gate,'跃迁 '+f.part+'/'+f.goal,cyan,145);
 }else if(f.quiz){
  const q=f.quiz,auto=riftAutoSolve();
  if(q.wait>0){q.wait=Math.max(0,q.wait-dt);return}
  for(const node of q.nodes){
   const owner=alive.find(p=>(auto||!isBot(p))&&dxy(p,node)<70);
   node.time=owner?node.time+dt:0;
   if(node.time<1.2)continue;
   if(node.value===riftAnswer){
    f.part++;riftCharge(owner);effect(node,'正确 · 超频',mint,95);
    if(f.part<f.goal){f.quiz=riftQuestion(f);f.quiz.wait=1.2}
   }else{
    effect(node,'校验失败 · 快撤',pink,90);warn(node,111,1.3);q.wait=1.6;
    for(const n of q.nodes)n.time=0;
   }
   break; // 同帧多人站圈也只能结算一次
  }
 }
}
