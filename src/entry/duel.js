'use strict';
document.title='双人竞技 · 星际兔兔快递';
const $=id=>document.getElementById(id), C=$('field'); let g=C.getContext('2d');const W=1200,H=660,TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dxy=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),team=['#69f0ff','#ff92be'],names=['薄荷兔','蜜桃兔'];
const role='__ROOM_ROLE__',links='__ROOM_LINKS__',online=['host','guest'].includes(role),me=+(role==='guest'),authority=!me;
const icons={help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .8-1.5 1-1.5 2.4M12 17v.1"/>',on:'<path d="M11 4 5.8 8.5H2.5v7H6l5 4.5zM15 9q3 3 0 6M18 5q7 7 0 14"/>',off:'<path d="M11 4 5.8 8.5H2.5v7H6l5 4.5zM16 9l6 6M16 15l6-6"/>',full:'<path d="M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',lan:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2q0-4 7-4t7 4v2M16 5a3.5 3.5 0 0 1 0 6M18 14q4 1 4 5"/>',cpu:'<rect x="3" y="7" width="18" height="14" rx="5"/><path d="M12 7V3M10 3h4M8 12v2M16 12v2M10 17h4"/>',play:'<path fill="currentColor" d="m6 4 13 8-13 8Z"/>',check:'<path d="m4 12 5 5L20 6"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H4v12h1"/>',back:'<path d="M4 12h16M11 5l-7 7 7 7"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
$('help').innerHTML=svg('help')+'<span>玩法</span>';$('full').innerHTML=svg('full');$('pause').innerHTML=svg('pause');
let muted=false,audio;try{muted=localStorage.bunnyMute==='1'}catch{}function sndBtn(){$('sound').innerHTML=svg(muted?'off':'on');$('sound').title=muted?'打开音效':'关闭音效'}sndBtn();function initAudio(){if(muted)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
function tone(f,d=.11,v=.032,to=f){if(muted||!audio)return;const t=audio.currentTime,o=audio.createOscillator(),a=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(audio.destination);o.start();o.stop(t+d)}
$('sound').onclick=()=>{muted=!muted;try{localStorage.bunnyMute=muted?'1':'0'}catch{}sndBtn();initAudio();tone(670)};
bindScreenGuard($('full'));
let noteTimer;function note(txt){clearTimeout(noteTimer);$('notice').textContent=txt;$('notice').hidden=false;noteTimer=setTimeout(()=>$('notice').hidden=true,1850)}
function explain(lan=false){if(live())return note('请先长按 P 暂停，再查看玩法');$('topic').textContent=lan?'两台电脑怎么联机？':'玩法与操作';$('detail').innerHTML=lan?`<p><span class="step">01</span>两台电脑连接同一个 Wi-Fi 或手机热点。房主在 Windows 上打开游戏文件夹，双击 <b>双击开房.cmd</b>。</p><p><span class="step">02</span>保留开房窗口，在新页面选择「双人竞技」和玩法，把准备页的<b>邀请链接</b>发给室友。室友用浏览器打开链接即可。</p><p><span class="step">03</span>两人都点<b>准备对战</b>，倒计时结束开打。若校园网禁止设备互访，换用同一部手机的热点。</p>`:`<p><b>每局 45 秒，先达到所选胜局数获胜。</b>用 WASD、方向键或拖动来飞行。星星争夺模式：黄星 +10，彩色大星 +30。连续接星有加成，最后 10 秒星星双倍！平分时抢到加时金星就赢。</p><p><b>空格 · 冲刺</b>　沿移动方向冲刺；松开方向键再按，会瞄准对手。争夺模式中最多偷走 15 分，均衡配置冷却 3 秒。</p><p><b>E · 护盾</b>　持续 1 秒，能弹开冲刺的对手，也能抵挡陨石。均衡配置冷却 5 秒。双方同时冲刺会撞开。</p><p><b>陨石</b>在争夺模式会扣 10 分并打断连击，冲刺可击碎。<b>胡萝卜</b>让你吸附附近的星星 4 秒。长按 P 或暂停按钮 0.5 秒暂停。联机暂停或掉线后，双方都准备好才会继续。</p><p><b>对局表情包</b>　对局和局间都能按数字 1–6 或点下方的表情，双方的表情会在各自的计分栏弹出。局中每 3 秒、局间每 1.6 秒可发一次。按 M 或点气泡按钮屏蔽 / 恢复对方的表情和赛后喊话。</p><p><b>赛后嘲讽</b>　整场结束自动亮出大表情，按 1–4 或点击台词可带大表情喊话，每次间隔 2.5 秒。可以屏蔽对方的喊话，不影响比赛。</p>`;if(!lan)$('detail').insertAdjacentHTML('beforeend',ruleHelp());$('info').showModal()}
$('help').onclick=()=>explain();$('close').onclick=$('ok').onclick=()=>$('info').close();
if(role==='host'&&links)for(const addr of links.split('|'))$('addresses').add(new Option(addr,addr));
async function invite(){const str=$('addresses').value;if(!str){note('未找到局域网地址，联网后请重新开房');return}try{await navigator.clipboard.writeText(str)}catch{const a=document.createElement('input');a.value=str;document.body.append(a);a.select();const success=document.execCommand('copy');a.remove();if(!success){prompt('复制邀请链接',str);return}}note('邀请链接已复制，发给室友即可')}
$('copy').onclick=invite;
// One simulation owns both couriers, the pickups, the clock and the scoreboard.
const empty=()=>({x:0,y:0,dash:false,block:false,power:false,leap:false,heavy:false,nova:false,slash:false,held:false}),controls=[empty(),empty()],keys=new Set();
let finger=null,paired=false,linkState=online?'连接房间中':'本地模式',socket=null,retry=0,changed=true,lastPacket=0,guestAck=false,seq=0,seen=0,aiTick=0,lag=0,pingAt=0;
const makePlayer=i=>({x:i?936:264,y:348,dx:i?-1:1,dy:0,vx:0,vy:0,face:i?-1:1,score:0,burst:0,guard:0,cd:0,sd:0,immune:0,stun:0,chain:0,ct:0,mag:0,hits:0,picks:0,total:0,...powerState()});
const fresh=()=>({mode:'lobby',t:45,round:1,wins:[0,0],ready:[false,false],p:[makePlayer(0),makePlayer(1)],items:[],fx:[],label:'',ttl:0,winner:0,ot:false});
let s=fresh(),particles=[],cinema=0,flash=0;
const live=()=>['fight','count','break'].includes(s.mode),active=()=>live()||s.mode==='pause';
const channel=online?{sync:snapshot,submit:input}:null;
