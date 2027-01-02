// 小队页和目录共享同一套原件及可见标题，游戏编号和历史记录仍由原目录解释。
const crewCards=[
 ['engine','暮光方舟','舱内抢修','封漏、接电，给引擎装上两件零件。'],
 ['tram','轨道拉锯','2 对 2','站进车圈推车，抢金晶加力。'],
 ['relay','过载派对','传核生存','传走熔核躲爆炸，捡晶体加分。'],
 ['dispatch','星图漫游','错峰调度','共享航标，错开两船的到站时间。'],
 ['market','云上温室','四季花市','轮流种花授粉，拼出花市订单。'],
 ['concert','流光合奏','声部接力','踩准鼓点，长音按到尾环再松手。']
];
const crewPrints=/*原画*/{};
// 手册的难度、玩法说明取自对应场景的文字常量。触屏按实际控件名叙述。
function crewExplain(i,line){
 if(!globalThis.matchMedia?.('(pointer:coarse)').matches)return line;
 if(i===3)return line.replace('选择自己的航标按 ↓ 共享','选中自己的航标，点「标记」共享').replace('左右选岔口，空格切换；也可点选再点一次','点选岔口，再点一次切换');
 if(i===0)return line.replace('按空格或点操作','点对应操作').replace('E 在最近门旁开关','点开门或封门切换最近的舱门').replace('Q 优先','传件或灭火键优先');
 return line.replace('按空格、D、拍键或游戏画面任意位置','按打拍键或游戏画面任意位置');
}
function crewManual(row){
 const i=row.key;if(typeof i!=='number'||!crewCards[i])return row;
 const [,name,tag,brief]=crewCards[i],item={...row.item,name,tag,brief};
 const edition=/*手册*/{};
 const sheet=edition[i],glass=globalThis.matchMedia?.('(pointer:coarse)').matches;
 const touch=[
  [['按住船舱','移动'],['设备键','靠近设备后点操作'],['门键','开门或封门'],['传件 / 灭火','持件时优先传给队友']],
  [['按住场地','移动'],['冲刺','近身撞开对手'],['护盾','抵挡击退'],['角色技','点按专属按钮']],
  [['按住场地','移动'],['冲刺','接近对手或逃离'],['护盾','阻挡传核'],['角色技','点按专属按钮']],
  [['点航标','选中，再点切换'],['标记','向队友共享'],['预演 / 撤销','试飞或撤回'],['执行','全员确认出发']],
  [['点花圃','选择落点'],['旋转 / 换种','调整拼块'],['种植','放下拼块'],['收获','交单或回收花朵']],
  [['点画面 / 打拍','跟随自己的拍面'],['长按','按到尾环松手']]
 ];
 const goal=sheet?crewExplain(i,sheet.brief):row.goal,tip=sheet?crewExplain(i,sheet.help[0]):row.tip;
 const controls=glass?touch[i]:sheet?[['键鼠',sheet.keys]]:row.controls;
 const more=sheet?sheet.help.slice(1).map((text,j)=>['进阶操作 '+(j+1),crewExplain(i,text)]):[];
 for(const [title,body]of row.more){
  if(title==='表情与互动'&&glass)more.push([title,'点选表情即可发送，点屏蔽隐藏对方表情。']);
  else if(title==='暂停与操作'&&glass)more.push([title,'仅房主可长按暂停，轻点继续。长按全屏 0.6 秒后松开。']);
  else if(!sheet||['表情与互动','暂停与操作','好友房','局域网联机'].includes(title))more.push([title,body]);
 }
 const search=[name,tag,goal,tip,row.group,'难度',...controls.flat(),...more.flat()].join(' ').toLowerCase();
 return {...row,name,item,goal,tip,controls,more,search,grades:sheet?.grades};
}
