'use strict';
let world,view,mode='boot',lastHUD='',toastEnd=0;
const storage='bombas-portais-v1',save={...gripDefaults,festival:false,hero:0,charm:0,stars:[],best:[],music:true,sfx:true};
let writable=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(storage)||'{}'))}catch(e){writable=false}
for(const field of ['stars','best']){
  save[field]=maps.map((_,i)=>Number(save[field]?.[i])||0)
}
function nextStage(){
  for(let i=maps.length-2;i>=4;i-=2)if(save.stars[i]&&!save.stars[i+1])return i+1;
  return Math.max(0,save.stars.indexOf(0))
}
function unlocked(i){return !!maps[i]&&(!i||i>=4&&i%2===0||save.stars[i-1]>0)}
function persist(){try{localStorage.setItem(storage,JSON.stringify(save))}catch(e){writable=false}}
const songs=['audio/bosque.mp3','audio/geleira.mp3','audio/forja.mp3','audio/caos.mp3'];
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
  {label:'Escudo para um golpe',need:6},
  {label:'Passo ligeiro · recarga da rolagem −40%',need:10}
];
const hasLuma=()=>!!save.stars[12]||totalStars()>=12;
const hasTeco=()=>!!save.stars[14]||totalStars()>=18;
const heroes=['pipo','luma','teco'];
function lineup(){
  return '<div class="lineup">'+heroes.map((name,i)=>{
    const unlocked=i===0||(i===1?hasLuma():hasTeco());
    return '<button data-act="'+name+'" '+(unlocked?'':'disabled')+'>'+icon([0,124,156][i],43)+'<span>'+['Pipo','Luma','Teco'][i]+'</span></button>'
  }).join('')+'</div><div id="perk"></div>'
}
function previewHero(id){
  const luma=id===1&&hasLuma(),teco=id===2&&hasTeco();
  const p=world.player;p.luma=luma;p.teco=teco;p.hero=teco?2:luma?1:0;
  heroes.forEach((name,i)=>$('panel').querySelector('[data-act='+name+']').setAttribute('aria-pressed',String(i===p.hero)));
  const skill=world.wind||world.reef||world.timed||world.city||world.storm||world.cold;
  const swift=$('charm').value==='4';
  const fast=teco?'2,1':luma?'2,4':'1,8';
  const speed=swift?fast:teco?'3,5':luma?'4':'3';
  const trait=teco?'Minibomba extra ao atingir o limite':luma?(skill?'Recarga especial 25% menor':'Uma bomba extra'):'';
  const locks=[];
  if(!hasLuma())locks.push('Luma · 12 estrelas ou fase 13');
  if(!hasTeco())locks.push('Teco · 18 estrelas ou fase 15');
  $('perk').innerHTML=(trait?trait+' · ':'')+'Rolagem em '+speed+' s'+(locks.length?'<div class="locks">'+locks.join('<br>')+'</div>':'');
  $('charm').options[4].textContent='Passo ligeiro · rolagem em '+fast+' s'+(totalStars()<10?' · 10 estrelas':'');
  view.draw(0)
}
function charmMenu(){
  return '<label class="charm">Amuleto · '+totalStars()+' de '+maps.length*3+' estrelas<select id="charm">'+charms.map((a,i)=>{
    const locked=totalStars()<a.need;
    return '<option value="'+i+'" '+(locked?'disabled ':i===save.charm?'selected ':'')+'>'+a.label+(locked?' · '+a.need+' estrelas':'')+'</option>'
  }).join('')+'</select></label>'
}
function equip(){
  const p=world.player;
  if(p.luma&&!world.wind&&!world.reef&&!world.timed&&!world.city&&!world.storm&&!world.cold)p.max++;
  if(totalStars()<charms[save.charm]?.need)return;
  if(save.charm===1)p.max++;
  if(save.charm===2)p.reach++;
  if(save.charm===3)p.guard=true;
  if(save.charm===4)p.swift=true;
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
  const pair=({lantern:[590,1510],gust:[220,940],windAlign:[210,125],needBomb:[200,150],useWind:[230,138],mini:[480,165],shell:[380,1380],crack:[230,60],pearl:[740,1590],lineUp:[215,130],tick:[880,520],timeout:[375,55],glass:[680,1580],halt:[890,135],place:[240,90],boom:[120,29],hurt:[260,50],kill:[470,100],strike:[170,44],gem:[710,1220],life:[450,910],dash:[180,640],open:[590,1310],won:[570,1150],lost:[300,75],warn:[420,280],roots:[115,43],power:[430,850],extra:[520,810],click:[420,610],warp:[310,940],solar:[520,1400],unshield:[1050,230],blocked:[220,145],gate:[190,330],chill:[920,430],bridge:[490,1500],bird:[700,1600],guard:[230,660],stove:[320,820],armor:[240,95],shieldUp:[180,650],pulse:[1200,160],beacon:[480,1600],mirror:[930,310],seal:[660,1360],crown:[320,60],obstructed:[240,110]})[name];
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
const stageNumber=i=>String(i+1).padStart(2,"0");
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
  hide();clearKeys();mode='home';world=view=null;document.body.classList.remove('playing','sand','temple','winter','forge','storm','city','timed','reef','wind');track(0);
  $('menu').hidden=$('tools').hidden=false;$('game').hidden=true;
  $('awards').innerHTML=icon(175,25)+'Conquistas';
  $('go').querySelector('span').textContent=nextStage()?'Continuar':'Jogar';
  soundIcon()
}
function stars(n){return '<div class="stars">'+[1,2,3].map(k=>icon(13,k===2?56:42,k>n)).join('')+'</div>'}
function levels(){
  dialog('levels','<small>'+totalStars()+' / '+maps.length*3+' estrelas</small><h1>Escolher fase</h1><div class="chapters">'+maps.map((l,i)=>{
    let locked=!unlocked(i),best=save.best[i];
    return '<button '+(locked?'disabled':'')+' data-act="start'+i+'">'+stageIcon(i,48)+'<div>'+stageNumber(i)+' · '+l.title+'<small>'+(locked?'Conclua a fase '+i:best?save.stars[i]+' / 3 estrelas · '+clock(best):i===maps.length-2?'Novo capítulo':'Disponível')+'</small></div></button>'
  }).join('')+'</div>'+button('home','Voltar'))
}
function help(){
  dialog('help','<small>Guia de campo</small><h1>Como jogar</h1>'+[
    [0,'Mova com <b>WASD</b>, setas ou direcional. Use <b>Shift</b> ou o botão de setas para rolar.'],
    [76,'No menu principal, abra <b>Controles</b> para treinar sem perder vidas. Alterne entre analógico, cruz ou flutuante. No flutuante, toque e arraste fora do mapa.'],
    [7,'Use <b>Espaço</b> ou toque na bomba. Vire a esquina e saia da área marcada antes da explosão.'],
    [15,'Quebre as caixas marcadas e colete os cristais. Na segunda fase, ataque o tronco do chefe.'],
    [28,'No deserto, acerte os discos com explosões. Um brilho verde indica que o disco já está ativo.'],
    [44,'Use <b>E</b> ou a bomba azul para congelar água e inimigos. A recarga leva quatro segundos.'],
    [60,'No vulcão, coloque bombas nas esteiras. A tecla <b>E</b> ou o botão vermelho detona todas as suas bombas.'],
    [76,'Nas nuvens, use <b>E</b> na mesma linha ou coluna de uma torre. O pulso para em obstáculos e paralisa inimigos.'],
    [92,'Na Cidade dos Portais, <b>E</b> coloca a Bomba Espelho na mira do lado oposto. Uma cruz indica destino bloqueado. A explosão também pode atingir Pipo.'],
    [107,'Nos desafios, <b>E</b> para o relógio e os inimigos por 3 segundos. Os pavios e as explosões continuam ativos. Cada ampulheta dá 6 segundos.'],
    [124,'Libere Luma com 12 estrelas ou ao vencer a fase 13. Ela troca parte da agilidade de Pipo por uma recarga especial mais rápida ou uma bomba extra.'],
    [141,'Use <b>E</b> ou o botão de onda quando aparecer a mira azul. O jato alcança seis casas em linha reta. Caixas e paredes bloqueiam a água.'],
    [156,'Teco ganha uma minibomba quando todas as bombas comuns estão em uso. Aperte o botão de bomba de novo em outra casa. A minibomba alcança uma casa em cada direção.'],
    [172,'Nas fases 17 e 18, espere a mira verde. Plante uma bomba e use <b>E</b> ou o vento quando a mira ficar dourada. Alinhe-se a 2–7 casas do alvo. A explosão também pode atingir você.'],
    [174,'Ganhe três medalhas e equipe a bomba Flor de Ouro em Conquistas. Ela muda o visual sem alterar o alcance.'],
    [14,'Corações curam. O bônus azul dá outra bomba e o laranja aumenta o alcance.'],
    [12,'Entre no portal aberto. Ganhe estrelas por concluir, eliminar todos os inimigos e não sofrer dano.']
  ].map(([i,s])=>'<div class="guide">'+icon(i,40)+'<span>'+s+'</span></div>').join('')+button(world?'pause':'home','Voltar',true))
}
function start(id,practice=false){
  hide();clearKeys();acc=0;world=new World(id,eventFX,practice);world.festivalSkin=save.festival&&earned()>=medalCost;view=new View(world);lastHUD='';toastEnd=0;$('toast').textContent='';
  $('menu').hidden=$('tools').hidden=true;$('game').hidden=false;document.body.classList.add('playing');document.body.classList.toggle('winter',world.cold);document.body.classList.toggle('forge',world.forge);document.body.classList.toggle('storm',world.storm);
  document.body.classList.toggle('city',world.city);
  document.body.classList.toggle('timed',world.timed);
  document.body.classList.toggle('reef',world.reef);
  document.body.classList.toggle('wind',world.wind);
  $('plant').innerHTML=icon(world.festivalSkin?174:7,52);
  track(world.wind?(world.boss?3:0):world.reef?(world.boss?3:0):world.timed?(world.boss?3:2):world.city?3:world.forge?2:world.cold||world.storm?1:0);
  $('ice').hidden=$('iceKey').hidden=!(world.cold||world.forge||world.storm||world.city||world.timed||world.reef||world.wind);
  $('ice').innerHTML=icon(world.wind?172:world.reef?141:world.timed?107:world.city?92:world.storm?76:world.forge?60:44,40)+'<span></span>';
  $('ice').setAttribute('aria-label',world.wind?'Vento':world.reef?'Jato':world.timed?'Parar tempo':world.city?'Espelho':world.storm?'Pulso':world.forge?'Detonar bombas':'Bomba de gelo');
  $('specialName').textContent=world.wind?'Vento':world.reef?'Jato':world.timed?'Parar tempo':world.city?'Espelho':world.storm?'Pulso':world.forge?'Detonar':'Gelo';
  $('iceReady').textContent='';$('ice').classList.remove('waiting','aimed');delete $('ice').dataset.left;
  document.body.classList.toggle('sand',id>=2&&id<=3);document.body.classList.toggle('temple',id===3);
  $('levelName').textContent=practice?'Treino livre':stageNumber(id)+' · '+world.map.title;
  if(practice){
    world.player.max=2;mode='play';view.draw(0);hud();return
  }
  view.draw(0);hud();
  dialog('intro',stageIcon(id,91)+'<small>Fase '+stageNumber(id)+'</small><h1>'+world.map.title+'</h1><p>'+world.map.intro+'</p>'+lineup()+charmMenu()+button('resume','Começar',true)+button('home','Menu principal'));
  $('charm').onchange=()=>previewHero(world.player.hero);
  previewHero(save.hero)
}
function pause(){
  if(world.practice){
    dialog('pause','<small>Treino livre</small><h1>Pausa</h1>'+button('resume','Continuar',true)+button('controls','Controles')+button('practice','Reiniciar treino')+button('home','Sair do treino'));
    return
  }
  dialog('pause','<small>Fase '+stageNumber(world.id)+' · '+clock(world.time)+'</small><h1>Pausa</h1>'+button('resume','Continuar',true)+button('retry','Reiniciar fase')+button('help','Como jogar')+button('controls','Controles')+button('settings','Áudio')+button('home','Menu principal'))
}
function settings(){
  dialog('settings','<h1>Áudio</h1>'+button('music','Música · '+(save.music?'Ligada':'Desligada'))+button('sfx','Efeitos · '+(save.sfx?'Ligados':'Desligados'))+button(world?'pause':'home','Voltar',true))
}
function finish(){
  const id=world.id,clean=!world.wounds,all=!world.mobs.length,n=1+Number(clean)+Number(all);
  const beforeAwards=medals(),prev=totalStars(),hadLuma=hasLuma(),hadTeco=hasTeco();
  save.stars[id]=Math.max(n,save.stars[id]);
  save.best[id]=Math.min(world.time,save.best[id]||Infinity);persist();
  const complete=save.stars.every(Boolean);
  const unlockedNow=charms.filter(x=>x.need>prev&&x.need<=totalStars()).map(x=>x.label);
  dialog('won','<div class="victory">'+icon(id===17?160:id===16?171:id===15?143:id===13?111:id===11?95:world.player.teco?156:world.player.luma?124:3,70)+'</div><small>Fase '+stageNumber(id)+' · '+clock(world.time)+'</small><h1>'+['Clareira salva!','Carvalho vencido!','Caminho aberto!','Templo protegido!','Pinguins a salvo!','Urso Glacial vencido!','Minas a salvo!','Titã derrotado!','Torres acesas!','Rei Trovão vencido!','Selos restaurados!','Rei do Caos vencido!','Oficina a salvo!','Guardião vencido!','Pérolas recuperadas!','Rei da Maré vencido!','Festival iluminado!','Dragão vencido!'][id]+'</h1>'+stars(n)+
    '<p>Portal alcançado<br>Inimigos derrotados '+(world.total-world.mobs.length)+' de '+world.total+'<br>Dano recebido '+world.wounds+'</p>'+
    (id===11?'<p class="prize">Coração dos Portais recuperado!<br>'+save.stars.filter(Boolean).length+' / '+maps.length+' fases · '+totalStars()+' / '+maps.length*3+' estrelas</p>':'')+
    (complete&&id!==11?'<p class="prize">Campanha concluída · '+totalStars()+' / '+maps.length*3+' estrelas</p>':'')+
    newAwards(beforeAwards)+
    (!hadTeco&&hasTeco()?'<div class="reward">'+icon(156,54)+'<div>Teco desbloqueado!<br><span>Experimente a minibomba em qualquer fase.</span></div></div>':'')+
    (!hadLuma&&hasLuma()?'<div class="reward">'+icon(124,54)+'<div>Luma desbloqueada!<br><span>Escolha a engenheira em qualquer fase.</span></div></div>':'')+
    (id===13?'<p class="prize">Desafios do relógio concluídos!</p>':'')+
    (unlockedNow.length?'<p class="prize">Novo amuleto · '+unlockedNow.join(' e ')+'</p>':'')+
    (!writable?'<p>Progresso válido nesta sessão.</p>':'')+
    (id===maps.length-1?button('levels','Escolher fase',true):button('start'+(id+1),'Próxima fase',true))+button('retry','Jogar de novo')+button('home','Menu principal'))
}
function eventFX(name,t){
  fx(name);view.burst(name,t);
  const words={needBomb:'Plante a bomba primeiro!',windAlign:'Procure a mira verde!',useWind:'Lance a bomba com o vento!',lantern:'Lanterna acesa!',shell:'Concha aberta!',pearl:'Pérola coletada!',crack:'Agora use a bomba!',useJet:'Use o jato de água!',useBomb:'Use uma bomba!',lineUp:'Alinhe a mira azul!',mini:'Minibomba!',glass:'Ampulheta · +6 s',halt:'Tempo parado!',seal:'Selo aceso!',obstructed:'Mira bloqueada',onlyEcho:'Use a Bomba Espelho!',aim:'Espelho no lado dourado!',ordinary:'Bomba comum no alvo!',crown:'Agora use bombas comuns!',open:'Portal aberto ↗',gem:'Cristal coletado!',life:'+1 vida',power:'+1 de alcance',extra:'+1 bomba',hurt:'Você perdeu uma vida!',guard:world.practice?'Sem dano no treino!':'Escudo usado!',bird:'Pinguim salvo!',bridge:'Ponte de gelo!',stove:'Fornalha apagada!',armor:'Acerte o lado dourado!',dormant:'Fornalha inativa',shieldUp:'Apague as fornalhas!',beacon:'Torre acesa!',strike:world.wind?'Dragão atingido!':world.reef?'Golpe no Rei da Maré!':world.timed?'Guardião atingido!':world.city?'Golpe no Rei do Caos!':world.storm?'Rei atingido!':world.forge?'Titã atingido!':world.id===5?'Armadura restaurada!':world.id===3?'Golpe no Escaravelho!':'Acertou o Carvalho!',solar:world.id===2?'Passagem aberta!':'Disco ativado!',blocked:world.timed?'Pare o tempo primeiro!':world.storm?'Use o pulso na torre!':world.forge?'Apague as fornalhas!':world.cold?'Use gelo perto do urso!':'Ative os dois discos!',unshield:world.cold?'Use a bomba comum!':'Escudo desativado!'};
  if(words[name]){$('toast').textContent=words[name];toastEnd=world.time+(name==='open'?2.6:1.1)}
  if(name==='timeout')dialog('lost',icon(107,72)+'<h1>Tempo esgotado</h1><p>'+(world.open?'O portal já estava aberto. Corra até ele antes de o relógio zerar!':world.boss?'Plante a bomba e só então pare o tempo. Fuja enquanto o pavio queima.':'Pegue as ampulhetas assim que as chamas sumirem. Cada uma vale seis segundos.')+'</p>'+button('retry','Tentar de novo',true)+button('home','Menu principal'));
  if(name==='lost')dialog('lost',icon(14,64,true)+'<h1>Sem vidas</h1><p>'+ (world.id===2?'Ao ver a cauda subir, saia do corredor. O escorpião ataca em linha reta.':world.boss?'Role para fora das casas vermelhas.':'Após colocar a bomba, dobre a esquina para se proteger.')+'</p>'+button('retry','Tentar de novo',true)+button('home','Menu principal'));
  if(name==='trained'){
    dialog('trained',icon(76,70)+'<h1>Treino concluído!</h1><p>As três torres estão acesas. Seu progresso na campanha continua igual.</p>'+button('practice','Treinar de novo')+button('home','Menu principal',true))
  }
  if(name==='won')finish()
}
function objective(w){
  if(w.open)return 'Entre no portal!';
  if(w.practice)return 'Pulso · '+w.lit+' / 3';
  const b=w.boss;
  switch(w.id){
    case 0:return 'Cristais · '+w.gems+' / 3';
    case 1:return 'Carvalho · '+b.hp+' / 3';
    case 2:case 3:return !b||b.shield?'Discos · '+w.lit+' / '+w.discs.length:'Escaravelho · '+b.hp+' / 4';
    case 4:return 'Pinguins · '+w.rescued+' / 3';
    case 5:return (b.shield?'Use gelo':'Ataque')+' · '+b.hp+' / 3';
    case 16:return 'Lanternas · '+w.lit+' / 3';
    case 17:return ['','Direita','De baixo','Esquerda'][b.hp]+' · '+b.hp+' / 3';
    case 14:return 'Pérolas · '+w.pearls+' / 3';
    case 15:return (b.shield?(b.weak===5?'Jato à esq.':'Jato à dir.'):'Bomba')+' · '+b.hp+' / 3';
    case 12:return 'Ampulhetas · '+w.glasses+' / 4';
    case 13:return (b.shield?'Escudo':'Ataque')+' · '+b.hp+' / 3';
    case 10:return 'Selos · '+w.lit+' / 3';
    case 11:return (b.hp>2?'Espelho':'Comum')+' · '+(b.weak===7?'direita':'esquerda');
    case 8:return 'Torres · '+w.lit+' / 3';
    case 9:return b.shield?'Pulso · '+['esquerda','direita','esquerda'][3-b.hp]:'Ataque · '+b.hp+' / 3';
    case 6:case 7:return !b||b.shield?'Fornalhas · '+w.out+' / '+w.furnaces.length:(b.weak===5?'Esquerda':'Direita')+' · '+b.hp+' / 4'
  }
}
function hud(){
  let p=world.player,small=innerWidth<580||innerHeight<540,stamp=[p.hp,p.max,p.reach,p.guard,p.hero,world.pearls,world.glasses,world.rescued,world.out,world.boss?.shield,world.gems,world.lit,world.boss?.hp,small,world.open].join();
  if(stamp!==lastHUD){
    let size=small?17:25;
    $('hearts').innerHTML=[1,2,3].map(n=>icon(14,size,n>p.hp)).join('');
    $('inventory').innerHTML=icon(world.festivalSkin?174:7,size-1)+p.max+' <span style="color:#ffbe41;margin-left:5px">✦</span> '+p.reach+(p.guard?' 🛡':'');
    $('objective').textContent=objective(world);
    lastHUD=stamp
  }
  $('toast').style.opacity=world.time<toastEnd?1:0;
  $('mission').style.visibility=world.time<toastEnd?'hidden':'visible';
  const time=$('time');
  time.classList.toggle('urgent',world.timed&&world.remaining<=10&&!world.stopped);
  time.classList.toggle('heldTime',world.stopped>0);
  const now=clock(world.timed?Math.ceil(world.remaining):world.time);if($('time').textContent!==now)$('time').textContent=now;
  const ice=Math.ceil(world.recharge);
  if((world.cold||world.storm||world.city||world.timed||world.reef||world.wind)&&$('ice').dataset.left!==String(ice)){
    $('ice').dataset.left=ice;$('ice').classList.toggle('waiting',!!ice);
    $('ice').querySelector('span').textContent=ice||'';$('iceReady').textContent=ice?ice+'s':''
  }
  const available=world.canPlant();
  meters(p,available);
  const mini=!!(p.teco&&available&&world.planted()>=p.max);
  if($('plant').classList.contains('mini')!==mini){
    $('plant').classList.toggle('mini',mini);
    $('plant').setAttribute('aria-label',mini?'Minibomba':'Bomba')
  }
  $('miniTag').hidden=!mini;
  $('plant').classList.toggle('waiting',!available);
  $('ice').classList.toggle('aimed',!!(world.wind&&!ice&&windAim(world)?.bomb));
  if(world.forge)$('ice').classList.toggle('waiting',!world.bombs.length);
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
    case 'medals':gallery();break;
    case 'skin':
      if(mode==='medals'&&earned()>=medalCost){
        save.festival=!save.festival;persist();gallery();$('panel').querySelector('[data-act=skin]').focus()
      }
      break;
    case 'help':help();break;
    
    
    case 'teco':case 'luma':case 'pipo':if(mode==='intro')previewHero(heroes.indexOf(action));break;
    case 'resume':if(mode==='intro'){save.hero=world.player.hero;save.charm=Number($('charm').value);persist();equip()}hide();clearKeys();mode='play';break;
    case 'pause':pause();break;
    case 'retry':start(world.id);break;
    case 'controls':controls();break;
    case 'commands':bindings();break;
    case 'practice':start(8,true);break;
    case 'resetGrip':case 'digital':case 'size':case 'mirror':case 'sensitivity':case 'assist':case 'low':
      changeGrip(action);break;
    case 'settings':settings();break;
    case 'sfx':case 'music':
      save[action]=!save[action];persist();soundIcon();if(save.music)wake();else music.pause();settings();break
  }
}
$('go').onclick=()=>act('start'+nextStage());
$('config').onclick=()=>act('controls');
$('audio').onclick=()=>act('settings');
if(!document.fullscreenEnabled)$('screen').hidden=true;
$('screen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)});
let before=0,acc=0;
function loop(now){
  gamepad();
  let dt=Math.min(.08,(now-before)/1000);before=now;
  if(mode==='play'){
    acc+=dt;
    while(acc+1e-9>=1/60&&mode==='play'){
      stepInput();acc=Math.max(0,acc-1/60)
    }
    view.draw(dt);hud()
  }
  requestAnimationFrame(loop)
}
function boot(){
  applyLayout();bindTouch();
  document.documentElement.style.setProperty('--wind-sheet','url('+windSheet.src+')');
  document.documentElement.style.setProperty('--reef-sheet','url('+reefSheet.src+')');
  document.documentElement.style.setProperty('--teco-sheet','url('+tecoSheet.src+')');
  document.documentElement.style.setProperty('--chrono-sheet','url('+chronoSheet.src+')');
  document.documentElement.style.setProperty('--luma-sheet','url('+lumaSheet.src+')');
  document.documentElement.style.setProperty('--city-sheet','url('+citySheet.src+')');
  document.documentElement.style.setProperty('--storm-sheet','url('+stormSheet.src+')');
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
const textures=[[windSheet,'assets/vento.webp'],[reefSheet,'assets/recife.webp'],[tecoSheet,'assets/teco.webp'],[lumaSheet,'assets/luma.webp'],[chronoSheet,'assets/horas.webp'],[citySheet,'assets/cidade.webp'],[stormSheet,'assets/torre.webp'],[atlas,'assets/atlas.webp'],[heroSheet,'assets/pipo.webp'],[enemySheet,'assets/inimigos.webp'],[sunSheet,'assets/deserto.webp'],[snowSheet,'assets/geleira.webp'],[forgeSheet,'assets/forja.webp']];
Promise.all(textures.map(([img,url])=>new Promise((resolve,reject)=>{
  img.onload=resolve;img.onerror=reject;img.src=url
}))).then(boot,()=>{$('loading').textContent='Extraia toda a pasta do jogo e abra o index.html.'});
