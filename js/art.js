'use strict';
const board=document.getElementById('board'),ctx=board.getContext('2d'),atlas=new Image();
const frames=[
[8,4,126,144],[153,5,134,144],[315,4,109,144],[456,5,131,141],
[13,164,126,130],[160,165,129,129],[311,150,127,145],[458,146,137,152],
[2,307,143,135],[146,328,155,92],[300,301,150,147],[451,306,149,139],
[1,451,147,145],[153,453,143,139],[304,466,142,130],[481,450,86,147]];
const tau=Math.PI*2;
function sprite(c,i,x,y,w,h=w,rot=0,flip=false){
  let [sx,sy,sw,sh]=frames[i],ratio=Math.min(w/sw,h/sh);
  c.save();c.translate(x,y);c.rotate(rot);if(flip)c.scale(-1,1);
  c.drawImage(atlas,sx*2,sy*2,sw*2,sh*2,-sw*ratio/2,-sh*ratio/2,sw*ratio,sh*ratio);c.restore()
}
function icon(i,w,dim=false){
  const wind=i>=160,teco=i>=144,reef=i>=128,bunny=i>=112,chrono=i>=96,city=i>=80,storm=i>=64,forge=i>=48,ice=i>=32,desert=i>=16;
  const [sx,sy,sw,sh]=wind?windRects[i-160]:teco?tecoRects[i-144]:reef?reefRects[i-128]:bunny?lumaRects[i-112]:chrono?chronoRects[i-96]:city?cityRects[i-80]:storm?stormRects[i-64]:forge?forgeRects[i-48]:ice?snowRects[i-32]:desert?sunRects[i-16]:frames[i],k=w/Math.max(sw,sh);
  const skin=wind?'background-image:var(--wind-sheet);':teco?'background-image:var(--teco-sheet);':reef?'background-image:var(--reef-sheet);':bunny?'background-image:var(--luma-sheet);':chrono?'background-image:var(--chrono-sheet);':city?'background-image:var(--city-sheet);':storm?'background-image:var(--storm-sheet);':forge?'background-image:var(--forge-sheet);':ice?'background-image:var(--snow-sheet);':desert?'background-image:var(--sun-sheet);':'';
  return '<i aria-hidden="true" class="pic '+(dim?'dim':'')+'" style="'+skin+'width:'+sw*k+'px;height:'+sh*k+'px;background-size:'+(desert?620:600)*k+'px;background-position:'+(-sx*k)+'px '+(-sy*k)+'px"></i>'
}
function oval(c,x,y,w,h,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()
}
function aura(c,x,y,r,color){
  let g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function box(c,x,y,w,h,r,col){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function surface(w){
  const layer=document.createElement('canvas');layer.width=1400;layer.height=1000;
  const c=layer.getContext('2d'),night=w.id;
  let seed=342;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  if(w.wind){windFloor(c,w,rand);return layer}
  if(w.reef){reefFloor(c,w,rand);return layer}
  if(w.timed){chronoFloor(c,w,rand);return layer}
  if(w.city){cityFloor(c,w,rand);return layer}
  if(w.storm){stormFloor(c,w,rand);return layer}
  if(w.forge){forgeFloor(c,w,rand);return layer}
  if(w.cold){iceFloor(c,w,rand);return layer}
  if(w.id>=2){desertFloor(c,w,rand);return layer}
  const pick=a=>a[Math.floor(rand()*a.length)];
  c.fillStyle=night?'#111f3c':'#0d432f';c.fillRect(0,0,1400,1000);
  const greens=night?['#173f59','#135065','#246971','#297c86','#204767']:['#16633e','#2f8141','#44963c','#76ac37','#1d733a'];
  for(let n=0;n<2300;n++){
    let x=rand()*1400,y=rand()*1000;
    if(x>70&&x<1330&&y>70&&y<930)continue;
    let a=rand()*tau,r=15+rand()*36;
    oval(c,x,y+4,r,r*.44,'#011b24a0',a);oval(c,x,y,r,r*.43,pick(greens),a);
    oval(c,x,y,r*.78,r*.055,'#e0ff9a37',a);
    if(rand()<.16){
      for(let j=0;j<5;j++)oval(c,x+Math.cos(j*tau/5)*6,y+Math.sin(j*tau/5)*6,5,5,night?'#ab96fc':'#fff0bc');
      oval(c,x,y,4,4,'#ff9923')
    }
  }
  box(c,42,43,1316,925,23,'#04232c');box(c,46,46,1308,908,18,night?'#19334b':'#4c8034');
  c.translate(100,100);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let u=x*100,v=y*100;
    let g=c.createLinearGradient(u-40,v-50,u+35,v+50);
    const k=(x+y)%2;
    g.addColorStop(0,night?(k?'#367288':'#397d8e'):(k?'#a5ca54':'#b5d765'));
    g.addColorStop(1,night?(k?'#305871':'#366079'):(k?'#7ca83c':'#86b543'));
    box(c,u-50,v-50,100,100,9,g);box(c,u-45,v-49,90,3,2,'#faffc91c');
    for(let j=0;j<17;j++)oval(c,u+rand()*90-45,v+rand()*90-45,1+rand()*4,1+rand()*2,j%2?'#11291914':'#fffca22b');
    if(rand()<.35){
      let a=u+rand()*62-31,b=v+rand()*56-28;
      for(let i=-1;i<=1;i++)oval(c,a+5*i,b,2.8,8,night?'#a0f4df45':'#357b258c',i*.65)
    }
    if(rand()<.15)for(let j=0;j<3;j++)oval(c,u+rand()*60-30,v+rand()*60-30,3,3,'#fff9bf99')
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(w.tile(x,y)==='#'){
    oval(c,x*100,y*100+34,53,22,'#04253166');
    sprite(c,night?6:4,x*100,y*100-7,105,113)
  }
  return layer
}
const shade=(x,y,r=40)=>oval(ctx,x,y+31,r,r*.35,'#031d3069');
class View{
  constructor(world){
    this.w=world;this.ground=surface(world);this.particles=[];this.defeated=[];this.shake=0
  }
  burst(name,t){
    if(name==='kill')this.defeated.push({...t,age:0});
    if(name==='fall')this.defeated.push({boss:true,age:0});
    let colors={gust:"#77ffdd",lantern:"#ffd537",shell:'#67fafd',crack:'#b1f4ff',pearl:'#fff4bf',mini:'#ffe896',glass:'#ffdc56',halt:'#5cffff',seal:'#4bfcca',mirror:'#57fbff',crown:'#ffc22f',beacon:'#fff71d',pulse:'#78eaff',stove:'#77ffb3',shieldUp:'#52ddff',armor:'#ffe855',guard:'#ffe355',bird:'#ffda36',chill:'#7fffff',bridge:'#adffff',gate:'#ffd284',solar:'#48ffed',unshield:'#65ffec',blocked:'#69e8ff',wood:'#ffb63a',boom:'#ffea65',fall:'#ff9234',kill:'#ffb6e6',strike:'#fff36b',gem:'#84ffff',life:'#ff5766',open:'#aeffdd',warp:'#d998ff',hurt:'#ff6647',dash:'#deffec',extra:'#ffffff',power:'#ffda62'};
    if(!colors[name])return;
    if(['boom','hurt','strike','fall'].includes(name))this.shake=name==='boom'?5:9;
    const count=name==='fall'?75:name==='dash'?5:17;
    for(let i=0;i<count;i++){
      let a=Math.random()*tau,r=40+Math.random()*230;
      this.particles.push({x:t.x*100,y:t.y*100,dx:r*Math.cos(a),dy:r*Math.sin(a)-50,col:colors[name],ttl:.28+Math.random()*.42})
    }
  }
  draw(dt){
    const c=ctx,w=this.w,p=w.player,t=w.time,s=Math.sin(t*4);
    c.save();c.drawImage(this.ground,0,0);c.translate(100,100);
    this.shake=Math.max(0,this.shake-dt*30);
    board.style.transform=this.shake?'translate('+Math.sin(t*140)*this.shake*.55+'px,'+Math.cos(t*97)*this.shake*.4+'px)':'';
    if(w.wind)windTiles(c,w,t);else if(w.reef)reefTiles(c,w,t);else if(w.timed)chronoEdges(c,w);else if(w.city)cityTiles(c,w,t);else if(w.storm)stormTiles(c,w,t);else if(w.forge)forgeTiles(c,w,t);else if(w.cold)iceWater(c,w,t);else if(w.id>=2)solarTiles(c,w,t);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const cell=w.tile(x,y);
      if(cell!=='b'&&cell!=='c'&&cell!=='k'&&cell!=='G')continue;
      let u=x*100,v=y*100;shade(u,v,47);if(w.wind)cel(c,windSheet,9,u,v-3,100);else if(w.reef)cel(c,reefSheet,9,u,v-3,101);else if(w.timed){
        cel(c,chronoSheet,9,u,v-4,99);
        if(cell==='G'){
          aura(c,u,v,84,'#01f7af');oval(c,u,v,33,36,'#0d2629');cel(c,chronoSheet,10,u,v-4,60,72)
        }
      }else if(w.city)cel(c,citySheet,9,u,v-3,101);else if(w.storm)cel(c,stormSheet,9,u,v-3,102);else if(w.forge)cel(c,forgeSheet,9,u,v-3,99);else if(w.cold){if(cell==='k')aura(c,u,v,86,'#ffcf32');cel(c,snowSheet,cell==='k'?10:9,u,v-3,99)}else if(w.id>=2)cel(c,sunSheet,10,u,v-3,98);else sprite(c,5,u,v-3,94);
      if(cell==='c'){
        aura(c,u,v,69+s*8,'#00eaff');oval(c,u,v,24,29,'#002a47c9');sprite(c,15,u,v-2+s*3,46,55)
      }
    }
    for(const pad of w.pads){
      let x=pad.x*100,y=pad.y*100;
      oval(c,x,y,44,40,'#241452');aura(c,x,y,62,'#bf49ff');
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(x,y,37,t*2+i*tau/3,t*2+i*tau/3+1.75);c.lineWidth=6;c.strokeStyle='#f2b9ff';c.stroke()
      }
      c.fillStyle='#fff';c.textAlign='center';c.font='bold 47px sans-serif';c.fillText('⇄',x,y+14)
    }
    let ex=w.exit.x*100,ey=w.exit.y*100;
    if(w.open){aura(c,ex,ey,108,'#02ffd2');if(w.cold||w.forge||w.storm||w.city||w.timed||w.reef)cel(c,w.reef?reefSheet:w.timed?chronoSheet:w.city?citySheet:w.storm?stormSheet:w.forge?forgeSheet:snowSheet,14,ex,ey,105+s*5,105+s*5,false,t);else sprite(c,12,ex,ey,102+s*6,102+s*6,t)}
    else{
      if(w.cold||w.forge||w.storm||w.city||w.timed||w.reef)cel(c,w.reef?reefSheet:w.timed?chronoSheet:w.city?citySheet:w.storm?stormSheet:w.forge?forgeSheet:snowSheet,14,ex,ey,94);else sprite(c,12,ex,ey,90);oval(c,ex,ey,36,36,'#052536ed');
      c.strokeStyle='#ffecad';c.lineWidth=6;c.beginPath();c.arc(ex,ey-6,10,Math.PI,tau);c.stroke();
      box(c,ex-16,ey-6,32,24,5,'#ffd75d');oval(c,ex,ey+5,4,6,'#723e13')
    }
    for(let i of w.items){
      if(i.type==='pearl')continue;
      let x=i.x*100,y=i.y*100;shade(x,y,27);
      aura(c,x,y,52,i.type==='gem'?'#4dffff':'#fff5b6');y+=s*4;
      if(i.type==='glass'){aura(c,x,y,71,'#4affe1');cel(c,chronoSheet,10,x,y-6,79,80,false,s*.15)}else if(i.type==='bird'){cel(c,snowSheet,11,x,y-8,83,82,false,s*.1)}else if(i.type==='power'||i.type==='extra'){
        oval(c,x,y,31,31,'#fff3c8');oval(c,x,y,27,27,i.type==='power'?'#eb651c':'#3561ab');
        if(i.type==='extra')sprite(c,7,x,y,41);
        else{c.fillStyle='white';c.font='bold 40px sans-serif';c.textAlign='center';c.fillText('✦',x,y+14)}
      }else sprite(c,i.type==='gem'?15:14,x,y,60,i.type==='gem'?76:60)
    }
    let b=w.boss;
    if(b?.hp){
      paintBoss(c,w,w.timed?w.gearTime:t);
      if(b.active>0||b.warning>0)for(let a of b.areas){
        let x=a.x*100,y=a.y*100;
        box(c,x-49,y-49,98,98,10,'#cc152079');
        if(b.warning>0){
          box(c,x-46,y-46,92,92,8,Math.sin(t*16)>0?'#ff304643':'#ffab3e40');
          c.fillStyle='#fff4ca';c.textAlign='center';c.font='56px League';c.fillText('!',x,y+18)
        }else if(w.wind){cel(c,windSheet,13,x,y-7+7*Math.sin(t*21),97,103,false,.14*Math.cos(t*20))}else if(w.reef){cel(c,reefSheet,13,x,y-6+Math.sin(t*12)*7,110,111)}else if(w.timed){cel(c,chronoSheet,13,x,y,92,92,false,w.gearTime*7)}else if(w.city){cel(c,citySheet,13,x,y-9,99,111)}else if(w.storm){cel(c,stormSheet,13,x,y-10,104,110)}else if(w.forge){cel(c,forgeSheet,13,x,y-11,105,112)}else if(w.cold){cel(c,snowSheet,13,x,y-10,100,110)}else if(w.id===3){
          cel(c,sunSheet,14,x,y,93,93,false,t*9)
        }else{
          for(let i=-1;i<=1;i++){
            c.beginPath();c.moveTo(x+i*27-18,y+40);c.quadraticCurveTo(x+i*27+6,y+14,x+i*27-9,y-39+i*12);c.lineTo(x+i*27+17,y+40);c.closePath();c.strokeStyle='#651430';c.lineWidth=7;c.stroke();c.fillStyle='#fd772f';c.fill()
          }
        }
      }
    }
    for(let bomb of w.bombs){
      let x=bomb.x*100,y=bomb.y*100;
      for(let a of w.rays(bomb)){
        let u=a.x*100,v=a.y*100;
        box(c,u-47,v-47,94,94,11,bomb.ttl<.76?'#ff292e78':'#ff7a1438');
        oval(c,u,v,7,7,'#ffed94')
      }
      if(bomb.slide)x-=100*bomb.slide*Math.max(0,1-(t-bomb.slidAt)/.15);
      if(bomb.swept!=null){
        const f=bomb.flight||bomb.trail;
        const slide=Math.max(0,1-(t-bomb.swept)/.085);
        x-=f.dx*100*slide;y-=f.dy*100*slide;
        if(slide||bomb.flight)cel(c,windSheet,12,x-f.dx*42,y-f.dy*42,91,86,f.dx<0,f.dy*Math.PI/2);
        aura(c,x,y,89,'#52ffce')
      }
      shade(x,y);aura(c,x,y,65,'#ff913d');
      const size=(bomb.mini?51:78)+7*Math.sin(t*(bomb.ttl<.8?30:13));
      if(w.festivalSkin&&!bomb.echo)cel(c,windSheet,14,x,y,size+10);else if(w.reef)cel(c,reefSheet,12,x,y,size+9);else if(w.timed)cel(c,chronoSheet,12,x,y,size+7);else if(bomb.echo)cel(c,citySheet,12,x,y,size+9);else if(w.forge)cel(c,forgeSheet,12,x,y,size,size);else sprite(c,7,x,y,size);
      box(c,x-33,y+34,66,9,4,'#310d22');box(c,x-31,y+36,62*bomb.ttl/(bomb.echo||bomb.mini?1.6:2.1),5,3,bomb.echo?'#72ffea':'#ffeb5b')
    }
    for(let m of w.mobs)paintMob(c,m,w.timed?w.gearTime:t,w);
    this.defeated=this.defeated.filter(m=>{
      m.age+=dt;
      const f=m.age/(m.boss?.8:.5);
      if(f>=1)return false;
      c.save();c.globalAlpha=1-f*f;
      if(m.boss){
        const size=225*(1-f);
        cel(c,w.wind?windSheet:w.reef?reefSheet:w.timed?chronoSheet:w.city?citySheet:w.storm?stormSheet:w.forge?forgeSheet:w.cold?snowSheet:w.id===3?sunSheet:enemySheet,w.id>=3?3:15,600,350+45*f,size,size,false,f*3)
      }else{
        const size=86*(1-f*.64);
        cel(c,m.type==='d'?windSheet:m.type==='u'?reefSheet:m.type==='t'?chronoSheet:m.type==='r'?citySheet:m.type==='n'?stormSheet:m.type==='j'?forgeSheet:m.type==='w'?snowSheet:m.type==='q'?sunSheet:enemySheet,({d:7,u:7,t:7,r:7,n:7,j:7,w:7,m:3,s:11,a:6,q:7})[m.type],m.x*100,m.y*100-85*Math.sin(f*Math.PI),size,size,false,f*5)
      }
      c.restore();return true
    });
    for(let a of w.fire){
      let x=a.x*100,y=a.y*100,k=Math.min(1,a.ttl*5);
      aura(c,x,y,99*k,'#ffd12d');oval(c,x,y,58*k,58*k,'#ff661bd9');
      for(let i=0;i<6;i++)oval(c,x+Math.cos(i*tau/6+t*6)*31*k,y+Math.sin(i*tau/6+t*6)*31*k,26*k,26*k,'#ffb715');
      oval(c,x,y,37*k,37*k,'#fffbc1')
    }
    let x=p.x*100,y=p.y*100;
    paintHero(c,p,t);
    if(w.wind)windSight(c,w,t);
    if(w.reef)jetSight(c,w,t);
    if(w.city&&!w.open)mirrorSight(c,w,t);
    if(w.cold)iceEffects(c,w,t);
    if(t<3.4){
      c.beginPath();c.moveTo(x-13,y-84+s*5);c.lineTo(x+13,y-84+s*5);c.lineTo(x,y-68+s*5);c.fillStyle='#ffdf47';c.fill()
    }
    this.particles=this.particles.filter(a=>{
      a.ttl-=dt;a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=380*dt;
      if(a.ttl<=0)return false;
      c.globalAlpha=Math.min(1,a.ttl*5);oval(c,a.x,a.y,5,9,a.col,a.ttl*10);return true
    });
    c.restore()
  }
}
