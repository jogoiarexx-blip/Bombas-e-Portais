'use strict';
const $=id=>document.getElementById(id);
// Direções numeradas no sentido horário a partir da direita.
const moves={KeyD:0,ArrowRight:0,KeyS:1,ArrowDown:1,KeyA:2,ArrowLeft:2,KeyW:3,ArrowUp:3};
const actions={Space:'plant',KeyJ:'plant',KeyK:'roll',ShiftLeft:'roll',ShiftRight:'roll',KeyE:'ice',KeyL:'ice'};
const held=[],pending=new Map();
let stickId=null,stickDir=null,padDir=null,queuedDir=null,padButtons=[],padActive=false;
const direction=()=>stickDir??padDir??moves[held.at(-1)];
function clearKeys(){
  held.length=0;pending.clear();queuedDir=stickId=stickDir=padDir=null;
  paintStick(null);
  for(const el of document.querySelectorAll('#buttons .pressed'))el.classList.remove('pressed')
}
function applyLayout(){
  const el=$('mobile');
  el.classList.toggle('mirror',!!save.mirror);
  el.classList.toggle('digital',!!save.digital);
  el.dataset.size=['compact','normal','large'][save.size]||'normal'
}
function controls(){
  dialog('controls','<small>Preferências</small><h1>Controles</h1>'+
    '<div class="bindings"><span>Mover</span><b>WASD ou setas</b><span>Bomba</span><b>Espaço ou J</b><span>Rolar</span><b>Shift ou K</b><span>Especial</span><b>E ou L</b><span>Pausa</span><b>Esc ou P</b></div>'+
    '<p class="padnote">No controle, use o analógico esquerdo ou a cruz. A coloca a bomba, B rola, X usa o especial e Start pausa.</p>'+
    '<small>Tela de toque</small>'+button('digital','Direcional · '+(save.digital?'Cruz':'Analógico'))+
    button('size','Tamanho · '+['Compacto','Normal','Grande'][save.size])+
    button('mirror','Direcional à '+(save.mirror?'direita':'esquerda'))+
    button(world?'pause':'home','Voltar',true))
}
function pressDir(dir){
  if(dir!=null)queuedDir={dir,until:world.time+.24}
}
function useAction(id,buffer=true){
  if(mode!=='play'||$(id).hidden)return;
  const p=world.player,el=$(id);
  // Somente o fim da recarga aceita antecipação. Nunca repete ao segurar.
  const wait=id==='plant'?(p.roll?p.roll*.1:!world.canPlant()?Math.min(...world.bombs.filter(b=>!b.echo).map(b=>b.ttl)):0):
    id==='roll'?p.cool:world.recharge;
  if(wait>0){
    if(buffer&&wait<=.18)pending.set(id,world.time+.2);
    return
  }
  pending.delete(id);
  if(id==='plant')world.place();
  if(id==='ice')world.special();
  if(id==='roll'){
    world.dash(direction()??queuedDir?.dir);
    if(p.roll)queuedDir=null
  }
  el.classList.add('pressed');
  clearTimeout(el.flashTimer);el.flashTimer=setTimeout(()=>el.classList.remove('pressed'),120)
}
function stepInput(){
  for(const [id,until] of pending){
    if(until<world.time)pending.delete(id);else useAction(id,false)
  }
  const p=world.player;
  if(queuedDir?.until<world.time)queuedDir=null;
  let d=queuedDir?.dir??direction();
  if(!p.roll&&p.target&&d===(p.face+2)%4){
    world.reverse(d);queuedDir=null
  }
  if(!p.target){
    queuedDir=null;
    // Se as duas setas estão pressionadas, mantenha o corredor até a curva.
    if(d!=null&&!world.free(p.x+dirs[d][0],p.y+dirs[d][1])){
      const alt=held.slice().reverse().map(k=>moves[k]).find(v=>v%2!==d%2&&world.free(p.x+dirs[v][0],p.y+dirs[v][1]));
      if(alt!=null)d=alt;
      else if((stickDir===d||padDir===d)&&p.still<.001&&p.stride>0&&d%2!==p.face%2){
        // No analógico só dá para apontar para uma direção por vez.
        // Permita antecipar uma curva por uma casa, sem dirigir para o fogo.
        const x=p.x+dirs[p.face][0],y=p.y+dirs[p.face][1];
        const safe=world.free(x,y)&&!world.fire.some(a=>a.x===x&&a.y===y)&&
          !world.pads.some(a=>a.x===x&&a.y===y)&&!world.bombs.some(b=>world.rays(b).some(a=>a.x===x&&a.y===y));
        if(safe&&world.free(x+dirs[d][0],y+dirs[d][1]))d=p.face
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
    if(mode==='play')pause();else if(mode==='pause')act('resume');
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
function paintStick(dir){
  const pad=$('pad'),v=dirs[dir]||[0,0];
  pad.dataset.dir=dir??'';
  $('knob').style.transform='translate('+v[0]*55+'%,'+v[1]*55+'%)'
}
function stick(e){
  if(e.pointerId!==stickId||mode!=='play')return;
  const r=$('pad').getBoundingClientRect();
  const d=axis((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5,stickDir,save.digital?.085:.105);
  if(d===stickDir)return;
  if(d===null)queuedDir=null;else pressDir(d);
  stickDir=d;paintStick(d)
}
$('pad').onpointerdown=e=>{
  if(mode!=='play'||stickId!==null)return;
  e.preventDefault();stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);stick(e)
};
$('pad').onpointermove=stick;
$('pad').onpointerup=$('pad').onpointercancel=$('pad').onlostpointercapture=e=>{
  if(e.pointerId!==stickId)return;
  if(e.type==='pointercancel')queuedDir=null;
  stickId=stickDir=null;paintStick(null)
};
for(const id of ['plant','roll','ice'])$(id).onpointerdown=e=>{
  e.preventDefault();if(mode==='play')useAction(id)
};
function gamepad(){
  if(!padActive||mode==='boot')return;
  let gp;
  try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.mapping==='standard')}
  catch{padActive=false;padDir=null;return}
  if(!gp){padDir=null;padButtons=[];return}
  const on=gp.buttons.map(b=>b.pressed),edge=i=>on[i]&&!padButtons[i];
  const prev=padDir,d=on[15]?0:on[13]?1:on[14]?2:on[12]?3:axis(gp.axes[0]||0,gp.axes[1]||0,prev,.42);
  padDir=d;
  if(mode==='play'){
    if(d!==prev)pressDir(d);
    if(edge(9))pause();
    else{
      if(edge(0))useAction('plant');
      if(edge(1))useAction('roll');
      if(edge(2))useAction('ice')
    }
  }else if(mode==='pause'&&edge(9))act('resume');
  else if(edge(1)&&mode!=='home'){
    act(mode==='pause'?'resume':world&&['help','settings','controls'].includes(mode)?'pause':'home')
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
