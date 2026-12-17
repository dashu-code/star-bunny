'use strict';
const friendRoom=null;
const $=id=>document.getElementById(id), C=$('field');let g=C.getContext('2d');const W=1200,H=660,TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dxy=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const team=['#d0ff30','#ff8058'],me=0,online=false,paired=false,channel=null,levels=['新手','标准','高手'];
const settings=[
 {speed:172,think:.34,attack:.08,shield:.2,lead:0},
 {speed:222,think:.159,attack:.44,shield:.62,lead:.32},
 {speed:279,think:.088,attack:.74,shield:.86,lead:.9}
];
let difficulty=1,record=[0,0],finger=null,seq=0,aiTick=0,muted=false,audio;
try{
 muted=localStorage.rushMute==='1';
 if(['0','1','2'].includes(localStorage.rushLevel))difficulty=+localStorage.rushLevel;
 const history=JSON.parse(localStorage.rushRecord||'null');
 if(Array.isArray(history)&&history.length===2&&history.every(n=>Number.isSafeInteger(n)&&n>=0))record=history;
}catch{}
function sndBtn(){$('speaker').setAttribute('href',muted?'#silent':'#volume');$('sound').title=muted?'打开音效':'关闭音效';$('sound').setAttribute('aria-pressed',String(!muted))}
sndBtn();function initAudio(){if(muted)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
function tone(f,d=.11,v=.032,to=f){if(muted||!audio)return;const t=audio.currentTime,o=audio.createOscillator(),a=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(audio.destination);o.start();o.stop(t+d)}
$('sound').onclick=()=>{muted=!muted;try{localStorage.rushMute=muted?'1':'0'}catch{}sndBtn();initAudio();tone(670)};
bindScreenGuard($('full'));
let noteTimer;function note(txt){clearTimeout(noteTimer);$('notice').textContent=txt;$('notice').hidden=false;noteTimer=setTimeout(()=>$('notice').hidden=true,1850)}

document.addEventListener('fullscreenchange',()=>{$('screenIcon').setAttribute('href',document.fullscreenElement?'#contract':'#expand')});
const empty=()=>({x:0,y:0,dash:false,block:false,power:false,leap:false,heavy:false,nova:false,slash:false,held:false}),controls=[empty(),empty()],keys=new Set();
const makePlayer=i=>({heading:i?Math.PI:0,x:i?936:264,y:348,dx:i?-1:1,dy:0,vx:0,vy:0,face:i?-1:1,score:0,burst:0,guard:0,cd:0,sd:0,immune:0,stun:0,chain:0,ct:0,mag:0,hits:0,picks:0,total:0,...powerState()});
const fresh=()=>({mode:'lobby',t:45,round:1,wins:[0,0],history:[],peak:0,p:[makePlayer(0),makePlayer(1)],items:[],fx:[],label:'',ttl:0,winner:0,ot:false});
let s=fresh(),particles=[],cinema=0,flash=0;
const live=()=>['fight','count','break'].includes(s.mode),active=()=>live()||s.mode==='pause';
