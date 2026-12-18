'use strict';
// 仅好友房服务注入此标志；离线和 Windows 局域网不访问外层页面。
const friendRoom='__ROOM_TRANSPORT__'==='friends' ? window.parent.friendRoom : null;
// 存量邀请：裸地址仍进双人房，客人随后可由房间引导至 #party。
const hubRole='__ROOM_ROLE__';
function mainRoute(hash,role){
 if(role!=='guest'&&gameModules.local.some(g=>hash==='#game/'+g.id))return {screen:'local',choice:hash.slice(6)};
 // 公网大厅不能通过手改片段绕过房主切换流程。
 if(role==='hub')return hash==='#practice'?{screen:'duel',choice:null}:{screen:'hub',choice:null};
 const match=/^#(party|duel)(?:\/(0|[1-9]\d*))?$/.exec(hash);
 if(match&&(match[2]===undefined||gameModules[match[1]][match[2]]))return {screen:match[1],choice:match[2]===undefined?null:Number(match[2])};
 return {screen:role==='guest'&&!hash?'duel':'hub',choice:null};
}
const initialRoute=mainRoute(location.hash,hubRole);
addEventListener('hashchange',()=>{
 // 大厅内只切换视图；跨游戏才销毁原有循环、按键和连接。
 if(initialRoute.screen!=='hub'||mainRoute(location.hash,hubRole).screen!=='hub')location.reload();
});
// @bundle puzzles
if(initialRoute.screen==='local'){
// @bundle local
}else if(initialRoute.screen==='party'){
// @bundle party
/*PARTY_END*/
}else if(initialRoute.screen==='duel'){
// @bundle duel
/*DUEL_END*/
}else{
// @bundle hub
}

// @part ui/guards
