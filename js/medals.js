'use strict';
// Derive medals from existing records so returning players get credit immediately.
const medalCost=3;
function medals(){
  const stars=save.stars;
  const goals=[
    ['Primeiro estopim','Complete a fase 1',Number(!!stars[0]),1],
    ['Sem um arranhão','Ganhe três estrelas em uma fase',stars.filter(n=>n===3).length,1],
    ['Caça aos gigantes','Vença três chefes diferentes',stars.filter((n,i)=>i%2&&n).length,3],
    ['Céu estrelado','Junte 12 estrelas',totalStars(),12],
    ['Liga reunida','Libere os três personagens',1+Number(hasTeco())+Number(hasLuma()),3],
    ['Luzes da festa','Conclua o Festival dos Ventos',Number(!!stars[16]),1],
    ['Domador de dragões','Conclua a fase do Dragão de Jade',Number(!!stars[17]),1],
    ['Guardião dos Portais','Complete todas as fases',stars.filter(Boolean).length,maps.length]
  ];
  return goals.map(([title,desc,n,goal])=>({title,desc,n:Math.min(n,goal),goal,won:n>=goal}))
}
const earned=()=>medals().filter(m=>m.won).length;
function gallery(){
  const all=medals(),count=earned(),locked=count<medalCost;
  const label=locked?'Libere com '+medalCost+' medalhas':save.festival?'Usar bomba clássica':'Equipar Flor de Ouro';
  dialog('medals','<small>'+count+' de '+all.length+' medalhas</small><h1>Conquistas</h1>'+
    '<div class="collection">'+icon(174,62,locked)+'<div><strong>Flor de Ouro</strong><span>Aparência da bomba · '+(locked?'Bloqueada':save.festival?'Equipada':'Disponível')+'</span></div>'+
    '<button data-act="skin" '+(locked?'disabled':'')+'>'+label+'</button></div>'+
    '<div class="badges" tabindex="0" aria-label="Lista de conquistas">'+all.map(m=>'<div class="badge '+(m.won?'earned':'')+'">'+icon(175,39,!m.won)+
    '<div>'+m.title+'<span>'+m.desc+'</span></div><b>'+(m.won?'✓':m.n+'/'+m.goal)+'</b></div>').join('')+
    '</div>'+button('home','Voltar',true))
}
function newAwards(before){
  const list=medals().filter((m,i)=>m.won&&!before[i].won);
  if(!list.length)return '';
  const prize=earned()>=medalCost&&earned()-list.length<medalCost;
  return '<div class="medalNews">'+icon(prize?174:175,46)+'<div>'+list.map(m=>m.title).join(' · ')+
    '<span>'+(prize?'Equipe Flor de Ouro no menu Conquistas.':list.length===1?'Nova medalha!':'Novas medalhas!')+'</span></div></div>'
}
