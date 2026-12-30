'use strict';
const reefSheet=new Image(),tecoSheet=new Image();
// The preview and input use the same raycast, including the tie break.
function jetTarget(w){
  const p=tiles(w.player),boss=w.boss;
  if(w.open||boss&&!boss.shield)return null;
  const order=[0,1,2,3].map(i=>(w.player.face+i)%4);
  let best=null;
  for(const d of order){
    const [dx,dy]=dirs[d];
    for(let i=1;i<=6&&(!best||i<best.length);i++){
      const x=p.x+dx*i,y=p.y+dy*i,c=w.tile(x,y);
      if(c==='S'||(c==='B'&&boss?.hp&&x===boss.weak)){
        best={x,y,from:p,length:i,dx,dy};break
      }
      if(c!=='.')break
    }
  }
  return best
}
function waterJet(w){
  if(w.done||w.recharge>0||w.open)return;
  const target=jetTarget(w);
  if(!target){
    w.emit(w.boss&&!w.boss.shield?'useBomb':'lineUp',tiles(w.player));
    return
  }
  w.cooldown(3);w.jet={...target,age:0};
  if(w.boss){
    w.boss.shield=false;w.emit('crack',target)
  }else{
    const shell=w.shells.find(s=>same(s,target));
    shell.open=true;w.grid[shell.y][shell.x]='.';
    w.items.push({x:shell.x,y:shell.y,type:'pearl'});
    w.emit('shell',target)
  }
}
const reefRects=[
 [0,15,154,133],[156,11,154,137],[310,15,154,136],[464,6,156,143],
 [17,197,120,104],[173,161,116,136],[329,156,118,110],[479,181,136,124],
 [8,315,137,137],[161,315,142,137],[311,319,152,129],[469,314,147,141],
 [7,466,145,151],[155,466,152,153],[310,464,154,151],[480,480,127,125]
];
const tecoRects=[
 [9,0,137,146],[170,0,126,151],[320,0,132,150],[481,2,127,149],
 [18,154,112,150],[173,154,111,151],[333,154,114,150],[483,154,111,150],
 [24,307,105,155],[180,308,104,152],[335,308,104,152],[492,308,101,153],
 [18,464,110,155],[155,485,149,132],[321,482,135,126],[463,463,148,150]
];
function reefFloor(c,w,rand){
  const deep=!!w.boss;
  c.save();
  box(c,0,0,1400,1000,36,'#03475b');c.clip();
  for(let k=0;k<580;k++){
    let x=rand()*1400,y=rand()*1000;
    if(x>90&&x<1310&&y>80&&y<920)continue;
    oval(c,x,y,36+rand()*48,2+rand()*17,k%2?'#0acaca64':'#06729c77',-.18);
    if(k%3===0)oval(c,x,y,20,2,'#adfffc90',-.18)
  }
  box(c,36,39,1328,931,36,'#095371');box(c,39,35,1322,923,30,'#f7edd2');
  box(c,44,42,1312,913,26,deep?'#1e647b':'#c2825b');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*100+100,v=y*100+100,k=(x+y)%2;
    const g=c.createLinearGradient(u,v-50,u+20,v+50);
    g.addColorStop(0,deep?(k?'#469da1':'#4fa8ae'):(k?'#f6cd87':'#ffdc9e'));
    g.addColorStop(1,deep?(k?'#226586':'#267491'):(k?'#dfa567':'#eab476'));
    box(c,u-50,v-50,100,100,6,g);
    for(let n=0;n<14;n++){
      const a=u-42+rand()*84,b=v-41+rand()*82;
      oval(c,a,b,2+rand()*4,1.6,n%2?'#fffeec50':'#612f521f',-.3)
    }
    if(rand()<.35){
      c.save();c.translate(u+rand()*46-23,v+rand()*44-22);
      for(let k=0;k<5;k++){c.rotate(tau/5);oval(c,0,-6,3,10,deep?'#8de7ce44':'#d5795355')}
      c.restore()
    }
    if(w.tile(x,y)==='#'){
      oval(c,u,v+33,55,24,'#15344955');cel(c,reefSheet,8,u,v-4,105,109)
    }
  }
  c.restore()
}
function reefTiles(c,w,t){
  for(let j=0;j<40;j++){
    const a=j*241%1360-80,b=j*137%935-67;
    const x=j%2?(j%4===1?-73:1273):a,y=j%2?b:(j%4===0?-74:874);
    oval(c,x+8*Math.sin(t+j),y+6*Math.cos(t*2+j),6+2*Math.cos(t*3+j),4,'#c4fffa9c')
  }
  for(const shell of w.shells){
    const x=shell.x*100,y=shell.y*100;
    if(shell.open&&!w.items.some(i=>i.type==='pearl'&&same(i,shell)))continue;
    shade(x,y,39);
    if(shell.open)aura(c,x,y,88,'#fff89d');
    cel(c,reefSheet,shell.open?11:10,x,y-7+4*Math.sin(t*3+x),101,100);
    if(shell.open){
      const v=y-72+6*Math.sin(t*5);
      c.beginPath();c.moveTo(x-15,v-12);c.lineTo(x,v+6);c.lineTo(x+15,v-12);
      c.lineWidth=13;c.strokeStyle='#5b3154';c.stroke();c.lineWidth=7;c.strokeStyle='#fff36a';c.stroke()
    }
  }
}
function jetSight(c,w,t){
  const a=w.jet||(w.recharge<=0&&jetTarget(w));
  if(!a)return;
  c.save();
  const x=a.from.x*100,y=a.from.y*100;
  if(w.jet){
    const f=Math.min(1,a.age*4);
    c.globalAlpha=Math.min(1,(.5-a.age)*4);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+a.dx*a.length*f*100,y+a.dy*a.length*f*100);
    c.strokeStyle='#087fddcc';c.lineWidth=42;c.stroke();c.strokeStyle='#8bf4ff';c.lineWidth=24;c.stroke();
    c.strokeStyle='#ffffffde';c.lineWidth=7;c.stroke();
    cel(c,reefSheet,13,x+a.dx*a.length*f*100,y+a.dy*a.length*f*100,105,105,a.dx<0,a.dy*Math.PI/2)
  }else{
    for(let n=.6+(t*2.5%.34);n<a.length-.4;n+=.34){
      oval(c,x+100*a.dx*n,y+100*a.dy*n,9,9,'#01457b');
      oval(c,x+100*a.dx*n,y+100*a.dy*n,6,6,'#78fcff')
    }
    c.translate(a.x*100,a.y*100);
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);c.beginPath();c.moveTo(-44,-21);c.lineTo(-44,-44);c.lineTo(-21,-44);
      c.strokeStyle='#004477';c.lineWidth=14;c.stroke();c.strokeStyle='#82ffff';c.lineWidth=7;c.stroke()
    }
  }
  c.restore()
}
