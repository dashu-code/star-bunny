// Both modes use the same post-match channel. Only a preset index goes over the wire.
const linesBySide=[
 ['刚才只是热身','下把别跑！','键盘还没睡醒','GG，打得漂亮'],
 ['下把要不要让你？','护盾留着过年？','下局让你先冲','GG，打得漂亮']
];
const comebacks=[
 [['我也还没加速。','那下把认真点。'],['有本事来抢。','行，中心点见。'],['这锅键盘不背。','换个键盘再来？'],['GG，下一局见。','打得不错，继续？']],
 [['少来，我自己赢。','先想想怎么保住连胜。'],['下把专门弹你。','你先冲，我等着。'],['说好了，别反悔。','先冲？那我不客气了。'],['GG，这把你更快。','精彩。再来一把？']]
];
const cooldown=2500;
let quiet=false,replyTimer=0,unlockTimer=0,sentIndex=-1,lastMic=[-Infinity,-Infinity],lastSerial=[-1,-1],serial=0,openMic=false;
try{quiet=localStorage.nightQuiet==='1'}catch{}
function printLine(who,str,dim,animate=false,art=null){
 const node=$('line'+who);node.className=dim?'dim':'';
 const b=document.createElement('b');b.textContent=friendRoom?names[who?1-me:me]:who?(online?'室友':'AI'):'你';if(friendRoom)b.title=b.textContent;
 node.replaceChildren(b,document.createTextNode(str));
 if(!dim&&art){
  const mini=document.createElement('span');mini.className='quipFace';
  const [k,word]=art;finishSticker(who?1-me:me,k,word);
  mini.innerHTML=faceArt(k);node.append(mini);
 }
 if(animate){void node.offsetWidth;node.classList.add('pop')}
}
function muteLabel(){$('hush').textContent=quiet?'取消屏蔽':'屏蔽对方';$('hush').setAttribute('aria-pressed',String(quiet))}
$('hush').onclick=()=>{quiet=!quiet;try{localStorage.nightQuiet=quiet?'1':'0'}catch{}muteLabel();syncQuiet();clearTimeout(replyTimer);if(openMic){if(quiet)clearFinish(1-me);else showOutcome(1-me)}printLine(1,quiet?'已屏蔽对方的赛后喊话':online?'等待对方回敬':'等你出招',true);$('hush').blur()};
function finishType(){
 if(s.need>1&&s.wins[1-s.winner]===0)return 'sweep';
 if(s.ot)return 'gold';
 if(Math.abs(s.p[0].score-s.p[1].score)<=15)return 'close';
 return 'regular';
}
const outcomeLines={
 sweep:{options:['让你两局，懂？','2:0，零封下课！'],replies:[['再让几局，凑满学分？','你人还怪好的。'],['等着，下一节我来讲。','别下课，加赛一局！']]},
 gold:{options:['加时不算，再来！','加时见真章！'],replies:[['规则你来定？','那你下把可得快点。'],['手慢了，不服。','下把我蹲中路。']]},
 close:{options:['就差一个冲刺！','赢一分也是赢！'],replies:[['可惜没有倒带键。','再快一点就悬了。'],['你刚才也捏了把汗吧？','下次别让我追上。']]}
};
function presets(p){
 const won=+(s.winner===p), options=linesBySide[won].slice();
 const outcome=outcomeLines[finishType()];if(outcome)options[0]=outcome.options[won];
  if(finishType()==='sweep'&&s.need!==2)options[0]=won?`${s.need}:0，零封下课！`:`让你${s.need}局，懂？`;
 return options;
}
function opening(){
 const match=s;
 replyTimer=setTimeout(()=>{
  if(!openMic||quiet||s!==match||s.chat)return;
  const won=s.winner===1,sweep=finishType()==='sweep',close=s.need>1&&s.wins[1-s.winner]===s.need-1;
  const line=won?(sweep?`${s.need}:0，这节课给你算出勤。`:close?'就差一局。还敢再来吗？':'还敢再来一场吗？'):(sweep?'零封我？这局我记下了。':close?'就差一点，下把别想溜。':'再来，这次我先手。');
  printLine(1,line,false,true,won?[0,'拿下！']:[2,'再来！']);tone(460,.17,.03,790);
 },1350);
}
function micView(){
 stampView();
 const visible=s.mode==='result'&&(!online||paired);
 if(visible===openMic)return;openMic=visible;$('mic').hidden=!visible;podiumView();
 clearTimeout(replyTimer);clearTimeout(unlockTimer);sentIndex=-1;lastMic=[-Infinity,-Infinity];lastSerial=[-1,-1];
 if(!visible)return;
 if(!online&&!quiet)opening();muteLabel();$('mic').classList.remove('waiting');$('micHint').textContent='按 1–4 或点选';$('lines').replaceChildren();
 presets(me).forEach((line,k)=>{const el=document.createElement('button');const i=document.createElement('i');i.textContent=k+1;el.append(i,document.createTextNode(line));el.onclick=()=>say(k);$('lines').append(el)});
 printLine(0,'选一句，发给对手',true);printLine(1,quiet?'已屏蔽对方的赛后喊话':online?'等待对方回敬':'等你出招',true);
}
function lockMic(k){
 clearTimeout(unlockTimer);sentIndex=k;$('mic').classList.add('waiting');$('micHint').textContent='已发送 · 冷却中';
 [...$('lines').children].forEach((el,n)=>{el.disabled=true;el.classList.toggle('sent',n===k)});
 unlockTimer=setTimeout(()=>{sentIndex=-1;$('mic').classList.remove('waiting');$('micHint').textContent='按 1–4 或点选';for(const el of $('lines').children){el.disabled=false;el.classList.remove('sent')}},cooldown);
}
function readMic(){if(!openMic||s.mode!=='result'||!s.chat)return;
 for(let p=0;p<2;p++){const msg=s.chat[p];if(!msg||msg.n===lastSerial[p]||!Number.isInteger(msg.k)||msg.k<0||msg.k>3)continue;lastSerial[p]=msg.n;
 const other=+(p!==me);if(other&&quiet)continue;
 const msgText=presets(p)[msg.k];printLine(other,msgText,false,true,quipArt(p,msg.k));if(other)tone(420,.17,.04,740);else{lockMic(msg.k);tone(600,.11,.035,950)}
 }
}
function acceptLine(p,k){if(!openMic||s.mode!=='result'||!Number.isInteger(k)||k<0||k>3)return false;
 const now=performance.now();if(now-lastMic[p]<cooldown)return false;lastMic[p]=now;s.chat??=[null,null];s.chat[p]={k,n:++serial};readMic();if(channel)channel.sync();return true}
function say(k){if(!openMic||s.mode!=='result'||sentIndex!==-1||!Number.isInteger(k)||k<0||k>3)return;initAudio();
 if(channel&&me===1){channel.submit('say'+k);lockMic(k);return}
 if(!acceptLine(0,k)||online||quiet)return;
  clearTimeout(replyTimer);
 const match=s,won=+(s.winner===0),outcome=outcomeLines[finishType()];
 const answers=k===0&&outcome?outcome.replies[won]:comebacks[won][k];printLine(1,'正在回应…',true);
 replyTimer=setTimeout(()=>{if(s!==match||!openMic||quiet)return;const response=answers[(Math.random()*answers.length)|0];printLine(1,response,false,true,quipArt(1,k,true));tone(430,.18,.04,790)},760+Math.random()*320);
}
window.addEventListener('keydown',e=>{if(!openMic||e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;if(/^[1-4]$/.test(e.key)){e.preventDefault();say(Number(e.key)-1)}});
