// 正式协议不另写一份。只把两个已审核的 Git 对象装入临时目录，永不调用 run/send。
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
export const repo='repos/dashu-code/star-bunny',issue=repo+'/issues/7';
const pinned='574c3cf62f46b9cee74eaaf671450fdfa57dcc8b';
const modules=[['team.mjs','bf0a12b582d545d0d52c4a26dfbd03192e187f93'],['team-state.mjs','25e1662ab083b3b4dc9edcf29a89ddfbdd5e8b1c']];
const opts={windowsHide:true,stdio:'pipe',encoding:'utf8',timeout:50000,maxBuffer:48*1024*1024};
export async function withReplay(source,work){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-round-')),created=[];
 try{
  for(const [name,id] of modules){
   const git=(...args)=>execFileSync('git',['-C',source,...args],opts);
   const ref=pinned+':tools/'+name;
   if(git('rev-parse','--verify',ref).trim()!==id)throw Error('工具基线不匹配');
   const bytes=git('cat-file','blob',id);
   if(execFileSync('git',['hash-object','--stdin'],{...opts,input:bytes}).trim()!==id)throw Error('工具内容不符');
   const target=join(dir,name);writeFileSync(target,bytes,{flag:'wx',mode:0o600});created.push(target);
  }
  const {load}=await import(pathToFileURL(created[0]).href);return await work(load);
 }finally{for(const file of created)unlinkSync(file);rmdirSync(dir)}
}
export function github(path,{pages=false,...other}={}){
 const timeline=path===issue+'/comments?per_page=100';
 if(Object.keys(other).length||pages!==timeline||!(path==='user'||path===issue||timeline||
    path.startsWith(repo+'/git/ref/heads/')&&/^(main|codex\/[a-z0-9][a-z0-9.-]*)$/.test(path.slice((repo+'/git/ref/heads/').length))))throw Error('非只读范围');
 for(let attempt=0;attempt<2;attempt++)try{
  const raw=execFileSync('gh',['api','--hostname','github.com','--method','GET',path,...(pages?['--paginate','--slurp']:[])],opts);
  const data=JSON.parse(raw);return pages?data.flat():data;
 }catch{if(attempt)throw Error('GitHub 读取未核实 '+path.split('?')[0])}
}
