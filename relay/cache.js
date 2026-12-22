import {slotKeys, validSlot, validSlots, maxSave} from './slots.js';

export function legacySlots(storage) {
  const slots={};let skipped=0;
  for(const key of slotKeys){
    const raw=storage.getItem(key);
    if(raw!==null){if(validSlot(key,raw))slots[key]=raw;else skipped++;}
  }
  return {slots,skipped};
}
const same=(a,b)=>Object.keys(a).length===Object.keys(b).length && Object.keys(a).every(k=>a[k]===b[k]);
const fits=slots=>new TextEncoder().encode(JSON.stringify(slots)).length<=maxSave;

// 每个 UID 一个原子快照；只有已确认的服务器版本才能作为写入基线。
export function openCache(storage,player,send,onChange) {
  const key='starBunny.player.v1.'+player.uid;
  let raw=storage.getItem(key), current=raw===null?null:JSON.parse(raw), conflict=null, sending=null, error='';
  if(current&&(!validSlots(current.slots)||!Number.isSafeInteger(current.rev)))throw Error('本机缓存异常，未覆盖。');
  function commit(snapshot,backup=false) {
    try {
      if(storage.getItem(key)!==raw)throw Error('另一个标签页已更新，请刷新。');
      if(backup && raw)storage.setItem(key+'.backup',raw);
      const text=JSON.stringify(snapshot);
      storage.setItem(key,text);raw=text;current=snapshot;error='';
    } catch(e) {
      error=e.name==='Error'?e.message:'本机保存失败，请检查浏览器空间。';
      onChange();throw Error(error);
    }
    onChange();
  }
  function compare(remote) {
    if(!current||same(current.slots,remote.slots)) {
      commit({rev:remote.rev,slots:remote.slots,updated:remote.updated,dirty:false});
    } else if(current.rev!==remote.rev||!current.dirty) {
      conflict=remote;onChange();
    }
  }
  compare(player);
  async function upload() {
    try {
      while(current.dirty&&!conflict){
        if(storage.getItem(key)!==raw)throw Error('另一个标签页已更新，请刷新。');
        const snapshot=current;
        if(!fits(snapshot.slots))throw Error('云档超过 512 KiB，已保留本机进度。');
        const reply=await send({op:'save',uid:player.uid,rev:snapshot.rev,slots:snapshot.slots});
        if(reply.conflict){compare(reply.conflict);break;}
        commit({...current,rev:reply.rev,dirty:current!==snapshot});
      }
    } catch(e){error=e.message;onChange();}
  }
  return {
    get state(){return current;},get conflict(){return conflict;},get error(){return error;},get key(){return key;},
    get busy(){return !!sending;},
    getItem:k=>current.slots[k]??null,
    setItem(k,raw){
      if(!validSlot(k,raw))throw Error('无效存档');
      if(current.slots[k]!==raw)commit({...current,slots:{...current.slots,[k]:raw},updated:Date.now(),dirty:true});
    },
    sync(){
      if(!sending)sending=upload().finally(()=>{sending=null;onChange();});
      return sending;
    },
    import(slots){
      if(conflict||sending||!validSlots(slots))throw Error('请先处理当前同步。');
      commit({...current,slots:{...current.slots,...slots},updated:Date.now(),dirty:true},true);
    },
    resolve(local){
      if(!conflict||sending)return;
      const {rev,slots,updated}=conflict;
      if(local)commit({...current,rev,dirty:true});
      else commit({rev,slots,updated,dirty:false},true);
      conflict=null;onChange();
    }
  };
}
