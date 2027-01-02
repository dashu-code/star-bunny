// 逐进程运行只读流程。记录仅含脱敏示例的标准输出和真实相对时间，不含目录、环境变量、网络或身份。
import {spawn} from 'node:child_process';import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {fileURLToPath} from 'node:url';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';import assert from 'node:assert/strict';
const fixture=fileURLToPath(new URL('fixture.mjs',import.meta.url)),tape=new URL('demo.json',import.meta.url),start=performance.now();
const arg=process.argv[2];
if(arg==='replay'){
 for(const [t,line] of JSON.parse(readFileSync(tape,'utf8'))){await wait(Math.max(0,t-(performance.now()-start)));console.log(line)}
}else{
 const root=process.env.BUNNY_TEAM_REPO;assert.ok(root,'需设置 BUNNY_TEAM_REPO');
 const state=join(mkdtempSync(join(tmpdir(),'demo-round-')),'ledger'),log=[];
 const record=line=>{assert.doesNotMatch(line,/[a-z]:[\\/]|https?:|\d{7,}|\x1b/i);log.push([Math.round(performance.now()-start),line]);console.log(line)};
 for(const [step,label] of ['开工','进程重启 · 新单与退修','断网退出','恢复 · 重交后退出'].entries()){
  record('【隔离夹具】'+label);
  const child=spawn(process.execPath,[fixture,root,state,String(step)],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let raw='';for(const pipe of [child.stdout,child.stderr]){pipe.setEncoding('utf8');pipe.on('data',s=>raw+=s)}
  const exit=await new Promise((ok,no)=>{child.on('error',no);child.on('close',ok)});
  assert.equal(exit,[0,0,3,2][step],raw);for(const line of raw.trim().split(/\r?\n/))record(line);
  record('进程退出码 '+exit);
 }
 if(arg==='record')writeFileSync(tape,JSON.stringify(log,null,1)+'\n');
}
