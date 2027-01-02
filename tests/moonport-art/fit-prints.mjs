// 原帧核查页。全屏截图不拉伸，不用渲染后的大画布冒充手机截图。
import {contact} from './sheet.mjs';
import {relative,resolve,join} from 'node:path';
await contact(async page=>{
 const ids=[0,1,2,3,4,5];
 // 可选：独立的旧版 crew 输出目录。旧版 568 档只存了三款的帧。
 if(process.argv[2]){
  const before=relative(resolve(process.env.VISUAL_OUT),resolve(process.argv[2]));
  for(const [w,h]of [[844,390],[390,844],[1366,768],[568,320]]){
   const modes=w===568?[1,3,4]:ids;
   await page('pair-'+w,modes.flatMap(i=>[before,''].map(dir=>join(dir,`crew-field${i}-${w}`))),w===390?4:2,w,h);
  }
 }
 for(const [w,h]of [[390,844],[568,320],[844,390]]){
  await page('rotate-'+w,ids.map(i=>`deck-${i}-${w}`),w===390?3:2,w,h);
  await page('crowd-'+w,ids.map(i=>`crowd-${w}-${i}`),2,1200,660);
 }
 await page('desk',ids.map(i=>`crew-field${i}-1366`),2,1366,768);
 await page('four-seats',[0,1,2,3].map(i=>'voices-'+i),2,844,390);
 await page('live',ids.map(i=>'filled-'+i),2,844,390);
});
