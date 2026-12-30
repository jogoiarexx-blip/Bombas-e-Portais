'use strict';
const windSheet=new Image();
const windRects=[
 [0,4,152,145],[156,3,153,148],[312,2,152,151],[468,4,151,147],
 [2,165,149,121],[161,165,145,124],[316,172,140,124],[466,162,150,131],
 [9,317,142,138],[167,318,135,134],[330,311,107,148],[464,312,151,148],
 [8,475,144,128],[163,466,137,142],[323,465,126,143],[476,473,119,141]
];
// The targeted edge rotates after every successful shot.
function dragonEdge(b){
  return [{x:7,y:4,dx:-1,dy:0},{x:6,y:4,dx:0,dy:-1},{x:5,y:4,dx:1,dy:0}][b.hp-1]
}
function windPath(w,origin){
  if(w.open)return null;
  const edge=w.boss&&dragonEdge(w.boss);
  let best=null;
  for(const [dx,dy] of dirs){
    if(edge&&(dx!==edge.dx||dy!==edge.dy))continue;
    for(let i=1;i<=7&&(!best||i<best.length);i++){
      const x=origin.x+dx*i,y=origin.y+dy*i;
      if(w.free(x,y))continue;
      if(i>=2&&(edge?x===edge.x&&y===edge.y:w.lamps.some(a=>!a.on&&a.x===x&&a.y===y))){
        best={x,y,dx,dy,length:i,origin}
      }
      break
    }
  }
  return best
}
function windAim(w){
  // Prefer the newest bomb with a clear shot. The dotted line previews placement.
  for(let i=w.bombs.length-1;i>=0;i--){
    const bomb=w.bombs[i];
    if(bomb.launched)continue;
    const path=windPath(w,bomb);
    if(path)return {...path,bomb}
  }
  const p=tiles(w.player);
  return w.canPlant()&&w.free(p.x,p.y)?windPath(w,p):null
}
function launchWind(w){
  if(w.done||w.open||w.recharge>0)return;
  const shot=windAim(w);
  if(!shot?.bomb){
    w.emit(shot?'needBomb':'windAlign',tiles(w.player));return
  }
  const {bomb,dx,dy,length}=shot;
  bomb.launched=true;bomb.flight={dx,dy,left:length-1,wait:0};
  w.cooldown(2);w.emit('gust',bomb)
}
function advanceWind(w,dt){
  for(const b of w.bombs){
    const f=b.flight;
    if(!f||b.ttl<=0||(f.wait-=dt)>0)continue;
    const x=b.x+f.dx,y=b.y+f.dy;
    if(w.free(x,y)){
      b.x=x;b.y=y;b.swept=w.time;
      if(w.fire.some(t=>same(b,t)))b.ttl=0;
      f.wait+=.085;
      if(--f.left)continue
    }
    b.trail=f;b.flight=null;b.ttl=Math.min(b.ttl,.46)
  }
}
function lightLantern(w,b,t){
  const lamp=w.lamps.find(a=>same(t,a));
  if(lamp.on)return;
  if(!b.launched){w.emit('useWind',t);return}
  lamp.on=true;w.lit++;w.emit('lantern',t)
}

function windFloor(c,w,rand){
  const night=!!w.boss;
  c.save();
  box(c,0,0,1400,1000,32,'#261436');c.clip();
  box(c,6,6,1388,986,30,'#f5ba65');box(c,10,10,1380,978,27,'#67233b');
  box(c,13,13,1374,969,25,night?'#273859':'#a23a40');
  box(c,38,37,1324,927,15,'#f8bd62');box(c,44,43,1312,915,10,'#411931');
  for(let j=0;j<2;j++){
    for(let i=0;i<33;i++){
      const x=60+40*i,y=j?973:25;
      for(const v of [1,-1])oval(c,x+v*8,y,10,3,'#ffcd815b',v*.6)
    }
    for(let i=0;i<23;i++){
      const x=j?1374:25,y=60+i*40;
      for(const v of [1,-1])oval(c,x,y+v*8,3,10,'#ffcd815b',v*.6)
    }
  }
  c.translate(100,100);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*100,v=y*100,k=(x+y)%2;
    const g=c.createLinearGradient(u,v-50,u+5,v+50);
    g.addColorStop(0,night?(k?'#55719b':'#618daa'):(k?'#db9865':'#ebb376'));
    g.addColorStop(1,night?(k?'#3d507d':'#405e89'):(k?'#b5694d':'#cb7853'));
    box(c,u-50,v-50,100,100,2,g);
    box(c,u-49,v-49,98,3,1,'#fffac535');
    for(let n=0;n<11;n++)oval(c,u-30+rand()*60,v-43+rand()*85,6+rand()*13,1.4,n%2?'#41173114':'#ffdaae22');
    for(const side of [-1,1])oval(c,u+side*42,v+40,2.4,2.4,'#140f2338');
    if(rand()<.26){
      const a=u-30+rand()*60,b=v-32+rand()*64;
      for(let j=0;j<5;j++){
        const rot=j*tau/5;
        oval(c,a+8*Math.cos(rot),b+8*Math.sin(rot),8,4,'#ffeaeb50',rot)
      }
      oval(c,a,b,3,3,'#ffdc7699')
    }
    if(w.tile(x,y)==='#'){
      oval(c,u,v+32,51,23,'#32162d77');cel(c,windSheet,8,u,v-5,108,107)
    }
  }
  c.restore()
}
function windTiles(c,w,t){
  for(const lamp of w.lamps){
    const x=lamp.x*100,y=lamp.y*100;
    shade(x,y,37);
    if(lamp.on)aura(c,x,y,104,'#ffde3d');
    cel(c,windSheet,lamp.on?11:10,x,y-6+Math.sin(3*t+x)*4,103,106,false,.08*Math.sin(t*3+y))
  }
  for(let j=0;j<22;j++){
    const x=(j*213+42*t)%1400-100,y=(j*157+27*t)%1000-100;
    oval(c,x+14*Math.sin(t+j),y,7,3,'#ffdce9aa',j+2*t)
  }
}
function windSight(c,w,t){
  if(w.open)return;
  const shot=w.recharge<=0&&windAim(w);
  if(w.boss?.hp){
    const a=dragonEdge(w.boss);
    c.save();c.translate(a.x*100,a.y*100);c.rotate(Math.atan2(a.dy,a.dx));
    c.translate(-52+5*Math.sin(6*t),0);
    c.beginPath();c.moveTo(-27,-29);c.lineTo(14,0);c.lineTo(-27,29);c.closePath();
    c.lineWidth=10;c.strokeStyle='#422036';c.stroke();c.fillStyle='#ffe74a';c.fill();
    c.restore()
  }
  if(!shot)return;
  const {x,y,dx,dy,length,bomb}=shot;
  c.save();c.translate(x*100,y*100);c.rotate(Math.atan2(dy,dx));
  c.strokeStyle='#043f42';c.lineWidth=14;c.lineJoin='round';
  c.beginPath();
  for(let i=60+(t*77)%40;i<100*length-40;i+=40){
    c.moveTo(-i-11,-12);c.lineTo(-i,0);c.lineTo(-i-11,12)
  }
  c.stroke();c.lineWidth=7;c.strokeStyle=bomb?'#ffed6f':'#70ffdb';c.stroke();
  if(!w.boss){
    c.beginPath();c.arc(0,0,48,0,tau);
    c.lineWidth=6;c.stroke()
  }
  c.restore()
}
