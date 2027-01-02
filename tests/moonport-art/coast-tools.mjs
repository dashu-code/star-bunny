// #25 测试只在另一个临时副本里运行，不写入项目或已有装配目录。没有从工作盘读取用户数据。
import {extract,load} from './source.mjs';
import {mkdirSync,mkdtempSync,cpSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const file='src/games/bunny-world/game.mjs',tests='tests/bunny-world/';
export async function inputTools(path){
 const dir=mkdtempSync(join(tmpdir(),'Moon-Sea-'));
 extract(dir,'world',file,tests+'inputs.mjs',tests+'boundaries.mjs');
 cpSync(join(path,file),join(dir,file));return load(dir,tests+'inputs.mjs');
}
function density(text){
 const {blank,mesh}=Function(text.replace('export default function','function')+';return {blank,mesh}')();
 const s=blank();return Object.fromEntries(['land','nook-1','nook0','nook1','actor'].map(k=>{
  const data=mesh(s,k==='actor',k);assert(data.every(Number.isFinite));assert.equal(data.length%18,0);return [k,data.length/18];
 }));
}
// 取实际三种主要视窗和两档短屏落座后的镜头。度量交互目标，而非只看角色是否在画面里。
function composed(text){
 const {blank,harbours,lights,lensAt,camera}=Function(text.replace('export default function','function')+';return {blank,harbours,lights,lensAt,camera}')();
 const data=[];
 for(const [w,h]of [[808,258],[372,439],[1178,468],[543,188],[638,243]])for(const mode of [2,3]){
  function at(n){const [x,z]=harbours[n],s={...blank(),x,z,mode};return camera(s,w,h,lensAt(s))}
  const office=at(1),house=at(2),side=mode===3;
  const top=office.project(0,side?-3.86:-3.79,side?2.397:2.24)[1];
  const bottom=h-Math.max(...lights.map(([x,z])=>office.project(x,z+(side?.266:0),side?.112:-.142)[1]));
  const bouquet=house.project(6.64,-4.03,side?2.63:2.193)[1];
  const edge=h-house.project(5.81,-1.13,.15)[1];
  data.push({w,h,mode,edgeMargin:Math.floor(edge),officeTop:Math.floor(top),lightsMargin:Math.floor(bottom),bouquetTop:Math.floor(bouquet)});
 }
 return data;
}
function run(){
 const [,,path,which='unit',tag='new',times=which==='lens'?'844':'1']=process.argv,dir=mkdtempSync(join(tmpdir(),'Moon-Validate-'));
 assert(path&&/^[\w-]+$/.test(tag)&&['unit','passages','software','life','garden-fit','shell-fit','lens'].includes(which));
 const target=join(dir,file),game='星际兔兔快递.html',html=join('dist','play','兔兔对战',game);
 const out=resolve(process.env.VISUAL_OUT||dir);mkdirSync(out,{recursive:true});const dest=join(out,which+'-'+tag+'.json');
 const modules=['coast','festival','lens','shores','state','walk-graph','approach'].map(k=>tests+k+'.test.mjs');
 extract(dir,'world',file,tests+'inputs.mjs',tests+'boundaries.mjs',tests+'browser.mjs',tests+'shell-fit.mjs',tests+'lens.mjs',tests+'film.mjs',tests+'garden-fit.mjs',tests+'life.mjs',tests+'passages.mjs',...modules);
 const baseline=readFileSync(target,'utf8');
 const test=(...args)=>execFileSync(process.execPath,args,{cwd:dir,windowsHide:true,stdio:'inherit',timeout:720000});
 if(which==='unit'){
  cpSync(join(path,'src'),join(dir,'src'),{recursive:true});cpSync(join(path,'tools'),join(dir,'tools'),{recursive:true});
  // 该文件只供原单的独立画布单测读取，不是本版首页接点。
  extract(dir,'world','src/ui/bunny-world-poster.js');
  const summary={page:statSync(join(path,html)).size,before:density(baseline),after:density(readFileSync(target,'utf8'))};
  summary.crops=[baseline,readFileSync(target,'utf8')].map(composed);
  for(const r of summary.crops[1])assert(Math.min(r.officeTop,r.lightsMargin,r.bouquetTop,r.edgeMargin)>0,JSON.stringify(r));
  assert(summary.after['nook-1']<23000);console.log(summary);test('--test','--test-concurrency=1',...modules);
  writeFileSync(dest,JSON.stringify(summary,null,1)+'\n');
 }else{
  cpSync(join(path,file),target);cpSync(join(path,html),join(dir,html));
  if(['life','garden-fit','shell-fit','lens'].includes(which))test(tests+which+'.mjs','--native','--width='+times);
  else test(tests+'passages.mjs','current',dest,times,'',...(which==='passages'?['--native']:[]));
 }
 console.log('核对目录',dir);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))run();
