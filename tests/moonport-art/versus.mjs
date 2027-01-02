// 每个接点只作用在 assemble 的临时副本；没有裁剪比赛逻辑或增加网络字段。
import {readFileSync,writeFileSync} from 'node:fs';
export function versus({src,read,edit,style}){
 const path='ui/moonport-art/',duel='ui/duel.js',ai='games/ai/view.js';
 const covers={0:'stars',2:'core',4:'shuffle',5:'ink',7:'crown',8:'arena'};
 const data={},routes={};
 for(const [i,name] of Object.entries(covers)){
  data[name]='data:image/webp;base64,'+readFileSync(src(path+'plates/'+name+'.webp')).toString('base64');
  routes['#duel/'+i]=name;
 }
 const insert=(file,key,payload)=>edit(file,key,key+JSON.stringify(payload).slice(1,-1)+',');
 insert('ui/art-direction/plates.js','const postArt={',data);
 insert('ui/art-direction/port.js','const postCovers={',routes);
 edit('entry/shared.list','// @part ui/garage','// @part ui/moonport-art/courts\n// @part ui/garage');
 // 球赛样板把原返回链接暂时提到赛后页眉；非球赛同样会隐藏整个页脚。
 // 只在赛后麦克风展开时复用此接线，保留 friendRoom 托管和对局内禁返。
 edit('ui/art-direction/football.js',"const result=s.rule===6&&s.mode==='result'&&openMic;","const result=s.mode==='result'&&openMic;");
 style(path+'routes.css');
 const css='ui/styles/duel.css';writeFileSync(src(css),read(css)+'\n'+read(path+'departure.css'));
 for(const [file,background] of [[duel,'backdrop(1);'],[ai,'g.drawImage(floor,0,0);']]){
  const ring='if(isRing())return drawRing(dt);';
  edit(file,ring+background,ring+'if(!lunarCourt.ground(g,s.ot?0:s.rule,s.field))'+background);
  const player='if(postPlayer(p,i,t))return;';edit(file,player+'fluxTrail(p,i,t);',player+'lunarCourt.motion(g,p,t,i);fluxTrail(p,i,t);');
 }
 edit(duel,'function lobby(t){\n backdrop(0);',"function lobby(t){\n lunarCourt.ground(g,'lobby');");
 const slice=(file,a,b,body)=>{
  const text=read(file),start=text.indexOf(a),end=text.indexOf(b,start+1);
  if(start<0||end<=start||start!==text.lastIndexOf(a)||end!==text.lastIndexOf(b))throw Error(file+' 绘制边界已变');
  edit(file,text.slice(start,end),body);
 };
 slice(duel,'   g.scale(size,size);glow(0,15,226','   rabbit(i,0,-4+',`   g.scale(size,size);oval(0,101,82,10,'#091c28bc');\n`);
 slice(duel,'   star(-156*f','\n  });\n }\n glint(600,265','');
 edit(duel," glint(600,265,11+4*Math.cos(t*3),'#fff9bd');",'');
 // 只去掉连接所有门的浅色虚线；玩家指引、下一门和判定都沿用原件。
 edit('characters/equipment.js',"for(let j=0;j<6;j++)lineTo(r.gates[j],r.gates[(j+1)%6],'#b2caff30',true);",'');
 const tiles='r.tiles.forEach((owner,j)=>{';edit('modes/side-games.js',tiles,'lunarCourt.tiles(g,r);'+tiles);
 // 底图自带画布，不再重复分配。保留旧场地按真实 ledges 坐标绘制的平台。
 slice('games/arena/view.js','function buildDock(index){','  for(const [l,h,y] of docks[index].ledges){const base=y+57;',`function buildDock(index){
 const canvas=lunarCourt.dock(index),target=g;g=canvas.getContext('2d');
 try{
`);
 edit('characters/equipment.js',"plate(z.x,z.y+99,i===me?'我方基地':'对方基地',c);",'lunarCourt.charge(i,z);');
 // 只移动反馈字，所有权、伤害、寿命均由原事件处理。
 edit('characters/equipment.js',"rr(x-w/2,y-13,w,26,6,'#0b1226ee'","lunarCourt.mark(x,y,w,26);rr(x-w/2,y-13,w,26,6,'#0b1226ee'");
 edit(duel,'rr(xx-w/2,yy-10,w,20,9,','lunarCourt.mark(xx,yy,w,20);lunarCourt.mark(x,y,54,78);rr(xx-w/2,yy-10,w,20,9,');
 edit(ai,'rr(x-21,yy-11,42,22,4,c);','lunarCourt.mark(x,yy,42,22);lunarCourt.mark(x,y,68,53);rr(x-21,yy-11,42,22,4,c);');
 for(const file of [duel,ai])edit(file,'text(p.txt,','lunarCourt.message(p.txt,');
 const arena='games/arena/view.js';
 edit(arena,'for(const i of [1-me,me])ringFighter(s.p[i],i,t);','lunarCourt.resetLabels();for(const i of [1-me,me])ringFighter(s.p[i],i,t);');
 edit(arena,'rr(x-w/2,y-11,w,22,5,','lunarCourt.mark(x,y,w,24);lunarCourt.mark(p.x,p.y-33,112,138);rr(x-w/2,y-11,w,22,5,');
 edit(arena,"g.shadowColor='#0e0a1e';g.shadowBlur=6;text(p.txt,clamp(p.x,78,1122),Math.max(137,p.y-83),23,p.color)",'lunarCourt.result(p)');
 edit(duel,'mini=false,skin=look(i)){','mini=false,skin=look(i),actor=null){\n const step=lunarCourt.gait(t,actor);');
 edit(duel,'p.vx*.00052,-.32,.32),t,true);','p.vx*.00052,-.32,.32),t,true,look(i),p);');
 edit(duel,'local(-37,67,.74,1,','local(-37+step,67-Math.max(step,0),.74-step*.027,1,');
 edit(duel,'local(29,69,-.53,1,','local(29-step,69+Math.min(step,0),-.53+step*.027,1,');
 edit(duel,'j>0?27:47,j>0?1.11:.76','j>0?27-step:47+step,j>0?1.11-step*.009:.76+step*.015');
 edit(duel,"light='#f1ffff',ink='#241d59',fur=grad(-35,-63,6,33,'#ffffff','#fffafd',skin===1?'#ffcddd':'#c2d6fc')", "light='#ffedb9',ink='#11293a',fur=grad(-35,-63,6,33,'#fff4cd','#fffced',skin===1?'#f3c0ae':'#a0bec3')");
 edit(duel,"grad(0,-67,0,38,'#7473dd','#363074','#242654')","grad(0,-67,0,38,'#77969d','#294456','#102836')");
 edit(duel,'  headgear(skin,a,mid,ink);',`  local(-65,-6,0,1,()=>{disk(0,0,17,'#cf6939',ink,3);disk(-3,-2,10,'#ffd086');path('M-8 -4H3V3H-8ZM-8 -4L-3 0L3 -4',null,ink,1.6)});
  headgear(skin,a,mid,ink);`);
}
