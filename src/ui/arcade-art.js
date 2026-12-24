// 仅接收现有菜单容器和题库。题名、按钮、焦点与用时文本由原菜单负责。
// 插画所有片段只来自下面的本地画笔，不插入题库文本或玩家数据。
function decorateArcadeLibrary(list, radioGames) {
  const ink='#142440', paper='#fff4db', mint='#95dccb', honey='#f6bf69', rose='#e88b81', ice='#b8d9e9';
  const path=(d,c,edge='none',w=1.5)=>`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
  const line=(d,c=ink,w=2)=>path(d,'none',c,w);
  const box=(x,y,w,h,c,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>oval(x,y,r,r,c);
  const at=(x,y,content,a=0,k=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${content}</g>`;
  const copies=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const num=(x,y,n,c=ink,size=14)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900" font-family="monospace" fill="${c}">${n}</text>`;
  const shadow=(x,y,r)=>oval(x,y,r,5,'#0a173868');
  const rim=(x,y,w,h,c)=>box(x,y+4,w,h,ink,5)+box(x,y,w,h,c,5)+box(x+3,y+1,w-6,2,'#ffffff50');
  const spark=(x,y,k=1,c=honey)=>at(x,y,path('M0 -11L3 -3 10 0 3 3 0 11 -3 3 -10 0 -3 -3Z',c),0,k);
  const envelope=(x,y,a=0,c=paper)=>at(x,y,rim(-16,-10,32,20,c)+line('M-14 -7L0 3 14 -7','#986651',2)+dot(0,2,3,rose),a);
  const paw=(x,y,a=0)=>at(x,y,oval(0,1,7,6,ink)+oval(0,-1,6,5,paper),a);
  function bunny(x,y,angle=0,k=1,accent=mint,look=1) {
    const ears=copies(2,i=>at(i?7:-7,-13,oval(0,-5,6,15,ink)+oval(0,-5,4.5,13,paper)+oval(0,-6,2.2,9,'#ed9c9d'),i?16:-15));
    return at(x,y,ears+oval(-10,20,8,5,ink)+oval(10,20,8,5,ink)+
      rim(-13,3,26,17,accent)+line('M-9 7L9 18',ink,3)+box(0,10,11,8,honey,2)+
      oval(0,0,20,16,ink)+oval(0,-1,18,14,'#cfdeef')+oval(-2,-4,16,11,paper)+
      box(-15,-9,30,16,ink,8)+oval(-6+look*2,-2,2,3,mint)+oval(6+look*2,-2,2,3,mint)+
      box(-20,-4,5,9,accent,2)+box(15,-4,5,9,accent,2),angle,k);
  }
  const stamp=(x,y,a,c)=>at(x,y,rim(-16,-20,32,40,paper)+box(-13,-16,26,32,c)+
    copies(5,i=>dot(-16,-14+i*7,1.7,ink)+dot(16,-14+i*7,1.7,ink))+
    oval(-4,-6,2,6,paper)+oval(4,-6,2,6,paper)+dot(0,2,7,paper)+dot(-2,2,1.4,ink)+dot(2,2,1.4,ink),a);
  function crate(x,y,c=honey){
    return at(x,y,shadow(0,21,25)+path('M-20 -12L0 -23 20 -12V10L0 22 -20 10Z',c,ink,2)+
      path('M0 0L20 -12V10L0 22Z','#6c3c386b')+path('M-20 -12L0 -23 20 -12 0 0Z','#fff6cb9c')+
      line('M-20 -12L0 0 20 -12M0 0V22',ink)+path('M-12 -16L8 -5V4L14 0V-8L-6 -20Z',paper));
  }
  const scenes=new Map([
    ['daily',()=>shadow(44,74,37)+at(39,40,rim(-27,-24,54,53,rose)+box(-24,-11,48,38,paper)+line('M-14 -28V-18M14 -28V-18',ink,5)+num(0,20,3,ink,31),-9)+
      bunny(99,46,11,1.08,honey,-1)+envelope(72,58,-12)+paw(85,59)+spark(125,23,.65)+spark(13,12,.45,paper)],
    ['00-wires',()=>rim(61,14,65,56,'#173b50')+line('M74 26H94V43H114M114 27V20M73 58H96V49',mint,5)+
      dot(74,26,6,honey)+dot(114,43,6,mint)+dot(73,58,6,paper)+bunny(32,51,9)+line('M20 64Q28 84 51 64L59 57',honey,4)+
      at(60,55,rim(-8,-6,15,12,honey)+line('M7 -3H13M7 3H13',paper),-21)+paw(48,60)],
    ['01-lights',()=>rim(12,14,65,56,'#36354a')+copies(9,i=>{
      const x=25+i%3*19,y=25+Math.floor(i/3)*17,c=[1,3,4,5,7].includes(i)?'#ff9764':'#555972';
      return dot(x,y+2,7,ink)+dot(x,y,6,c)+dot(x-2,y-2,1.6,paper);
    })+bunny(103,51,-12,1,rose,-1)+line('M90 61L62 44',ice,6)+paw(62,44)+line('M89 18L86 11M97 16L99 10',honey,3)],
    ['02-code',()=>shadow(80,76,46)+line('M70 38V25A17 17 0 0 1 104 25V38','#1b2945',12)+line('M70 38V25A17 17 0 0 1 104 25V38',ice,7)+
      rim(50,32,76,37,honey)+copies(3,i=>rim(55+i*23,38,20,23,[mint,paper,rose][i])+num(65+i*23,55,[4,7,'?'][i],ink,17))+
      bunny(27,50,8,.91,ice)+paw(47,52)+line('M50 63L38 74',ink,5)+dot(57,56,12,ink)+dot(57,56,9,'#b6fff595')],
    ['03-twins',()=>bunny(69,37,-4,.89,rose)+stamp(35,50,-14,'#b56375')+stamp(103,50,13,'#b56375')+
      paw(51,55)+paw(86,55)+line('M59 60H77M59 68H77',honey,3)+spark(118,15,.5)],
    ['04-trail',()=>line('M18 18H61V39H22V66H78V17H113',ink,9)+line('M18 18H61V39H22V66H78V17H113',mint,4)+
      [[18,18],[61,18],[61,39],[22,39],[22,66],[78,66],[78,17]].map(([x,y])=>dot(x,y,5,paper)).join('')+
      spark(113,17,1)+bunny(103,54,20,.69,honey,-1)+path('M66 61L130 49 118 70 90 76Z',honey,ink,2)+line('M86 67L112 63',ink,3)],
    ['05-relays',()=>shadow(88,75,42)+line('M54 69L72 20 89 69M62 48H81M97 68L109 38 120 68',ice,4)+
      dot(72,19,6,honey)+dot(109,37,4,mint)+line('M61 9Q50 19 61 29M83 9Q94 19 83 29M116 30Q125 37 116 44',mint,3)+
      bunny(28,51,-5,.89)+at(43,60,rim(-16,-9,32,18,ink)+box(-13,-6,26,12,mint)+line('M-11 2H-6L-3 -5 2 4 6 0H11'),12)+paw(53,65)],
    ['06-tower',()=>rim(9,68,121,7,'#6689a8')+copies(3,i=>box(26+i*40,29,6,39,ice))+
      rim(11,57,36,9,rose)+rim(14,45,30,9,honey)+rim(92,57,32,9,mint)+bunny(96,28,-9,.68)+
      line('M57 26Q39 12 29 31M25 24L29 32 36 28',paper)+rim(56,28,24,8,mint)+paw(79,30)],
    ['07-flash',()=>bunny(33,48,-17,.94,honey)+copies(6,i=>{
      const x=59+i%3*23,y=18+Math.floor(i/3)*26;
      return rim(x,y,20,21,[honey,ice,paper,mint,rose,ice][i])+num(x+10,y+16,[3,6,5,1,4,2][i]);
    })+paw(62,57)+line('M17 65L8 70M21 71L17 78M50 26L56 18',paper,2)],
    ['08-cargo',()=>oval(109,64,24,12,ink)+oval(109,61,23,11,mint)+oval(109,61,16,7,'#2a5461')+
      path('M96 34H108V28L123 39 108 50V44H96Z',paper)+shadow(32,75,25)+bunny(30,47,16,1)+crate(68,49)+paw(49,46)+paw(49,57)],
    ['09-quota',()=>bunny(66,36,3,.9,honey)+line('M16 62H59L70 70 119 64',ink,7)+
      path('M56 78L69 57 83 78Z',ice,ink)+at(36,41,crate(0,0),0,.84)+num(35,48,5)+
      rim(88,41,30,18,rose)+num(103,55,3)+rim(91,21,24,17,mint)+num(103,34,2)+paw(55,47)+paw(84,48)],
    ['10-mines',()=>rim(53,17,74,52,'#1b2d44')+copies(6,i=>{
      const x=58+i%3*22,y=22+Math.floor(i/3)*22;
      return box(x,y,19,19,i===2?rose:ice)+(i===2?path('M110 37V24L121 29 110 32Z',ink):num(x+10,y+15,[2,1,0,1,2,1][i]));
    })+bunny(26,52,-4,.86,rose)+line('M37 65L59 43',honey,6)+dot(63,38,16,ink)+dot(63,38,13,'#86e3ddcd')+
      dot(63,38,6,ink)+copies(4,i=>at(63,38,line('M0 -10V10',ink,2),i*45))+paw(39,63)],
    ['fallback',()=>bunny(42,51,9)+crate(92,48,ice)+envelope(62,57,-8)+paw(51,56)]
  ]);
  const decks=['#474056','#254654','#494056','#3a415d','#51405b','#254358'];
  let index=0;
  for(const button of list.children){
    if(button.tagName!=='BUTTON')continue;
    const key=button.id==='arcDaily'?'daily':radioGames[index++]?.id;
    const scene=scenes.has(key)?key:'fallback';
    const old=button.querySelector(':scope > .postScene');
    if(old?.dataset.scene===scene)continue;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 140 86');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    svg.setAttribute('class','postScene');svg.dataset.scene=scene;
    const bg=decks[(Number.parseInt(scene,10)+1)%decks.length]||decks[0];
    svg.innerHTML=box(0,0,140,86,bg,10)+path('M0 64L140 51V86H0Z','#13253a59')+
      line('M0 70L140 58','#d4f2f123',1)+shadow(69,72,50)+scenes.get(scene)();
    (old||button.querySelector(':scope > svg'))?.remove();button.prepend(svg);
  }
}
