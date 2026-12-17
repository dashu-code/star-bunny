let last=performance.now(),acc=0,netTime=0;
function frame(now){
 const dt=clamp((now-last)/1000,0,.12);last=now;netTime+=dt;
 if(host&&netReady){
  if(active()&&!s.paused)intent();acc+=dt;while(acc>=1/90){step(1/90);acc-=1/90}
  if(dirty||netTime>.033&&active()&&!s.paused||(s.phase==='end'||s.phase==='dock')&&netTime>.18){sync();netTime=0}
 }else if(netTime>.033&&active()&&!s.paused){intent();netTime=0}
 refresh();draw(now/1000);requestAnimationFrame(frame);
}
if(host){
 readVoyage(6);readVoyage(7);
 if(initialRoute.choice!==null)s.mode=initialRoute.choice;
 else if(!online&&new URLSearchParams(location.search).has('rift'))s.mode=8;
 setPartyGrade(s,readGrade('party.'+s.mode));
}
bind();refresh();connect();requestAnimationFrame(frame);
