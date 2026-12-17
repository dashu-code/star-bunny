// Messages from guests are intents only; identity is attached by the relay.
let dirty=true,netReady=!online,me=host?0:-1,ws=null,seenAt=0,full=false,quiet=false;
let socketStatus=online?'正在连接派对房间…':'',pref=-1,ticket=uid(),recovery=uid().slice(0,16);
const slotName='starBunny.party.ticket.'+location.pathname;
try{
 if(!friendRoom){
  ticket=sessionStorage.getItem(slotName)||ticket;sessionStorage.setItem(slotName,ticket);
  recovery=localStorage.getItem('starBunny.party.code')||recovery;
 }
 const skin=localStorage.getItem('starBunny.party.look');if(skin!==null&&/^[0-7]$/.test(skin))pref=Number(skin);
}catch{}
if(host&&pref>=0)s.skins[0]=pref;
