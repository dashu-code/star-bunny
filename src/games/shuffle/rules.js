function shuffleSchedule(need){
 const order=[];let bag=[];
 for(let i=0;i<need*2-1;i++){
  if(!bag.length)bag=circuits.map((_,j)=>j).filter(j=>j!==4&&j!==RING);
  const available=bag.filter(k=>k!==order[i-1]);
  const k=available[Math.floor(Math.random()*available.length)];bag.splice(bag.indexOf(k),1);order.push(k);
 }
 return order;
}
const shuffleRules = {schedule:shuffleSchedule};
