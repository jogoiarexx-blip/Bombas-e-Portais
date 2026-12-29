'use strict';
const forgeSheet=new Image();
const forgeRects=[
 [1,2,153,149],[156,3,153,147],[310,8,155,146],[471,4,147,147],
 [2,160,151,130],[154,166,158,126],[315,174,145,130],[470,159,149,145],
 [5,314,146,143],[160,318,147,140],[311,310,153,149],[468,310,151,149],
 [6,466,128,153],[155,464,145,153],[309,463,156,156],[466,469,152,150]
];
function forgeFloor(c,w,rng){
  const boss=!!w.boss;
  box(c,0,0,1400,1000,34,'#1a0e24');
  box(c,8,8,1384,984,32,'#ed6440');
  box(c,12,12,1376,976,28,'#67273d');
  c.save();c.beginPath();c.roundRect(11,11,1378,978,28);c.clip();
  for(let j=0;j<1000;j++){
    const x=rng()*1400,y=rng()*1000;
    if(x>65&&x<1335&&y>60&&y<940)continue;
    oval(c,x,y,33+rng()*40,4+rng()*12,rng()>.5?'#e53c14':'#ff9125',rng()*2);
  }
  c.restore();
  box(c,37,37,1326,926,19,'#201029');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=50+x*100,v=50+y*100,k=(x+y)%2;
    const g=c.createLinearGradient(u,v,u+16,v+100);
    g.addColorStop(0,boss?(k?'#806171':'#73586e'):(k?'#b56d55':'#a95e48'));
    g.addColorStop(1,boss?(k?'#584259':'#503c54'):(k?'#83463b':'#804233'));
    box(c,u,v,100,100,6,g);box(c,u+5,v,90,4,2,'#ffbd8750');
    for(const dx of [10,90])for(const dy of [10,90]){
      oval(c,u+dx,v+dy,3,3,'#30243366');oval(c,u+dx,v+dy+2,2,1,'#ffd6b56b')
    }
    for(let n=0;n<5;n++)oval(c,u+15+rng()*69,v+15+rng()*69,1+rng()*5,1.5,'#270f3224',-.65)
  }
  for(const x of [34,1366])for(const y of [35,965])cel(c,forgeSheet,15,x,y,68);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.tile(x,y)==='#'){
    oval(c,x*100+100,y*100+135,54,20,'#130c26aa');
    cel(c,forgeSheet,8,x*100+100,y*100+95,106,110)
  }
}
function forgeTiles(c,w,t){
  for(const a of w.belts.values()){
    const x=a.x*100,y=a.y*100;
    c.save();c.translate(x,y);c.scale(a.dx,1);
    box(c,-50,-46,100,92,3,'#191b30');
    for(const i of [-41,36])box(c,-50,i,100,5,2,'#aba5a1');
    c.beginPath();c.rect(-50,-35,100,70);c.clip();
    for(let dx=-100+(t/.35*100)%50;dx<60;dx+=50){
      c.beginPath();c.moveTo(dx-11,-26);c.lineTo(dx+11,0);c.lineTo(dx-11,26);
      c.strokeStyle='#ffc145';c.lineWidth=12;c.stroke()
    }
    c.restore()
  }
  for(const f of w.furnaces){
    const x=f.x*100,y=f.y*100;
    const active=!f.off&&(!w.boss||w.boss.shield);
    if(active)aura(c,x,y,82+8*Math.sin(t*5),'#ffbf26');
    c.globalAlpha=active||f.off?1:.45;
    cel(c,forgeSheet,f.off?11:10,x,y-5,103);c.globalAlpha=1;
    if(!active&&!f.off){box(c,x-40,y+9,80,12,4,'#292335')}
  }
  for(const v of w.vents){
    const x=v.x*100,y=v.y*100,hot=v.heat>=5,warning=v.heat>3.4;
    box(c,x-44,y-43,88,86,11,warning?'#ff6729':'#443343');
    box(c,x-38,y-37,76,74,8,'#22182c');
    for(let i=-2;i<=2;i++)box(c,x+i*14-4,y-30,8,60,4,warning?'#ff6524':'#a65542');
    if(hot){aura(c,x,y,78,'#ff671a');cel(c,forgeSheet,13,x,y-11,102,110+Math.sin(t*23)*9)}
    else if(warning){
      oval(c,x,y,30,30,'#a22021');c.fillStyle='#fff5b4';c.font='50px League';c.textAlign='center';c.fillText('!',x,y+18)
    }
  }
}
function targetMark(c,b,t){
  if(b.shield)return;
  const x=b.weak*100,k=b.weak===5?1:-1;
  c.save();c.translate(x,355);c.scale(k,1);
  box(c,-50,-100,95,192,14,'#ffc3002d');
  c.lineWidth=6;c.strokeStyle='#ffe16b';c.stroke();
  c.translate(-31+6*Math.sin(t*7),0);
  c.beginPath();c.moveTo(-10,-21);c.lineTo(19,0);c.lineTo(-10,21);c.closePath();
  c.strokeStyle='#582821';c.lineWidth=9;c.stroke();c.fillStyle='#fff279';c.fill();c.restore()
}
