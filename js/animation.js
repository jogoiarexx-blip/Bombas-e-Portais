'use strict';
const heroSheet=new Image(),enemySheet=new Image(),sunSheet=new Image();
const foeRects=[
 [12,36,132,115],[166,13,135,128],[322,4,131,127],[477,26,132,123],
 [13,164,128,115],[154,192,156,86],[330,190,116,108],[465,181,154,94],
 [5,350,146,102],[163,332,139,121],[317,310,141,143],[472,351,142,102],
 [9,467,135,138],[161,467,145,139],[314,473,151,135],[470,474,141,135]
];
function cel(c,sheet,i,x,y,w,h=w,flip=false,angle=0){
  const rects=sheet===windSheet?windRects:sheet===tecoSheet?tecoRects:sheet===reefSheet?reefRects:sheet===chronoSheet?chronoRects:sheet===lumaSheet?lumaRects:sheet===citySheet?cityRects:sheet===stormSheet?stormRects:sheet===forgeSheet?forgeRects:sheet===snowSheet?snowRects:sheet===heroSheet?heroRects:sheet===enemySheet?foeRects:sunRects;
  let [u,v,a,b]=rects[i],k=sheet.width/620,f=Math.min(w/a,h/b);
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);if(angle)c.rotate(angle);
  c.drawImage(sheet,u*k,v*k,a*k,b*k,-a*f/2,-b*f/2,a*f,b*f);
  c.restore()
}
function stageIcon(id,w){return icon([0,10,28,16,43,32,58,48,75,64,90,80,106,96,139,128,171,160][id],w)}
function paintHero(c,p,t){
  let x=p.x*100,y=p.y*100;
  const sheet=p.teco?tecoSheet:p.luma?lumaSheet:heroSheet;
  const side=p.face===0||p.face===2,left=p.face===2,run=!!p.target;
  const beat=p.stride*2,pose=Math.floor(beat)%4;
  const step=run?Math.abs(Math.sin(beat*Math.PI/2)):0;
  shade(x,y,38-6*step);
  if(p.guard){c.save();oval(c,x,y-8,55,59,'#ffc42b2b');c.strokeStyle='#ffe868';c.lineWidth=5;c.stroke();c.restore()}
  if(p.inv>0){aura(c,x,y,77,'#fff998');c.globalAlpha=.76+.23*Math.sin(t*26)}
  if(p.roll){
    const [dx,dy]=dirs[p.face];
    for(let n=1;n<=3;n++)oval(c,x-dx*15*n,y+9-dy*15*n,31-4*n,29-4*n,'#fcf9cf4d');
    cel(c,sheet,14,x,y-7,93,93,left,p.rolling*tau*5);
  }else if(p.hit>0){
    const kick=Math.sin(p.hit/.35*Math.PI);
    cel(c,sheet,15,x,y-12-kick*16,112,111,left,-.18*kick)
  }else if(p.plant>0){
    cel(c,sheet,13,x,y-12,107,102,left)
  }else if(run){
    const frame=(side?0:p.face===1?4:8)+pose;
    cel(c,sheet,frame,x,y-11-5*step,side?118:108,110,left)
  }else{
    const breath=Math.sin(t*3.6);
    if(p.luma||p.teco)cel(c,sheet,p.face===3?9:side?1:12,x,y-11+breath*2,114,114,left);
    else if(p.face!==3&&p.still>.32&&t%3.9>3.72)cel(c,sheet,12,x,y-10,106,109);
    else if(side&&p.still<.32)cel(c,sheet,1,x,y-9+breath*2,113,108,left);
    else sprite(c,p.face===3?2:0,x,y-10+breath*2,108,110-breath*3)
  }
  c.globalAlpha=1
}
function paintMob(c,m,t,w){
  const x=m.x*100,y=m.y*100,left=m.face===2;
  const phase=t+m.phase, frame=Math.floor(phase*(m.type==='a'?10:6))%4;
  let f=frame;
  if(m.type==='d'){
    const dash=Math.sin(3*t+m.phase)>.78;
    shade(x,y,32);
    cel(c,windSheet,dash?7:[4,5,6,5][frame],x,y-12+Math.sin(phase*8)*7,98,94,left,.085*Math.cos(phase*7));
    return
  }
  if(m.type==='u'){
    shade(x,y,30);aura(c,x,y,56,'#ac48ff87');
    cel(c,reefSheet,[4,5,6,5][frame],x,y-16+Math.sin(phase*6)*8,95,92,left,.09*Math.cos(phase*6));
    return
  }
  if(m.type==='t'){
    const spring=Math.cos(3*t+m.phase)>.6;
    shade(x,y,36);
    cel(c,chronoSheet,[4,5,4,6][frame],x,y-7+(spring?8:4)*Math.sin(12*phase),98,87,left);
    if(w.stopped)holdMark(c,x,y-37);
    return
  }
  if(m.type==='r'){
    shade(x,y,31);
    const chase=distance(m,w.player)<3;
    if(chase)aura(c,x,y,66,'#fc207585');
    const flap=Math.floor(phase*(chase?10:6))%4;
    cel(c,citySheet,[4,5,6,5][flap],x,y-13+Math.sin(phase*6)*6,100,91,left,Math.cos(phase*5)*.08);
    return
  }
  if(m.type==='n'){
    const stunned=m.frozen>0;
    shade(x,y,29);
    if(stunned)aura(c,x,y,70,'#ffdc3b');
    cel(c,stormSheet,stunned?7:[4,5,4,6][frame],x,y-15+Math.sin(phase*6)*6,102,90,left);
    if(stunned)box(c,x-33,y+32,66*m.frozen/2.5,6,3,'#ffdf4b');
    return
  }
  if(m.type==='j'){
    shade(x,y,31);aura(c,x,y,56,'#ff621887');
    cel(c,forgeSheet,[4,5,6,5][frame],x,y-15+Math.sin(phase*8)*7,98,87,left);return
  }
  if(m.frozen>0){
    shade(x,y);cel(c,m.type==='w'?snowSheet:enemySheet,m.type==='w'?7:11,x,y,78);
    box(c,x-43,y-44,86,88,14,'#80faff88');box(c,x-41,y-43,82,6,3,'#fff');
    box(c,x-37,y+30,74*m.frozen/3,6,3,'#0055a3');return
  }
  if(m.type==='w'){
    const attack=distance(m,w.player)<2.5;
    shade(x,y,28);
    aura(c,x,y,56,'#c4ffff');
    cel(c,snowSheet,attack?6:[4,5,4,5][frame],x,y-11+Math.sin(phase*7)*7,91,85,left);return
  }
  if(m.type==='q'){
    if(m.wind>0){
      let [dx,dy]=dirs[m.face];
      for(let j=1;j<=4;j++){
        if(!w.free(m.x+j*dx,m.y+j*dy))break;
        const u=x+dx*j*100,v=y+dy*j*100;
        box(c,u-38,v-19,76,38,14,'#bd271997');
        c.save();c.translate(u,v);c.rotate(m.face*Math.PI/2);
        c.strokeStyle='#fff399';c.lineWidth=7;c.beginPath();c.moveTo(-8,-12);c.lineTo(7,0);c.lineTo(-8,12);c.stroke();c.restore()
      }
      aura(c,x,y,70,'#ff5124')
    }
    shade(x,y,39);
    f=m.sprinting?3:m.wind>0?2:[0,1,0,2][frame];
    cel(c,sunSheet,f+4,x,y-8+(m.wind>0?Math.sin(t*43)*3:0),99,91,left)
  }else if(m.type==='a'){
    const flap=phase*5*Math.PI;
    shade(x,y,29);
    cel(c,enemySheet,4+f,x,y-18+Math.cos(flap)*5,f%2?101:83,82,left)
  }else if(m.type==='m'){
    const jump=Math.max(0,Math.sin((phase*1.5%1)*tau-Math.PI*.45));
    shade(x,y,36-jump*8);
    cel(c,enemySheet,f,x,y-4-14*jump,84,83,left)
  }else{
    const bounce=Math.sin(phase*1.5*tau);
    shade(x,y,38+4*bounce);
    cel(c,enemySheet,8+f,x,y+[7,-2,-10,6][f],90,90,left)
  }
}
function paintBoss(c,w,t){
  const b=w.boss,metal=w.id===3;
  const pose=b.flash>.3?3:b.active>0?2:b.warning>0?1:0;
  const lunge=pose===2?10:pose===1?-7:0;
  const x=600+(b.flash>0?Math.sin(t*50)*b.flash*12:0);
  shade(600,400,124);
  if(metal) aura(c,x,352,180,b.shield?'#42fcff':'#ff852e');
  if(w.city)aura(c,x,349,164,b.hp>2?'#624ade':'#ea195f');
  cel(c,w.wind?windSheet:w.reef?reefSheet:w.timed?chronoSheet:w.city?citySheet:w.storm?stormSheet:w.forge?forgeSheet:w.cold?snowSheet:metal?sunSheet:enemySheet,(w.wind||metal||w.cold||w.forge||w.storm||w.city||w.timed||w.reef?0:12)+(w.city&&b.hp<=2&&pose===0?3:pose),x,350+lunge+Math.sin(4*t)*4,280,216);
  if(b.shield){
    c.save();c.strokeStyle='#91fffc';c.lineWidth=6;c.setLineDash([33,12]);c.lineDashOffset=-t*65;
    oval(c,x,350,145,111,'#73edff38');c.stroke();c.restore()
  }
  if(w.timed&&!b.shield){
    c.save();c.strokeStyle='#afffed';c.lineWidth=8;
    c.beginPath();c.arc(600,350,129,-Math.PI/2,tau*w.stopped/3-Math.PI/2);c.stroke();c.restore()
  }
  if(w.reef&&b.shield)targetMark(c,{weak:b.weak},t);
  if(w.forge||w.city)targetMark(c,b,t);
  const max=metal||w.forge||w.city?4:3;
  box(c,518,232,164,24,10,'#0b1f2c');
  for(let i=0;i<b.hp;i++)box(c,524+i*154/max,237,154/max-4,14,5,b.shield?'#54e6ff':'#ff5841')
}

