// 短程静态物件只进入相应分层；不创建新 WebGL 缓冲或逐帧更新几何。
function moonAvenue({cube,hull,round,panel,face}){
 const dark='#253e52',gold='#e8a354',clay='#bf653f',light='#ffdfa4';
 for(const x of [-7,0,7]){
  hull(x,.148,2,1.49,1.49,.007,dark,1,32);hull(x,.155,2,1.271,1.271,.005,light,1,32);
  for(let n=0;n<16;n++){
   const u=x+Math.cos(n*.392699)*1.39,v=2+Math.sin(n*.392699)*1.39;
   panel([u-.037,.159,v],[u,.159,v-.061],[u+.037,.159,v],[u,.159,v+.061],gold,1);
  }
  if(x===0){cube(x,.164,2,1.38,.006,.928,clay);cube(x,.171,2,1.271,.006,.812,'#fff0c5');face([-.61,.181,1.59],[.61,.181,1.59],[0,.181,2.177],clay,1)}
  if(x<0){for(let n=0;n<5;n++){const a=n*1.25664;hull(x+.414*Math.cos(a),.162,2+.414*Math.sin(a),.275,.275,.009,clay,1,8)}hull(x,.173,2,.27,.27,.007,gold,1,8)}
  if(x>0){cube(x,.164,2,.96,.007,.83,clay);cube(x,.171,2.15,.245,.004,.52,'#fff2c6');face([x-.71,.176,1.93],[x,.176,1.29],[x+.71,.176,1.93],clay,1)}
 }
 for(const [x,z,d]of [[-3.57,-1.83,1],[3.53,-1.89,-1]]){
  const side=u=>x+u*d;
  for(const offset of [-.42,.39])for(const k of [-1,1]){
   round(side(offset),.18,z+k*.267,.18,.18,.061,dark,8,4);round(side(offset),.18,z+k*.312,.088,.088,.036,gold,7,3);
  }
  cube(x,.392,z,1.21,.316,.548,dark);cube(x,.424,z+.27,1.134,.094,.044,'#80c1b6');
  cube(side(.55),.724,z,.091,.896,.099,clay);cube(side(.61),1.128,z,.301,.098,.134,dark);
  if(d===1){
   for(const [offset,y,r]of [[-.28,.55,.84],[.204,.55,.677],[-.26,.97,.58]]){
    cube(side(offset),y+.25*r,z,.59*r,.5*r,.503*r,clay);cube(side(offset),y+.431*r,z,.634*r,.143*r,.55*r,gold);cube(side(offset),y+.257*r,z,.105*r,.521*r,.572*r,light);
   }
  }else for(let j=0;j<4;j++){
   const a=side(j*.24-.45);hull(a,.539,z,.096,.116,.282,clay,1.27,7);round(a,.918,z,.13,.177,.17,'#338761',6,4);round(a,1.074,z,.097,.084,.088,j%2?gold:'#eb6f51',6,3);
  }
 }
}
function moonNook(site,{cube,hull,round}){
 const deep='#663b40',gold='#e9a45c',clay='#ba5d41',cream='#ffe4ac',teal='#48a698';
 // 大道圆徽最北端会在进门后露出半圆，近景用一条带镶钉的门槛收边。
 const mid=site*7,border=site===-1?2.587:site?2.76:2.94,lip=site===0?.44:.321;
 cube(mid,.122,lip,border*2,.13,.559,site===-1?'#8f6247':'#814e4f');
 for(let k=-4;k<=4;k++){
  const x=mid+k*border/4.5;
  cube(x,.196,lip,border/4.62,.024,.497,site===-1?(k%2?'#d79b61':'#f4be75'):site?(k%2?'#bb6359':'#cd7b5c'):(k%2?'#437081':'#517f8e'));
  if(k%2===0)hull(x,.211,lip,.037,.037,.016,'#ffdd89',1,6);
 }
 if(site===-1){
  for(let n=0;n<9;n++){
   const z=.794+n*.454;
   hull(-7,.097,z,.56,.241,.079,n%2?'#ba8655':'#d4995d',.94,8);
   for(const d of [-1,1]){const x=mid+d*(1.5+.44*Math.sin(n*1.7));hull(x,-.224,z,.315,.196,.066,'#75b689',1,7)}
  }
 }
 if(!site){
  for(const x of [-3.04,3.04])for(const z of [.284,-1.65]){
   hull(x,.134,z,.309,.309,.094,'#ef7144',1,12);hull(x,.23,z,.167,.167,.015,deep,1,9);
   for(const v of [-1,1])cube(x+.232*v,.199,z,.095,.086,.121,cream);
  }
 }else if(site===-1){
  for(const [x,z,d]of [[-10.08,-.91,1],[-3.89,-1.75,-1]]){
   for(const off of [-1,1])for(const b of [-1,1])cube(x+off*.31,.151,z+b*.213,.091,.899,.083,deep);
   for(let i=0;i<3;i++)cube(x,.395,z-.217+i*.217,.842,.126,.203,i%2?clay:gold);
   if(d>0){
    hull(x,.453,z,.24,.212,.472,teal,.82,10);hull(x,.921,z,.209,.205,.038,gold,1,10);hull(x,.962,z,.166,.156,.017,deep,1,9);
    for(let i=0;i<5;i++){cube(x+.18+.042*i,.577+i*.071,z,.127,.118,.105,teal);cube(x-.237-Math.sin(i*.778)*.109,.596+i*.074,z,.092,.097,.068,'#316870')}
    hull(x+.37,.902,z,.084,.089,.072,gold,1,7);
   }else for(const sign of [-1,1]){
    const v=x+sign*.177;hull(v,.452,z,.126,.134,.254,clay,1.176,8);hull(v,.696,z,.171,.176,.044,gold,1,8);
    for(const j of [-1,1])round(v+j*.069,.842,z,.073,.179,.103,j>0?'#83ce71':'#319078',6,3);
    round(v,1.016,z,.114,.104,.107,sign>0?gold:'#e8785b',6,4);
   }
  }
 }else{
  for(const d of [-1,1]){
   const x=7+d*3.42,z=-1.64;
   cube(x,.282,z,1.19,.392,.851,deep);cube(x,.51,z,1.23,.125,.877,gold);
   if(d<0){
    round(x,.603,z,.59,.119,.389,teal,10,4);round(x+.081,.799,z,.405,.209,.258,'#e7914c',10,5);
    round(x-.206,.916,z+.14,.252,.248,.211,'#ffb16a',12,7);
    for(const v of [-1,1]){
     hull(x-.206+v*.159,1.02,z+.114,.114,.13,.235,clay,.056,6);
     round(x-.206+v*.097,1.048,z+.316,.054,.017,.018,deep,6,3);
     round(x-.206+v*.05,.971,z+.344,.07,.052,.034,cream,7,4);
    }
    round(x-.206,.998,z+.376,.031,.023,.026,deep,6,3);
    for(const dx of [.029,.169,.309])round(x+dx,.966,z+.022,.035,.039,.156,'#bf6543',6,4);
    round(x+.231,.737,z+.227,.286,.082,.088,'#e88546',8,4);round(x+.015,.739,z+.231,.094,.085,.089,cream,6,3);
   }else{
    for(let n=0;n<3;n++){cube(x+.202+n*.036,.641+.126*n,z,.449,.118,.531,[clay,teal,'#c7904c'][n]);cube(x+.202+n*.036,.64+.126*n,z+.255,.391,.067,.046,cream)}
    hull(x-.266,.587,z,.213,.219,.031,clay,1,9);hull(x-.266,.622,z,.144,.145,.247,cream,1,9);hull(x-.266,.872,z,.12,.122,.013,deep,1,9);round(x-.097,.733,z,.083,.091,.07,cream,6,4);
   }
  }
 }
}
function moonHelmet({cube,hull,round,face},s){
 // 头盔背壳不穿过脸。坐卧的变换由原来的姿态层统一做。
 const ink='#1e4054',teal='#409fa4',apricot='#f0793d',milk='#ffefce';
 round(0,1.113,-.092,.588,.504,.432,ink,14,7);
 for(const d of [-1,1]){
  round(.539*d,1.074,.029,.09,.151,.154,d>0?teal:apricot,8,5);
  round(.558*d,1.09,.134,.044,.064,.039,milk,6,4);
  if(s.rest!==1)round(.179*d+.014,1.154,.486,.017,.021,.011,'#ffffff',5,3);
  cube(.217*d,.422,-.459,.053,.421,.041,apricot);
 }
 hull(0,1.399,0,.544,.497,.094,ink,.826,14);hull(0,1.445,0,.529,.492,.056,apricot,.841,14);
 cube(0,.461,.343,.413,.249,.064,ink);cube(0,.461,.388,.365,.202,.024,'#efab5c');face([-.181,.548,.41],[.181,.548,.41],[0,.449,.41],milk,1);
}
