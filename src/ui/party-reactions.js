const reactions=[
 {word:'就这？',color:'#ffda39',fur:'#ffcf34',shine:'#fff18c',art:`
 <path d="M12 46L51 47 57 49 64 46 105 43Q103 64 91 67H74Q65 68 59 53H54Q49 68 40 68H26Q16 67 12 46Z" fill="#151325"/>
 <path d="M20 50h14L23 63zM68 50h15L71 62z" fill="#fff" stroke="none"/><path d="M38 51l-8 10M88 50l-8 10" stroke="#8be6ff" stroke-width="3"/>
 <path d="M35 78Q54 85 76 70Q70 96 45 85Z" fill="white" stroke-width="3.5"/><path d="M71 70l8 3" stroke-width="3.5"/>
 <path d="M91 24l3 12 12 3-12 3-3 12-3-12-12-3 12-3Z" stroke="#fff" fill="#fff" stroke-width="2"/>`},
 {word:'笑死！',color:'#5deeff',fur:'#ffdd43',shine:'#fff7b1',art:`
 <path d="M23 56Q29 42 43 54M67 53Q80 41 89 53" stroke-width="7" fill="none"/>
 <path d="M31 64Q56 72 82 61C78 102 39 106 31 64Z" fill="#46152f"/><path d="M44 86Q52 75 69 83Q59 96 44 86" fill="#ff5775" stroke="none"/>
 <path d="M34 66Q55 72 79 64L76 72Q59 79 38 73Z" fill="white" stroke-width="2.6"/>
 <path d="M26 58Q-3 58 5 76Q19 84 26 58ZM87 56Q114 53 108 71Q96 79 87 56Z" fill="#27bdff" stroke-width="3.5"/><path d="M10 70l4-4M102 64l-4-3" stroke="#eafcff" stroke-width="4"/>`},
 {word:'来战！',color:'#ff644a',fur:'#ff6a42',shine:'#ffba56',art:`
 <path d="M19 42L48 57Q47 71 31 67Q21 63 19 42ZM91 42L64 57Q66 70 80 66Q89 61 91 42Z" fill="#fff" stroke-width="4"/>
 <path d="M14 39l35 16M97 38L63 55" stroke-width="7"/><path d="M39 54v4m34-4v4" stroke-width="7"/>
 <path d="M32 86Q39 63 68 71Q78 74 82 87Q63 81 32 86Z" fill="white" stroke-width="4"/><path d="M44 77l4 6m16-11 4 9" stroke-width="2.6"/>
 <path d="M86 13Q87 25 75 25M92 13Q91 24 104 23M76 31Q88 30 87 42M104 29Q91 29 93 41" fill="none" stroke="#fff" stroke-width="6"/>`},
 {word:'破防了',color:'#5fbcff',fur:'#dce9ff',shine:'#fff',art:`
 <path d="M20 46Q34 54 43 41M68 41Q77 53 90 46" fill="none" stroke-width="5"/>
 <path d="M25 59L25 97Q33 104 43 99L42 59ZM70 59L70 99Q77 105 86 96V60Z" fill="#42cbff" stroke="#147ad5" stroke-width="3"/>
 <path d="M32 65v21M77 66v25" stroke="white" stroke-width="4"/><path d="M20 59Q32 53 44 59M67 59Q80 53 92 59" stroke-width="6" fill="none"/>
 <path d="M42 86C43 63 68 60 70 86Q53 80 42 86Z" fill="#44182e" stroke-width="3"/><path d="M49 80Q56 74 64 80" stroke="#ff6985" stroke-width="4"/>
 <path d="M41 22l16 10-4 7 9 9" stroke-width="3.5" fill="none"/>`},
 {word:'???',color:'#c798ff',fur:'#c8a5ff',shine:'#f6d9ff',art:`
 <path d="M16 37l15-5M75 41l16 4" stroke-width="5"/>
 <circle cx="33" cy="57" r="17" fill="#fff"/><circle cx="80" cy="58" r="12" fill="#fff"/>
 <path d="M39 57v1M84 56v1" stroke-width="8"/><ellipse cx="56" cy="80" rx="7" ry="9" fill="#411f4d" stroke-width="3"/>
 <path d="M80 14c0-17 27-15 22 0-2 6-10 5-10 12M92 35v.5" stroke="white" stroke-width="7" fill="none"/>`},
 {word:'666！',color:'#ff81b9',fur:'#ff93ae',shine:'#ffdbbb',art:`
 <path d="M31 31l5 14 16 1-12 10 4 14-13-8-13 8 4-14-11-10 15-1ZM81 31l5 14 16 1-12 10 4 14-13-8-13 8 4-14-11-10 15-1Z" fill="#ffef59" stroke-width="3.5"/>
 <path d="M43 70Q55 74 70 69Q58 101 43 70Z" fill="#9c2c58" stroke-width="3.5"/>
 <path d="M51 79Q56 77 62 79Q57 87 51 79" fill="#ff8eb6" stroke="none"/>
 <path d="M20 16v13M14 22h13M95 71v11m-5-6h10" stroke="#fff" stroke-width="4"/>`}
];
function faceArt(k){
 const r=reactions[k];
 const shape='M25 35C-2 5 23 -6 44 26Q54 23 66 26C84 -6 111 4 88 36C110 47 112 88 78 97Q55 106 30 97C0 90 0 53 25 35Z';
 return `<svg class="reactionArt" aria-hidden="true" viewBox="0 0 112 110" xmlns="http://www.w3.org/2000/svg"><g stroke="#161223" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <path d="${shape}" fill="${r.fur}" stroke="#fff" stroke-width="11"/>
 <path d="${shape}"/><path d="M21 31Q9 8 28 16L38 28M74 27Q89 6 93 16L86 30" fill="#ff8190" stroke="none"/>
 <path d="M16 71Q21 22 72 33Q37 31 24 70" fill="${r.shine}" stroke="none"/>
 <path d="M14 70Q45 103 99 72Q83 113 30 94Q13 87 14 70Z" stroke="none" fill="#800d3626"/>
 <path d="M20 73l7 1m57 0 7-1" stroke="#e2325588" stroke-width="7"/>${r.art}</g></svg>`;
}
async function invite(){const str=$('addresses').value;if(!str){note('未找到局域网地址，联网后请重新开房');return}try{await navigator.clipboard.writeText(str)}catch{const a=document.createElement('input');a.value=str;document.body.append(a);a.select();const success=document.execCommand('copy');a.remove();if(!success){prompt('复制邀请链接',str);return}}note('邀请链接已复制，发给室友即可')}
function tone(f,d=.11,v=.032,to=f){if(muted||!audio)return;const t=audio.currentTime,o=audio.createOscillator(),a=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(audio.destination);o.start();o.stop(t+d)}
