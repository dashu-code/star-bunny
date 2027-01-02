// 远征的 match 标识房间内整场，点「新航程」并不会重建 match。
// 每一趟的种子和深潜层在选枪、战斗、过站、签收期间不变；不能用 turn 或 stage。
function bunnyPartyTrip(s){
  if(!s?.match)return '';
  if(s.mode!==8)return `party:${s.match}`;
  const seed=s.v?.seed,lap=s.fight?.run?.lap;
  if(!Number.isSafeInteger(seed)||seed<0||!Number.isSafeInteger(lap)||lap<0)return '';
  return `party:${s.match}:rift:${seed}:${lap}`;
}
function bunnyPassenger(s,seat,trip){
  if(!trip||!Number.isInteger(seat)||seat<0)return '';
  const p=s.p?.find(a=>a.i===seat);
  return p?.id&&s.roster?.[seat]===p.id?`${trip}:${seat}:${p.id}`:'';
}
// 只读协议适配：分数入账与演出彼此独立。没有明确输赢时宁可不播。
function bunnyResult(s, seat, page, connected, participated, cooperative=false) {
  if(!s || !connected || !participated || s.paused || s.draw || !Number.isInteger(seat) || seat<0)return null;
  if(page==='duel'||page==='ai'){
    if(seat>1 || s.mode!=='result'|| !s.matchId || !Number.isInteger(s.need)||s.need<1 ||
       ![0,1].includes(s.winner) || !Array.isArray(s.wins) || s.wins.length!==2 ||
       !s.wins.every(n=>Number.isInteger(n)&&n>=0) || s.wins[s.winner]!==s.need || s.wins[1-s.winner]>=s.need)return null;
    return {id:`${page}:${s.matchId}`,seat,won:s.winner===seat};
  }
  if(page!=='party'||!s.match||!Array.isArray(s.p))return null;
  const id=bunnyPartyTrip(s);if(!bunnyPassenger(s,seat,id))return null;
  let won;
  if(s.phase==='end'&&[0,1,2,3,4,5].includes(s.mode)){
    if(!Array.isArray(s.winners)||s.winners.some(i=>!s.p.some(a=>a.i===i)))return null;
    // 老版 3–5 是无输赢计分赛；只有新版显式声明整场合作结果才接入。
    if(s.mode>=3&&!cooperative)return null;
    if(s.mode===0||s.mode>=3){if(s.winners.length&& !s.p.every(a=>s.winners.includes(a.i)))return null;won=s.winners.length>0;}
    else {if(!s.winners.length)return null;won=s.winners.includes(seat);}
  }else if(s.phase==='dock'){
    if(s.mode===8 && s.deck==='receipt' && typeof s.failed==='string')won=!s.failed;
    else if((s.mode===6||s.mode===7)&&s.deck==='final'&&!s.failed)won=true;
    else return null; // 旧长篇单站失败可重试；不是整趟失败。
  }else return null;
  return {id,seat,won};
}
function bunnyResultHistory(storage){
  const key='starBunny.ui.matchResult.v1',seen=new Set();
  try{
    const ids=JSON.parse(storage?.getItem(key)||'[]');
    if(Array.isArray(ids))for(const id of ids.slice(-64))if(typeof id==='string'&&id.length<180)seen.add(id);
  }catch{} // 禁用标签页存储仍有进程内去重，不覆盖任何战绩。
  return id=>{
    if(seen.has(id))return false;
    seen.add(id);if(seen.size>64)seen.delete(seen.values().next().value);
    try{storage?.setItem(key,JSON.stringify([...seen]));}catch{}
    return true;
  };
}
