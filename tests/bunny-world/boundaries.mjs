import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
export const {area,camera,blank,nearby,inGarden,inside,square,harbours,reveal,obstacles,openFloor}=Function(src.replace('export default function','function')+';return {area,camera,blank,nearby,inGarden,inside,square,harbours,reveal,obstacles,openFloor}')();
export function boundaries(){
  const result=[];
  for(const mode of [2,3])for(const dir of [-1,1])for(const sign of [-1,1]){
    for(const [x,z,axis] of [[4.1*sign,2,'x'],[9.9*sign,2,'x'],[7*sign,3.7,'z']]){
      const a={...blank(),x,z,mode},b={...a};a[axis]-=.0005*dir;b[axis]+=.0005*dir;
      assert.notEqual(area(a),area(b));
      // 两次投影的是同一盏实景路灯的灯芯，不是固定屏幕坐标或镜头中心。
      const lamp=x===4.1*sign?[3*sign,0,1.8]:[sign===-1?-9.8:9.9,1.3,1.8];
      const positions=[a,b].map(s=>camera(s,1178,468).project(...lamp));
      for(const [u,v] of positions)assert.ok(u>0&&u<1178&&v>0&&v<468);
      const [[u,v],[i,j]]=positions,delta=Math.hypot(u-i,v-j);
      assert.ok(delta<1,`${mode}D ${axis} ${x},${z} 跨界 ${delta} px`);
      result.push({mode,axis,x,z,dir,deltaPx:+delta.toFixed(6)});
    }
  }
  return result;
}
