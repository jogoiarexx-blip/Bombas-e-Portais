'use strict';
class World {
  constructor(id, emit, practice=false) {
    this.id=id; this.practice=practice;this.map=practice?practiceMap:maps[id];this.emit=emit;
    this.player={x:0,y:0,face:1,hp:3,inv:0,roll:0,cool:0,reach:2,max:1,stride:0,still:0,plant:0,hit:0,rolling:0};
    this.time=0;this.wounds=0;this.gems=0;this.open=false;this.done=false;
    this.wind=!!this.map.wind;this.lamps=[];
    this.reef=!!this.map.reef;this.shells=[];this.pearls=0;this.jet=null;
    this.timed=!!this.map.limit;this.remaining=this.map.limit||0;this.stopped=0;
    this.gearTime=0;this.glasses=0;
    this.grid=this.map.grid.map(row=>[...row]);
    this.mobs=[];this.items=[];this.pads=[];this.bombs=[];this.fire=[];this.hits=[];
    this.discs=[];this.lit=0;
    this.cold=id===4||id===5;this.water=[];this.frost=null;this.recharge=0;this.rescued=0;
    this.city=id===10||id===11;this.seals=[];this.storm=id===8||id===9;this.towers=[];this.arc=null;this.forge=id===6||id===7;this.belts=new Map();this.furnaces=[];this.vents=[];this.out=0;
    this.boss=id%2===1?{hp:id===3||id===7||id===11?4:3,weak:id===11?7:5,shield:this.reef||id===3||id===5||id===9||id===13,flash:0,delay:4.5,warning:0,active:0,areas:[],cycle:0}:null;
    this.grid.forEach((row,y)=>row.forEach((c,x)=>{
      if(c==='>'||c==='<')this.belts.set(keyOf(x,y),{x,y,dx:c==='>'?1:-1});
      if(c==='L')this.lamps.push({x,y,on:false});
      if(c==='S')this.shells.push({x,y,open:false});
      if(c==='K')this.seals.push({x,y,on:false});
      if(c==='T')this.towers.push({x,y,on:false});
      if(c==='F')this.furnaces.push({x,y,off:false});
      if(c==='v')this.vents.push({x,y,offset:this.vents.length*1.2,heat:0});
      if('msaqwjnrtud'.includes(c))this.mobs.push({x,y,face:x>6?2:0,type:c,wait:.7,phase:(x+y*3)*.17,wind:0,rush:0,rest:0,frozen:0});
      if(c==='~')this.water.push({x,y,ice:false});
      if(c==='o')this.discs.push({x,y,on:false});
      if(c==='h')this.items.push({x,y,type:'life'});
      if(c==='p')this.pads.push({x,y});
      if(c==='E')this.exit={x,y};
      if(!'#bcBg~kFTKGSL'.includes(c))row[x]='.';
    }));
    this.total=this.mobs.length;
  }
  tile(x,y){return this.grid[y]?.[x]}
  bombAt(x,y){return this.bombs.find(b=>b.x===x&&b.y===y)}
  free(x,y){return this.tile(x,y)==='.'&&!this.bombAt(x,y)}
  stepTo(p,d){
    if(d==null||p.target)return false;
    let x=p.x+dirs[d][0],y=p.y+dirs[d][1];
    if(!this.free(x,y))return false;
    p.face=d;p.target={x,y};return true
  }
  reverse(d){
    const p=this.player;
    if(p.roll||!p.target||d!==(p.face+2)%4)return;
    const x=p.target.x+dirs[d][0],y=p.target.y+dirs[d][1];
    // Jamais atravesse uma bomba que ficou para trás.
    if(!this.free(x,y)&&!same(tiles(p),{x,y}))return;
    p.target={x,y};p.face=d
  }
  move(p,speed,dt){
    if(!p.target)return;
    let span=distance(p,p.target);
    if(p===this.player)p.stride+=Math.min(speed*dt,span);
    if(span<=speed*dt){
      Object.assign(p,p.target);p.target=null;
      if(p===this.player){
        let pad=this.pads.find(a=>same(a,p));
        if(pad){
          let dest=this.pads.find(a=>a!==pad);
          if(this.free(dest.x,dest.y)){
            this.emit('warp',tiles(p));Object.assign(p,dest);this.emit('warp',tiles(p));
          }
        }
      }
    }else{
      p.x+=dirs[p.face][0]*speed*dt;p.y+=dirs[p.face][1]*speed*dt;
    }
  }
  planted(){return this.bombs.reduce((n,b)=>n+(!b.echo&&!b.mini?1:0),0)}
  miniReady(){return this.player.teco&&!this.bombs.some(b=>b.mini)}
  canPlant(){return this.planted()<this.player.max||this.miniReady()}
  place(){
    const p=this.player, t=tiles(p);
    if(!this.canPlant()||!this.free(t.x,t.y)||p.roll>0)return;
    const mini=this.planted()>=p.max;
    p.plant=.24;this.bombs.push({...t,mini,ttl:mini?1.6:2.1,reach:mini?1:p.reach,moveIn:.35});
    this.emit(mini?'mini':'place',t)
  }
  cooldown(seconds){this.rechargeMax=this.recharge=seconds*(this.player.luma?.75:1)}
  special(){
    if(this.wind)return launchWind(this);
    if(this.reef)return waterJet(this);
    if(this.timed)return stopClock(this);
    if(this.city)return mirrorBomb(this);
    if(this.storm)return pulse(this);
    if(this.cold)return this.freeze();
    if(!this.forge||this.done)return;
    for(const bomb of this.bombs)bomb.ttl=0
  }
  conveyors(dt){
    for(const v of this.vents)v.heat=(this.time+v.offset)%5.8;
    const p=this.player;
    for(const b of this.bombs){
      const belt=this.belts.get(keyOf(b.x,b.y));
      if(!belt||b.ttl<=0||(b.moveIn-=dt)>0)continue;
      b.moveIn=.35;
      const dest={x:b.x+belt.dx,y:b.y};
      if(!this.free(dest.x,dest.y)||same(tiles(p),dest)||p.target&&same(p.target,dest))continue;
      b.x=dest.x;b.slide=belt.dx;b.slidAt=this.time;
      if(this.fire.some(f=>same(f,b)))b.ttl=0
    }
  }
  freeze(){
    if(!this.cold||this.recharge>0||this.done)return;
    this.cooldown(4);this.frost={...tiles(this.player),age:0};
    this.emit('chill',this.frost)
  }
  updateIce(dt){
    this.recharge=Math.max(0,this.recharge-dt);
    for(const m of this.mobs)m.frozen=Math.max(0,m.frozen-dt);
    const f=this.frost;if(!f)return;
    f.age+=dt;
    if(!f.fired&&f.age>=.35){
      f.fired=true;
      let bridge=false;
      for(const tile of this.water)if(!tile.ice&&distance(tile,f)<=2.5){
        tile.ice=true;this.grid[tile.y][tile.x]='.';bridge=true
      }
      if(bridge)this.emit('bridge',f);
      for(const m of this.mobs)if(distance(m,f)<=2.5)m.frozen=3;
      const b=this.boss;
      if(b?.hp&&b.shield&&Math.hypot(Math.max(0,Math.abs(f.x-6)-1),Math.max(0,Math.abs(f.y-3.5)-.5))<=2.5){
        b.shield=false;this.emit('unshield',{x:6,y:4})
      }
    }
    if(f.age>.88)this.frost=null
  }
  dash(d){
    let p=this.player;
    if(p.cool>0)return;
    if(p.target&&d!=null&&d!==p.face){
      if(d===(p.face+2)%4){this.reverse(d);if(p.face!==d)return}
      else if(this.free(p.target.x+dirs[d][0],p.target.y+dirs[d][1]))p.turn=d;
      else return
    }
    if(!p.target&&!this.stepTo(p,d??p.face))return;
    p.coolMax=p.cool=(p.swift?1.8:3)*(p.luma?4/3:p.teco?7/6:1);p.roll=2;p.rolling=0;p.inv=Math.max(p.inv,.31);this.emit('dash',tiles(p))
  }
  damage(){
    const p=this.player;
    if(p.inv>0)return;
    if(this.practice){p.inv=1;this.emit('guard',tiles(p));return}
    if(p.guard){p.guard=false;p.inv=1.8;this.emit('guard',tiles(p));return}
    p.hp--;p.hit=.35;this.wounds++;p.inv=2;this.emit('hurt',tiles(p));
    if(p.hp<=0){this.done=true;this.emit('lost',tiles(p))}
  }
  rays(b){
    const out=[{x:b.x,y:b.y}];
    for(let [dx,dy] of dirs)for(let i=1;i<=b.reach;i++){
      let x=b.x+i*dx,y=b.y+i*dy,t=this.tile(x,y);
      if(!inside(x,y)||t==='#'||t==='g')break;
      out.push({x,y});
      if(t!=='.'||this.bombAt(x,y))break;
    }
    return out
  }
  activate(tile){
    const disc=this.discs.find(a=>!a.on&&same(tile,a));
    if(!disc)return;
    disc.on=true;
    const gate=this.map.gates?.[this.lit];this.lit++;
    if(gate){
      const [x,y]=gate;this.grid[y][x]='.';this.emit('gate',{x,y})
    }
    this.emit('solar',disc);
    if(this.boss&&this.lit===this.discs.length){
      this.boss.shield=false;this.emit('unshield',{x:6,y:4})
    }
  }
  detonate(b){
    this.bombs.splice(this.bombs.indexOf(b),1);this.emit('boom',b);
    let hitBoss=false,weakHit=false;
    for(let t of this.rays(b)){
      let {x,y}=t,c=this.tile(x,y),next=this.bombAt(x,y);
      if(next)next.ttl=0;
      if(this.discs.length)this.activate(t);
      if(c==='b'||c==='c'||c==='k'||c==='G'){
        this.grid[y][x]='.';
        const drop=c==='G'?'glass':c==='k'?'bird':c==='c'?'gem':this.map.drops[keyOf(x,y)];
        if(drop)this.items.push({...t,type:drop});
        this.emit('wood',t)
      }
      if(c==='F'){
        const stove=this.furnaces.find(a=>same(a,t));
        if(!stove.off){
          if(this.boss&&!this.boss.shield){this.emit('dormant',t);continue}
          stove.off=true;this.out++;this.emit('stove',t);
          if(this.boss&&this.out===2){this.boss.shield=false;this.emit('unshield',{x:6,y:4})}
        }
      }
      if(c==='L')lightLantern(this,b,t);
      if(c==='S')this.emit('useJet',t);
      if(c==='K')lightSeal(this,b,t);
      if(c==='B'){hitBoss=true;if(x===this.boss.weak)weakHit=true}
      this.fire.push({...t,ttl:.43})
    }
    let boss=this.boss;
    if(hitBoss&&this.wind){
      const edge=dragonEdge(boss);
      if(!b.launched||b.x!==edge.x-edge.dx||b.y!==edge.y-edge.dy){
        this.emit('useWind',edge);return
      }
    }
    if(hitBoss&&this.reef&&boss.shield){this.emit('useJet',{x:6,y:4});return}
    if(hitBoss&&this.city&&boss.hp>2&&(!b.echo||!weakHit)){
      this.emit('aim',{x:6,y:4});return
    }
    if(hitBoss&&this.city&&boss.hp<=2&&(b.echo||!weakHit)){
      this.emit('ordinary',{x:6,y:4});return
    }
    if(hitBoss&&this.forge&&!boss.shield&&!weakHit){this.emit('armor',{x:6,y:4});return}
    if(hitBoss&&boss.shield){this.emit('blocked',{x:6,y:4});return}
    if(hitBoss&&boss.hp>0&&boss.flash<=0){
      boss.flash=.65;boss.hp--;if(this.forge||this.city)boss.weak=12-boss.weak;if((this.id===5||this.storm||this.timed)&&boss.hp)boss.shield=true;
      if(this.reef&&boss.hp){
        boss.shield=true;boss.weak=12-boss.weak
      }
      if(this.storm)for(const tower of this.towers)tower.on=false;
      this.emit('strike',{x:6,y:4});
      if(this.city&&boss.hp===2){
        boss.delay=.7;boss.warning=0;boss.active=0;boss.areas=[];
        this.emit('crown',{x:6,y:4})
      }
      if(this.forge&&boss.hp===2){boss.shield=true;this.emit('shieldUp',{x:6,y:4})}
      if(!boss.hp){
        boss.areas=[];boss.active=0;boss.warning=0;
        for(let x=5;x<=7;x++)this.grid[3][x]=this.grid[4][x]='.';
        this.emit('fall',{x:6,y:4})
      }
    }
  }
  roots(dt){
    const b=this.boss;if(!b?.hp)return;
    b.flash-=dt;
    if(b.active>0)b.active-=dt;
    else if(b.warning>0){
      b.warning-=dt;
      if(b.warning<=0){b.active=.65;this.emit('roots',tiles(this.player))}
    }else if((b.delay-=dt)<=0){
      const t=tiles(this.player);
      b.areas=[];b.vertical=!b.vertical;
      b.cycle++;
      for(let x=0;x<W;x++)for(let y=0;y<H;y++){
        let inLine=b.hp===1?(x===t.x||y===t.y):(b.vertical?x===t.x:y===t.y);
        if(this.id===3){
          const diagonal=Math.abs(x-t.x)===Math.abs(y-t.y);
          const gears=(x+y+b.cycle)%4===0;
          inLine=(b.vertical?diagonal:(x===t.x||y===t.y))||(b.hp<=2&&gears)
        }
        if(this.storm){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?(dx===0||dy===0||dx+dy===2):((x+y+b.cycle)%4===0||dx===dy);
          if(b.hp===1&&(x-y+b.cycle)%5===0)inLine=true
        }
        if(this.city){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?(dx===0||dy===0||x===12-t.x):(dx===dy||dx+dy<=1);
          if(b.hp<=2&&(x+2*y+b.cycle)%6===0)inLine=true
        }
        if(this.timed){
          const ax=Math.abs(x-6),ay=Math.abs(y-4);
          const hand=b.cycle%4;
          const sweep=hand===0?x===6:hand===1?y===4:hand===2?ax===ay:x===t.x||y===t.y;
          inLine=sweep||Math.abs(t.x-x)+Math.abs(t.y-y)<=1||(b.hp===1&&(x+y+b.cycle)%5===0)
        }
        if(this.wind){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?dx+dy<=2:dx===dy||dy===0;
          if(b.hp===1&&((x+2*y+b.cycle)%5===0))inLine=true
        }
        if(this.reef){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?(dy===0||dy===2):(dx===0||dx===2);
          if(b.hp===1&&dx===dy)inLine=true
        }
        if(this.id===7){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?(dy===0||dx===0):(dx===dy||dx+dy<=1);
          if(b.hp<=2&&(x+2*y+b.cycle)%6===0)inLine=true
        }
        if(this.id===5){
          const dx=Math.abs(x-t.x),dy=Math.abs(y-t.y);
          inLine=b.vertical?Math.max(dx,dy)<=1:dx+dy<=2;
          if(b.hp===1&&((x+y+b.cycle)%5===0))inLine=true
        }
        if(this.tile(x,y)==='.'&&inLine)b.areas.push({x,y})
      }
      b.delay=1.65+.5*b.hp;b.warning=this.id>=3?1.85:1.6;this.emit('warn',t)
    }
  }
  enemy(m,dt){
    if(m.frozen>0)return;
    if((m.wait-=dt)>0)return;
    if(m.type==='q'){
      m.rest-=dt;
      if(m.wind>0){
        m.wind-=dt;
        if(m.wind<=0){m.rush=4;m.rest=4}
        return
      }
      if(!m.target&&m.rush){
        if(this.stepTo(m,m.face)){m.rush--;m.sprinting=true}
        else m.rush=0
      }
      if(!m.target&&m.rest<=0){
        const t=tiles(this.player),dx=t.x-m.x,dy=t.y-m.y;
        const len=Math.abs(dx)+Math.abs(dy);
        if((!dx||!dy)&&len>0&&len<=5){
          let clear=true;
          for(let i=1;i<=len;i++)if(!this.free(m.x+Math.sign(dx)*i,m.y+Math.sign(dy)*i))clear=false;
          if(clear){m.face=dx?(dx>0?0:2):(dy>0?1:3);m.wind=.8;return}
        }
      }
    }
    if(!m.target){
      let candidates=[0,1,2,3].filter(i=>{
        const x=m.x+dirs[i][0],y=m.y+dirs[i][1];
        return this.free(x,y)&&!(x+y<3)&&!this.pads.some(p=>same(p,{x,y}))
      });
      if(!candidates.length)return;
      let d=m.face;
      if(m.type==='r'){
        // Sentinelas interceptam a posição refletida de Pipo e evitam fogo iminente.
        const goal=distance(m,this.player)<3?this.player:mirrorTile(this);
        const hazard=this.bombs.flatMap(b=>b.ttl<1.25?this.rays(b):[]).concat(this.fire);
        const cost=i=>{
          const cell={x:m.x+dirs[i][0],y:m.y+dirs[i][1]};
          return distance(cell,goal)+(hazard.some(t=>same(cell,t))?15:0)+(i===(m.face+2)%4?.6:0)
        };
        d=candidates.sort((a,b)=>cost(a)-cost(b))[0]
      }else if(m.type!=='m'&&distance(m,this.player)<(m.type==='j'?3.25:5)){
        const cost=i=>distance({x:m.x+dirs[i][0],y:m.y+dirs[i][1]},this.player);
        d=candidates.sort((a,b)=>cost(a)-cost(b))[0];
      }else if(!candidates.includes(d)){
        d=candidates.find(i=>i!==(m.face+2)%4)??candidates[0];
      }
      this.stepTo(m,d);
    }
    this.move(m,m.type==='d'?(Math.sin(3*this.time+m.phase)>.78?2.65:1.04):m.type==='u'?1.18+.73*Math.sin(4*this.time+m.phase):m.type==='t'?(Math.cos(3*this.gearTime+m.phase)>.6?2.75:1.12):m.type==='r'?1.38:m.type==='n'?1.42+.36*Math.cos(this.time*4):m.sprinting?5.1:m.type==='j'?(distance(m,this.player)<3?1.76:1.08):m.type==='w'?1.18+.53*Math.sin(this.time*3+m.phase):m.type==='a'?1.65:m.type==='s'?1.32:1.02,dt);
    if(!m.target)m.sprinting=false
  }
  tick(dt,dir){
    if(this.done)return;
    this.time+=dt;let p=this.player;
    if(this.timed&&!tickClock(this,dt))return;
    p.plant=Math.max(0,p.plant-dt);p.hit=Math.max(0,p.hit-dt);
    if(p.roll)p.rolling+=dt;
    p.cool=Math.max(0,p.cool-dt);p.inv=Math.max(0,p.inv-dt);
    if(!p.target)this.stepTo(p,dir);
    p.still=p.target?0:p.still+dt;
    this.move(p,p.roll?10:4.75,dt);
    if(p.roll&&!p.target){
      const d=p.turn??p.face;p.turn=null;
      if(--p.roll&&!this.stepTo(p,d))p.roll=0
    }
    this.fire=this.fire.filter(f=>(f.ttl-=dt)>0);
    if(this.wind)advanceWind(this,dt);
    if(this.city||this.reef||this.wind)this.recharge=Math.max(0,this.recharge-dt);
    if(this.jet&&(this.jet.age+=dt)>.5)this.jet=null;
    if(this.storm)stormStep(this,dt);
    if(this.cold)this.updateIce(dt);
    if(this.forge)this.conveyors(dt);
    if(!this.stopped){
      this.roots(dt);
      for(const m of this.mobs)this.enemy(m,dt)
    }else if(this.boss)this.boss.flash-=dt;
    for(const b of this.bombs)b.ttl-=dt;
    let ready;
    while((ready=this.bombs.find(b=>b.ttl<=0)))this.detonate(ready);
    const burned=a=>this.fire.some(t=>distance(t,a)<.73);
    this.mobs=this.mobs.filter(m=>{
      if(!burned(m))return true;
      this.emit('kill',m);return false
    });
    if(burned(p)||this.vents.some(v=>v.heat>=5&&distance(v,p)<.59)||(!this.stopped&&(this.mobs.some(m=>!m.frozen&&distance(m,p)<.62)||(this.boss?.active>0&&this.boss.areas.some(t=>distance(t,p)<.67)))))this.damage();
    if(this.done)return;
    this.items=this.items.filter(i=>{
      if(distance(i,p)>.36||burned(i))return true;
      if(i.type==='life'){if(p.hp===3)return true;p.hp++}
      if(i.type==='power')p.reach++;
      if(i.type==='extra')p.max++;
      if(i.type==='gem')this.gems++;
      if(i.type==='pearl')this.pearls++;
      if(i.type==='glass'){this.glasses++;this.remaining+=6}
      if(i.type==='bird')this.rescued++;
      this.emit(i.type,i);return false
    });
    const cleared=this.boss?!this.boss.hp:this.reef?this.pearls===3:this.timed?this.glasses===4:this.city||this.storm||this.wind?this.lit===3:this.forge?this.out===this.furnaces.length:this.discs.length?this.lit===this.discs.length:this.id===4?this.rescued===3:this.gems===3;
    if(!this.open&&cleared){
      this.open=true;this.emit('open',this.exit)
    }
    if(this.open&&distance(p,this.exit)<.31){
      this.done=true;this.emit(this.practice?'trained':'won',this.exit)
    }
  }
}
