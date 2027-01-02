// 只在测试进程里向真实只读 load 提供内存夹具。使用公开工具自带的两角色映射，不把账号或原始数据写进夹具和录像。

import {withReplay,repo,issue} from '../../agent-link-round/source.mjs';
import {collect} from '../../agent-link-round/reconcile.mjs';
import {processRound} from '../../agent-link-round/round.mjs';
import {pathToFileURL} from 'node:url';
const date='2001-01-01T00:00:00Z',sha='a'.repeat(40),base='codex/demo';
export const line=(id,role,body)=>({id,role,body,created_at:date,updated_at:date});
export function event(id,key,action,prev,role='lead',words='验证输入。'){
 const meta={action,key,prev},opening=action==='new';if(opening)Object.assign(meta,{base,sha,paths:['sample/'+key]});
 return line(id,role,`<!-- bunny-event-v1 ${JSON.stringify(meta)} -->\n**${key} · ${action}**${opening?'\n\n基线：`'+base+'` @ `'+sha+'`　范围：`sample/'+key+'`':''}\n\n${words}`);
}
export const parallel=(id,key,root,prev,action,role='dev',text='已经自测，待复验。')=>line(id,role,`<!-- bunny-parallel-v1 ${key} ${root} ${prev} ${action} -->\n${text}`);
const task=(id,key)=>event(id,key,'new',0,'lead',`先验碰撞。补四席。\n仅本单授权实名并行，请用 <!-- bunny-parallel-v1 ${key} 本条编号 本条编号 progress -->。`);
const sign=(id,key)=>parallel(id+1,key,id,id,'progress','dev',`并行接手。\n${base}@${sha} 分支 codex/${key}`);
export function fixture(step=0){
 const list=[event(1,'orchard','new',0),event(2,'orchard','claim',1,'dev'),task(3,'ring'),sign(3,'ring'),task(5,'track'),sign(5,'track')];
 if(step>=1)list.push(task(7,'moon'),sign(7,'moon'),parallel(9,'ring',3,4,'draft'),parallel(10,'ring',3,9,'revise','lead','补回放与双端。重测。'),line(11,'lead','<!-- bunny-parallel-note-v1 ring 3 10 -->\n<!-- bunny-parallel-note-v1 track 5 6 -->\n增加两端长按。'));
 if(step>=2)list.push(parallel(12,'ring',3,10,'draft'),line(13,'lead','<!-- bunny-stage-review-v1 ring 12 advance -->\n只过阶段。'),event(14,'orchard','submit',2,'dev'));
 return list;
}
export async function isolated(source,work){
 return withReplay(source,(load,raw)=>{
  const id={lead:+raw.match(/(\d+), 'lead'/)[1],dev:+raw.match(/(\d+), 'dev'/)[1],stranger:77};
  const board=+raw.match(/issue.id !== (\d+)/)[1];
  const read=(list,opt={})=>{
   const api=(p,o={})=>{
    if(opt.offline)throw Error('模拟离线');
    if(o.body||o.method)throw Error('写入被拒');
    if(p==='user')return {id:id[opt.role||'dev']};
    if(p===issue)return {id:board,user:{id:id.lead},body:'<!-- star-bunny-team-v1 -->',state:'open',comments:list.length+(opt.offset||0)};
    if(p===issue+'/comments?per_page=100'&&o.pages)return list.map(({role,...c})=>({...c,user:{id:id[role]}}));
    if(p===repo+'/git/ref/heads/'+base)return {object:{sha:opt.sha||sha}};
    throw Error('意外请求');
   };
   const d=collect(load,api,opt.time||1000);d.user=33;return d;
  };
  return work(read);
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [source,state,step]=process.argv.slice(2);
 try{await isolated(source,read=>{
  if(step.startsWith('retest-')){
   const i=+step.slice(7),rows=[...fixture(),event(7,'orchard','progress',2,'dev','首稿已送审。')];
   if(i>=1)rows.push(line(8,'lead','<!-- bunny-stage-review-v1 orchard 7 revise -->\n补单人回归。'));
   if(i>=2)rows.push(event(9,'orchard','progress',7,'dev','接阶段退修，已核新头 abcdef1，请复测前两站。'));
   if(i>=3)rows.push(line(10,'lead','<!-- bunny-stage-review-v1 orchard 9 advance -->\n继续下一组。'));
   process.exitCode=processRound({state,action:['start','check','check','end'][i],fetch:()=>read(rows)});return;
  }
  if(step.startsWith('stage-')){
   const i=+step.slice(6),rows=[...fixture(),event(7,'orchard','progress',2,'dev','待复验：本轮已交两颗卫星。')];
   if(i>=1)rows.push(line(8,'lead','<!-- bunny-stage-review-v1 orchard 7 advance -->\n请继续下一组。'));
   if(i>=2)rows.push(event(9,'orchard','progress',7,'dev','已读，正在完成第二组。'));
   if(i>=3)rows.push(event(10,'orchard','progress',9,'dev','请阶段复验：准备页布局已改好。'));
   process.exitCode=processRound({state,action:['start','check','check','end'][i],fetch:()=>read(rows)});return;
  }
  if(step.startsWith('repeat-')){
   const i=+step.slice(7),rows=fixture(2);
   if(i>=1)rows.push(parallel(15,'ring',3,12,'draft'));
   if(i>=2)rows.push(parallel(16,'ring',3,15,'ask'),event(17,'orchard','revise',14),event(18,'orchard','progress',17,'dev','请阶段复验本组。'));
   if(i>=3)rows.push(line(19,'lead','<!-- bunny-stage-review-v1 orchard 18 revise -->\n补分组验收。'));
   process.exitCode=processRound({state,action:['start','check','check','end'][i],fetch:()=>read(rows)});return;
  }
  const action=['start','check','end','end'][step];
  process.exitCode=processRound({state,action,detail:step==='3'?'ring':'',fetch:()=>read(fixture(Math.min(+step,2)),{offline:step==='2'})});
 })}catch(e){console.error('阻塞：'+e.message+'；不放行。');process.exitCode=3}
}
