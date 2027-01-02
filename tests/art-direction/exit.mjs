// 结算定位夹具：只用于点击区域回归，不算实战成绩。
import{assemble}from'./assemble.mjs';import{browser,file,assert,wait}from'./edge.mjs';
const dir=assemble({probe:true});
for(const [w,h]of [[1366,768],[844,390],[667,375],[568,320],[390,844]]){
 const b=await browser(w,h,w<1000);
 try{
  await b.goto(file(dir,0,'#duel/6'));await b.until('!!window.qa');await b.click('#go');await b.until('qa.s.mode==="count"');
  await b.run(`(()=>{const s=qa.s;s.winner=0;s.wins=[1,0];s.t=0;s.mode='result';qa.refresh()})()`);await wait(380);
  await b.shot(`exit-${w}`);const pt=await b.point('#hubBack',.5,.5,false);console.log(w,pt);
  assert.equal(await b.run("document.querySelectorAll('#hubBack').length"),1);assert.ok(pt.x>0&&pt.x<w&&pt.y>0&&pt.y<h);
  await b.click('#go');await b.until(`qa.s.mode==='count'&&document.querySelector('footer #hubBack[hidden]')!==null`);
 }finally{await b.close()}
}
