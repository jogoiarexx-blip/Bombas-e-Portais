'use strict';
const maps = [
  {
    title:'Bosque dos Estopins', zone:'A clareira',
    goal:'Encontre os 3 cristais',
    intro:'Exploda as caixas com brilho azul e pegue os três cristais. Depois, entre no portal.',
    grid:[
      '...b..m..b..E',
      '.#.#.#b#.#.#.',
      '..b...c..b..m',
      'b#.#b#.#.#.#.',
      'c...m..b..b..',
      '.#b#.#.#b#.#b',
      '..b...b..m..c',
      '.#.#b#.#.#b#.',
      'h...b..s....b'
    ],
    drops:{'3,0':'power','2,2':'extra','7,4':'life','6,6':'power','9,2':'extra','10,7':'life'}
  },
  {
    title:'Ruínas do Carvalho', zone:'O guardião',
    goal:'Derrote o Carvalho',
    intro:'Acerte o tronco com três explosões. Saia das faixas vermelhas antes que as raízes brotem. Os círculos violetas são atalhos.',
    grid:[
      '...b...b....E',
      '.#.#.#.#.#.#.',
      '..p..b.b..a..',
      'b#.#.BBB.#.#b',
      '...b.BBB.b...',
      '.#.#.....#.#.',
      '..a..b.b..p..',
      '.#.#.#.#.#.#.',
      'h...b..b...bh'
    ],
    drops:{'3,0':'extra','0,3':'power','5,2':'life','9,4':'power','4,8':'extra','7,6':'life'}
  },
  {
    title:'Dunas do Sol', zone:'O caminho das dunas',
    intro:'Atinja os três discos dourados com explosões. Cada disco aceso fica verde e abre uma passagem. Quando o escorpião parar e erguer a cauda, saia da linha de ataque.',
    grid:[
      '...b..#..b..E',
      '.#.#.###.#.#.',
      '..o...g..q..o',
      'b#.#b###b#.#.',
      '...b..g..b...',
      '.#b#.###.#.#b',
      '..q...g..a...',
      '.#.#b#.#.#.#.',
      'h..b..o...b.h'
    ],
    drops:{'3,0':'extra','0,3':'power','3,4':'life','8,3':'extra','10,8':'power','9,4':'life'},
    gates:[[6,4],[6,6],[6,2]]
  },
  {
    title:'Templo de Ferro', zone:'O escaravelho',
    intro:'Ative os dois discos com explosões para derrubar o escudo. Acerte o Escaravelho quatro vezes e desvie das engrenagens nas casas vermelhas.',
    grid:[
      '...b....b...E',
      '.#.#.#.#.#.#.',
      'o...b.a.b...o',
      '.#.#.BBB.#.#.',
      '..p..BBB..p..',
      'b#.#.....#.#b',
      '..q..b.b..q..',
      '.#.#.#.#.#.#.',
      'h...b...b...h'
    ],
    drops:{'3,0':'power','4,2':'extra','8,2':'life','0,5':'life','12,5':'extra','5,6':'power','7,6':'life'}
  },
  {
    title:'Geleira do Eco',zone:'O resgate',
    intro:'Use E ou a bomba azul perto da água para criar pontes. Quebre o gelo dos três pinguins com bombas comuns e toque neles para resgatá-los.',
    grid:[
      '...b~...~b..E',
      '.#.#~#.#~#.#.',
      '..k.~.w.~...w',
      'b#.#~#b#~#.#b',
      '....~.k.~.b..',
      '.#b#~#.#~#.#.',
      '..w.~...~.k..',
      '.#.#~#.#~#b#.',
      'h...~b.s~...h'
    ],
    drops:{'3,0':'extra','0,3':'power','6,3':'life','5,8':'extra','10,4':'life','10,7':'power'}
  },
  {
    title:'Trono da Nevasca',zone:'O Urso Glacial',
    intro:'Perto do Urso Glacial, use a bomba azul para quebrar a armadura. Acerte o urso com uma bomba comum e repita três vezes. Fuja dos espinhos nas casas vermelhas.',
    grid:[
      '...b..w..b..E',
      '.#.#.#.#.#.#.',
      '..~..b.b..~..',
      '.#~#.BBB.#~#.',
      '..~..BBB..~..',
      '.#~#.....#~#.',
      '..~..b.b..~..',
      '.#.#.#.#.#.#.',
      'h..b..w..b..h'
    ],
    drops:{'3,0':'extra','5,2':'life','7,2':'power','3,8':'power','5,6':'extra','7,6':'life','9,8':'life'}
  },
  {
    title:'Minas de Brasa', zone:'As fornalhas',
    intro:'Apague as três fornalhas com explosões. As setas levam as bombas até o alvo. Use E ou o botão vermelho para detonar antes do fim do pavio. Cuidado com as grelhas acesas!',
    grid:[
      '..>>>>F..b..E',
      '.#.#.#.#.#.#.',
      '..b..j..v...j',
      '.#.#b#.#.#.#.',
      '.v....F<<<<..',
      '.#.#.#.#b#.#.',
      '..j.v..b..b..',
      '.#.#.#.#.#.#.',
      'h.>>>>F..v..h'
    ],
    drops:{'2,2':'extra','4,3':'life','8,5':'power','7,6':'life','9,0':'power','10,6':'extra'}
  },
  {
    title:'Titã da Forja', zone:'O coração do vulcão',
    intro:'Acerte o lado marcado em dourado. Após cada golpe, o Titã troca o lado vulnerável. Quando o Titã erguer o escudo, apague as duas fornalhas laterais com explosões. Desvie das erupções!',
    grid:[
      '...b..j..b..E',
      '.#.#.#.#.#.#.',
      'F.v..b.b..v..',
      '.#.#.BBB.#.#.',
      '..>>>BBB<<<..',
      '.#.#.....#.#.',
      '..p..v.v..p.F',
      '.#.#.#.#.#.#.',
      'h...b.j.b...h'
    ],
    drops:{'3,0':'extra','9,0':'life','4,8':'power','8,8':'life','5,2':'life','7,2':'extra'}
  },
  {
    title:'Torres do Céu',zone:'Palácio das nuvens',
    intro:'Alinhe-se com as três torres e use o pulso elétrico (E ou botão azul). Ele atravessa o corredor e paralisa as nuvens. Exploda as caixas que bloqueiam o raio.',
    grid:[
      '...b..T...b.E',
      '.#.#.#.#.#.#.',
      '....b...n.b..',
      '.#.#.#b#.#.#.',
      'T.b..n.b....T',
      '.#.#b#.#.#b#.',
      '..n.b...b....',
      '.#.#.#.#.#.#.',
      'h...b.p...p.h'
    ],drops:{'3,0':'extra','4,2':'life','2,4':'power','10,2':'life','8,6':'extra','7,4':'life'}
  },
  {
    title:'Rei Trovão',zone:'O trono da tempestade',
    intro:'Use o pulso na torre indicada pela seta. Com o escudo desligado, acerte o Rei com uma bomba. Repita três vezes, alternando os lados, e desvie dos raios.',
    grid:[
      '...b..n..b..E',
      '.#.#.#.#.#.#.',
      'T....b.b....T',
      '.#.#.BBB.#.#.',
      '..b..BBB..b..',
      '.#.#.....#.#.',
      '..p....n..p..',
      '.#.#b#.#b#.#.',
      'h...b...b...h'
    ],drops:{'3,0':'power','9,0':'extra','5,2':'life','7,2':'life','2,4':'extra','10,4':'power','4,8':'life','8,8':'life'}
  },
  {
    title:'Cidade dos Portais',zone:'O distrito dos espelhos',
    intro:'Use E ou a bomba roxa para plantar no lado oposto, onde a mira aparece. Só a Bomba Espelho acende os três selos rosa. Destrua as caixas no caminho e atravesse o portão central.',
    grid:[
      '...b..#...K.E',
      '.#.#.#.#.#.#.',
      '...b.r#...r.b',
      'b#.#.###.#.#.',
      '....b.g.b...K',
      '.#b#.###.#.#.',
      'r.....#..b...',
      '.#.#b###.#.#.',
      'h..b..#.K...h'
    ],drops:{'3,0':'power','3,2':'extra','0,3':'life','4,4':'life','2,5':'extra','3,8':'power','8,4':'life','12,2':'life'}
  },
  {
    title:'Rei do Caos',zone:'O Coração dos Portais',
    intro:'Acerte cada lado dourado com a Bomba Espelho. Quando a coroa quebrar, acerte os lados indicados com bombas comuns. Os portais violetas ligam os lados da arena.',
    grid:[
      '...b..r..b..E',
      '.#.#.#.#.#.#.',
      '.....b.b.....',
      '.#.#.BBB.#.#.',
      '..p..BBB..p..',
      '.#.#.....#.#.',
      '....b.r.b....',
      '.#.#.#.#.#.#.',
      'h...b...b...h'
    ],drops:{'3,0':'power','9,0':'life','5,2':'life','7,2':'extra','4,6':'life','8,6':'life','4,8':'extra','8,8':'power'}
  },
  {
    title:'Oficina das Horas',zone:'Desafio do relógio',limit:35,
    intro:'Exploda as quatro caixas marcadas e pegue as ampulhetas. Cada uma dá mais 6 segundos. Use E ou o relógio para parar o tempo por 3 segundos. Os pavios continuam queimando!',
    grid:[
      '...G..t..b..E',
      '.#.#b#.#.#.#.',
      '..b....b..G..',
      'b#.#.#.#b#.#.',
      '...t.b.b.....',
      '.#b#.#.#.#b#.',
      'G....b..t.b..',
      '.#.#b#.#.#.#.',
      'h..p...G.p..h'
    ],drops:{'2,2':'extra','5,4':'life','10,6':'power','4,1':'power','7,2':'life','10,5':'extra'}
  },
  {
    title:'Guardião do Tempo',zone:'Desafio do relógio',limit:60,
    intro:'Coloque uma bomba junto ao Guardião, pare o tempo e saia da explosão. Só o primeiro golpe de cada parada atravessa o escudo. Acerte três vezes e entre no portal antes do fim.',
    grid:[
      '...b..t..b..E',
      '.#.#.#.#.#.#.',
      '....b...b....',
      '.#.#.BBB.#.#.',
      '..p..BBB..p..',
      '.#.#.....#.#.',
      '....b...b....',
      '.#.#.#.#.#.#.',
      'h..b..t..b..h'
    ],drops:{'3,0':'extra','9,0':'life','4,2':'life','8,2':'power','4,6':'power','8,6':'life','3,8':'extra','9,8':'life'}
  },
  {
    title:'Baía das Pérolas',zone:'Recife de Coral',reef:true,
    intro:'Alinhe-se com uma concha e siga a mira azul. Use E ou a onda para lançar um jato. Exploda as caixas com bombas comuns, recolha as três pérolas e entre no portal.',
    grid:[
      '.....S.b....E',
      '.#.#.#.#b#.#.',
      '..b....u..b..',
      'b#.#b#.#.#.#.',
      '.b..u.b.b...S',
      '.#b#.#.#.#.#.',
      '..u..b...b..b',
      '.#.#.#.#.#.#.',
      'h..S...b.u..h'
    ],drops:{'0,3':'life','12,6':'life','2,2':'extra','4,3':'life','8,4':'life','6,4':'power','10,2':'extra','7,8':'life','5,6':'power'}
  },
  {
    title:'Rei da Maré',zone:'Trono de Coral',reef:true,
    intro:'Use o jato na linha da carapaça dourada. Depois acerte o Rei com uma bomba comum. Repita do outro lado. Fuja das ondas nas casas vermelhas.',
    grid:[
      '...b..u..b..E',
      '.#.#.#.#.#.#.',
      '..p..b.b..p..',
      '.#.#.BBB.#.#.',
      '.....BBB.....',
      '.#.#.....#.#.',
      '..b....u..b..',
      '.#.#.#.#.#.#.',
      'h...b...b...h'
    ],drops:{'3,0':'extra','9,0':'life','5,2':'life','7,2':'extra','2,6':'life','10,6':'power','4,8':'extra','8,8':'life'}
  },
  {
    title:'Festival dos Ventos',zone:'Vale das Lanternas',wind:true,
    intro:'Siga a mira verde. Coloque uma bomba e use E ou o botão de vento para lançá-la. Acenda três lanternas. Use bombas comuns para abrir caminho pelas caixas.',
    grid:[
      '......L..b..E',
      '.#.#.#.#.#.#.',
      '..b..d.b..b..',
      '.#.#b#.#.#.#.',
      '...b...b....L',
      '.#.#.#.#.#.#.',
      '.d..b...d.b..',
      '.#.#.#.#.#.#.',
      'L..b..h.b..dh'
    ],drops:{'2,2':'extra','9,0':'life','10,2':'life','3,4':'life','7,4':'power','4,6':'power','4,3':'life','10,6':'extra','8,8':'life'}
  },
  {
    title:'Dragão de Jade',zone:'Palácio das Nuvens',wind:true,
    intro:'Lance bombas com o vento pelo lado indicado. Comece à esquerda, ataque de baixo e termine à direita. Fuja das marcas vermelhas antes da chuva de fogo.',
    grid:[
      '...b..d..b..E',
      '.#.#.#.#.#.#.',
      '..b..b.b..b..',
      '.#.#.BBB.#.#.',
      '.....BBB.....',
      '.#.#.....#.#.',
      '..b.d...d.b..',
      '.#.#.#.#.#.#.',
      'h..b.....b..h'
    ],drops:{'3,0':'extra','9,0':'life','2,2':'power','10,2':'life','5,2':'life','7,2':'extra','2,6':'life','10,6':'power','3,8':'extra','9,8':'life'}
  }
];
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const W=13,H=9, keyOf=(x,y)=>x+','+y;
const same=(a,b)=>a.x===b.x && a.y===b.y;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const tiles=(p)=>({x:Math.round(p.x),y:Math.round(p.y)});
const inside=(x,y)=>x>=0 && x<W && y>=0 && y<H;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');

// Separate from the campaign, so practice never grants stars, medals or records.
const practiceMap={
  title:'Treino livre',drops:{},grid:[
    '......T.....E',
    '.#.#.#.#.#.#.',
    '..b.......b..',
    '.#.#.#.#.#.#.',
    'T.....b.....T',
    '.#.#.#.#.#.#.',
    '....b...b....',
    '.#.#.#.#.#.#.',
    '.............'
  ]
};
