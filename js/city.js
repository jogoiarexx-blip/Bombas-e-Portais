'use strict';
const citySheet=new Image();
function mirrorTile(w){
  const cell=tiles(w.player);
  return {x:W-1-cell.x,y:cell.y}
}
function mirrorBomb(w){
  if(w.done||w.recharge>0)return;
  const dst=mirrorTile(w);
  if(!w.free(dst.x,dst.y)||dst.x===6){
    w.emit('obstructed',dst);return
  }
  w.cooldown(3);w.player.plant=.24;
  w.bombs.push({...dst,echo:true,reach:2,ttl:1.6});
  w.emit('mirror',dst)
}
function lightSeal(w,b,t){
  const gem=w.seals.find(s=>same(s,t));
  if(gem.on)return;
  if(!b.echo){w.emit('onlyEcho',t);return}
  gem.on=true;w.lit++;w.emit('seal',gem);
  if(w.lit===3){
    w.grid[4][6]='.';w.emit('gate',{x:6,y:4})
  }
}
const cityRects=[
 [3,7,149,146],[156,5,154,149],[313,6,155,146],[469,6,149,148],
 [4,170,149,112],[155,185,155,89],[329,184,114,104],[492,166,106,132],
 [13,319,129,124],[167,315,128,130],[321,311,130,142],[477,310,130,143],
 [22,464,109,152],[171,469,120,145],[310,465,154,150],[466,478,154,130]
];
function cityFloor(c,w,rand){
  c.save();box(c,0,0,1400,1000,37,'#160e36');c.clip();
  // Contorno da cidade suspensa. A camada estática é criada só ao entrar na fase.
  for(let i=0;i<700;i++){
    const x=rand()*1400,y=rand()*1000;
    if(x>50&&x<1350&&y>50&&y<950)continue;
    oval(c,x,y,rand()*2.8,rand()*2.8,'#f7baff')
  }
  for(let side=0;side<4;side++){
    c.save();c.translate(700,500);c.rotate(side*Math.PI/2);
    const width=side%2?1000:1400,h=side%2?700:500;
    for(let x=-width/2;x<width/2;x+=30){
      const top=rand()*30+5;
      box(c,x,top-h,29,48,2,'#4b3474');
      box(c,x+1,top-h+2,26,46,1,'#261942');
      for(let i=0;i<4;i++)for(let k=0;k<3;k++)
        if(rand()<.56)box(c,x+5+k*7,top-h+6+i*9,4,5,1,i%2?'#77efd6':'#ffbd78')
    }
    c.restore()
  }
  c.restore();
  box(c,35,35,1330,930,16,'#190f27');box(c,39,39,1322,922,14,'#eca65e');
  box(c,44,44,1312,912,9,'#43205a');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*100+100,v=y*100+100,k=(x+y)%2;
    const g=c.createLinearGradient(u,v-50,u+23,v+49);
    const pair=x<6?(w.boss?['#825078','#593959']:['#9961a9','#6a447f']):x>6?(w.boss?['#535b92','#323858']:['#417e91','#305874']):['#77639b','#4d3c6e'];
    g.addColorStop(0,pair[0]);g.addColorStop(1,pair[1]);
    box(c,u-50,v-50,100,100,5,g);
    if(k)box(c,u-50,v-50,100,100,5,'#ffefd612');
    box(c,u-47,v-50,94,4,2,'#ffffff30');
    c.save();c.translate(u,v);c.rotate(Math.PI/4);
    for(const d of [-31,31])for(const e of [-31,31])box(c,d-4,e-4,8,8,1,'#ffc58050');
    box(c,-28,-28,56,56,4,'#e0b2ff0b');c.strokeStyle='#ffffff13';c.lineWidth=3;c.stroke();
    c.restore();
    if(x===6)box(c,u-3,v-50,6,100,0,'#adfdee80');
    if(w.tile(x,y)==='#'){
      oval(c,u,v+36,52,21,'#15092499');
      cel(c,citySheet,8,u,v-3,105,108)
    }
  }
}
function cityTiles(c,w,t){
  if(w.tile(6,4)==='g'){
    box(c,549,349,102,102,9,'#241139');
    for(let i=-2;i<=2;i++){
      box(c,595+19*i,350,10,100,4,'#b95d76');
      box(c,596+19*i,350,4,100,2,'#fcd596')
    }
    box(c,549,381,102,38,5,'#241139');
    for(let i=0;i<3;i++)oval(c,570+30*i,400,10,10,i<w.lit?'#65ffcc':'#e53687')
  }
  for(const a of w.seals){
    const x=a.x*100,y=a.y*100;
    shade(x,y,39);aura(c,x,y,79+Math.sin(t*4)*6,a.on?'#28ffc8':'#ff1769');
    cel(c,citySheet,a.on?11:10,x,y-5+Math.sin(t*4)*3,106,108);
    if(a.on){
      c.beginPath();c.moveTo(x-11,y-6);c.lineTo(x-2,y+5);c.lineTo(x+15,y-16);
      c.strokeStyle='#09464b';c.lineWidth=7;c.stroke()
    }
  }
}
function mirrorSight(c,w,t){
  if(w.recharge>0)return;
  const dst=mirrorTile(w),valid=dst.x!==6&&w.free(dst.x,dst.y);
  const x=dst.x*100,y=dst.y*100;
  c.save();c.translate(x,y);
  if(valid){
    const r=39+Math.sin(t*6)*3;
    oval(c,0,0,r,r,'#02263866');
    c.strokeStyle='#15152d';c.lineWidth=10;c.stroke();
    c.strokeStyle='#71ffdd';c.lineWidth=5;c.stroke();
    for(let j=0;j<4;j++){box(c,-4,-50,8,26,3,'#dcfffa');c.rotate(Math.PI/2)}
    if(!same(dst,w.exit)&&!w.mobs.some(m=>distance(m,dst)<.6)&&!w.pads.some(a=>same(a,dst)))
      cel(c,citySheet,12,0,0,46);
  }else{
    c.translate(26,25);oval(c,0,0,21,21,'#680d36');
    c.strokeStyle='#ffefd7';c.lineWidth=6;
    c.beginPath();c.moveTo(-9,-9);c.lineTo(9,9);c.moveTo(9,-9);c.lineTo(-9,9);c.stroke()
  }
  c.restore()
}
