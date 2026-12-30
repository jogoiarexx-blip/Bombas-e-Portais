'use strict';
const stormSheet=new Image();
const stormRects=[
 [0,10,154,137],[156,9,153,137],[310,0,158,160],[469,10,149,137],
 [7,187,142,98],[159,172,147,110],[325,197,124,94],[472,165,144,123],
 [14,321,128,127],[171,322,117,126],[334,316,105,142],[470,296,149,164],
 [22,465,111,143],[163,466,140,153],[307,467,158,145],[487,474,118,127]
];
function targetTower(w){return w.boss?.shield?w.towers[(3-w.boss.hp)%2]:null}
function pulse(w){
  if(w.recharge>0||w.done)return;
  const origin=tiles(w.player),hit=[origin],target=targetTower(w);
  w.arc={origin,ends:[],age:0};w.cooldown(3);w.emit('pulse',origin);
  for(const [dx,dy] of dirs){
    let last=origin;
    for(let i=1;i<W;i++){
      const x=origin.x+dx*i,y=origin.y+dy*i,tile=w.tile(x,y);
      if(tile!=='.'&&tile!=='T')break;
      last={x,y};hit.push(last);
      if(tile==='T'){
        const tower=w.towers.find(a=>same(a,last));
        if(!w.boss&&!tower.on){
          tower.on=true;w.lit++;w.emit('beacon',tower)
        }else if(tower===target){
          tower.on=true;w.boss.shield=false;w.emit('unshield',tower)
        }
        break
      }
    }
    if(last!==origin)w.arc.ends.push(last)
  }
  for(const m of w.mobs)if(hit.some(a=>distance(m,a)<.74))m.frozen=2.5
}
function stormStep(w,dt){
  w.recharge=Math.max(0,w.recharge-dt);
  for(const m of w.mobs)m.frozen=Math.max(0,m.frozen-dt);
  if(w.arc&&(w.arc.age+=dt)>.42)w.arc=null
}
function stormFloor(c,w,rng){
  const night=!!w.boss;
  c.save();box(c,0,0,1400,1000,36,night?'#211858':'#347fca');c.clip();
  for(let i=0;i<700;i++){
    const x=rng()*1400,y=rng()*1000;
    if(x>135&&x<1265&&y>125&&y<875)continue;
    const size=20+rng()*60;
    oval(c,x,y,size,size*.69,night?'#8978d74a':'#b7e5ff7a');
    oval(c,x,y-10,size*.96,size*.58,night?'#b495ee40':'#ffffff80')
  }
  c.restore();
  box(c,31,29,1338,947,24,'#291951');
  box(c,37,35,1326,930,21,'#ffa833');
  box(c,41,38,1318,920,17,'#fff5ae');
  box(c,47,46,1306,908,12,'#413976');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=100+x*100,v=100+y*100,k=(x+y)%2;
    const g=c.createLinearGradient(u,v-50,u+15,v+50);
    g.addColorStop(0,night?(k?'#7363a9':'#8374b9'):(k?'#77b5df':'#8dc5e7'));
    g.addColorStop(1,night?(k?'#564d92':'#6057a1'):(k?'#538dbe':'#619ccc'));
    box(c,u-50,v-50,100,100,6,g);
    box(c,u-45,v-49,90,4,2,'#efffff60');
    c.save();c.translate(u,v);c.rotate(Math.PI/4);
    box(c,-30,-30,60,60,3,'#ebfdff10');
    box(c,-17,-17,34,34,3,'#25207113');
    c.restore();
    if(w.tile(x,y)==='#'){
      oval(c,u,v+32,53,19,'#140c4577');cel(c,stormSheet,8,u,v-6,106,109)
    }
  }
  for(const x of [39,1361])for(const y of [36,962])cel(c,stormSheet,15,x,y,70,70,x>700)
}
function stormTiles(c,w,t){
  for(const tower of w.towers){
    const x=tower.x*100,y=tower.y*100,active=tower===targetTower(w);
    shade(x,y,42);
    if(tower.on||active)aura(c,x,y-12,82+Math.sin(6*t)*8,'#ffe459');
    cel(c,stormSheet,tower.on?11:10,x,y-5,112,112);
    if(active){
      c.save();c.translate(x,y-80+Math.sin(6*t)*7);
      c.beginPath();c.moveTo(-26,-10);c.lineTo(0,15);c.lineTo(26,-10);
      c.strokeStyle='#251338';c.lineWidth=21;c.stroke();
      c.strokeStyle='#ffed2e';c.lineWidth=11;c.stroke();c.restore()
    }
  }
  if(!w.arc)return;
  const a=w.arc.origin;
  c.save();c.globalAlpha=Math.min(1,(.42-w.arc.age)*5);
  for(const b of w.arc.ends){
    c.beginPath();c.moveTo(a.x*100,a.y*100);
    const n=distance(a,b)*6;
    for(let k=1;k<=n;k++){
      const f=k/n,j=k===n?0:Math.sin(50*t+k*2)*16;
      c.lineTo((a.x+(b.x-a.x)*f)*100+(a.x===b.x?j:0),(a.y+(b.y-a.y)*f)*100+(a.y===b.y?j:0))
    }
    c.strokeStyle='#3573e5';c.lineWidth=22;c.stroke();
    c.strokeStyle='#ffff72';c.lineWidth=12;c.stroke();
    c.strokeStyle='#fff';c.lineWidth=6;c.stroke()
  }
  c.restore()
}
