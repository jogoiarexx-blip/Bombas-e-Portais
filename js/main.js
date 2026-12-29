'use strict';
const $=id=>document.getElementById(id);
let world,view,mode='boot',lastHUD='',toastEnd=0,touchDir=null,tap=null,padId=null;
const held=[], storage='bombas-portais-v1',save={charm:0,stars:[],best:[],music:true,sfx:true};
let writable=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(storage)||'{}'))}catch(e){writable=false}
for(const field of ['stars','best']){
  save[field]=maps.map((_,i)=>Number(save[field]?.[i])||0)
}
function nextStage(){
  const i=save.stars[6]&&!save.stars[7]?7:save.stars[4]&&!save.stars[5]?5:save.stars.indexOf(0);
  return i<0?0:i
}
function unlocked(i){return !!maps[i]&&(!i||i===4||i===6||save.stars[i-1]>0)}
function persist(){try{localStorage.setItem(storage,JSON.stringify(save))}catch(e){writable=false}}
const songs=['audio/bosque.mp3','audio/geleira.mp3','audio/forja.mp3'];
const music=new Audio(songs[0]);music.loop=true;music.volume=.27;
let song=0;
function track(id){
  if(song===id)return;
  song=id;music.src=songs[id];
  if(save.music&&ac)wake()
}
const totalStars=()=>save.stars.reduce((a,b)=>a+b,0);
const charms=[
  {label:'Nenhum',need:0},
  {label:'Uma bomba extra',need:2},
  {label:'Alcance extra',need:4},
  {label:'Escudo para um golpe',need:6}
];
function charmMenu(){
  return '<label class="charm">Amuleto · '+totalStars()+' de 24 estrelas<select id="charm">'+charms.map((a,i)=>{
    const locked=totalStars()<a.need;
    return '<option value="'+i+'" '+(locked?'disabled ':i===save.charm?'selected ':'')+'>'+a.label+(locked?' · '+a.need+' estrelas':'')+'</option>'
  }).join('')+'</select></label>'
}
function equip(){
  const p=world.player;
  if(totalStars()<charms[save.charm]?.need)return;
  if(save.charm===1)p.max++;
  if(save.charm===2)p.reach++;
  if(save.charm===3)p.guard=true;
  hud();view.draw(0)
}
let ac;
function wake(){
  if(!ac&&window.AudioContext)ac=new AudioContext();
  if(ac?.state==='suspended')ac.resume();
  if(save.music&&document.visibilityState==='visible'&&music.paused)music.play().catch(()=>{});
}
function fx(name){
  if(!ac||!save.sfx)return;
  const pair=({place:[240,90],boom:[120,29],hurt:[260,50],kill:[470,100],strike:[170,44],gem:[710,1220],life:[450,910],dash:[180,640],open:[590,1310],won:[570,1150],lost:[300,75],warn:[420,280],roots:[115,43],power:[430,850],extra:[520,810],click:[420,610],warp:[310,940],solar:[520,1400],unshield:[1050,230],blocked:[220,145],gate:[190,330],chill:[920,430],bridge:[490,1500],bird:[700,1600],guard:[230,660],stove:[320,820],armor:[240,95],shieldUp:[180,650]})[name];
  if(!pair)return;
  const start=ac.currentTime,osc=ac.createOscillator(),gain=ac.createGain(),heavy=['boom','roots','strike'].includes(name),dur=heavy?.38:name==='won'||name==='lost'?.52:.17;
  osc.type=heavy?'triangle':'sine';osc.frequency.setValueAtTime(pair[0],start);osc.frequency.exponentialRampToValueAtTime(pair[1],start+dur);
  gain.gain.setValueAtTime(heavy?.38:.095,start);gain.gain.exponentialRampToValueAtTime(.001,start+dur);
  osc.connect(gain).connect(ac.destination);osc.start();osc.stop(start+dur);
  if(heavy){
    let noise=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate);
    let data=noise.getChannelData(0),v=0;
    for(let i=0;i<data.length;i++){v=.74*v+.26*(Math.random()*2-1);data[i]=v}
    let source=ac.createBufferSource();source.buffer=noise;source.connect(gain);source.start()
  }
}
function soundIcon(){$('audio').querySelector('use').setAttribute('href',save.music||save.sfx?'#sound':'#mute')}
const button=(action,label,primary=false)=>'<button data-act="'+action+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
function clearKeys(){
  held.length=0;touchDir=tap=padId=null;$('knob').style.transform=''
}
function dialog(state,html){
  $('game').inert=$('menu').inert=$('tools').inert=true;
  mode=state;clearKeys();$('panel').innerHTML=html;$('panel').scrollTop=0;$('veil').hidden=false;
  document.activeElement.blur();music.volume=.14
}
function hide(){
  $('game').inert=$('menu').inert=$('tools').inert=false;
  document.activeElement.blur();$('veil').hidden=true;music.volume=.27
}
function home(){
  hide();clearKeys();mode='home';world=view=null;document.body.classList.remove('playing','sand','temple','winter','forge');track(0);
  $('menu').hidden=$('tools').hidden=false;$('game').hidden=true;
  $('go').querySelector('span').textContent=nextStage()?'Continuar':'Jogar';
  soundIcon()
}
function stars(n){return '<div class="stars">'+[1,2,3].map(k=>icon(13,k===2?56:42,k>n)).join('')+'</div>'}
function levels(){
  dialog('levels','<small>'+totalStars()+' / 24 estrelas</small><h1>Escolher fase</h1><div class="chapters">'+maps.map((l,i)=>{
    let locked=!unlocked(i),best=save.best[i];
    return '<button '+(locked?'disabled':'')+' data-act="start'+i+'">'+stageIcon(i,48)+'<div>0'+(i+1)+' · '+l.title+'<small>'+(locked?'Conclua a fase '+i:best?save.stars[i]+' / 3 estrelas · '+clock(best):i===6?'Novo capítulo':'Disponível')+'</small></div></button>'
  }).join('')+'</div>'+button('home','Voltar'))
}
function help(){
  dialog('help','<small>Guia de campo</small><h1>Como jogar</h1>'+[
    [0,'Mova com <b>WASD</b>, setas ou direcional. Use <b>Shift</b> ou o botão de setas para rolar.'],
    [7,'Use <b>Espaço</b> ou toque na bomba. Vire a esquina e saia da área marcada antes da explosão.'],
    [15,'Quebre as caixas marcadas e colete os cristais. Na segunda fase, ataque o tronco do chefe.'],
    [28,'No deserto, acerte os discos com explosões. Um brilho verde indica que o disco já está ativo.'],
    [44,'Use <b>E</b> ou a bomba azul para congelar água e inimigos. A recarga leva quatro segundos.'],
    [60,'No vulcão, coloque bombas nas esteiras. A tecla <b>E</b> ou o botão vermelho detona todas as suas bombas.'],
    [14,'Corações curam. O bônus azul dá outra bomba e o laranja aumenta o alcance.'],
    [12,'Entre no portal aberto. Ganhe estrelas por concluir, eliminar todos os inimigos e não sofrer dano.']
  ].map(([i,s])=>'<div class="guide">'+icon(i,40)+'<span>'+s+'</span></div>').join('')+button(world?'pause':'home','Voltar',true))
}
function start(id){
  hide();clearKeys();acc=0;world=new World(id,eventFX);view=new View(world);lastHUD='';toastEnd=0;$('toast').textContent='';
  $('menu').hidden=$('tools').hidden=true;$('game').hidden=false;document.body.classList.add('playing');document.body.classList.toggle('winter',world.cold);document.body.classList.toggle('forge',world.forge);
  track(world.forge?2:world.cold?1:0);
  $('ice').hidden=$('iceKey').hidden=!(world.cold||world.forge);
  $('ice').innerHTML=icon(world.forge?60:44,40)+'<span></span>';
  $('ice').setAttribute('aria-label',world.forge?'Detonar bombas':'Bomba de gelo');
  $('specialName').textContent=world.forge?'Detonar':'Gelo';
  $('iceReady').textContent='';$('ice').classList.remove('waiting');delete $('ice').dataset.left;
  document.body.classList.toggle('sand',id>=2&&id<=3);document.body.classList.toggle('temple',id===3);
  $('levelName').textContent='0'+(id+1)+' · '+world.map.title;
  view.draw(0);hud();
  dialog('intro',stageIcon(id,91)+'<small>Fase 0'+(id+1)+'</small><h1>'+world.map.title+'</h1><p>'+world.map.intro+'</p>'+charmMenu()+button('resume','Começar',true)+button('home','Menu principal'))
}
function pause(){
  dialog('pause','<small>Fase 0'+(world.id+1)+' · '+clock(world.time)+'</small><h1>Pausa</h1>'+button('resume','Continuar',true)+button('retry','Reiniciar fase')+button('help','Como jogar')+button('settings','Áudio')+button('home','Menu principal'))
}
function settings(){
  dialog('settings','<h1>Áudio</h1>'+button('music','Música · '+(save.music?'Ligada':'Desligada'))+button('sfx','Efeitos · '+(save.sfx?'Ligados':'Desligados'))+button(world?'pause':'home','Voltar',true))
}
function finish(){
  const id=world.id,clean=!world.wounds,all=!world.mobs.length,n=1+Number(clean)+Number(all);
  const prev=totalStars();
  save.stars[id]=Math.max(n,save.stars[id]);
  save.best[id]=Math.min(world.time,save.best[id]||Infinity);persist();
  const unlockedNow=charms.filter(x=>x.need>prev&&x.need<=totalStars()).map(x=>x.label);
  dialog('won','<div class="victory">'+icon(3,70)+'</div><small>Fase 0'+(id+1)+' · '+clock(world.time)+'</small><h1>'+['Clareira salva!','Carvalho vencido!','Caminho aberto!','Templo protegido!','Pinguins a salvo!','Urso Glacial vencido!','Minas a salvo!','Titã derrotado!'][id]+'</h1>'+stars(n)+
    '<p>Portal alcançado<br>Inimigos derrotados '+(world.total-world.mobs.length)+' de '+world.total+'<br>Dano recebido '+world.wounds+'</p>'+
    (unlockedNow.length?'<p class="prize">Novo amuleto · '+unlockedNow.join(' e ')+'</p>':'')+
    (!writable?'<p>Progresso válido nesta sessão.</p>':'')+
    (id===maps.length-1?button('levels','Escolher fase',true):button('start'+(id+1),'Próxima fase',true))+button('retry','Jogar de novo')+button('home','Menu principal'))
}
function eventFX(name,t){
  fx(name);view.burst(name,t);
  const words={open:'Portal aberto ↗',gem:'Cristal coletado!',life:'+1 vida',power:'+1 de alcance',extra:'+1 bomba',hurt:'Você perdeu uma vida!',guard:'Escudo usado!',bird:'Pinguim salvo!',bridge:'Ponte de gelo!',stove:'Fornalha apagada!',armor:'Acerte o lado dourado!',dormant:'Fornalha inativa',shieldUp:'Apague as fornalhas!',strike:world.forge?'Titã atingido!':world.id===5?'Armadura restaurada!':world.id===3?'Golpe no Escaravelho!':'Acertou o Carvalho!',solar:world.id===2?'Passagem aberta!':'Disco ativado!',blocked:world.forge?'Apague as fornalhas!':world.cold?'Use gelo perto do urso!':'Ative os dois discos!',unshield:world.cold?'Use a bomba comum!':'Escudo desativado!'};
  if(words[name]){$('toast').textContent=words[name];toastEnd=world.time+(name==='open'?2.6:1.1)}
  if(name==='lost')dialog('lost',icon(14,64,true)+'<h1>Sem vidas</h1><p>'+ (world.id===2?'Ao ver a cauda subir, saia do corredor. O escorpião ataca em linha reta.':world.boss?'Role para fora das casas vermelhas.':'Após colocar a bomba, dobre a esquina para se proteger.')+'</p>'+button('retry','Tentar de novo',true)+button('home','Menu principal'));
  if(name==='won')finish()
}
function objective(w){
  if(w.open)return 'Entre no portal!';
  const b=w.boss;
  switch(w.id){
    case 0:return 'Cristais · '+w.gems+' / 3';
    case 1:return 'Carvalho · '+b.hp+' / 3';
    case 2:case 3:return !b||b.shield?'Discos · '+w.lit+' / '+w.discs.length:'Escaravelho · '+b.hp+' / 4';
    case 4:return 'Pinguins · '+w.rescued+' / 3';
    case 5:return (b.shield?'Use gelo':'Ataque')+' · '+b.hp+' / 3';
    case 6:case 7:return !b||b.shield?'Fornalhas · '+w.out+' / '+w.furnaces.length:(b.weak===5?'Esquerda':'Direita')+' · '+b.hp+' / 4'
  }
}
function hud(){
  let p=world.player,small=innerWidth<580||innerHeight<540,stamp=[p.hp,p.max,p.reach,p.guard,world.rescued,world.out,world.boss?.shield,world.gems,world.lit,world.boss?.hp,small,world.open].join();
  if(stamp!==lastHUD){
    let size=small?17:25;
    $('hearts').innerHTML=[1,2,3].map(n=>icon(14,size,n>p.hp)).join('');
    $('inventory').innerHTML=icon(7,size-1)+p.max+' <span style="color:#ffbe41;margin-left:5px">✦</span> '+p.reach+(p.guard?' 🛡':'');
    $('objective').textContent=objective(world);
    lastHUD=stamp
  }
  $('toast').style.opacity=world.time<toastEnd?1:0;
  $('mission').style.visibility=world.time<toastEnd?'hidden':'visible';
  let now=clock(world.time);if($('time').textContent!==now)$('time').textContent=now;
  const ice=Math.ceil(world.recharge);
  if(world.cold&&$('ice').dataset.left!==String(ice)){
    $('ice').dataset.left=ice;$('ice').classList.toggle('waiting',!!ice);
    $('ice').querySelector('span').textContent=ice||'';$('iceReady').textContent=ice?ice+'s':''
  }
  const cd=Math.ceil(p.cool);
  if($('roll').dataset.cd!==String(cd)){
    $('roll').dataset.cd=cd;$('roll').classList.toggle('waiting',!!cd);
    $('roll').innerHTML=cd?cd:'<svg><use href="#fast"/></svg>';$('ready').textContent=cd?cd+'s':''
  }
}
function act(action){
  wake();fx('click');
  if(/^start[0-9]+$/.test(action)){const i=Number(action.slice(5));if(unlocked(i))start(i);return}
  switch(action){
    case 'home':home();break;
    case 'levels':levels();break;
    case 'help':help();break;
    
    
    case 'resume':if(mode==='intro'){save.charm=Number($('charm').value);persist();equip()}hide();clearKeys();mode='play';break;
    case 'pause':pause();break;
    case 'retry':start(world.id);break;
    case 'settings':settings();break;
    case 'sfx':case 'music':
      save[action]=!save[action];persist();soundIcon();if(save.music)wake();else music.pause();settings();break
  }
}
$('go').onclick=()=>act('start'+nextStage());
$('audio').onclick=()=>act('settings');
if(!document.fullscreenEnabled)$('screen').hidden=true;
$('screen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
const moves={KeyD:0,ArrowRight:0,KeyS:1,ArrowDown:1,KeyA:2,ArrowLeft:2,KeyW:3,ArrowUp:3};
const direction=()=>touchDir??moves[held.at(-1)];
window.addEventListener('keydown',e=>{
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){
    if(e.repeat)return;
    if(mode==='play')pause();else if(mode==='pause')act('resume');else if(mode==='help'||mode==='settings')act(world?'pause':'home');else if(mode!=='boot'&&mode!=='home')home();return
  }
  if(mode!=='play'){
    if(e.key==='Enter'&&!e.repeat&&document.activeElement===document.body){
      const b=mode==='home'?$('go'):$('panel').querySelector('.primary');
      if(b){e.preventDefault();b.click()}
    }
    return
  }
  if(k in moves||k==='Space'||k.startsWith('Shift'))e.preventDefault();
  if(e.repeat)return;
  if(k in moves){held.push(k);tap=moves[k]}
  if(k==='KeyE')world.special();
  if(k==='Space')world.place();
  if(k.startsWith('Shift'))world.dash(direction())
});
window.addEventListener('keyup',e=>{let i=held.indexOf(e.code);if(i>=0)held.splice(i,1)});
function stick(e){
  if(e.pointerId!==padId)return;
  const r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),f=Math.min(1,r.width*.28/(d||1));
  $('knob').style.transform='translate('+x*f+'px,'+y*f+'px)';
  let dir=d<r.width*.09?null:Math.abs(x)>Math.abs(y)?(x>0?0:2):(y>0?1:3);
  if(dir!==touchDir)tap=dir;touchDir=dir
}
$('pad').onpointerdown=e=>{if(mode==='play'){padId=e.pointerId;$('pad').setPointerCapture(padId);stick(e)}};
$('pad').onpointermove=stick;
$('pad').onlostpointercapture=e=>{if(e.pointerId===padId){padId=touchDir=null;$('knob').style.transform=''}};
$('ice').onpointerdown=e=>{e.preventDefault();if(mode==='play')world.special()};
$('plant').onpointerdown=e=>{e.preventDefault();if(mode==='play')world.place()};
$('roll').onpointerdown=e=>{e.preventDefault();if(mode==='play')world.dash(direction())};
window.onblur=()=>{if(mode==='play')pause();clearKeys()};
document.onvisibilitychange=()=>{if(document.hidden){window.onblur();music.pause()}else if(ac)wake()};
document.oncontextmenu=e=>e.preventDefault();
let before=0,acc=0;
function loop(now){
  let dt=Math.min(.08,(now-before)/1000);before=now;
  if(mode==='play'){
    acc+=dt;
    while(acc+1e-9>=1/60&&mode==='play'){
      let dir=direction()??tap;
      if(!world.player.target)tap=null;
      world.tick(1/60,dir);acc=Math.max(0,acc-1/60)
    }
    view.draw(dt);hud()
  }
  requestAnimationFrame(loop)
}
function boot(){
  document.documentElement.style.setProperty('--sun-sheet','url('+sunSheet.src+')');
  document.documentElement.style.setProperty('--snow-sheet','url('+snowSheet.src+')');
  document.documentElement.style.setProperty('--forge-sheet','url('+forgeSheet.src+')');
  $('plant').innerHTML=icon(7,52);
  for(let i=0;i<27;i++){
    let el=document.createElement('i'),r=Math.random()*4+2;
    el.style.cssText='width:'+r+'px;height:'+r+'px;top:'+Math.random()*105+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*6+'s';
    $('sparks').append(el)
  }
  $('loading').hidden=true;home();requestAnimationFrame(loop)
};
const textures=[[atlas,'assets/atlas.webp'],[heroSheet,'assets/pipo.webp'],[enemySheet,'assets/inimigos.webp'],[sunSheet,'assets/deserto.webp'],[snowSheet,'assets/geleira.webp'],[forgeSheet,'assets/forja.webp']];
Promise.all(textures.map(([img,url])=>new Promise((resolve,reject)=>{
  img.onload=resolve;img.onerror=reject;img.src=url
}))).then(boot,()=>{$('loading').textContent='Extraia toda a pasta do jogo e abra o index.html.'});
