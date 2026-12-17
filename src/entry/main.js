
'use strict';
// 仅好友房服务注入此标志；离线和 Windows 局域网不访问外层页面。
const friendRoom='__ROOM_TRANSPORT__'==='friends' ? window.parent.friendRoom : null;
addEventListener('hashchange',()=>location.reload());
if(location.hash==='#party'){
// @bundle party
/*PARTY_END*/
 }else{

// @bundle duel
/*DUEL_END*/
}

// @part ui/guards