const sunRects=[
 [10,20,135,125],[155,19,153,126],[310,13,154,132],[473,23,137,122],
 [16,169,127,128],[168,167,135,125],[321,166,134,129],[475,169,134,130],
 [15,322,125,125],[171,320,123,128],[325,320,126,127],[481,321,122,126],
 [10,474,135,133],[167,474,132,131],[319,472,135,132],[481,469,123,138]
];
function desertFloor(c,w,rand){
  const temple=w.id===3;
  c.fillStyle=temple?'#152138':'#933d29';c.fillRect(0,0,1400,1000);
  const rim=temple?'#253155':'#813b27',trim=temple?'#c49553':'#f59d57';
  box(c,6,6,1388,988,39,trim);box(c,10,10,1380,980,36,rim);
  function motif(x,y,angle,cap){
    c.save();c.translate(x,y);c.rotate(angle);
    if(cap)cel(c,sunSheet,temple?14:11,0,0,65);
    else{
      box(c,-46,-7,92,14,5,temple?'#131c39':'#562d2c');
      box(c,-38,-1,76,2,1,trim);
      c.rotate(Math.PI/4);
      box(c,-10,-10,20,20,2,trim);box(c,-6,-6,12,12,2,temple?'#1dd0ca':'#ffe091')
    }
    c.restore()
  }
  for(let side=0;side<=1;side++){
    for(let i=1;i<=13;i++)motif(i*100,side?975:25,0,false);
    for(let i=1;i<=9;i++)motif(side?1375:25,i*100,Math.PI/2,false);
  }
  box(c,38,39,1324,926,20,'#261e34');box(c,44,44,1312,912,15,temple?'#c98944':'#b77c37');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let a=50+x*100,b=50+y*100,alt=(x+y)%2;
    const g=c.createLinearGradient(a,b,a+35,b+100);
    g.addColorStop(0,temple?(alt?'#617792':'#556987'):(alt?'#ffe29b':'#fcd78d'));
    g.addColorStop(1,temple?(alt?'#425575':'#3b506b'):(alt?'#e8b365':'#e2a659'));
    box(c,a,b,100,100,6,g);
    box(c,a+5,b+1,90,3,2,'#fffbc033');
    if(temple){
      c.save();c.translate(a+50,b+50);c.rotate(Math.PI/4);
      c.strokeStyle='#ebd18825';c.lineWidth=3;c.strokeRect(-23,-23,46,46);c.restore()
    }else{
      for(let j=0;j<9;j++)oval(c,a+rand()*86+7,b+rand()*86+7,1+rand()*3,1+rand()*1.3,j%2?'#94492432':'#fff4bf85');
      if(rand()<.25)for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(a+23,b+45+9*j);c.quadraticCurveTo(a+49,b+26+9*j,a+73,b+46+9*j);
        c.strokeStyle='#bf71333d';c.lineWidth=3;c.stroke()
      }
    }
  }
  for(const u of [35,1365])for(const v of [33,967])motif(u,v,0,true);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.tile(x,y)==='#'){
    oval(c,100+x*100,135+y*100,52,21,'#180f2961');
    cel(c,sunSheet,temple?9:8,100+x*100,95+y*100,104,110)
  }
}
function solarTiles(c,w,t){
  for(const disc of w.discs){
    const x=disc.x*100,y=disc.y*100;
    aura(c,x,y,74+Math.sin(t*4)*9,disc.on?'#01fff1':'#ff8012');
    cel(c,sunSheet,disc.on?13:12,x,y,91);
    if(!disc.on){
      c.beginPath();c.arc(x,y,46,0,tau);c.lineWidth=3;c.strokeStyle='#fff2a2';c.stroke()
    }else{
      c.beginPath();c.moveTo(x-14,y);c.lineTo(x-2,y+13);c.lineTo(x+18,y-13);
      c.strokeStyle='#095c4e';c.lineWidth=8;c.stroke()
    }
  }
  for(const [x,y] of w.map.gates||[]){
    if(w.tile(x,y)!=='g')continue;
    box(c,x*100-48,y*100-48,96,96,10,'#463243');
    for(let i=-1;i<=1;i++)box(c,x*100+32*i-10,y*100-46,20,92,5,'#85624c');
    cel(c,sunSheet,14,x*100,y*100,77,77,false,t*.41)
  }
}
const heroRects=[
 [15,7,122,139],[177,8,113,139],[328,8,115,139],[488,8,112,139],
 [16,158,106,141],[172,158,106,141],[327,158,106,141],[483,158,106,141],
 [19,315,105,140],[178,315,102,140],[331,315,103,140],[489,315,101,140],
 [17,471,108,142],[160,480,141,135],[328,486,118,112],[477,472,127,140]
];
