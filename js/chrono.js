'use strict';
const chronoSheet=new Image(),lumaSheet=new Image();
function stopClock(w){
  if(w.done||w.recharge>0)return;
  w.stopped=3;w.cooldown(7);
  if(w.boss?.hp)w.boss.shield=false;
  w.emit('halt',tiles(w.player))
}
function tickClock(w,dt){
  w.recharge=Math.max(0,w.recharge-dt);
  if(w.stopped>0){
    w.stopped=Math.max(0,w.stopped-dt);
    if(w.stopped<1e-8){
      w.stopped=0;
      if(w.boss?.hp)w.boss.shield=true
    }
  }else{
    w.gearTime+=dt;
    const previous=Math.ceil(w.remaining);
    w.remaining=Math.max(0,w.remaining-dt);
    if(w.remaining<1e-8){
      w.remaining=0;w.done=true;w.emit('timeout',tiles(w.player));return false
    }
    if(w.remaining<=5&&previous!==Math.ceil(w.remaining))w.emit('tick',tiles(w.player))
  }
  return true
}
const chronoRects=[
 [1,2,151,151],[155,2,156,150],[312,2,156,151],[470,4,150,151],
 [0,174,151,121],[158,198,147,97],[313,162,146,135],[474,167,146,138],
 [9,315,135,135],[161,316,135,134],[329,309,117,149],[468,311,148,148],
 [14,464,125,153],[150,466,154,151],[306,463,162,157],[469,465,151,150]
];
const lumaRects=[
 [25,0,109,148],[186,0,101,149],[341,0,101,146],[497,0,102,149],
 [26,155,96,149],[184,155,88,148],[341,155,90,146],[498,155,85,149],
 [34,311,89,151],[190,311,84,151],[346,311,85,151],[500,311,84,151],
 [29,466,90,154],[169,474,115,146],[326,490,123,118],[476,466,133,141]
];
function chronoFloor(c,w,rand){
  const night=!!w.boss;
  box(c,0,0,1400,1000,38,'#150f16');
  box(c,6,6,1388,988,34,'#b27535');
  box(c,11,11,1378,978,30,'#392427');
  box(c,38,38,1324,924,14,'#e8b456');
  box(c,43,43,1314,914,12,'#241c23');
  for(let i=70;i<=1330;i+=18){
    for(let y of [18,962])box(c,i,y,4,i%90===16?20:10,1,'#f5cb7a')
  }
  for(let i=70;i<=930;i+=18){
    for(let x of [18,1362])box(c,x,i,i%90===16?20:10,4,1,'#f5cb7a')
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*100+100,v=y*100+100,k=(x+y)%2;
    const g=c.createLinearGradient(u-32,v-50,u+8,v+50);
    g.addColorStop(0,night?(k?'#487476':'#527e79'):(k?'#a9714b':'#bf8451'));
    g.addColorStop(1,night?(k?'#244750':'#32545a'):(k?'#754837':'#905737'));
    box(c,u-50,v-50,100,100,5,g);
    box(c,u-46,v-50,92,5,2,'#ffefb548');
    box(c,u-46,v+45,92,5,2,'#2d0d2255');
    for(let i=0;i<10;i++)oval(c,u+rand()*64-32,v+rand()*82-41,3+rand()*14,1,'#24030317',-.07);
    for(let dx of [-40,40])for(let dy of [-39,39]){
      oval(c,u+dx,v+dy,4,4,'#150c2055');oval(c,u+dx,v+dy-1,3,2,'#ffde7d66')
    }
    if(w.tile(x,y)==='#'){
      oval(c,u,v+37,53,22,'#131c23aa');
      cel(c,chronoSheet,8,u,v-4,104,108)
    }
  }
}
function chronoEdges(c,w){
  c.save();
  if(w.stopped){
    box(c,-54,-54,1308,908,11,'#33fee51b');
    c.strokeStyle='#72fff1';c.lineWidth=9;c.stroke()
  }
  for(const x of [-57,1257])for(const y of [-57,857]){
    c.save();c.translate(x,y);c.rotate(w.gearTime*(x>0?1:-1));
    for(let i=0;i<10;i++){
      c.rotate(tau/10);box(c,-7,-41,14,16,2,'#edaa3e')
    }
    oval(c,0,0,33,33,'#9d5823');oval(c,0,0,30,30,'#ffd278');
    oval(c,0,0,23,23,'#63391f');oval(c,0,0,14,14,w.stopped?'#83fff5':'#e9a134');
    c.restore()
  }
  c.restore()
}
function holdMark(c,x,y){
  oval(c,x,y,22,22,'#002c32');
  for(let dx of [-10,3])box(c,x+dx,y-10,7,20,1,'#75ffed')
}
