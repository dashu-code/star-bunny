 document.title='小队派对 · 星际兔兔快递';
 document.head.querySelector('style').remove();
 document.body.replaceChildren(document.getElementById('partyPage').content.cloneNode(true));
 const role='__ROOM_ROLE__',links='__ROOM_LINKS__',online=role==='host'||role==='guest',host=role!=='guest';
 const $=id=>document.getElementById(id),C=$('field'),W=1200,H=660,TAU=Math.PI*2;
 const rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dxy=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let g=C.getContext('2d');const vectorGame=false;
