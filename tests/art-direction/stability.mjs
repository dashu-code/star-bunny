// 每次进程使用自己的构建、截图目录和浏览器配置，失败仍留原日志和退出码。不自动重试。
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
const folder=process.argv[2]?resolve(process.argv[2]):mkdtempSync(join(tmpdir(),'Bunny-Checks-'));
const count=Number(process.argv[3]||3);if(!Number.isInteger(count)||count<1)throw Error('轮数');
const log=[];mkdirSync(folder,{recursive:true});console.log(folder);
for(let i=1;i<=count;i++)for(const item of ['skins','visual']){
 const dir=join(folder,item+'-'+i);mkdirSync(dir);
 const file=fileURLToPath(new URL(item+'.mjs',import.meta.url)),t=performance.now();
 const r=spawnSync(process.execPath,[file],{windowsHide:true,encoding:'utf8',timeout:360000,maxBuffer:1e7,env:{...process.env,VISUAL_OUT:dir,BUNNY_CLOSE_LOG:'1'}});
 const clean=x=>(x??'').replaceAll(dir,'<output>').replaceAll(process.cwd(),'<project>').replaceAll(tmpdir(),'<temp>').replaceAll(new URL('../../',import.meta.url).href,'<root>/');
 const line={round:i,item,code:r.status,signal:r.signal,ms:Math.round(performance.now()-t),stdout:clean(r.stdout),stderr:clean(r.stderr),error:clean(r.error?.message)};
 log.push(line);writeFileSync(join(folder,'runs.json'),JSON.stringify(log,null,1)+'\n');
 console.log(item,i,r.status,line.ms,line.stderr.slice(-450));if(r.status!==0||r.error)process.exitCode=1;
}
