// Optional, shared radio puzzles. No timers. Hints always leave a solvable board.
const radioNames=['星链接驳','熄灭警报','频段破译'];
const radioType=()=>(s.stage+(hold()?1:0))%3;
const dirBits=[1,2,4,8],turnWire=m=>(m*2&15)+(m>>3);
function adjacent(i,d,n){return [i<n?-1:i-n,i%n===n-1?-1:i+1,i>=n*(n-1)?-1:i+n,i%n?i-1:-1][d]}
function flood(a,n){
 const lit=new Set([0]);for(const i of lit)for(let d=0;d<4;d++){
  const j=adjacent(i,d,n);if(j>=0&&a[i]&dirBits[d]&&a[j]&dirBits[(d+2)%4])lit.add(j);
 }return lit;
}
function toggleCross(a,i,n){a[i]^=1;for(let d=0;d<4;d++){const j=adjacent(i,d,n);if(j>=0)a[j]^=1}}
// Enumerate the first row only; each next row is then forced by the previous one.
function lightSolution(p){
 const n=p.n;let best=null;
 for(let bits=0;bits<2**n;bits++){
  const copy=p.a.slice(),moves=[];
  for(let i=0;i<n*n;i++)if(i<n?(bits>>i)&1:copy[i-n]){toggleCross(copy,i,n);moves.push(i)}
  if(!copy.some(Boolean)&&(!best||moves.length<best.length))best=moves;
 }return best;
}
function codeScore(a,b){let exact=0,moved=0;for(let i=0;i<a.length;i++)if(a[i]===b[i])exact++;else if(b.includes(a[i]))moved++;return [exact,moved]}
// Solutions stay on the host; the wire carries only the public board and feedback.
let radioKey=[];
function buildPuzzle(){
 const type=radioType(),n=Math.min(5,3+Math.floor(s.stage/7)),a=Array(n*n).fill(0),p={type,n,a,rev:0,moves:0,last:-1,hint:-1};
 let j=1000+s.stage*200;const roll=l=>randPort(s.v.seed,j++)%l;
 if(type===0){
  const tree=[0];while(tree.length<n*n){
   const edges=[];for(const i of tree)for(let d=0;d<4;d++){const k=adjacent(i,d,n);if(k>=0&&!tree.includes(k))edges.push([i,d,k])}
   const [i,d,k]=edges[roll(edges.length)];a[i]|=dirBits[d];a[k]|=dirBits[(d+2)%4];tree.push(k);
  }
  radioKey=a.slice();for(let i=0;i<a.length;i++)for(let r=roll(4);r>0;r--)a[i]=turnWire(a[i]);
  if(flood(a,n).size===a.length)a[0]=turnWire(a[0]);
 }else if(type===1){
  for(let i=0;i<n*n;i++)if(roll(2))toggleCross(a,i,n);
  if(!a.some(Boolean))toggleCross(a,n,n);
 }else{
  const pool=[0,1,2,3,4,5];radioKey=[];for(let i=0;i<n;i++)radioKey.push(pool.splice(roll(pool.length),1)[0]);
  p.a=[];p.rows=[];p.known=0;
 }return p;
}
function showRadio(){
 if(!host||!netReady||s.deck!=='map'||s.v.hack)return;
 s.puzzle??=buildPuzzle();s.turn++;s.deck='puzzle';s.votes=[];s.options=[];dirty=true;
}
function puzzleMove(i,k){
 const player=pilot(i),p=s.puzzle;if(!host||s.deck!=='puzzle'||!player||isBot(player)||!Number.isInteger(k))return;
 let solved=false;
 if(k===-1){
  if(i)return;
  if(p.type===0)p.hint=p.a.findIndex((x,j)=>x!==radioKey[j]);
  if(p.type===1)p.hint=lightSolution(p)[0];
  if(p.type===2){p.known=Math.min(p.n,p.known+1);p.a=radioKey.slice(0,p.known)}
 }else if(p.type===2){
  if(k===6&&p.a.length>p.known)p.a.pop();
  else if(k===7&&p.a.length===p.n){
   const [a,b]=codeScore(p.a,radioKey);solved=a===p.n;p.moves++;p.rows.push([p.a.join(''),a,b]);if(p.rows.length>6)p.rows.shift();p.a=radioKey.slice(0,p.known);
  }else if(k>=0&&k<6&&p.a.length<p.n&&!p.a.includes(k))p.a.push(k);else return;
 }else{
  if(k<0||k>=p.a.length)return;
  if(p.type===1){toggleCross(p.a,k,p.n);solved=!p.a.some(Boolean)}
  else{p.a[k]=turnWire(p.a[k]);solved=flood(p.a,p.n).size===p.a.length}
  p.moves++;p.hint=-1;
 }
 p.rev++;p.last=i;dirty=true;
 if(solved){s.puzzle=null;s.v.hack=true;s.v.bank+=2;checkpoint();atDock()}
}
