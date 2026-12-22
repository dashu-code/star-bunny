// 只同步明确注册的游戏数据。键和值均经过检查；不枚举浏览器存储。
const keys = new Map();
const int = (n,max=1e15-1) => Number.isSafeInteger(n) && n>=0 && n<=max;
const rowId = id => typeof id==='string' && /^[a-f0-9]{24}$/.test(id);
export function validCareerRow(row) {
  if(!Array.isArray(row)||row.length!==8)return false;
  const [id,t,w,l,need,k,level,skin]=row;
  return rowId(id) && int(t,8640000000000000) && int(need,5) && int(w,need) && int(l,need) &&
    w!==l && Math.max(w,l)===need && int(k,8) && int(level,2) && int(skin,7);
}
export function validPartyRow(r) {
  return Array.isArray(r) && r.length===7 && rowId(r[0]) && int(r[1]) && int(r[2],5) &&
    int(r[3],r[2]===1?2:1) && int(r[4],999999) && int(r[5],7) && int(r[6],4) && r[6]>0;
}
function rows(list,valid) {
  const seen=new Set();
  return Array.isArray(list) && list.every(row=>{
    if(!valid(row)||seen.has(row[0]))return false;
    seen.add(row[0]);return true;
  });
}
export const validTotals=a=>Array.isArray(a)&&a.length===2&&a.every(n=>int(n,1e9));
function career(track) {
  return b=>b?.game==='starBunny' && b.schema===1 && b.track===track && Object.keys(b).length===5 &&
    validTotals(b.base) && rows(b.rows,validCareerRow);
}
const party=list=>rows(list,validPartyRow);
// 与 src/storage/voyage.js 的 27 项 v1 格式保持一致，不在这里生成关卡。
function voyage(mode,last) {
  return value=>{
    if(!Array.isArray(value)||value.length!==2||!int(value[0])||typeof value[1]!=='string')return false;
    const a=JSON.parse(value[1]);
    if(!Array.isArray(a)||a.length!==27||!a.every(n=>int(n)))return false;
    const [version,m,rev,seed,done,loot,,,,,reroll]=a, mods=a.slice(11,23);
    return version===1&&m===mode&&rev>0&&seed<=2147483647&&done<=last&&loot<=1&&(!loot||done>0&&done<last)&&
      a[26]<2**done&&reroll<=3&&a.slice(23,26).every(n=>n<=5)&&mods.every(n=>n<=4)&&
      mods.reduce((x,y)=>x+y,0)===done-loot-Number(done===last);
  };
}
for(const i of [0,1]) {
  keys.set('starBunny.career.friends.'+i,career('friends'));
  keys.set('starBunny.party.friends.'+(i?'guest':'host'),party);
}
for(const track of ['solo','practice'])keys.set('starBunny.career.'+track,career(track));
keys.set('rushRecord',validTotals);
keys.set('starBunny.party.look',n=>int(n,7));
keys.set('starBunny.expedition.1.friends.6',voyage(6,15));
keys.set('starBunny.expedition.1.friends.7',voyage(7,36));
for(const suffix of ['','.0','.2'])keys.set('starBunnyBest'+suffix,n=>int(n));
for(const side of ['room0','room1','solo','practice']) {
  for(const [name,max] of Object.entries({look:7,kit:2,series:4,rule:8,bot:7,botKit:2}))
    keys.set(`rush2.${side}.${name}`,n=>int(n,max));
}
export const slotKeys=[...keys.keys()];
export const maxSave=512*1024;
export function validSlot(key,raw) {
  try {return keys.has(key)&&typeof raw==='string'&&raw.length<=maxSave && keys.get(key)(JSON.parse(raw));}
  catch {return false;}
}
export function validSlots(data) {
  return !!data && typeof data==='object' && !Array.isArray(data) && Object.entries(data).every(([key,raw])=>validSlot(key,raw));
}
