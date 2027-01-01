import {cpSync,readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
export const root=fileURLToPath(new URL('../../',import.meta.url));
const anchor=(a,key,file)=>{if(a.split(key).length!==2)throw Error(file+' 锚点不唯一 '+key);return a.indexOf(key)};
export function adapt(path,body){
 function between(start,end,value){
  const i=anchor(body,start,path),j=anchor(body,end,path);if(j<=i)throw Error(path+' 节点逆序');
  body=body.slice(0,i)+value+body.slice(j);
 }
 function exact(key,replacement){anchor(body,key,path);body=body.replace(key,()=>replacement)}
 if(path==='core/duel.js'||path==='games/ai/rules.js'){
  // 原引擎先减表，终场在 objectiveTick 之前返回。只在终场补回尚未走完的真实时长。
  const tag='if(!s.t){const [a,b]=s.p;';exact(tag,'if(!s.t){if(s.rule===1)zoneRules.tick(45-s.field.clock,s.field);const [a,b]=s.p;');
 }else if(path==='modes/objectives.js'){
  between('  const z=station(r.idx),next=', ' }else if(s.rule===2){\n  if(r.holder===1){','  zoneDrive(1,lvl,c);return;\n');
 }else if(path==='characters/equipment.js'){
  between('  const {x,y}=station(r.idx),owner=', ' }else if(s.rule===2){\n  for(let i=0;i<2;i++){','  zoneDraw(r,t);\n');
  exact("if(s.rule===1)return r.owner===-2?'争夺中 · 不计分':s.t<=10?'占领分数 ×2':'独占每秒 +10';",'if(s.rule===1)return zoneStatus(r);');
 }else throw Error('不允许共享接线 '+path);
 return body;
}
export function assemble(probe=false){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-Rail-'));
 for(const name of ['src','tools','tests','examples','兔兔对战','VERSION','relay'])cpSync(join(root,name),join(dir,name),{recursive:true,filter:p=>!/[\\/](?:node_modules|evidence|\.env|test-saves)$/.test(p)});
 for(const path of ['core/duel.js','games/ai/rules.js','modes/objectives.js','characters/equipment.js']){
  const target=join(dir,'src',path);const body=readFileSync(target,'utf8').replaceAll('\r\n','\n');writeFileSync(target,adapt(path,body));
 }
 if(probe)for(const path of ['ui/duel.js','games/ai/view.js']){
  const dest=join(dir,'src',path);writeFileSync(dest,readFileSync(dest,'utf8')+`\nwindow.qa={get s(){return s},get controls(){return controls},get me(){return me},get paired(){return paired},zoneSpot,zoneSegment,zoneETA,zoneDrive,zoneLock,startRound,mode,choose:applyKind,refresh:renderMenu,get socket(){return typeof socket!=='undefined'?socket:null}};\n`);
 }
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});return dir;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(assemble(process.argv.includes('--probe')));
