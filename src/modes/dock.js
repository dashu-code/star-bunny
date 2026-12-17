function canEmbark(fresh){
 if(rift())return host&&netReady;
 const a=vSlot();if(!host||!a||a.loading||a.block||!netReady)return false;
 if(fresh&&a.v&&!confirm('确定重开「'+modeNames[s.mode]+'」？将替换本篇的 '+a.v.done+' 站进度，另一篇不受影响。'))return false;
 return true;
}
function embark(fresh){
 if(rift())return newRift();
 const a=vSlot();s.boostNext=false;s.puzzle=null;s.v=fresh||!a.v?makeRun(s.mode):JSON.parse(JSON.stringify(a.v));
 if(fresh||!a.v||a.recovered){checkpoint();a.recovered=false}
 atDock();
}
function atDock(failed=''){
 const v=s.v;s.stage=Math.max(0,v.done-+(!!v.loot||v.done===lastPort(s.mode)));s.fight=null;s.fx=[];s.bolts=[];s.ground=[];s.drops=[];s.boss=s.ark=null;
 s.deck=v.done===lastPort(s.mode)?'final':v.loot?'loot':'map';s.failed=failed;s.options=s.deck==='final'?[]:v.loot?drafts(v):routes(v,v.done);
 s.votes=s.options.length===1?[0]:[];s.turn=(s.turn||0)+1;s.stamps=[];phase('dock');
}
function voteVoyage(i,k){
 const p=pilot(i);if(s.phase!=='dock'||!p||isBot(p)||!Number.isInteger(k)||k<0||k>=s.options.length)return;
 s.votes[i]=k;dirty=true;
}
function commitVoyage(){
 const k=s.votes[0],v=s.v;if(!host||!netReady||s.phase!=='dock'||!Number.isInteger(k)||s.options[k]===undefined)return;
 if(rift())return launchRift(k);
 if(s.deck==='loot'){v.mods[s.options[k]]++;v.loot=v.reroll=0;checkpoint();atDock()}
 else if(s.deck==='map')beginVoyage(s.options[k],k);
}
function payVoyage(i){
 if(!host||!netReady||s.phase!=='dock')return;
 const v=s.v;
 if(i===-1&&s.deck==='loot'&&!v.reroll&&v.bank>=2){v.bank-=2;v.reroll=1;atDock()}
 else if(i>=0&&i<3&&hold()&&s.deck==='map'&&v.guns[i]<5&&v.bank-(s.boostNext?4:0)>=v.guns[i]+4){v.bank-=v.guns[i]+4;v.guns[i]++;dirty=true}
 else if(i===3&&s.deck==='map'&&v.bank>=4){s.boostNext=!s.boostNext;dirty=true;return}
 else return;
 checkpoint();
}
function portResult(fail=''){
 if(!host||s.phase!=='play')return;
 if(rift())return finishRiftRoom(fail);
 const v=s.v,f=s.fight;v.seconds+=Math.floor(s.elapsed);
 if(fail){v.lost++}else{
  v.path+=f.risk*2**v.done;v.kills+=f.kills;v.done++;v.hack=false;v.loot=+(v.done<lastPort(s.mode));v.bank+=coinFor(f.kind,f.risk)-(f.boost?4:0);
 }
 s.boostNext=false;if(!fail)s.puzzle=null;checkpoint();atDock(fail);
}
