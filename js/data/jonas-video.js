/* Roteiro do resumo em vídeo (estilo cartoon do jogo, dinâmico).
   f: fala | k: texto na tela (*palavra* = destaque) | cena: cenário | cam: in/out/pl/pr/up | tr: transição ao entrar
   ov: gráfico extra | big: texto central gigante | mus: clima da trilha | cap: início de capítulo | shake: tremor */
window.VIDEOS = window.VIDEOS || {};
window.VIDEOS.jonas = {
  titulo: 'Jonas',
  creditos: 'Ilustrações e animação feitas pro VERBO. Trilha e efeitos gerados no seu aparelho.',
  beats: [
    { cap:'Introdução', mus:'intro', cena:'titulo', cam:'in', f:'Jonas.', k:'*Jonas*', big:true, sfx:'boom' },
    { cena:'porto', tr:'iris', cam:'in', f:'O profeta que fugiu de Deus.', k:'o profeta que *fugiu*' },
    { cena:'oracao', tr:'wipe', cam:'out', f:'E descobriu que a misericórdia dele é maior do que ele queria.', k:'a misericórdia é *maior*' },

    { cap:'A fuga', mus:'hope', cena:'porto', tr:'stripes', cam:'pr', f:'Uns setecentos e sessenta anos antes de Cristo, Deus chamou Jonas.', k:'*760*@setecentos a.C.@cristo' },
    { cena:'cidade', tr:'push', cam:'pl', f:'Vai a Nínive, a grande cidade, e denuncia a maldade dela.', k:'vai a *Nínive*' },
    { cena:'cidade', cam:'in', f:'Nínive era a capital da Assíria, o inimigo mais cruel de Israel.', k:'o *inimigo* de Israel' },
    { cena:'mapa2', tr:'zoom', cam:'out', ov:'mapa-oposto', f:'Mas Jonas foi para o lado oposto.', k:'lado *oposto*', pos:'bottom' },
    { cena:'mapa2', cam:'pl', ov:'mapa-rota', f:'Desceu até Jope e pegou um navio para Társis, o mais longe possível.', k:'Jope → *Társis*', pos:'bottom' },
    { mus:'storm', cena:'tempestade', tr:'flash', cam:'in', shake:true, f:'Então Deus lançou um vento forte sobre o mar.', k:'um vento *forte*', sfx:'boom' },
    { cena:'tempestade', cam:'pr', shake:true, f:'Os marinheiros, apavorados, gritavam cada um para o seu deus.', k:'cada um pro *seu deus*' },
    { cena:'porao', tr:'shutter', cam:'in', f:'E Jonas? Dormia no porão.', k:'Jonas *dormia*' },
    { cena:'sorte', tr:'wipe', cam:'out', ov:'sorte', f:'Tiraram a sorte, e ela caiu em Jonas.', k:'a sorte caiu em *Jonas*' },
    { cena:'sorte', cam:'in', f:'Ele confessou: estou fugindo do Senhor, o Deus que fez o mar.', k:'o Deus que fez o *mar*' },
    { cena:'lancar', tr:'flash', cam:'pl', f:'Me joguem no mar, e o mar vai se acalmar.', k:'me joguem no *mar*', sfx:'splash' },
    { mus:'hope', cena:'calmaria', tr:'iris', cam:'out', f:'Eles jogaram. E o mar parou.', k:'e o mar *parou*' },

    { cap:'O fundo', mus:'deep', cena:'peixe', tr:'stripes', cam:'pr', f:'Deus mandou um grande peixe engolir Jonas.', k:'um grande *peixe*' },
    { cena:'barriga', tr:'iris', cam:'in', ov:'conta:3', f:'Três dias e três noites dentro do peixe.', k:'*3*@tres dias · *3*@tres noites' },
    { cena:'barriga', cam:'out', f:'Lá do fundo, Jonas orou.', k:'lá do fundo, *orou*' },
    { cena:'oracao', tr:'zoom', cam:'in', f:'E chegou à frase que resume o livro inteiro.', k:'a frase do *livro*' },
    { mus:'hope', cena:'oracao', cam:'out', f:'A salvação vem do Senhor.', k:'A salvação vem do *Senhor*', big:true, sfx:'boom' },
    { cena:'praia', tr:'push', cam:'pl', f:'Então o peixe vomitou Jonas na terra seca.', k:'terra *seca*', sfx:'splash' },

    { cap:'Nínive', mus:'city', cena:'praia', cam:'in', f:'Deus falou com Jonas pela segunda vez.', k:'segunda *chance*' },
    { cena:'cidade', tr:'stripes', cam:'out', f:'E desta vez, ele foi.', k:'desta vez, *foi*' },
    { cena:'cidade', cam:'pr', f:'Nínive era tão grande que levava três dias para atravessar.', k:'*3*@tres dias* pra atravessar' },
    { cena:'cidade', cam:'in', ov:'conta:40', f:'Jonas anunciou: daqui a quarenta dias, Nínive será destruída.', k:'*40*@quarenta dias', sfx:'boom' },
    { cena:'jejum', tr:'shutter', cam:'out', f:'E o impossível aconteceu: a cidade inteira acreditou em Deus.', k:'a cidade *acreditou*' },
    { cena:'rei', tr:'wipe', cam:'in', f:'O rei desceu do trono, tirou o manto e sentou na cinza.', k:'o rei sentou na *cinza*' },
    { cena:'jejum', tr:'push', cam:'pl', f:'Todos largaram o mau caminho.', k:'largaram o *mau caminho*' },
    { mus:'hope', cena:'amanhecer', tr:'flash', cam:'out', f:'Deus viu. E não destruiu a cidade.', k:'e *não* destruiu', sfx:'boom' },

    { cap:'A pergunta', mus:'question', cena:'colina0', tr:'iris', cam:'in', f:'Mas Jonas ficou furioso.', k:'Jonas ficou *furioso*' },
    { cena:'colina0', cam:'pr', f:'Eu sabia que tu és misericordioso, ele disse. Por isso eu fugi.', k:'eu *sabia*' },
    { cena:'colina', tr:'zoom', cam:'out', ov:'planta', f:'Deus fez crescer uma planta para dar sombra. Depois mandou um verme, e a planta secou.', k:'planta · verme · *sol*' },
    { cena:'sol', tr:'wipe', cam:'in', f:'E Deus disse: você tem pena de uma planta.', k:'pena de uma *planta*' },
    { cena:'pergunta', tr:'stripes', cam:'out', ov:'conta:120000', f:'E eu não vou ter pena de Nínive, com mais de cento e vinte mil pessoas?', k:'*120*@cento mil*@mil pessoas' },
    { cena:'pergunta', cam:'in', f:'O livro termina com essa pergunta.', k:'*?*', big:true },
    { cena:'pergunta', cam:'out', f:'A resposta é sua.', k:'a resposta é *sua*', big:true, sfx:'boom' }
  ]
};
