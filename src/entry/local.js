// 本机插件只在被选中后运行。切换入口会重载页面，销毁本局作用域。
const game = gameModules.local.find(g=>g.id===initialRoute.choice);
document.head.querySelector('style').remove();
document.title = game.name+' · 星际兔兔';
document.body.innerHTML = `<style>
 *{box-sizing:border-box}body{margin:0;background:#11152a;color:#f7f8ff;font:16px/1.6 system-ui,sans-serif}
 main{width:min(940px,94vw);margin:3vh auto}h1{margin:0;font-size:clamp(20px,5.5vw,32px)}header{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
 a,button{color:#152137;background:var(--accent);border:0;border-radius:12px;text-decoration:none;padding:10px 16px;font-weight:bold;cursor:pointer}
 #localRoot{padding:clamp(12px,4vw,42px);background:#202845;border-radius:20px}button{font:inherit}button:disabled{opacity:.55}
 </style><main><header><a href="#${game.section}">← ${game.section==='relax'?'休闲':'单人单机'}</a><h1></h1></header><p></p><section id="localRoot"></section></main>`;
document.body.style.setProperty('--accent', game.color);
document.querySelector('h1').textContent=game.name;
document.querySelector('main p').textContent=game.brief;
const root=document.getElementById('localRoot');
try {
 const {read,write}=gameStore(game.id);
 const store={read:(slot,fallback)=>read(slot,fallback),write};
 const cleanup=localGames[game.id]({root,game,store});
 if(typeof cleanup==='function')addEventListener('pagehide',cleanup,{once:true});
} catch (e) {
 root.textContent='游戏加载失败，请返回大厅。';
 console.error(e);
}
