const tileCenter=j=>({x:96+(j%7)*168,y:171+Math.floor(j/7)*166});
const tileAt=p=>clamp(Math.floor((p.x-12)/168),0,6)+7*clamp(Math.floor((p.y-88)/166),0,2);
function inkTick(dt,r){
 const [a,b]=s.p.map(p=>p.stun?-1:tileAt(p));
 if(a!==b){if(a>=0)r.tiles[a]=0;if(b>=0)r.tiles[b]=1}
 r.counts=[0,0];for(const owner of r.tiles)if(owner!==-1)r.counts[owner]++;
 r.tick-=dt;if(r.tick>1e-6)return;
 for(let i=0;i<2;i++)if(r.counts[i])scoreObjective(i,r.counts[i]*3+(r.tiles[r.hot]===i?9:0),'领地');
 r.tick+=2;r.hot=(r.hot+1+Math.floor(Math.random()*20))%21;
}
const inkRules = {
 setup(r){Object.assign(r,{tiles:Array(21).fill(-1),tick:2,hot:10,counts:[0,0]});},
 tick:inkTick
};
