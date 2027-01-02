// 只装配固定 #25 副本的渲染接点。不替换规则、存档、导航或输入事件。
export function shore({read,edit}){
 const f='games/bunny-world/game.mjs';
 const before=(p,t)=>edit(f,p,t+'\n'+p);
 before('function drawGarden(c,cam,s,hop,background,canopy){',
  ['shoreline','shore-depth','journal'].map(k=>read('ui/moonport-art/'+k+'.js')).join('\n'));
 before('  });\n  if(background&&!close)sprite(0,0,()=>{\n    for(let j=0;j<9;j++){',
  '    if(site!==1)moonWing(site,cam.portrait,{c,box,oval,poly,star,fade});');
 before('  // 邮政信箱与门前的绣球花带','  if(background&&!close)moonStreet({sprite,oval,box,poly,c});');
 // 窄视窗看不见整面侧墙，窗台移到前沿木廊。缓存把构图也计入。
 edit(f,'if(!detail||detail.spot!==spot||detail.u!==u){',`const portrait=width<height*2.4;
    if(!detail||detail.spot!==spot||detail.u!==u||detail.portrait!==portrait){`);
 edit(f,'{project,scale:u,local:spot}','{project,scale:u,local:spot,portrait}');
 edit(f,'detail={spot:spot,u,plate};','detail={spot:spot,u,portrait,plate};');
 edit(f,"return atTable?'花瓶可放三枝，装满后交换最早的一枝。':'';",`return atTable?'花瓶可放三枝，装满后交换最早的一枝。':nearby(s,'vase')?'去花园抱一枝花，带回小屋插瓶。':'点家具坐下或休息，点布置挪动家具。';`);
 before('  if(!background&&reveal(s)<1&&cam.zoomIn!==1){',
  '  if(close&&cam.local===1)sprite(7,0,()=>moonWing(1,cam.portrait,{c,box,oval,poly,star,fade}));');
 // 横屏桌面靠近时，原画廊取景不应只在已挂画时生效；否则瓶花和营业员会被上沿裁掉。
 // 只改静态构图权重，不改镜头进度、投影/反投影、人物和物件坐标或任何交互判定。
 edit(f,'const gallery=spot===1&&s.works?.wall?smooth((-s.z-1.47)/1.33)*smooth((w/h-1.22)/.7):0;',`const wide=smooth((w/h-1.22)/.7);
  const gallery=spot===1?smooth((-s.z-1.47)/1.33)*wide:0;
  const service=spot===0?smooth((-s.z-.98)/1.56)*wide:0;`);
 // 花顶与门口可摆家具的近边同时入镜，不能为看清后墙把布置落点裁出屏幕。
 edit(f,'.27-.07*gallery','.27-.09*gallery');
 edit(f,'.04+1.26*gallery','.04+.82*gallery');
 edit(f,'spot===0?.283:.291','spot===0?.283-(s.mode===3?.115:.093)*service:.291');
 edit(f,'spot===0?.19:.33','spot===0?.19+(s.mode===3?0:.361*service):.33');
 // 水面外侧的极宽缝隙仅延续水色，原图本身不拉伸。避免邮局外侧灯罩被近景截成两片。
 edit(f,'const [a,b]=cam.project(center,0);ctx.drawImage(detail.plate,',`const [a,b]=cam.project(center,0);
      if(cam.spot===0){
        const u=detail.u,left=a-8*cam.scale,right=a+8*cam.scale,top=b-8*cam.scale;
        if(left>0)ctx.drawImage(detail.plate,0,0,1,13*u,0,top,left+1,13*cam.scale);
        if(right<width)ctx.drawImage(detail.plate,16*u-1,0,1,13*u,right-1,top,width-right+1,13*cam.scale);
      }
      ctx.drawImage(detail.plate,`);
 edit(f,'for(const [x,z] of lamps){\n    hull(x,0,z',`for(const [post,z] of lamps){
    const x=post+(Math.abs(post)===3?Math.sign(post)*.36:0);
    hull(x,0,z`);
 edit(f,"oval(x+.73,-2.67,.36,.36,'#ffeaa5');",`if(side>0&&!j)oval(x+.51,-2.67,.35,.35,'#ffeaa5');
            else{star(x+.41,-2.94,.111,'#ffdfab');star(x+.941,-2.4,.147,'#fff0ce')}
            `);
 const code=read(f),actor=code.indexOf('      const lean=seat?0:Math.sin(diver?.face??s.face)*.11;'),
  start=code.indexOf('      for(const d of [-1,1]){',actor),end=code.indexOf('      if(s.rest===1){box(-.72,',start);
 if(actor<0||start<=actor||end<=start||end-start>1500)throw Error('星球 2D 角色接点变化');
 edit(f,code.slice(start,end),'      moonSuit(c,{box,oval,star,poly,fade},s,lean,hop);\n');
 before('    for(let i=0;s.rest!==-1&&i<out.length;i+=6){','    moonHelmet({cube,hull,round,face},s);');
 before('    // 分片水面没有反面的巨大三角形','    moonNook(site,{cube,hull,round});');
 before('  for(let i=0;i<100;i++){\n    const x=Math.sin(i*9.13)*11','  moonAvenue({cube,hull,round,panel,face});');
 edit(f,"round(0,.48,0,.427,.45,.34,'#367bbd')","round(0,.48,0,.427,.45,.34,'#297687')");
 edit(f,"round(0,.759,0,.48,.139,.4,'#f55863')","round(0,.759,0,.48,.139,.4,'#e96734')");
 // 原生按钮已有触摸操作。让屏幕说明和可见按钮吻合，实体键盘画笔的专门帮助仍保留。
 before('  function showGrid(open){',`  const glass=globalThis.matchMedia?.('(pointer:coarse)');
  if(glass?.matches)$('.ink').setAttribute('aria-label','月港小径，点地面移动，进入花园后选种花划过花田');`);
 before('  </style>',read('ui/moonport-art/journal.css'));
 before('  const glass=globalThis.matchMedia',`  const paintNote=travelNote(root);`);
 before('    for(const [key,value] of Object.entries({mode:s.mode,go:zone,color:s.shade,tool}))',
  '    paintNote(s,garden,!planner&&!chart&&ocean.site<0&&band.edit<0);');
 const variant=(old,finger)=>edit(f,"'"+old+"'",`(glass?.matches?'${finger}':'${old}')`);
 variant('点地面漫步 · 拖动画面转镜 · 滚轮缩放','轻点地面走 · 拖动转镜 · 点 ＋ 或 − 缩放');
 variant('漫步中 · 选择种花再划过泥土，或按 G 进入画笔','点空地走 · 选种花再划过泥土');
 variant('在彩旗下点种或划种 · 换色重画 · G 键画笔','在彩旗下点种或划种 · 点颜色换花');
 variant('每列一拍，切换音色叠奏。点亮音格，按试听才出声，F 启停。','每列一拍，切换音色叠奏。点亮音格，点试听才出声。');
 variant('点击琴键或按 F 编写八拍。右侧烟花架可以跟着你的节拍亮起来。','点编写音乐安排八拍。右侧烟花架会跟着节拍亮起。');
 variant('反复点布景键换种类，点水底放置。方向键移动光标，空格操作。','反复点布景键换种类，点水底放置。');
 variant(' / 12 笔 · 点颜色和笔触可切换 · 按住空格配合方向键也能画。',' / 12 笔 · 点颜色和笔触可切换。');
 variant('按 F 或移动起身 · 休息时也能原地切换视角','点按钮或移动起身 · 休息时也能切换视角');
 variant('点地面或 WASD 走，靠近后按 F 互动 · 打开地图探访海上环路','点地面走，靠近后点按钮互动 · 打开地图探访海上环路');
}
