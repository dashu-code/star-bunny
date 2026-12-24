// 运行真实 resize、spawn、触控映射与碰撞函数；只隔离 DOM、绘制和声音。
import fs from 'node:fs';
import assert from 'node:assert/strict';
const code=fs.readFileSync('src/games/classic/rules.js','utf8');
const section=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)+a.length));
const test=Function('assert',`
 const window={devicePixelRatio:1},ctx={setTransform(x,_,__,y){assert.equal(x,y)}},reduced={matches:true};
 let rect;const canvas={getBoundingClientRect:()=>rect};
 ${section('const H = 720','let audioCtx').replace("const reduced = matchMedia('(prefers-reduced-motion: reduce)');",'')}
 const grade=1,challenge=[{},{hazard:1}],playTone=()=>{},showToast=()=>{};
 ${section('function resize()', 'new ResizeObserver')}
 ${section('function spawn(', 'function roundedRect')}
 ${section('function setPointer(', 'canvas.addEventListener')}
 ${section('function collectStar(', 'function drawToast(')}
 state='playing';spawnClock=100;
 for(const [width,height] of [[1167,624],[1642,936],[366,712],[753,268],[366,712]]){
   rect={width,height,left:17};resize();assert.ok(Math.abs(W/H-width/height)<.00001);
   for(const sign of [-1,1]){
     keys.clear();pointerX=null;keys.add(sign>0?'d':'a');player.x=sign>0?margin:W-margin;
     for(let i=0;i<150;i++)update(1/120);
     const edge=sign>0?W-margin*sprite:margin*sprite;
     assert.ok(Math.abs(player.x-edge)<.001);
     keys.clear();player.x=W/2;setPointer({clientX:17+(sign>0?width:0)});
     for(let i=0;i<60;i++)update(1/120);
     assert.ok(Math.abs(player.x-edge)<.001);
     spawn('star');Object.assign(items.at(-1),{x:sign>0?W-34:34,y:player.y-1});
     const n=score;update(1/120);assert.ok(score>n);assert.equal(items.length,0);
   }
   for(let i=0;i<800;i++)spawn('star');
   assert.ok(items.some(a=>a.x<W*.2)&&items.some(a=>a.x>W*.8));
   assert.ok(items.every(a=>a.x>=34&&a.x<=W-34));items=[];
   spawn('comet');const frac=items[0].x/W;resize();assert.ok(Math.abs(frac-items[0].x/W)<.0001);items=[];
 }
`);
test(assert);console.log('OK 横竖屏循环、等比、双向键盘与触控、边缘实际接星和 4000 个掉落位置');
