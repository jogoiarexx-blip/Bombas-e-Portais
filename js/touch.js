'use strict';
// Each contact keeps its role until release, even when thumbs cross.
const touchLayout=matchMedia('(pointer:coarse),(max-width:760px)');
const actionsOnScreen=['plant','roll','ice'];
let stickAlt=null,padAlt=null,drag=null;
const gripDefaults={floating:false,digital:false,size:1,mirror:false,sensitivity:1,assist:true,low:false};
function applyLayout(){
  const el=$('mobile');
  el.classList.toggle('mirror',!!save.mirror);
  el.classList.toggle('digital',!!save.digital);
  el.classList.toggle('floating',!!save.floating);
  el.dataset.size=['compact','normal','large'][save.size]||'normal';
  el.dataset.grip=save.low?'low':'normal'
}
function controlLabels(){
  return {
    digital:['Direcional',save.floating?'Flutuante':save.digital?'Cruz':'Analógico'],
    size:['Tamanho',['Compacto','Normal','Grande'][save.size]],
    sensitivity:['Sensibilidade',['Baixa','Normal','Alta'][save.sensitivity]],
    assist:['Ajuda nas curvas',save.assist?'Ligada':'Desligada'],
    mirror:['Lado do direcional',save.mirror?'Direito':'Esquerdo'],
    low:['Posição',save.low?'Mais baixa':'Normal']
  }
}
function touchHelp(){
  return save.floating?'Toque e arraste no lado do direcional, fora do mapa. O centro acompanha o polegar.':
    'Toque para dar um passo. Segure para andar e deslize para virar. Use o outro polegar para as ações.'
}
function controls(){
  const settings=Object.entries(controlLabels()).map(([k,[label,value]])=>
    '<button data-act="'+k+'"><span>'+label+'</span><b>'+value+'</b></button>').join('');
  dialog('controls','<div class="controlPage"><h1>Controles</h1><div class="choices">'+settings+'</div>'+
    '<p id="tip">'+touchHelp()+'</p>'+
    '<div class="extras">'+button('resetGrip','Restaurar padrão')+button('commands','Ver comandos')+'</div>'+
    '<div class="extras">'+(!world?button('practice','Treino livre'):'')+button(world?'pause':'home','Voltar',true)+'</div></div>')
}
function bindings(){
  dialog('commands','<h1>Comandos</h1><div class="bindings"><span>Mover</span><b>WASD ou setas</b><span>Bomba</span><b>Espaço ou J</b><span>Rolar</span><b>Shift ou K</b><span>Especial</span><b>E ou L</b><span>Pausa</span><b>Esc ou P</b></div>'+
    '<p class="padnote">No controle, use o analógico esquerdo ou a cruz. A confirma e coloca a bomba, B volta ou rola, X usa o especial e Start pausa.</p>'+
    '<p class="padnote">A sensibilidade alta exige menos movimento do polegar. Com ajuda nas curvas, antecipe a próxima entrada ou incline na diagonal ao encontrar uma parede.</p>'+
    '<p class="padnote">No treino, pratique sem perder vidas. Acenda as três torres com o pulso e entre no portal, ou pause para sair.</p>'+button('controls','Voltar',true))
}
function changeGrip(key){
  if(key==='resetGrip')Object.assign(save,gripDefaults);
  else if(key==='digital'){
    const digital=save.digital;
    save.digital=!digital&&!save.floating;save.floating=digital
  }else if(key==='size'||key==='sensitivity')save[key]=(save[key]+1)%3;
  else save[key]=!save[key];
  applyLayout();persist();
  for(const [name,[,value]] of Object.entries(controlLabels())){
    $('panel').querySelector('[data-act='+name+'] b').textContent=value
  }
  $('tip').textContent=touchHelp()
}
function secondary(x,y,d){
  if(d==null||Math.min(Math.abs(x),Math.abs(y))<.57*Math.max(Math.abs(x),Math.abs(y)))return null;
  return d%2===0?(y>0?1:3):(x>0?0:2)
}
function paintStick(d,x=0,y=0){
  const pad=$('pad');
  pad.dataset.dir=d??'';
  const k=d==null?0:Math.min(195,59/Math.hypot(x,y));
  $('knob').style.transform='translate3d('+x*k+'%,'+y*k+'%,0)'
}
function releaseStick(cancel=true){
  const id=stickId;
  if(cancel&&queuedDir?.source==='touch')queuedDir=null;
  stickId=stickDir=stickAlt=drag=null;
  const pad=$('pad');
  if(id!=null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id);
  pad.style.transform='';pad.classList.remove('tracking');paintStick(null)
}
function stick(e){
  if(e.pointerId!==stickId||mode!=='play'||!drag)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  const r=drag.width,dist=Math.hypot(dx,dy);
  if(save.floating){
    // Limit the drag radius so reversing after a long swipe takes a short flick.
    if(dist>r*.29){
      const scale=r*.29/dist;
      dx*=scale;dy*=scale;
      drag.x=e.clientX-dx;drag.y=e.clientY-dy
    }
    const x=Math.max(drag.left,Math.min(drag.right,drag.x));
    const y=Math.max(drag.top,Math.min(drag.bottom,drag.y));
    $('pad').style.transform='translate3d('+(x-drag.cx)+'px,'+(y-drag.cy)+'px,0)'
  }
  const x=dx/r,y=dy/r;
  const threshold=Math.min(19/r,[.13,.087,.051][save.sensitivity])*(save.digital ? .85 : 1);
  const d=axis(x,y,stickDir,threshold);
  stickAlt=secondary(x,y,d);
  paintStick(d,x,y);
  if(d===stickDir)return;
  if(d==null){
    if(queuedDir?.source==='touch')queuedDir=null
  }else pressDir(d,'touch');
  stickDir=d
}
function beginStick(e,r,arena){
  if(stickId!==null)return;
  const cx=r.left+r.width/2,cy=r.top+r.height/2,half=r.width/2;
  const portrait=innerHeight>=innerWidth;
  const right=save.mirror;
  const inset=Math.min(r.left,innerWidth-r.right);
  drag={width:r.width,cx,cy,x:save.floating?e.clientX:cx,y:save.floating?e.clientY:cy,
    left:right?(portrait?cx-8:arena.right+half+3):half+Math.min(inset,8),
    right:right?innerWidth-half-Math.min(inset,8):(portrait?cx+8:arena.left-half-3),
    top:portrait?arena.bottom+half+12:half+9,
    bottom:innerHeight-half-12};
  stickId=e.pointerId;
  $('pad').setPointerCapture(stickId);$('pad').classList.add('tracking');
  stick(e)
}
function touchDown(e){
  if(mode!=='play'||e.button!==0||e.target.closest('header'))return;
  const pad=$('pad'),r=pad.getBoundingClientRect();
  if(!r.width)return;
  const x=e.clientX,y=e.clientY;
  let hit=null,nearest=10;
  for(const id of actionsOnScreen){
    const button=$(id);
    if(button.hidden)continue;
    const b=button.getBoundingClientRect();
    const delta=Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2)-b.width/2;
    if(delta<nearest){hit=id;nearest=delta}
  }
  if(hit){e.preventDefault();useAction(hit);return}
  if(stickId!==null)return;
  const board=$('board').getBoundingClientRect();
  const zone=innerHeight>=innerWidth?
    y>board.bottom+7&&(save.mirror?x>innerWidth*.52:x<innerWidth*.48):
    (save.mirror?x>board.right:x<board.left);
  const inPad=x>=r.left-10&&x<=r.right+10&&y>=r.top-10&&y<=r.bottom+10;
  if(inPad||save.floating&&zone){
    e.preventDefault();beginStick(e,r,board)
  }
}
function releaseContact(e){
  if(e.pointerId!==stickId)return;
  releaseStick(e.type!=='pointerup')
}
function drawMeter(id,left,total){
  const button=$(id);
  const degree=left>0&&total?Math.round(60*Math.max(0,1-left/total))*6:0;
  if(button._degree===degree)return;
  button._degree=degree;button.style.setProperty('--arc',degree+'deg')
}
function meters(p,available){
  if(!touchLayout.matches)return;
  drawMeter('roll',p.cool,p.coolMax);
  drawMeter('ice',world.recharge,world.rechargeMax);
  const next=available?null:world.bombs.reduce((soon,b)=>!b.echo&&(!soon||b.ttl<soon.ttl)?b:soon,null);
  drawMeter('plant',next?.ttl,next?.mini?1.6:2.1)
}
function bindTouch(){
  $('game').addEventListener('pointerdown',touchDown,{passive:false});
  $('pad').addEventListener('pointermove',stick);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])$('pad').addEventListener(name,releaseContact);
  let portrait=innerHeight>=innerWidth;
  window.addEventListener('resize',()=>{
    const flipped=portrait!==(innerHeight>=innerWidth);portrait=innerHeight>=innerWidth;
    if(stickId!==null)releaseStick();
    if(flipped&&mode==='play'&&matchMedia('(any-pointer:coarse)').matches)pause()
  })
}
