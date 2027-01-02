// 只从指定提交的 Git 对象读取公版依赖。无 fetch、无 worktree 切换、不读相邻工作树。
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export const rev={base:'8a41e5f81ec6873c187a5b5bd9d1fda873236244',prev:'3a020c89d6af4995cf7c207234521a4a237060ee',pilot:'afe78d79b4e9a7b5a0adda7863a31c59b7e1a045',
 world:'3a1e15f37c03eee55970476d7f116bd2916a4033',leagueWorld:'e80e3809ea1e169c81161f09b35ad7b180ece19c',party:'59f14b0882d801428d27be5a89c0331b0bc71218',arcade:'99f037982bdf37cc66c06ffb54919bca4129225f',
 zone:'6ae193b898cdc7e9e933402d4d580b8c8ed003d5',cg:'522394267b51a44ba15eee2d82deb198ff351ac8',touch:'0bf9742b5fc9d8099dfca42467f3be83b94cabf8'};
function git(args,input){
 try{return execFileSync('git',['--no-replace-objects',...args],{cwd:root,windowsHide:true,stdio:['pipe','pipe','pipe'],maxBuffer:64*1024*1024,input,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}})}
 catch(e){throw Error('缺少指定公版对象，请先获取文档所列提交。'+e.stderr?.toString().slice(0,180))}
}
export function extract(dir,version,...parts){
 const sha=rev[version];if(!sha)throw Error('未知版本 '+version);
 const table=git(['ls-tree','-r','-z',sha,'--',...parts]).toString().split('\0').filter(Boolean).map(line=>{
  const m=line.match(/^100(?:644|755) blob ([a-f0-9]{40})\t(.+)$/);if(!m||m[2].split('/').some(v=>!v||v==='..'||/[\\:]/.test(v)))throw Error('意外依赖路径');
  return {id:m[1],path:m[2]};
 }).filter(v=>!/(^|\/)(node_modules|evidence|test-saves|\.env[^/]*)(\/|$)/.test(v.path));
 for(const p of parts)if(!table.some(v=>v.path===p||v.path.startsWith(p+'/')))throw Error(`${sha} 缺少 ${p}`);
 const raw=git(['cat-file','--batch'],table.map(v=>v.id+'\n').join(''));let off=0;
 for(const {id,path} of table){
  const end=raw.indexOf(10,off),head=raw.toString('utf8',off,end),size=Number(head.split(' ')[2]);
  if(head!==`${id} blob ${size}`||!Number.isSafeInteger(size)||size<0||raw[end+size+1]!==10)throw Error('读取对象失败 '+path);
  const p=join(dir,path);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,raw.subarray(end+1,end+size+1));off=end+size+2;
 }
 if(off!==raw.length)throw Error('依赖读取长度异常');
}
export const load=(dir,file)=>import(pathToFileURL(join(dir,file)).href);
export async function instruments(){
 const dir=mkdtempSync(join(tmpdir(),'Port-Tools-'));
 extract(dir,'pilot','src/ui/art-direction/illustrations.mjs',...['assemble','edge','film'].map(k=>'tests/art-direction/'+k+'.mjs'));
 const {illustrate}=await load(dir,'src/ui/art-direction/illustrations.mjs');
 const {film}=await load(dir,'tests/art-direction/film.mjs');
 return {illustrate,film,...await load(dir,'tests/art-direction/edge.mjs')};
}
