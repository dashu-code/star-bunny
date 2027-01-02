// 读取固定父提交的实际碰撞函数，不用扩大后的地图反推旧面积。需要非浅克隆，不读取外部脚本。
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file='src/games/bunny-world/game.mjs',previous='db7c71bdb10737bd481b768075c32ece816a016d';
const code=execFileSync('git',['show',previous+':'+file],{encoding:'utf8'});
const geometry=text=>Function(text.replace('export default function','function')+';return {blank,obstacles,openFloor,lamps,trees}')();
const start=geometry(code),current=geometry(readFileSync(file,'utf8'));
// 先按脚底碰撞过滤。另给出保守读数：扣除可穿过的装饰灯杆、旧栅栏及新花溪水纹和窄边。
function measure({blank,obstacles,openFloor,lamps,trees},unit,coast,mask,high=false){
 const s=blank(),boxes=obstacles(s,high),cols=24*unit,rows=24*unit,seen=new Uint8Array(cols*rows),stack=new Int32Array(cols*rows);
 const poles=lamps.concat(trees.map(([x,z])=>[x,z]));
 function painted(x,z){
   if(poles.some(([a,b])=>Math.abs(a-x)<.21&&Math.abs(b-z)<.21))return true;
   if(Math.abs(x)<10.51&&Math.abs(z-(5.98-.019*x*x))<.103&&(!coast||[-7,0,7].every(p=>Math.abs(x-p)>1.48)))return true;
   if(!coast||z<3.3)return false;
   if(z>=12.54&&Math.abs(x)>9.95&&Math.abs(Math.abs(z-15.12)-1.41)<.31)return true;
   if(z>=10.65&&z<=12.84&&(Math.abs(Math.abs(x+8.5)-.77)<.13||Math.abs(Math.abs(x-9.69)-.53)<.13))return true;
   if(x< -6.7&&x> -10.11&&z>8.68&&z<10.91&&Math.abs(x+8.5)>.56)return true;
   if(x< -4.32&&x> -5.03&&z>6.34&&z<10.75)return true;
   return [-7,0,7].some(a=>Math.abs(Math.abs(x-a)-1.08)<.13&&(Math.abs(z-3.45)<.14||Math.abs(z-6.88)<.14));
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=(i+.5)/unit-12,z=(j+.5)/unit-6;
   if(openFloor(x,z,boxes)&&(!mask||!painted(x,z)))seen[j*cols+i]=1;
 }
 let count=0;function visit(i){if(seen[i]===1){seen[i]=2;stack[count++]=i;}}
 visit(8*unit*cols+12*unit);
 for(let j=0;j<count;j++){const i=stack[j];visit(i-1);visit(i+1);visit(i-cols);visit(i+cols);}
 assert.ok(count>0);let isolated=0;for(const v of seen)if(v===1)isolated++;
 return {area:count/(unit*unit),isolated:isolated/(unit*unit)};
}
const results=[];
for(const unit of [20,40])for(const mask of [false,true])for(const high of [false,true]){
 const before=measure(start,unit,false,mask),after=measure(current,unit,true,mask,high),ratio=after.area/before.area;
 results.push({spacing:1/unit,mask,high,before,after,ratio:+ratio.toFixed(4)});
 assert.ok(ratio>=1.5,JSON.stringify(results.at(-1)));
}
console.log(JSON.stringify({previous,results},null,2));
