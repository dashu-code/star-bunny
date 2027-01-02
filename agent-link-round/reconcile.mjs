import {createHash} from 'node:crypto';
import {repo,issue} from './source.mjs';
export const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const check=(ok,why)=>{if(!ok)throw Error(why)};
const terminal=t=>['done','cancelled'].includes(t.status);
const patterns={
 event:/^<!-- bunny-parallel-v1 ([a-z0-9-]+) ([1-9]\d*) ([1-9]\d*) (progress|draft|ask|revise|answer) -->$/,
 note:/^<!-- bunny-parallel-note-v1 ([a-z0-9-]+) ([1-9]\d*) ([1-9]\d*) -->$/,
 stage:/^<!-- bunny-stage-review-v1 ([a-z0-9-]+) ([1-9]\d*) (advance|revise) -->$/,
 owner:/^<!-- parallel-owner-([1-9]\d*(?:-[1-9]\d*)*) -->$/,
 receipt:/^<!-- queue-parallel-([1-9]\d*)-dev -->$/
};
const tag=/^<!-- (?:bunny-parallel|bunny-stage-review|parallel-owner-|queue-parallel-)/;
const references=(body,id)=>new RegExp('(?:^|[^0-9])'+id+'(?![0-9])').test(body);
function baseline(t,body){
 const clean=body.replaceAll('`',''),hashes=clean.match(/\b[0-9a-f]{40}\b/g)||[];
 const refs=[...clean.matchAll(/(codex\/[a-z0-9.-]+|main)\s*@/g)];
 const branch=new RegExp('(?:^|[^a-z0-9./-])codex/'+t.key+'(?![a-z0-9./-])');
 return hashes.length>0&&hashes.every(v=>v===t.sha)&&refs.every(m=>m[1]===t.base)&&branch.test(clean);
}
// 仅分类原 replay 已验证的进展。引用、示例和代码都不是本次送审或授权。
function prose(text){
 return text.replace(/```[^]*?(?:```|(?![^]))|`[^`\n]*`|^\s*>.*$|“[^”]*”|「[^」]*」|『[^』]*』|"[^"\n]*"/gm,' ').replaceAll('**','').trim();
}
const inactive=/(?:暂不|不(?:是|用|要|必|再|算|需|请|申请|送审)|尚未|无需|未到|后再|计划|打算|准备|稍后|示例|例如|如果|未送审|暂未|尚不|以后|将会|先不|下次)/;
// 「复测」也可能是自测、环境检查或试探，不把它直接加进通用送审动词。
// 只兼容相邻的两个陈述：本稿明确交付/已核新头 → 指定本轮或具体批次复测。
function deliveredRetest(body){
 if(/(?:暂不|未|不算|不是|并非|尚未|还没|无需|以后再)(?:正式|阶段)?(?:送审|提审)|是否送审/.test(body))return false;
 const parts=body.split(/[，,。；;！\n]+/).map(s=>s.trim());
 for(let i=1;i<parts.length;i++){
  const delivery=parts[i-1],goal=parts[i];
  if(!/(?:已核新头(?:\s+[0-9a-f]{7,40})?|已交付(?:本轮|本批|本组|本阶段))$/i.test(delivery))continue;
  const context=(parts[i-2]||'')+'，'+delivery;
  if(inactive.test(context)||/拟|假设|演示|引用|上次|此前|否认|并非|并不/.test(context))continue;
  if(!/^请(?:维护端|负责人)?复测(?:本轮|本批|本组|本阶段|(?:前|第)[一二两三四五六七八九十\d]+(?:站|轮|组|关|星|批|章))/.test(goal))continue;
  if(!/工具|环境|连通|是否|后再|再决定|示例|暂不|以后|可用|脚本|[?？]/.test(goal))return true;
 }
 return false;
}
function request(text){
 const body=prose(text);
 if(/^阻塞\s*[:：]/.test(body))return 'blocked';
 for(const part of body.split(/[，,。；;！？\n]/).map(s=>s.trim())){
  // 否定/计划应看请求动词之前；不要因“请阶段复验：准备页”中的宾语而丢单。
  const ask=/(?:请(?:维护端|负责人)?(?:明确|答复|回复|裁定|解答)|等(?:待)?(?:维护端|负责人)(?:答复|回复|裁定)|待答复)/.exec(part);
  const prefix=/^(?:待复验|(?:阶段|分组|本批|本轮)(?:复验|送审|提审))\s*[:：]/.exec(part);
  const draft=/(?:请|申请|提请)(?:维护端|负责人)?(?:再|重新)?(?:阶段|分组|本批|本轮)?(?:复验|复审|验收|复核|审阅)|已送审|待阶段复验/.exec(part);
  const match=prefix||[ask,draft].filter(Boolean).sort((a,b)=>a.index-b.index)[0];
  if(!match||inactive.test(part.slice(0,match.index)))continue;
  const object=part.slice(match.index+match[0].length).replace(/^[\s:：]+/,'');
  if(/^(?:暂未|未|没有|不|尚未|还没)(?:实际)?(?:送审|提交|申请复验)/.test(object))continue;
  return match===ask?'ask':'draft';
 }
 return deliveredRetest(body)?'draft':'';
}
// 维护端 note 不改历史意见、正式状态和并行号。仅新要求使旧的“可交”暂不可沿用。
function supplement(text){
 return prose(text).split(/[，,。；;！？\n]/).some(s=>{
  const m=/补充要求|新增(?:必改|要求)|必改项|还需|仍需|必须|请(?:再|另|务必)?(?:补|增加|完善|改|修|重测)|(?:补|改)完再交/.exec(s);
  return m&&!inactive.test(s.slice(0,m.index))&&!/(?:无|没有|不再|免于|不必)\s*$/.test(s.slice(0,m.index));
 });
}
function disputed(text){
 const s=prose(text);
 return /(?:未|没有|拒绝|取消|不|撤回|暂缓)(?:正式|实际|并行)?接手/.test(s)||
  /并行接手[。；，：\s,:;]*(?:仅意向|尚未确认|未确认|待(?:维护端|负责人)?确认|等待(?:维护端|负责人)?确认|需(?:维护端|负责人)?确认)/.test(s);
}
// 整稿转正式交付；单组通过不打开正式领取窗口。兼容原版只有 advance 和简短确认的整稿。
function scope(text){
 if(/(?:不得|禁止|暂不|不能|暂缓)(?:转|进入)?正式(?:交付|领取|提交)/.test(text))return 'group';
 if(/(?:待|转|可|请)(?:按原单)?正式(?:交付|领取|提交)|等正式窗口/.test(text))return 'whole';
 return /分组|本组|首组|第.{1,4}组|首批|本批|下一(?:组|阶段|批)|(?:可以|允许|请|可)继续|继续(?:开发|下|扩)|不(?:是|代表)整单|非整单|未完待续/.test(text)?'group':'whole';
}
function pending(t,what,id){
 t.pending=what;t.pendingId=id;t.stage='';delete t.scope;delete t.reviewed;delete t.supplement;
}
function clauses(t,id,text,kind){
 const lines=text.replace(/<!--[^]*?-->/g,'').split(/\n+|(?<=[。；！？])(?=[^\s）”])/).map(s=>s.trim()).filter(x=>x&&!/^[-|: ]+$/.test(x));
 for(const [i,line] of lines.entries())t.items.push({id:`${id}.${i+1}`,kind,line});
}
// 在旧版正式 replay 之外建立旁账；备注和阶段意见不推进并行游标，也不伪造正式状态。
export function collect(load,api,now=Date.now()){
 const user=api('user').id,data=load(api),comments=new Map(),roles=new Map(),items=new Map(),origins=new Map();
 check(!data.rejected.length&&data.tasks.size,'正式回放拒绝或缺失');
 for(const c of data.comments){
  check(Number.isSafeInteger(c.id)&&c.id>0&&!comments.has(c.id),'重复或无效评论');comments.set(c.id,c);
 }
 const formal=new Map();
 for(const e of data.events){
  const uid=comments.get(e.id).user.id;
  check(!roles.has(e.actor)||roles.get(e.actor)===uid,'角色变化');roles.set(e.actor,uid);formal.set(e.id,e);
 }
 // 角色只来自旧解析器已验证的作者，不以本机用户名、正文或 @ 称谓作准。
 check(Number.isSafeInteger(user)&&roles.get('dev')===user&&roles.get('lead')!==user,'不是已验证的开发端');
 for(const t of data.tasks.values()){
  const origin=t.history[0].id,row={key:t.key,base:t.base,sha:t.sha,origin,status:t.status,last:t.last,prev:origin,phase:'',stage:'',links:[],items:[],grant:0};
  items.set(t.key,row);origins.set(origin,row);
  for(const e of t.history)if(e.actor==='lead'&&!['accept','cancel'].includes(e.action))clauses(row,e.id,e.text,e.action);
 }
 const judge=(t,c,role)=>{
  check(c?.user?.id===roles.get(role)&&c.created_at&&c.created_at===c.updated_at&&c.id>t.origin,`作者/时间错误 ${c?.id}`);
  check(!t.links.includes(c.id),`重复回执 ${c.id}`);t.links.push(c.id);
 };
 const approved=new Map(),records=[...comments.values()].sort((a,b)=>a.id-b.id);
 for(const c of records){
  const e=formal.get(c.id);
  if(e){
   const t=items.get(e.key);
   if(e.action==='progress'){
    const kind=request(e.text);
    if(kind||t.pending==='blocked')pending(t,kind||'progress',e.id);
   }else if(e.action!=='new')pending(t,e.action,e.id);
   continue;
  }
  const body=(c.body||'').replaceAll('\r\n','\n'),[line,...tail]=body.split('\n'),text=tail.join('\n').trim();
  if(!tag.test(line))continue;
  const invalid='并行链异常 '+c.id;check(text,invalid);
  let m=patterns.owner.exec(line);
  if(m){
   const group=m[1].split('-').map(k=>origins.get(+k));
   for(const t of group){
    check(t&&!t.grant&&text.includes(t.key)&&references(text,t.origin)&&/明确并行授权/.test(text),invalid);
    judge(t,c,'lead');t.grant=c.id;clauses(t,c.id,text,'grant');
   }
   approved.set(c.id,group);continue;
  }
  m=patterns.receipt.exec(line);
  if(m){
   const group=approved.get(+m[1]);check(group&&c.id>+m[1]&&references(text,m[1]),invalid);
   for(const t of group){
    // 旧合签兼容逐行或同段分号、句号分隔。每项须自带键、原单、接手、自己的基线与分支。
    const rows=tail.flatMap(s=>s.split(/[；;]/)).filter(s=>s.includes(t.key)&&references(s,t.origin)&&/(?:^|[^不未禁止])并行接手/.test(s));
    check(t.prev===t.origin&&rows.length===1&&!disputed(rows[0])&&baseline(t,rows[0]),invalid);
    judge(t,c,'dev');t.receipt=t.prev=c.id;t.phase='progress';
   }continue;
  }
  if(patterns.note.test(line)){
   let n=0;const lines=body.split('\n');while(patterns.note.test(lines[n]))n++;
   const detail=lines.slice(n).join('\n').trim();check(detail&&!tag.test(detail),invalid);
   for(const head of lines.slice(0,n)){
    const [,key,root,prev]=head.match(patterns.note),t=items.get(key);
    check(t?.origin===+root&&t.prev===+prev&&c.id>t.prev,invalid);
    judge(t,c,'lead');clauses(t,c.id,detail,'note');
    if(t.stage==='advance'&&supplement(detail))t.supplement=c.id;
   }continue;
  }
  m=patterns.stage.exec(line);
  if(m){
   const t=items.get(m[1]),r=+m[2],action=m[3];
   check(t&&r<c.id,invalid);
   const cursor=data.tasks.get(t.key).history.filter(o=>o.id<c.id).at(-1);
   const parallel=cursor?.action==='new'&&t.prev!==t.origin;
   check((parallel?t.prev===r:cursor?.id===r&&cursor.action==='progress')&&!t.reviewed,invalid);
   if(action==='advance')check(t.pending==='draft'&&t.pendingId===r,invalid);
   judge(t,c,'lead');t.stage=action;t.reviewed=r;t.pending=action;
   if(action==='advance')t.scope=scope(text);
   clauses(t,c.id,text,'stage');continue;
  }
  m=patterns.event.exec(line);check(m,invalid);
  const [,key,root,prev,action]=m,t=items.get(key),role=['revise','answer'].includes(action)?'lead':'dev';
  check(t?.origin===+root&&c.id>+prev,invalid);
  const formalRow=data.tasks.get(key).history.filter(e=>e.id<c.id).at(-1);
  check(formalRow?.action==='new',invalid);
  const signed=/^(?:已)?并行接手(?:[。；，：\s,:;]|$)/.test(text.replaceAll('**',''));
  check(!signed||(+prev===t.origin&&!disputed(text)),invalid);
  if(!t.grant){
   const original=data.tasks.get(key).history[0].text;
   check(/(?:仅.{0,12}|授权(?:此单|本单)?)实名并行/.test(original)&&!/禁止实名并行|未授权实名并行/.test(original)&&original.includes('bunny-parallel-v1 '+key+' ')&&action==='progress'&&+prev===t.origin&&
    (signed||/^阻塞[:：]/.test(text))&&baseline(t,text),invalid);
   t.grant=t.origin;
  }else if(+prev!==t.prev){
   // 旧链唯一无标签桥：本人原始开工 → 本人正文同时引用授权、开工、键 → 维护端精确引用。
   const old=comments.get(+prev),plain=old?.body||'';
   check(t.receipt&&t.prev===t.receipt&&role==='lead'&&old?.id>t.prev&&!formal.has(old.id)&&!tag.test(plain)&&
    references(plain,t.grant)&&references(plain,t.receipt)&&plain.includes(key),invalid);
   judge(t,old,'dev');t.prev=old.id;
  }
  check(+prev===t.prev,invalid);judge(t,c,role);
  if(role==='lead')clauses(t,c.id,text,action);
  if(action!=='progress')pending(t,action,c.id);
  if(action==='revise')t.stage='revise';
  t.prev=c.id;t.phase=action;t.blocked=/^阻塞[:：]/.test(text);
 }
 // 普通说明只进核对清单，不能授权、换游标或代替验收。展示未归类的新协调，绝不执行正文。
 const loose=[];
 for(const c of records){
  if(formal.has(c.id)||c.user?.id!==roles.get('lead')||tag.test(c.body))continue;
  let linked=false;
  for(const t of items.values())if(c.id>t.origin&&(!terminal(t)||c.id<t.last)&&(c.body.includes(t.key)||[...data.tasks.get(t.key).history.map(e=>e.id),...t.links].some(k=>k<c.id&&references(c.body,k)))){
   check(c.created_at===c.updated_at,'补充说明已编辑 '+c.id);clauses(t,c.id,c.body,'coord');linked=true;
  }
  if(!linked)loose.push(c.id);
 }
 const refs=new Map();
 for(const t of items.values())if(!terminal(t)){
  if(!refs.has(t.base))refs.set(t.base,api(repo+'/git/ref/heads/'+t.base)?.object?.sha);
  check(refs.get(t.base)===t.sha,'基线漂移 '+t.key);
 }
 const last=api(issue);check(last.state==='open'&&!last.locked&&last.comments===records.length&&api('user').id===user,'读取中身份或数量变化');
 for(const t of items.values())t.items.sort((a,b)=>parseInt(a.id,10)-parseInt(b.id,10));
 const stamp=records.map(c=>[c.id,digest([c.user?.id,c.created_at,c.updated_at,c.body])]);
 return {user,stamp,items:[...items.values()],loose,now};
}
