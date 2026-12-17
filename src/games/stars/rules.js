function extraCombo(p,i){
 if(p.chain%5===0){p.cd=0;p.score+=s.t<=10?40:20;event('rush',p,'连击 · 冲刺就绪',team[i])}
}
function pickStar(p,i,type){
 p.chain++;
 if(vectorGame&&i===0)s.peak=Math.max(s.peak,p.chain);
 extraCombo(p,i);p.ct=2.25;p.picks++;
 const gain=((type==='big'?30:10)+Math.min(10,(p.chain-1)*2))*(s.t<=10?2:1);
 p.score+=gain;event('pick',p,'+'+gain,type==='big'?'#baffe1':'#ffdf78');
}
const starsRules = {pick:pickStar};
