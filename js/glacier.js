'use strict';
const snowSheet=new Image();
const snowRects=[
 [3,4,151,148],[157,3,152,150],[311,18,154,136],[468,3,150,150],
 [19,160,118,144],[156,175,145,118],[317,162,144,140],[477,164,130,139],
 [6,314,143,139],[162,312,140,145],[315,312,144,144],[472,313,139,145],
 [9,464,138,154],[156,467,147,148],[310,464,155,154],[472,467,143,150]
];
function iceFloor(c,w,rand){
  const dark=w.id===5;
  box(c,0,0,1400,1000,35,'#122949');
  box(c,6,6,1388,988,34,dark?'#7d9bf1':'#d7ffff');
  box(c,11,11,1378,978,33,dark?'#383270':'#3c77a7');
  for(let side=0;side<=1;side++){
    for(let i=1;i<=13;i++)snowTrim(i*100,side?973:27,0);
    for(let i=1;i<=9;i++)snowTrim(side?1373:27,i*100,Math.PI/2)
  }
  function snowTrim(x,y,r){
    c.save();c.translate(x,y);c.rotate(r);
    box(c,-46,-5,92,10,4,'#071f5955');
    c.rotate(Math.PI/4);box(c,-11,-11,22,22,4,'#143774');box(c,-8,-8,16,16,2,'#95fffe');
    c.restore()
  }
  box(c,42,42,1316,916,16,'#1e466c');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x*100+50,v=y*100+50,odd=(x+y)%2;
    const g=c.createLinearGradient(u,v,u+30,v+100);
    g.addColorStop(0,dark?(odd?'#768dcd':'#849dd8'):(odd?'#c6f2ff':'#e0fbff'));
    g.addColorStop(1,dark?(odd?'#4a589b':'#526caf'):(odd?'#81bddc':'#91cdea'));
    box(c,u,v,100,100,5,g);
    box(c,u+6,v+1,88,3,2,'#ffffff66');
    for(let i=0;i<6;i++)oval(c,u+rand()*87+6,v+rand()*86+6,rand()*3+1,2,'#ffffff69');
    c.fillStyle='#ffffff2d';c.beginPath();c.moveTo(u+9,v+7);c.lineTo(u+62,v+7);c.lineTo(u+9,v+55);c.fill()
  }
  for(const x of [39,1361])for(const y of [36,964])cel(c,snowSheet,dark?13:15,x,y,76,76);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.tile(x,y)==='#'){
    oval(c,x*100+100,y*100+135,53,20,'#0c265b70');
    cel(c,snowSheet,8,x*100+100,y*100+94,108,112)
  }
}
function iceWater(c,w,t){
  for(const a of w.water){
    const x=a.x*100,y=a.y*100;
    if(a.ice){
      box(c,x-50,y-50,100,100,6,'#55e9fd');
      box(c,x-46,y-46,92,92,5,'#90faff');
      c.strokeStyle='#efffff';c.lineWidth=4;
      c.beginPath();c.moveTo(x-33,y+4);c.lineTo(x+5,y-32);c.moveTo(x-26,y+19);c.lineTo(x+30,y-35);c.stroke()
    }else{
      box(c,x-50,y-50,100,100,0,'#123677');
      box(c,x-45,y-50,90,100,2,'#1661a1');
      for(let j=0;j<3;j++){
        const v=y-35+j*32+Math.sin(t*3+a.y+j)*6;
        c.strokeStyle=j===1?'#86f7ff':'#449bd9';c.lineWidth=5;c.beginPath();c.moveTo(x-33,v);
        c.quadraticCurveTo(x-17,v-13,x,v);c.quadraticCurveTo(x+17,v+13,x+33,v);c.stroke()
      }
    }
  }
}
function iceEffects(c,w,t){
  const f=w.frost;
  if(f){
    const x=f.x*100,y=f.y*100;
    if(!f.fired){
      oval(c,x,y,250,250,'#96ffff41');cel(c,snowSheet,12,x,y-21,95);
    }else{
      const progress=(f.age-.35)/.53;
      c.save();c.globalAlpha=Math.max(0,1-progress);
      aura(c,x,y,285,'#d2ffff');
      for(let k=0;k<3;k++){
        c.beginPath();c.arc(x,y,(1-(1-progress)**4)*(245-k*33),0,tau);
        c.strokeStyle=k===1?'#6af5ff':'white';c.lineWidth=7;c.stroke()
      }
      c.restore()
    }
  }
  for(let n=0;n<39;n++){
    const x=(n*623+t*12+Math.sin(t+n)*15)%1400-100;
    const y=(n*251+t*(18+n%6*6))%1000-100;
    oval(c,x,y,2+n%3,2+n%3,'#ffffffad')
  }
}
