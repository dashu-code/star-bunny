function gardenBlossom(x,y,kind,scale,honey=false){
 const petal=['#ff8caf','#7edcff','#ffd475'][kind];
 local(x,y,0,scale,()=>{
  oval(0,20,24,7,'#071c2696');path('M0 20Q-18 20 -22 7Q-5 5 0 20Q7 4 24 6Q19 21 0 20','#66e58c','#124957',2);
  const petals=[5,4,9][kind];for(let k=0;k<petals;k++)local(0,-5,k*TAU/petals,1,()=>{
   if(kind===1)path('M0 1Q-22 -10 0 -30Q22 -10 0 1',petal,'#28639b',2);
   else oval(0,-15,kind?6.6:11,13,petal,kind?'#b87045':'#b84877',2);
  });disk(0,-5,10,honey?'#fff99b':'#713c53','#ffedb0',2);if(honey)glint(21,-24,11,'#fff49d');
 });
}
const gardenTile=(x,y)=>[118+x*86,129+y*78];
function greenhouseDraw(r,t,self){
 const bg='#0a2534',paper='#eaf8db',color=['#ff99b8','#79dcff','#ffe084'];
 rr(0,0,W,H,0,grad(0,0,W,H,'#16374b','#236469','#0e3740'));
 for(let i=0;i<14;i++){const x=99*i;line(x,80,x-60,575,'#afffd922',5);oval(x+25,574,135,80,i%2?'#376d64':'#388774')}
 for(let i=0;i<80;i++)disk((157*i)%1200,(79*i+Math.sin(t*2+i)*8)%660,1+i%3,'#f9ffa939');
 rr(0,0,W,66,0,bg);text('云上温室',54,34,30,paper,'left');text('季节 '+Math.min(4,r.season+1)+'/4',340,34,24,mint);
 text('本季还可行动 '+r.left+' 次',600,34,23,paper);text('水量 '+r.water,884,34,25,cyan);text(Math.ceil(r.time)+' s',1148,34,30,paper,'right');
 rr(54,78,558,502,26,'#a57149','#f4c984',5);rr(66,88,534,482,19,'#583b40','#86513f',4);
 const a=r.crew[r.turn],quote=gardenHouse.quote(r,a),land=gardenHouse.land(a),seat=s.p[r.turn],c=inks[seat.i];
 for(let j=0;j<36;j++){
  const [x,y]=gardenTile(j%6,j/6|0),v=r.beds[j];rr(x-40,y-35,80,72,14,v?'#648551':'#82594a','#a57752',2);
  for(let k=0;k<4;k++)oval(x-29+13*k,y-26+((k*17+j*49)%45),3,2,'#442f3f70');
  if(v){gardenBlossom(x,y+4,v.crop,1,v.honey);disk(x+28,y+23,6,inks[s.p[v.owner].i],bg,2)}
 }
 for(const [col,row] of land){
  if(col<0||row<0||col>5||row>5)continue;const [x,y]=gardenTile(col,row),target=quote.ok?c:pink;
  rr(x-39,y-34,78,70,14,target+'44',target,4);if(!r.beds[row*6+col]){g.save();g.globalAlpha=.68+.14*Math.sin(t*6);gardenBlossom(x,y+4,a.crop,.83);g.restore()}
  else pathAt(x,y);
 }
 function pathAt(x,y){local(x,y,0,1,()=>path('M-15 -15L15 15M15 -15L-15 15',null,pink,7))}
 rr(642,78,508,502,25,'#092739eb','#7bc4a2',2);text('花市订单',680,118,27,paper,'left');text('★ '+r.stars+' / '+r.target,1114,118,28,amber,'right');
 for(const [j,o] of r.orders.entries()){
  const y=183+j*75,ready=!o.done&&gardenHouse.ready(r,o).length>0;
  rr(666,y-33,461,65,15,o.done?'#132f3e':ready?'#175952':'#234055',ready?mint:'#344e58',2);
  const kinds=j===2?[0,1,2]:j===1?[o.id]:[o.id,o.id,o.id];
  for(const [i,k] of kinds.entries())gardenBlossom(699+i*33,y+4,k,.54,j===1);
  if(j===1)text('+ 异色',766,y,18,paper);
  text(['同色三朵','邻格授粉','集齐三色'][j],820,y,22,paper,'left');
  text(o.done?'已交':ready?'可收获':j===2?'2 星':'1 星',1098,y,21,o.done?'#99babc':ready?mint:amber,'right');
 }
 text('本季 · '+gardenHouse.weather[r.sky],680,406,23,mint,'left');text('下季 · '+(r.season===3?'终盘':gardenHouse.weather[r.forecast]),1112,406,21,'#b6d5e0','right');
 text(['暖雨浇灌，每块少花 1 水','旱风加剧，每块多花 1 水','蜜蜂来访，全部花朵授粉'][r.sky],680,443,20,'#bcd9ca','left');
 rr(665,471,462,87,18,'#153648');rabbit(seat.i,717,520,.4,1,0,t,true,seat.skin);
 text((seat.i+1)+'P'+(r.turn===self?' · 你行动':a.bot?' · AI':' · 行动中'),771,498,23,c,'left');
 text(gardenHouse.flowers[a.crop]+'　耗水 '+quote.price,771,535,21,color[a.crop],'left');
 text(Math.ceil([23,18,13][r.d]-r.clock)+'s',1094,514,25,amber,'right');
 meter(659,566,472,6,1-r.clock/[23,18,13][r.d],c);rr(0,591,W,69,0,bg);
 for(const [j,p] of r.crew.entries()){
  const x=74+j*185;text((s.p[j].i+1)+'P',x,626,22,inks[s.p[j].i]);
  for(const [a,b] of gardenHouse.land({...p,x:0,y:0}))rr(x+29+a*16,606+b*14,14,12,3,color[p.crop]);
 }
 const ok=self===r.turn&&quote.ok,order=r.orders.some(o=>!o.done&&gardenHouse.ready(r,o).length);
 const occupied=!!r.beds[a.y*6+a.x];
 const tip=order?'收获交单 · 补 3 水':occupied?'收走此花 · 补 4 水':a.deny>0?'空格无花可收':r.irrigated?'冷凝回收 +'+r.irrigated+' · 请种植':'';
 text(self!==r.turn?'等队友，先看下块形状':tip||(quote.blocked?'重叠或越界，移一格':!ok?'缺水 · 选已有花再收获':'可种植 · 异色相邻会授粉'),1148,625,22,ok?mint:amber,'right');
}
const gardenRefit={name:'云上温室 · 四季花市',get rules(){return gardenHouse},draw:greenhouseDraw,
 brief:'每季四步，拼出相邻异色花。交订单或留到下季拿加成。',keys:'方向键 / 点地选格 · E 旋转 · Q 换种 · 空格种植 · R 收获',
 grades:['5 星 · 每手 23 秒','8 星 · 每手 18 秒','11 星 · 少补水，每手 13 秒'],
 help:['轮到你时移动、旋转自己的拼块，换种再落地。颜色相邻不同就授粉。右栏订单亮起可收获，优先三色再授粉、同色。','收获也花一步。订单优先，交付补 3 水；无单则清掉光标下的花补 4 水，空格不花步也不补水。季末自动交单。全圃空且下一手缺水时，只回收够种一块的冷凝水。','上季授粉花交单额外 1 星；旱风贵一水、暖雨省一水、蜜蜂自动授粉。四季之内达到目标。'],
 cell(x,y){const a=Math.round((x-118)/86),b=Math.round((y-129)/78);return a>=0&&a<6&&b>=0&&b<6?{x:a,y:b}:null},
 buttons:()=>['种植 ␣','旋转 E','换种 Q',true],ending:r=>(r.done===1?'花市订单完成':'本季闭市')+' · '+r.stars+' / '+r.target+' 星'
};
