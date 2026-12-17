const pi=Math.PI;
function path(d,fill,stroke,lw=1){const z=typeof d==='string'?new Path2D(d):d;if(fill){g.fillStyle=fill;g.fill(z)}if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke(z)}}
function oval(x,y,rx,ry,col,line,lw=1,angle=0){const z=new Path2D();z.ellipse(x,y,rx,ry,angle,0,TAU);path(z,col,line,lw)}
function disk(x,y,r,c,b,l){oval(x,y,r,r,c,b,l)}
function rr(x,y,w,h,r,c,b,l){const z=new Path2D();z.roundRect(x,y,w,h,r);path(z,c,b,l)}
function grad(x,y,X,Y,...colors){const q=g.createLinearGradient(x,y,X,Y);colors.forEach((a,i)=>q.addColorStop(i/(colors.length-1),a));return q}
function glow(x,y,r,col){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,q)}
function local(x,y,angle,scale,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);fn();g.restore()}
function text(str,x,y,size,col='#fff',align='center',wt=800){g.textAlign=align;g.textBaseline='middle';g.font=wt+' '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';g.fillStyle=col;g.fillText(str,x,y)}
function glint(x,y,r,c){local(x,y,0,r,()=>path('M0 -1 Q.1 -.1 .76 0 Q.1 .1 0 1 Q-.1 .1 -.76 0 Q-.1 -.1 0 -1Z',c))}
function star(x,y,r,type='star',rot=0){local(x,y,rot,r/20,()=>{
  const big=type==='big';glow(0,0,39,big?'#79ffec80':'#ffce5260');const d='M-3 -17 Q0 -23 3 -17 L8 -9 L17 -7 Q23 -6 19 -1 L12 6 L13 16 Q14 21 8 18 L0 14 L-8 18 Q-14 21 -13 16 L-12 6 L-19 -1 Q-23 -6 -17 -7 L-8 -9Z';
  path(d,grad(0,-18,4,18,...(big?['#fcfffd','#8effed','#8c81ff']:['#fff8b6','#ffdb39','#ff951c'])),big?'#eaffff':'#fff5b5',1.8);
  path('M-14 -4 L-5 -6 L0 -15 L-1 -3 Z','#ffffffa1');if(big||type==='gold')glint(1,1,10,'#fff');else{oval(-4,2,1.35,2.6,'#985134');oval(4,2,1.35,2.6,'#985134')}
})}
