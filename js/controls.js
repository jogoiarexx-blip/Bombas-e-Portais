'use strict';
const $=id=>document.getElementById(id);
// Direções numeradas no sentido horário a partir da direita.
const moves={KeyD:0,ArrowRight:0,KeyS:1,ArrowDown:1,KeyA:2,ArrowLeft:2,KeyW:3,ArrowUp:3};
const actions={Space:'plant',KeyJ:'plant',KeyK:'roll',ShiftLeft:'roll',ShiftRight:'roll',KeyE:'ice',KeyL:'ice'};
const held=[],pending=new Map();
let stickId=null,stickDir=null,padDir=null,queuedDir=null,padButtons=[],padActive=false;
const direction=()=>stickDir??padDir??moves[held.at(-1)];
function clearKeys(){
  held.length=0;pending.clear();queuedDir=padDir=null;
  releaseStick();padAlt=null;
  for(const el of document.querySelectorAll('#buttons .pressed'))el.classList.remove('pressed')
}
function pressDir(dir,source="keys"){
  if(dir!=null)queuedDir={dir,source,until:world.time+.24}
}
function useAction(id,buffer=true){
  if(mode!=='play'||$(id).hidden)return;
  const p=world.player,el=$(id);
  // Guarda um toque perto do fim da recarga ou durante a rolagem.
  const wait=id==='plant'?(p.roll?p.roll*.1:!world.canPlant()?Math.min(...world.bombs.filter(b=>!b.echo).map(b=>b.ttl)):0):
    id==='roll'?p.cool:world.recharge;
  if(wait>0){
    if(buffer&&(wait<=.18||id==='plant'&&p.roll)){
      pending.set(id,world.time+((p.roll&&id==='plant') ? .24 : .2))
    }
    return
  }
  if(id==='plant'){
    const cell=tiles(p);
    // A second tap while leaving a planted bomb belongs to the next free tile.
    if(world.bombAt(cell.x,cell.y)&&p.target&&!same(p.target,cell)){
      if(buffer)pending.set(id,world.time+.14);
      return
    }
    world.place()
  }
  pending.delete(id);
  if(id==='ice')world.special();
  if(id==='roll'){
    world.dash(direction()??queuedDir?.dir);
    if(p.roll)queuedDir=null
  }
  el.classList.add('pressed');
  clearTimeout(el.flashTimer);el.flashTimer=setTimeout(()=>el.classList.remove('pressed'),120)
}
// Only apply steering assistance on an open, unthreatened cell.
function safeStep(x,y){
  const cell={x,y},near=t=>same(t,cell);
  if(!world.free(x,y)||world.pads.some(near)||world.fire.some(near))return false;
  if(world.boss&&(world.boss.active>0||world.boss.warning>0)&&world.boss.areas.some(near))return false;
  if(world.vents.some(v=>near(v)&&v.heat>4.35))return false;
  if(world.mobs.some(m=>!m.frozen&&(distance(m,cell)<.85||m.target&&near(m.target))))return false;
  return !world.bombs.some(b=>b.ttl<.8&&world.rays(b).some(near))
}
function stepInput(){
  for(const [id,until] of pending){
    if(until<world.time)pending.delete(id);else useAction(id,false)
  }
  const p=world.player;
  if(queuedDir?.until<world.time)queuedDir=null;
  let d=queuedDir?.dir??direction();
  const manual=stickDir??padDir;
  const assist=save.assist&&manual!=null&&manual===d;
  if(!p.roll&&p.target&&d===(p.face+2)%4){
    world.reverse(d);queuedDir=null
  }else if(assist&&!p.roll&&p.target&&p.face%2!==d%2){
    // If the thumb just missed an opening, walk back through the same lane.
    const x=p.target.x-dirs[p.face][0],y=p.target.y-dirs[p.face][1];
    const [dx,dy]=dirs[d];
    if(distance(p,{x,y})<=.34&&!world.free(p.target.x+dx,p.target.y+dy)
      &&safeStep(x,y)&&safeStep(x+dx,y+dy))world.reverse((p.face+2)%4)
  }
  if(!p.target){
    queuedDir=null;
    if(d!=null&&!world.free(p.x+dirs[d][0],p.y+dirs[d][1])){
      const alt=held.slice().reverse().map(k=>moves[k]).find(v=>v%2!==d%2&&world.free(p.x+dirs[v][0],p.y+dirs[v][1]));
      if(alt!=null)d=alt;
      else if(assist){
        const side=stickDir!=null?stickAlt:padAlt;
        const x=p.x+dirs[p.face][0],y=p.y+dirs[p.face][1];
        if(p.still<.001&&p.stride>0&&d%2!==p.face%2&&safeStep(x,y)&&safeStep(x+dirs[d][0],y+dirs[d][1]))d=p.face;
        else if(side!=null&&safeStep(p.x+dirs[side][0],p.y+dirs[side][1]))d=side
      }
    }
  }
  world.tick(1/60,d)
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){
    if(e.repeat)return;
    if(mode==='commands')controls();else if(mode==='play')pause();else if(mode==='pause')act('resume');
    else if(['help','settings','controls'].includes(mode))act(world?'pause':'home');
    else if(mode!=='boot'&&mode!=='home')home();
    return
  }
  if(mode==='medals'&&['ArrowDown','ArrowUp'].includes(k)){
    e.preventDefault();$('panel').querySelector('.badges').scrollBy(0,k==='ArrowDown'?64:-64);return
  }
  if(mode!=='play'){
    if(e.key==='Enter'&&!e.repeat&&document.activeElement===document.body){
      const b=mode==='home'?$('go'):$('panel').querySelector('.primary');
      if(b){e.preventDefault();b.click()}
    }
    return
  }
  if(k in moves||k in actions)e.preventDefault();
  if(e.repeat)return;
  if(k in moves&&!held.includes(k)){held.push(k);pressDir(moves[k])}
  if(k in actions)useAction(actions[k])
});
window.addEventListener('keyup',e=>{const i=held.indexOf(e.code);if(i>=0)held.splice(i,1)});
function axis(x,y,prev,dead){
  const ax=Math.abs(x),ay=Math.abs(y);
  if(Math.hypot(x,y)<dead*(prev==null?1:.72))return null;
  // A margem nas diagonais reduz as trocas involuntárias.
  const horiz=prev==null?ax>ay:prev%2===0?ax*1.32>ay:ax>ay*1.32;
  return horiz?(x>0?0:2):(y>0?1:3)
}
function gamepad(){
  if(!padActive||mode==='boot')return;
  let gp;
  try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard')}
  catch{padActive=false;padDir=null;return}
  if(!gp){padDir=null;padButtons=[];return}
  const on=gp.buttons.map(b=>b.pressed),edge=i=>on[i]&&!padButtons[i];
  const prev=padDir,d=on[15]?0:on[13]?1:on[14]?2:on[12]?3:axis(gp.axes[0]||0,gp.axes[1]||0,prev,.42);
  padDir=d;
  padAlt=secondary(gp.axes[0]||0,gp.axes[1]||0,d);
  if(on[12]||on[13]||on[14]||on[15])padAlt=null;
  if(mode==='play'){
    if(d!==prev)pressDir(d,'gamepad');
    if(edge(9))pause();
    else{
      if(edge(0))useAction('plant');
      if(edge(1))useAction('roll');
      if(edge(2))useAction('ice')
    }
  }else if(mode==='pause'&&edge(9))act('resume');
  else if(edge(1)&&mode!=='home'){
    act(mode==='commands'?'controls':mode==='pause'?'resume':world&&['help','settings','controls'].includes(mode)?'pause':'home')
  }else{
    const list=Array.from(document.querySelectorAll(mode==='home'?'nav button,#tools button:not([hidden])':'#panel button:enabled,#panel select'));
    const focus=document.activeElement,index=list.indexOf(focus);
    if(d!=null&&d!==prev&&list.length){
      const delta=d<2?1:-1;
      const badges=mode==='medals'&&$('panel').querySelector('.badges');
      if(badges&&d%2===1&&(delta>0?badges.scrollTop+badges.clientHeight<badges.scrollHeight-1:badges.scrollTop>1)){
        badges.scrollBy(0,delta*68)
      }else if(focus.tagName==='SELECT'&&d%2===0){
        const opts=Array.from(focus.options).filter(o=>!o.disabled);
        focus.value=opts[(opts.findIndex(o=>o.selected)+delta+opts.length)%opts.length].value;focus.dispatchEvent(new Event('change'))
      }else list[index<0?(delta>0?0:list.length-1):(index+delta+list.length)%list.length].focus()
    }else if(edge(0)||edge(9)){
      (index>=0&&focus.tagName==='BUTTON'?focus:mode==='home'?$('go'):$('panel').querySelector('.primary'))?.click()
    }
  }
  padButtons=on
}
window.addEventListener('gamepadconnected',()=>padActive=true);
window.addEventListener('gamepaddisconnected',()=>{
  padDir=null;padButtons=[];if(mode==='play')pause()
});
window.onblur=()=>{if(mode==='play')pause();clearKeys()};
document.onvisibilitychange=()=>{if(document.hidden){window.onblur();music.pause()}else if(ac)wake()};
document.oncontextmenu=e=>e.preventDefault();
