/* Jogo de Jonas — roteiro por passos. Cada clique avança um passo.
   n: narração (faixa no topo) | s + t: balão de fala do personagem | cena: troca de cenário
   mini: minijogo | q: pergunta | end: fim do capítulo. As escolhas nunca mudam o que a Bíblia diz. */
window.JOGOS = window.JOGOS || {};
window.JOGOS.jonas = {
  intro: 'Você vive a história por dentro. Toque na tela pra avançar.',
  caps: {
    1: { titulo:'A tempestade', passos:[
      { cena:'porto', n:'Porto de Jope. Você é Hirão, marinheiro. Um homem com sotaque da Galileia chega com pressa.', ref:'1.3' },
      { s:'jonas', t:'Qual navio vai mais longe daqui?' },
      { s:'hirao', t:'O nosso. Vamos pra Társis, do outro lado do mundo.' },
      { mini:'trace', cena:'mapa2', i:'Arraste o barco pela rota que Jonas escolheu: de Jope até Társis.', ref:'1.3', xp:30, after:'Deus tinha mandado ir pro leste, pra Nínive. Jonas foi pro oeste, o mais longe possível.' },
      { cena:'porto', s:'jonas', t:'Tá aqui o dinheiro da passagem. Vou descansar lá embaixo.' },
      { cena:'tempestade', n:'Em alto-mar, o Senhor lança um vento fortíssimo. O navio parece que vai se partir.', ref:'1.4' },
      { s:'capitao', t:'Joguem a carga no mar! Precisamos deixar o navio mais leve!' },
      { mini:'balance', i:'Toque nas caixas do convés pra jogá-las no mar. Incline o celular (ou mova o mouse) pra equilibrar o navio.', ref:'1.5', xp:40 },
      { s:'hirao', t:'Cadê o passageiro? Ele não está aqui em cima!' },
      { mini:'hatch', i:'Toque na porta da cabine pra descer até o porão.', ref:'1.5', xp:15 },
      { cena:'porao', n:'Lá embaixo, Jonas dorme um sono pesado. No meio da tempestade.', ref:'1.5' },
      { mini:'shake', i:'Sacuda o celular (ou chacoalhe o mouse) pra acordar Jonas.', ref:'1.6', xp:30 },
      { s:'capitao', t:'Como você consegue dormir? Levanta e clama pro seu Deus! Quem sabe ele se lembra da gente.' },
      { cena:'sorte', s:'capitao', t:'Vamos tirar a sorte pra descobrir por causa de quem veio essa desgraça.' },
      { mini:'lots', i:'Segure pra chacoalhar as pedrinhas. Solte pra jogar.', ref:'1.7', xp:25 },
      { n:'A sorte caiu em Jonas.', ref:'1.7' },
      { s:'hirao', t:'Quem é você? De onde você vem? O que você fez?' },
      { s:'jonas', t:'Sou hebreu. Temo o Senhor, o Deus do céu, que fez o mar e a terra. E estou fugindo dele.' },
      { q:{ q:'Segundo Jonas, o que o Deus dele fez?', ops:['Só a terra de Israel','O mar e a terra firme','Os outros deuses'], certa:1, xp:20 }, ref:'1.9' },
      { s:'jonas', t:'Me joguem no mar, que o mar vai se acalmar. É por minha causa.' },
      { cena:'tempestade2', s:'hirao', t:'Não! Vamos remar com tudo até a terra!' },
      { mini:'row', i:'Toque rápido (ou aperte espaço) pra remar até a terra!', ref:'1.13', xp:30, after:'Não adiantou. O mar ficava cada vez mais bravo contra eles.' },
      { s:'capitao', t:'Senhor, não deixa a gente morrer por causa desse homem!' },
      { mini:'dragsea', i:'Segure Jonas no convés e arraste até o mar.', ref:'1.15', xp:30 },
      { cena:'calmaria', n:'Na mesma hora, o mar parou. Os marinheiros temeram muito ao Senhor e lhe ofereceram sacrifício.', ref:'1.16' },
      { cena:'peixe', n:'Lá embaixo, o Senhor já tinha preparado um grande peixe.', ref:'1.17' },
      { end:{ licao:'Ninguém foge de Deus. E até a fuga de Jonas acabou levando estrangeiros a adorar o Senhor.' } }
    ]},
    2: { titulo:'O fundo', passos:[
      { cena:'barriga', dark:true, n:'Escuridão total. Três dias e três noites dentro do peixe.', ref:'1.17' },
      { mini:'lantern', i:'Mova o dedo ou o mouse pra iluminar o escuro e achar Jonas.', ref:'2.1', xp:30 },
      { s:'jonas', t:'Na minha angústia eu chamei o Senhor... e ele me respondeu.' },
      { mini:'order', i:'Toque nas frases da oração de Jonas na ordem certa.', ref:'2.2', xp:35, itens:['Na minha angústia eu chamei o Senhor','As águas me cercaram até o pescoço','Me lembrei do Senhor','A salvação vem do Senhor!'] },
      { cena:'oracao', s:'jonas', t:'Quem se apega a ídolos vazios abandona o amor leal. Mas eu...' },
      { mini:'speak', i:'Diga em voz alta a frase que resume o livro:', frase:'A salvação vem do Senhor', ref:'2.9', xp:40 },
      { q:{ q:'Qual palavra hebraica significa "amor leal"?', ops:['Shalom','Hesed','Sheol'], certa:1, xp:20 }, ref:'2.8' },
      { cena:'peixe2', n:'Jonas ainda está dentro do peixe. Então o Senhor deu uma ordem ao peixe.', ref:'2.10' },
      { mini:'swipe', i:'Deslize pra cima pra o peixe devolver Jonas à terra.', ref:'2.10', xp:25 },
      { cena:'praia', n:'Areia. Sol. Terra seca. Jonas está vivo.', ref:'2.10' },
      { s:'jonas', t:'A salvação vem do Senhor!' },
      { end:{ licao:'A salvação vem do Senhor. Jonas só aprendeu isso quando não tinha mais nada em que se apoiar.' } }
    ]},
    3: { titulo:'A cidade', passos:[
      { cena:'cidade', n:'A palavra do Senhor veio a Jonas pela segunda vez: vai a Nínive. E desta vez ele foi.', ref:'3.1' },
      { mini:'rhythm', i:'Nínive era enorme: três dias pra atravessar. Toque no ritmo dos passos de Jonas.', ref:'3.3', xp:35 },
      { s:'jonas', t:'Daqui a quarenta dias, Nínive vai ser destruída!' },
      { n:'Agora você é Asur, comerciante de tecidos. Ninguém ri. As pessoas param, em silêncio.', ref:'3.5' },
      { s:'povo', t:'Jejum! Pano de saco pra todos, do mais rico ao mais pobre!' },
      { n:'No seu balcão está a balança... com o peso falso que você usa pra enganar os clientes.', ref:'3.8' },
      { mini:'scale', i:'Aproxime a balança (pinça ou roda do mouse) e toque no peso falso pra jogá-lo fora.', ref:'3.8', xp:35 },
      { cena:'trono', n:'A notícia chega ao rei de Nínive, sentado no seu trono.', ref:'3.6' },
      { mini:'king', i:'Faça o que o rei fez: toque na coroa, depois no manto, depois na cinza.', ref:'3.6', xp:30, then:'rei' },
      { s:'rei', t:'Cada um largue o seu mau caminho e a violência das suas mãos. Quem sabe Deus volta atrás e a gente não morre.' },
      { cena:'jejum', mini:'hold40', i:'Segure pra passar os quarenta dias.', ref:'3.4', xp:30 },
      { cena:'amanhecer', n:'Dia quarenta e um. A cidade continua de pé. Deus viu que eles largaram o mau caminho, e não os destruiu.', ref:'3.10' },
      { q:{ q:'Por que Deus não destruiu Nínive?', ops:['Porque esqueceu','Porque viu que largaram o mau caminho','Porque Jonas pediu'], certa:1, xp:20 }, ref:'3.10' },
      { end:{ licao:'Deus viu o que eles fizeram e desistiu do castigo. Ele é exatamente quem diz ser: compassivo com quem se arrepende.' } }
    ]},
    4: { titulo:'A pergunta', passos:[
      { cena:'colina0', n:'Mas a misericórdia de Deus deixou Jonas furioso.', ref:'4.1' },
      { s:'jonas', t:'Eu sabia que tu és misericordioso e compassivo! Foi por isso que eu fugi pra Társis.' },
      { s:'deus', t:'Você acha certo ficar com tanta raiva?' },
      { mini:'grow', i:'Toque pra ver a planta que Deus fez crescer sobre Jonas.', ref:'4.6', xp:20, then:'colina' },
      { s:'jonas', t:'Que sombra boa...' },
      { n:'No dia seguinte, ao amanhecer, Deus mandou um verme.', ref:'4.7' },
      { mini:'worm', i:'Aproxime e encontre o verme escondido na planta.', ref:'4.7', xp:25 },
      { cena:'sol', n:'A planta secou. Depois veio o sol e um vento quente do leste.', ref:'4.8' },
      { mini:'shade', i:'Incline o celular (ou mova o mouse) pra manter Jonas na sombra.', ref:'4.8', xp:25, after:'Mas a sombra sumiu. Jonas desmaiava de calor.' },
      { s:'jonas', t:'Pra mim é melhor morrer do que viver!' },
      { cena:'pergunta', s:'deus', t:'Você tem pena de uma planta que não plantou. E eu não vou ter pena de Nínive, com mais de cento e vinte mil pessoas e muitos animais?' },
      { end:{ licao:'A misericórdia de Deus não tem fronteiras. O livro termina sem a resposta de Jonas.', reflexao:'Qual é a sua resposta? Quem é a "Nínive" que você acha difícil Deus amar?' } }
    ]}
  }
};
