// 只替换入口的显示文字，沿用原目录目标、席位限制和点击函数。
function moonEntry(game){
 const crew={
  0:['暮光方舟','修好漏舱，分配电力，给引擎充能。'],
  3:['星图漫游','交换航签，错开各船的到站时间。'],
  4:['云上温室','轮流种植、轮作，凑齐花市订单。'],
  5:['流光合奏','分声部接拍，长音按住再松手。']
 };
 const info=game.engine==='party'&&crew[game.slot];
 if(info)return {...game,name:info[0],brief:info[1],tag:'小队协作'};
 if(game.engine==='duel'&&game.slot===6)return bunnyPads.circuit(game);
 return game;
}
