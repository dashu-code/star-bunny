import {existsSync,readFileSync,writeFileSync,openSync,closeSync,renameSync,unlinkSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {digest} from './reconcile.mjs';
const required=(ok,why)=>{if(!ok)throw Error(why)};
const plain=x=>typeof x==='string'&&!!x.trim()&&!/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(x);
const clean=x=>String(x).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ');
const closed=t=>t.status==='done'||t.status==='cancelled';
const last=t=>Math.max(t.last,t.prev,...t.links);
const signature=t=>digest([t.origin,t.key,t.sha,t.last,t.prev,t.links,t.items]);
const seal=s=>({s,checksum:digest(s)});
function restore(file){
 const {s,checksum}=JSON.parse(readFileSync(file,'utf8'));
 required(s?.v===1&&s.started&&Array.isArray(s.first)&&s.first.length&&s.seen.length>=s.first.length&&checksum===digest(s),'上次清单损坏，不能视作空单');return s;
}
function save(path,s){
 const tmp=path+'.'+randomUUID()+'.tmp';
 writeFileSync(tmp,JSON.stringify(seal(s))+'\n',{mode:0o600,flag:'wx'});
 try{renameSync(tmp,path)}catch(e){unlinkSync(tmp);throw e}
}
function classify(t,busy){
 if(closed(t))return t.status==='done'?'正式验收':'已取消';
 if(t.status==='review')return '等维护·正式待验';
 if(t.status==='blocked')return '等维护·正式待答';
 if(t.status==='working'){
  if(t.pending==='blocked')return '阻塞·进展需协调';
  if(t.pending==='draft')return '等维护·阶段待复验';
  if(t.pending==='ask')return '等维护·进展待答';
  return t.stage==='revise'?'开发可办·阶段退修':t.stage==='advance'?'开发可办·阶段通过可继续':'开发可办·正式开发';
 }
 if(t.pending==='draft')return '等维护·草稿待复验';
 if(t.pending==='ask')return '等维护·并行待答';
 if(t.blocked)return '阻塞·需说明';
 if(t.supplement)return '开发可办·增补待核';
 if(t.stage==='advance')return t.scope==='group'?'开发可办·分组通过可继续':busy?'阻塞·正式领取窗口':'开发可办·待正式交付';
 if(t.phase)return '开发可办·实名并行';
 return busy?'阻塞·核对并行授权':'开发可办·待认领';
}
function describe(t,phase,proof){
 const rows=[];
 for(const item of t.items){
  const key=t.key+'/'+item.id,p=proof[key];
  if(p){
   required(['已测','待复验','未测','阻塞','不适用'].includes(p.state)&&['开发端','维护端','负责人'].includes(p.next)&&
    ['tested','untested','left','why','evidence'].every(k=>plain(p[k])),`交接字段不全 ${key}`);
  }
  // 本地提供的证据只能辅助复核，任何人写“已测”都不能代替正式验收。
  const ok=!!p&&['已测','不适用'].includes(p.state)&&!['无','-','待补','未测'].includes(p.evidence.trim())&&
   (p.state==='不适用'?p.why!=='无':!['无','未测','-'].includes(p.tested.trim()))&&p.left==='无'&&p.untested==='无';
  const text=p?`${p.state} 证据:${p.evidence} 实测:${p.tested} 未测:${p.untested} 剩余:${p.left} 原因:${p.why} 下一端:${p.next}`:
   '缺证据 实测:未核 未测:本条 剩余:补核 原因:未登记 下一端:开发端';
  rows.push({key,ok,text:`    ${key} ${item.kind} ${clean(item.line)}\n      ${text}`,todo:!ok&&p?.next==='开发端'&&p.state!=='阻塞'});
 }
 return {phase,rows};
}
export function audit(data,old,proof={},detail=''){
 const {now,user,stamp,items,loose}=data;
 const snapshot=items.map(t=>[t.key,signature(t)]),first=old?.first||snapshot;
 required(items.length>0&&stamp.length>0&&(!old||old.user===user),'缺单或身份变化');
 required(!detail||items.some(t=>t.key===detail),'未找到指定工单');
 const seen=new Map(snapshot),opening=new Map(first),receipts=new Map(stamp);
 if(old){
  required(now>=old.time,'时钟回退');
  for(const [id,hash] of old.stamp)required(receipts.get(id)===hash,`历史缺失或编辑 ${id}`);
  for(const [key] of [...old.seen,...old.first])required(seen.has(key),`缺单 ${key}`);
 }
 const changed=[],added=[],missing=[],lines=[],work=[],waiting=[],blocked=[],noted=new Set();
 const busy=items.some(t=>t.status==='working');
 for(const t of items){
  if(!opening.has(t.key))added.push(t.key);else if(opening.get(t.key)!==seen.get(t.key))changed.push(t.key);
  const {rows,phase}=describe(t,classify(t,busy),proof);
  for(const p of rows)noted.add(p.key);
  if(!closed(t)){
   (phase.startsWith('等维护')?waiting:phase.startsWith('阻塞')?blocked:work).push(t.key);
   if(rows.some(r=>r.todo)&&!work.includes(t.key))work.push(t.key);
  }
  const needs=rows.filter(r=>!r.ok).length;
  // 既往验收不追索历史凭据；本轮在手单即使已经转验收也保留本轮核对项。
  const accountable=old?old.active.includes(t.key)||!opening.has(t.key):!closed(t);
  if(t.status!=='cancelled'&&accountable&&(needs||!rows.length))missing.push(t.key);
  if(detail?t.key===detail:!closed(t)||changed.includes(t.key)||added.includes(t.key)){
   lines.push(`${t.key} ${phase} 正式:${t.status}@${t.last} 并行:${t.phase||'无'}${t.phase?'@'+t.prev:''} 阶段:${t.stage||'无'} 最近:${last(t)} 待核:${needs}/${rows.length}`);
   if(detail)lines.push(...rows.map(r=>r.text));
  }
 }
 for(const k of Object.keys(proof))required(noted.has(k),'凭据指向不存在的条目');
 const start=old?.started??now,expired=now-start>24*3600000;
 const since=old?.openingId??stamp.at(-1)[0],unlinked=loose.filter(id=>id>since);
 const summary={added,changed,work,waiting,blocked,missing,unlinked};
 const next={v:1,user,started:start,openingId:since,active:old?.active??items.filter(t=>!closed(t)).map(t=>t.key),first,seen:snapshot,stamp,time:now};
 return {next,lines,summary,expired,complete:!expired&&![work,waiting,blocked,missing,unlinked].some(a=>a.length)};
}
export function processRound({action,state,detail,proof,fetch,write=console.log}){
 required(['start','check','end'].includes(action)&&state,'请用 start / check / end 和独立清单路径');
 const lock=state+'.lock',fd=openSync(lock,'wx',0o600);
 try{
  required(action==='start'?!existsSync(state):existsSync(state),'本轮已存在或缺失，禁止重置/从空清单结束');
  const old=action==='start'?null:restore(state),data=fetch();
  const entries=proof?JSON.parse(readFileSync(proof,'utf8')):{};
  required(entries&&Object.getPrototypeOf(entries)===Object.prototype,'交接证据须为对象');
  const report=audit(data,old,entries,detail);
  save(state,report.next);
  const {added,changed,work,waiting,blocked,missing,unlinked}=report.summary;
  const print=(k,a)=>write(k+': '+(a.join('、')||'无'));
  write(`本轮 ${action} 全量 ${data.items.length} 单 / ${data.stamp.length} 条，开工 ${report.next.first.length} 单。`);
  for(const row of report.lines)write(row);
  print('后增',added);print('变化',changed);print('开发可办',work);print('等维护',waiting);print('阻塞',blocked);print('遗漏/缺证据',missing);print('待归类普通协调',unlinked);
  if(report.expired)write('开工清单超过 24 小时，只作交接；保留旧清单，另起一轮。');
  if(action==='end')write(report.complete?'本轮核对通过，仅限上述有效回执，不代表上线。':'部分完成：仍有未核项、可办项、阻塞或待复验，不能报全部完成。');
  return action==='end'&&!report.complete?2:0;
 }finally{closeSync(fd);unlinkSync(lock)}
}
