/* VERBO — Amós. Texto 2026 fiel ao hebraico (paráfrase em português comum de São Paulo, 2026), mantendo a voz direta
   do pastor de Tecoa. Notas, comentários (Spurgeon em domínio público, adaptado; demais só como resumo de ideias, com a obra). */
window.BOOKS = window.BOOKS || {};
window.BOOKS.amos = {
  nome: "Amós",
  numero: 30,
  testamento: "Antigo Testamento · Profetas Menores",
  tagline: "Um criador de ovelhas do interior grita contra um país rico e religioso que esmaga os pobres.",
  capitulos: 9,

  intro: {
    data: "Por volta de 760 a.C., \"dois anos antes do terremoto\" (1:1), nos reinados de Uzias em Judá e de Jeroboão II em Israel. Um terremoto forte dessa época deixou marcas em escavações e foi lembrado séculos depois (Zacarias 14:5).",
    autor: "Amós, de Tecoa, uma vila no alto da serra ao sul de Belém, em Judá. Não era profeta de profissão: criava ovelhas e gado e cuidava de sicômoros (7:14). Deus o mandou pregar no reino do norte, Israel.",
    local: "Tecoa (Judá) → Betel, o santuário do rei de Israel → Samaria, a capital do norte. As mensagens alcançam os povos vizinhos: Damasco, Gaza, Tiro, Edom, Amom e Moabe.",
    contexto: "Israel vivia o auge da riqueza: fronteiras largas, comércio, casas de inverno e de verão, camas de marfim. Os santuários viviam lotados. Mas a riqueza era feita em cima dos pobres: dívida pequena virava escravidão, o tribunal era comprado, balança roubada. Uns 40 anos depois, em 722 a.C., a Assíria destruiria o reino do norte.",
    personagens: [
      { nome: "Amós", desc: "Pastor e agricultor de Judá, sem diploma de profeta. Fala como gente do campo: leão, armadilha, gafanhoto, cesto de frutas." },
      { nome: "O Senhor", desc: "Ruge como leão (1:2). Julga todas as nações, mas cobra mais de quem mais recebeu. No fim, promete reconstruir." },
      { nome: "Amazias", desc: "Sacerdote de Betel, a serviço do rei. Manda Amós ir embora e calar a boca (7:10-13)." },
      { nome: "Jeroboão II", desc: "Rei de Israel num tempo de prosperidade e de injustiça. Amós anuncia a espada contra a casa dele." },
      { nome: "As \"vacas de Basã\"", desc: "As mulheres ricas de Samaria, que vivem bem à custa dos pobres (4:1)." },
      { nome: "Os pobres", desc: "Os verdadeiros protagonistas silenciosos: vendidos por um par de sandálias, pisados no pó, sem voz no tribunal." }
    ],
    decorar: [
      { ref: "5.24", texto: "Mas que o direito corra como as águas, e a justiça como um rio que nunca seca." },
      { ref: "5.4", texto: "Pois assim diz o SENHOR ao povo de Israel: Busquem-me e vivam." },
      { ref: "4.12", texto: "Prepare-se para encontrar o seu Deus, Israel!" }
    ],
    proposito: "Mostrar que Deus não aceita religião sem justiça. Festa, culto e oferta não valem nada se o pobre é esmagado. O Deus de Israel é o juiz de todos os povos, e quem conheceu Deus de perto vai prestar contas de perto. Mas a última palavra é de esperança: a casa caída de Davi vai ser reerguida.",
    estrutura: [
      { cap: 1, titulo: "O leão ruge", resumo: "Deus ruge de Sião e anuncia julgamento sobre Damasco, Gaza, Tiro, Edom e Amom." },
      { cap: 2, titulo: "A armadilha", resumo: "Depois de Moabe e Judá, o alvo é Israel: vendem o pobre por um par de sandálias." },
      { cap: 3, titulo: "Quem não vai ter medo?", resumo: "Escolhidos não quer dizer protegidos: quem conheceu Deus vai prestar contas. O leão rugiu." },
      { cap: 4, titulo: "Vacas de Basã", resumo: "As ricas de Samaria, o culto vazio e o refrão: \"mesmo assim vocês não voltaram para mim\"." },
      { cap: 5, titulo: "Que a justiça corra", resumo: "Lamento por Israel, o dia do SENHOR é escuridão, e Deus odeia festas sem justiça." },
      { cap: 6, titulo: "Ai dos tranquilos", resumo: "Os ricos esparramados em camas de marfim não se importam com a ruína do povo." },
      { cap: 7, titulo: "O prumo", resumo: "Gafanhotos, fogo e o prumo. O sacerdote Amazias manda Amós calar a boca." },
      { cap: 8, titulo: "O cesto de frutas", resumo: "Frutas do fim do verão: chegou o fim. Vem uma fome de ouvir a palavra de Deus." },
      { cap: 9, titulo: "A tenda reerguida", resumo: "Ninguém escapa do juiz, mas Deus promete levantar a tenda caída de Davi e plantar o povo de novo." }
    ],
    jesus: "Em Atos 15:16-17, na reunião dos apóstolos em Jerusalém, Tiago cita Amós 9:11-12: Deus está reerguendo \"a tenda caída de Davi\" em Jesus, o filho de Davi, para que pessoas de todas as nações busquem o Senhor. O fim de Amós é cumprido quando os não judeus entram na igreja. E Estêvão cita Amós 5:25-27 no seu discurso (Atos 7:42-43)."
  },

  // Texto em português comum (São Paulo, 2026). Fiel ao hebraico; sem gírias exageradas.
  texto: {
    1: [
      "Estas são as palavras de Amós, um dos criadores de ovelhas de Tecoa. É o que ele viu a respeito de Israel no tempo de Uzias, rei de Judá, e de Jeroboão, filho de Joás, rei de Israel, dois anos antes do terremoto.",
      "Ele disse: O SENHOR ruge de Sião, solta a voz de Jerusalém. Os pastos dos pastores ficam de luto, e o alto do Carmelo seca.",
      "Assim diz o SENHOR: Por três crimes de Damasco, e por quatro, não vou voltar atrás. Porque debulharam Gileade com debulhadoras de ferro.",
      "Por isso vou mandar fogo sobre a casa de Hazael, e ele vai devorar as fortalezas de Ben-Hadade.",
      "Vou quebrar a tranca dos portões de Damasco, vou eliminar quem mora no vale de Áven e quem segura o cetro em Bete-Éden. E o povo da Síria vai ser levado para o exílio, para Quir, diz o SENHOR.",
      "Assim diz o SENHOR: Por três crimes de Gaza, e por quatro, não vou voltar atrás. Porque levaram populações inteiras para o exílio, para entregar a Edom.",
      "Por isso vou mandar fogo sobre a muralha de Gaza, e ele vai devorar as suas fortalezas.",
      "Vou eliminar quem mora em Asdode e quem segura o cetro em Ascalom. Vou virar a minha mão contra Ecrom, e o resto dos filisteus vai perecer, diz o Senhor DEUS.",
      "Assim diz o SENHOR: Por três crimes de Tiro, e por quatro, não vou voltar atrás. Porque entregaram populações inteiras a Edom e não se lembraram da aliança de irmãos.",
      "Por isso vou mandar fogo sobre a muralha de Tiro, e ele vai devorar as suas fortalezas.",
      "Assim diz o SENHOR: Por três crimes de Edom, e por quatro, não vou voltar atrás. Porque perseguiu o próprio irmão com a espada e sufocou toda compaixão. A sua raiva despedaçava sem parar, e ele guardou a sua fúria para sempre.",
      "Por isso vou mandar fogo sobre Temã, e ele vai devorar as fortalezas de Bozra.",
      "Assim diz o SENHOR: Por três crimes dos amonitas, e por quatro, não vou voltar atrás. Porque rasgaram a barriga das grávidas de Gileade para aumentar o próprio território.",
      "Por isso vou pôr fogo na muralha de Rabá, e ele vai devorar as suas fortalezas, com gritos de guerra no dia da batalha, com tempestade no dia do vendaval.",
      "E o rei deles vai para o exílio, ele e os seus chefes junto, diz o SENHOR."
    ],
    2: [
      "Assim diz o SENHOR: Por três crimes de Moabe, e por quatro, não vou voltar atrás. Porque queimou os ossos do rei de Edom até virarem cal.",
      "Por isso vou mandar fogo sobre Moabe, e ele vai devorar as fortalezas de Queriote. Moabe vai morrer no meio do tumulto, com gritos de guerra e som de trombeta.",
      "Vou eliminar o governante do meio dela e matar todos os seus chefes junto com ele, diz o SENHOR.",
      "Assim diz o SENHOR: Por três crimes de Judá, e por quatro, não vou voltar atrás. Porque rejeitaram a lei do SENHOR e não guardaram os seus mandamentos. As mentiras atrás das quais os seus pais andaram fizeram eles se desviar.",
      "Por isso vou mandar fogo sobre Judá, e ele vai devorar as fortalezas de Jerusalém.",
      "Assim diz o SENHOR: Por três crimes de Israel, e por quatro, não vou voltar atrás. Porque vendem o justo por prata e o pobre por um par de sandálias.",
      "Eles pisam a cabeça dos fracos no pó da terra e desviam o caminho dos humildes. Um homem e o seu pai vão à mesma moça, e assim profanam o meu santo nome.",
      "Ao lado de qualquer altar, eles se deitam sobre roupas tomadas como garantia de dívida. E na casa do seu Deus bebem o vinho de quem eles multaram.",
      "E fui eu que destruí os amorreus diante deles, gente alta como os cedros e forte como os carvalhos. Destruí o fruto deles em cima e as raízes embaixo.",
      "Fui eu que tirei vocês da terra do Egito e conduzi vocês pelo deserto durante quarenta anos, para tomarem posse da terra dos amorreus.",
      "Levantei profetas entre os seus filhos e nazireus entre os seus jovens. Não é verdade, povo de Israel? diz o SENHOR.",
      "Mas vocês fizeram os nazireus beber vinho e deram ordem aos profetas: \"Não profetizem.\"",
      "Pois agora vou esmagar vocês no lugar onde estão, como uma carroça carregada de feixes esmaga o chão.",
      "O mais rápido não vai conseguir fugir, o forte não vai firmar a sua força, e o guerreiro não vai salvar a própria vida.",
      "Quem maneja o arco não vai ficar de pé, o de pés ligeiros não vai escapar, e quem monta a cavalo não vai salvar a própria vida.",
      "Até o mais corajoso dos guerreiros vai fugir nu naquele dia, diz o SENHOR."
    ],
    3: [
      "Ouçam esta palavra que o SENHOR falou contra vocês, povo de Israel, contra toda a família que eu tirei da terra do Egito:",
      "Só vocês eu conheci de todas as famílias da terra. Por isso vou cobrar de vocês todas as suas culpas.",
      "Será que dois andam juntos sem terem combinado?",
      "Será que o leão ruge na mata sem ter uma presa? Será que o leão novo solta a voz da toca sem ter pegado nada?",
      "Será que o pássaro cai na armadilha no chão sem ter isca? Será que a armadilha salta do chão sem ter apanhado nada?",
      "Se a trombeta toca na cidade, o povo não treme? Se acontece uma desgraça na cidade, não foi o SENHOR que agiu?",
      "Certamente o Senhor DEUS não faz nada sem revelar o seu plano aos seus servos, os profetas.",
      "O leão rugiu: quem não vai ter medo? O Senhor DEUS falou: quem não vai profetizar?",
      "Anunciem nas fortalezas de Asdode e nas fortalezas da terra do Egito, e digam: Reúnam-se nos montes de Samaria e vejam quanta confusão há no meio dela e quanta opressão dentro dela.",
      "Eles não sabem fazer o que é certo, diz o SENHOR. Acumulam violência e roubo nas suas fortalezas.",
      "Por isso, assim diz o Senhor DEUS: Um inimigo vai cercar a terra, vai derrubar a sua força, e as suas fortalezas vão ser saqueadas.",
      "Assim diz o SENHOR: Como o pastor arranca da boca do leão só duas patas ou um pedaço de orelha, assim vão ser resgatados os israelitas que moram em Samaria: com a beirada de uma cama e um pedaço de um sofá.",
      "Ouçam e testemunhem contra a casa de Jacó, diz o Senhor DEUS, o Deus dos exércitos:",
      "No dia em que eu cobrar de Israel os seus crimes, vou cobrar também dos altares de Betel. As pontas do altar vão ser cortadas e cair no chão.",
      "Vou derrubar a casa de inverno junto com a casa de verão. As casas de marfim vão acabar, e as casas grandes vão desaparecer, diz o SENHOR."
    ],
    4: [
      "Ouçam esta palavra, vacas de Basã, vocês que estão no monte de Samaria, que oprimem os fracos, esmagam os necessitados e dizem aos seus maridos: \"Traz bebida pra gente!\"",
      "O Senhor DEUS jurou pela sua santidade: Vêm aí dias em que vocês vão ser arrastadas com ganchos, e as últimas de vocês, com anzóis.",
      "Vão sair pelas brechas da muralha, cada uma reto em frente, e vão ser jogadas na direção do Harmom, diz o SENHOR.",
      "Venham a Betel e pequem! Em Gilgal, pequem ainda mais! Tragam os seus sacrifícios de manhã e os seus dízimos a cada três dias.",
      "Queimem pão com fermento como oferta de gratidão, anunciem ofertas voluntárias, espalhem a notícia! Porque é disso que vocês gostam, povo de Israel, diz o Senhor DEUS.",
      "Eu deixei vocês de dentes limpos em todas as cidades, sem pão em nenhum lugar. E mesmo assim vocês não voltaram para mim, diz o SENHOR.",
      "Também segurei a chuva quando ainda faltavam três meses para a colheita. Mandei chuva numa cidade e na outra não. Um campo recebia chuva, e o campo que não recebia secava.",
      "Duas, três cidades iam cambaleando até outra cidade para beber água, e não matavam a sede. E mesmo assim vocês não voltaram para mim, diz o SENHOR.",
      "Feri vocês com ferrugem e mofo nas plantações. A lagarta devorou as suas muitas hortas e vinhas, as suas figueiras e oliveiras. E mesmo assim vocês não voltaram para mim, diz o SENHOR.",
      "Mandei contra vocês uma peste, como a do Egito. Matei os seus jovens à espada e levei embora os seus cavalos. Fiz o fedor dos seus acampamentos subir até o nariz de vocês. E mesmo assim vocês não voltaram para mim, diz o SENHOR.",
      "Destruí alguns de vocês como Deus destruiu Sodoma e Gomorra, e vocês ficaram como um tição tirado do fogo. E mesmo assim vocês não voltaram para mim, diz o SENHOR.",
      "Por isso é assim que eu vou fazer com você, Israel. E, porque vou fazer isso com você, prepare-se para encontrar o seu Deus, Israel!",
      "Pois é ele quem forma os montes e cria o vento, quem revela ao ser humano o que ele pensa, quem transforma a aurora em escuridão e anda sobre os lugares altos da terra. SENHOR, Deus dos exércitos, é o seu nome."
    ],
    5: [
      "Ouçam esta palavra, este lamento que eu canto sobre vocês, povo de Israel:",
      "Caiu, e não vai mais se levantar, a virgem Israel. Está largada na própria terra, e não há quem a levante.",
      "Pois assim diz o Senhor DEUS: A cidade que saía para a guerra com mil vai ficar com cem, e a que saía com cem vai ficar com dez, no povo de Israel.",
      "Pois assim diz o SENHOR ao povo de Israel: Busquem-me e vivam.",
      "Não busquem Betel, não vão a Gilgal, não atravessem até Berseba. Porque Gilgal vai mesmo para o exílio, e Betel vai virar nada.",
      "Busquem o SENHOR e vivam, senão ele vai cair como fogo sobre a casa de José e devorar tudo, e não vai haver ninguém em Betel para apagar.",
      "Vocês transformam o direito em amargura e jogam a justiça no chão.",
      "Ele fez as Plêiades e o Órion, transforma a escuridão profunda em manhã e escurece o dia até virar noite. Chama as águas do mar e as derrama sobre a face da terra. SENHOR é o seu nome.",
      "Ele faz a destruição relampejar sobre o forte, e a destruição chega até a fortaleza.",
      "Eles odeiam quem defende o que é certo no tribunal da cidade e detestam quem fala a verdade.",
      "Por isso, já que vocês pisam no pobre e cobram dele imposto em trigo, vocês construíram casas de pedra lavrada, mas não vão morar nelas; plantaram vinhas maravilhosas, mas não vão beber do vinho delas.",
      "Pois eu sei quantos são os seus crimes e como são enormes os seus pecados: vocês oprimem o justo, aceitam suborno e negam justiça aos pobres no tribunal.",
      "Por isso, quem é prudente fica calado neste tempo, porque é um tempo mau.",
      "Busquem o bem e não o mal, para que vivam. Assim o SENHOR, Deus dos exércitos, vai estar com vocês, como vocês dizem.",
      "Odeiem o mal e amem o bem, estabeleçam o direito no tribunal. Quem sabe o SENHOR, Deus dos exércitos, vai ter compaixão do resto de José.",
      "Por isso, assim diz o SENHOR, Deus dos exércitos, o Senhor: Em todas as praças vai haver lamento, e em todas as ruas vão dizer: \"Ai! Ai!\" Vão chamar o lavrador para o luto e os carpideiros profissionais para o lamento.",
      "Em todas as vinhas vai haver lamento, porque eu vou passar pelo meio de vocês, diz o SENHOR.",
      "Ai de vocês que desejam o dia do SENHOR! Para que vocês querem o dia do SENHOR? Ele é escuridão, e não luz.",
      "É como um homem que foge de um leão e dá de cara com um urso; entra em casa, apoia a mão na parede, e uma cobra o morde.",
      "O dia do SENHOR não é escuridão, e não luz? Breu, sem nenhum brilho?",
      "Eu odeio, eu desprezo as suas festas. Não suporto o cheiro das suas reuniões solenes.",
      "Mesmo que vocês me ofereçam holocaustos e ofertas de cereal, eu não vou aceitar. Nem vou olhar para as ofertas de paz dos seus animais engordados.",
      "Tirem de perto de mim o barulho das suas músicas! Não quero ouvir o som das suas harpas.",
      "Mas que o direito corra como as águas, e a justiça como um rio que nunca seca.",
      "Vocês me trouxeram sacrifícios e ofertas no deserto, durante quarenta anos, povo de Israel?",
      "Vocês vão carregar Sicute, o seu rei, e Quium, as suas imagens, a estrela do seu deus, que vocês fizeram para vocês mesmos.",
      "E eu vou mandar vocês para o exílio, para além de Damasco, diz o SENHOR, cujo nome é Deus dos exércitos."
    ],
    6: [
      "Ai dos que vivem tranquilos em Sião e dos que se sentem seguros no monte de Samaria, os figurões da primeira das nações, aqueles a quem o povo de Israel recorre!",
      "Passem por Calné e vejam; vão de lá até Hamate, a grande, e desçam até Gate dos filisteus. Vocês são melhores do que esses reinos? O território deles é maior do que o de vocês?",
      "Vocês empurram para longe o dia mau e trazem para perto o reinado da violência.",
      "Deitam-se em camas de marfim, esparramados nos seus sofás. Comem cordeiros do rebanho e bezerros tirados do curral.",
      "Improvisam ao som da harpa e, como Davi, inventam instrumentos musicais para si.",
      "Bebem vinho em tigelas e se perfumam com os melhores óleos, mas não se afligem com a ruína de José.",
      "Por isso agora eles vão para o exílio, à frente dos exilados, e a festa dos esparramados vai acabar.",
      "O Senhor DEUS jurou por si mesmo, diz o SENHOR, Deus dos exércitos: Eu detesto o orgulho de Jacó e odeio as suas fortalezas. Vou entregar a cidade e tudo o que há nela.",
      "Se sobrarem dez homens numa casa, eles também vão morrer.",
      "Quando um parente vier buscar os corpos para queimá-los e tirar os ossos de casa, vai perguntar a quem estiver no fundo da casa: \"Tem mais alguém com você?\" Ele vai responder: \"Ninguém.\" E o parente vai dizer: \"Silêncio! Não se pode mencionar o nome do SENHOR.\"",
      "Pois o SENHOR dá a ordem, e a casa grande é feita em pedaços, e a casa pequena, em lascas.",
      "Será que cavalos correm sobre rochas? Será que alguém ara ali com bois? Mas vocês transformaram o direito em veneno e o fruto da justiça em amargura.",
      "Vocês se alegram por Lo-Debar e dizem: \"Não foi com a nossa própria força que tomamos Carnaim?\"",
      "Pois vejam: vou levantar contra vocês uma nação, povo de Israel, diz o SENHOR, Deus dos exércitos, que vai oprimir vocês desde a entrada de Hamate até o riacho da Arabá."
    ],
    7: [
      "Isto foi o que o Senhor DEUS me mostrou: ele estava formando gafanhotos quando o capim da segunda safra começava a brotar, a safra que vem depois do corte do rei.",
      "Quando eles acabaram de comer o verde da terra, eu disse: \"Senhor DEUS, perdoa, por favor! Como Jacó vai ficar de pé? Ele é tão pequeno!\"",
      "O SENHOR desistiu disso. \"Não vai acontecer\", disse o SENHOR.",
      "Isto foi o que o Senhor DEUS me mostrou: o Senhor DEUS estava chamando o fogo para julgar. O fogo devorou o grande abismo e começava a devorar a terra.",
      "Eu disse: \"Senhor DEUS, para, por favor! Como Jacó vai ficar de pé? Ele é tão pequeno!\"",
      "O SENHOR desistiu disso. \"Isso também não vai acontecer\", disse o Senhor DEUS.",
      "Isto foi o que ele me mostrou: o Senhor estava de pé sobre um muro levantado no prumo, com um prumo na mão.",
      "O SENHOR me perguntou: \"O que você está vendo, Amós?\" Eu respondi: \"Um prumo.\" Então o Senhor disse: \"Vou colocar um prumo no meio do meu povo Israel. Não vou mais deixar passar.\"",
      "Os altares de Isaque vão ser arrasados, os santuários de Israel vão virar ruínas, e eu vou me levantar com a espada contra a casa de Jeroboão.",
      "Então Amazias, o sacerdote de Betel, mandou dizer a Jeroboão, rei de Israel: \"Amós está conspirando contra você no meio do povo de Israel. A terra não aguenta mais as palavras dele.",
      "Pois é isto que Amós anda dizendo: 'Jeroboão vai morrer à espada, e Israel vai mesmo ser levado para o exílio, para longe da sua terra.'\"",
      "E Amazias disse a Amós: \"Vidente, vai embora! Foge para a terra de Judá. Lá você ganha o seu pão e lá você profetiza.",
      "Mas em Betel não profetize mais, porque aqui é o santuário do rei, o templo do reino.\"",
      "Amós respondeu a Amazias: \"Eu não sou profeta nem filho de profeta. Sou criador de gado e cuido de sicômoros.",
      "Mas o SENHOR me tirou de trás do rebanho e me disse: 'Vai, profetiza ao meu povo Israel.'",
      "Agora ouça a palavra do SENHOR. Você diz: 'Não profetize contra Israel e não pregue contra a casa de Isaque.'",
      "Por isso, assim diz o SENHOR: A sua mulher vai se prostituir na cidade, os seus filhos e as suas filhas vão cair à espada, a sua terra vai ser repartida com a corda de medir, e você vai morrer numa terra impura. E Israel vai mesmo ser levado para o exílio, para longe da sua terra.\""
    ],
    8: [
      "Isto foi o que o Senhor DEUS me mostrou: um cesto de frutas do fim do verão.",
      "Ele perguntou: \"O que você está vendo, Amós?\" Eu respondi: \"Um cesto de frutas do fim do verão.\" Então o SENHOR me disse: \"Chegou o fim para o meu povo Israel. Não vou mais deixar passar.",
      "Naquele dia, os cânticos do palácio vão virar gritos, diz o Senhor DEUS. Muitos cadáveres, jogados por toda parte. Silêncio!\"",
      "Ouçam isto, vocês que pisam nos necessitados e querem acabar com os pobres da terra,",
      "vocês que dizem: \"Quando vai passar a lua nova, para a gente vender o trigo? E o sábado, para abrir os sacos de cereal? Vamos diminuir a medida, aumentar o preço e enganar com balanças falsas,",
      "comprar os fracos por prata e o necessitado por um par de sandálias, e vender até o refugo do trigo.\"",
      "O SENHOR jurou pelo orgulho de Jacó: \"Nunca vou esquecer nada do que eles fizeram.\"",
      "Por causa disso a terra não vai tremer? Não vão ficar de luto todos os que moram nela? Ela inteira vai subir como o Nilo, vai se agitar e baixar como o rio do Egito.",
      "Naquele dia, diz o Senhor DEUS, vou fazer o sol se pôr ao meio-dia e escurecer a terra em pleno dia claro.",
      "Vou transformar as suas festas em luto e todas as suas músicas em lamento. Vou fazer todos vestirem pano de saco e raparem a cabeça. Vou fazer daquele dia um luto como por um filho único, e o fim dele, um dia amargo.",
      "Vêm aí dias, diz o Senhor DEUS, em que vou mandar fome sobre a terra. Não fome de pão nem sede de água, mas de ouvir as palavras do SENHOR.",
      "Vão andar sem rumo de um mar ao outro e do norte até o leste, correndo de um lado para o outro à procura da palavra do SENHOR, e não vão encontrar.",
      "Naquele dia, as moças bonitas e os rapazes vão desmaiar de sede.",
      "Os que juram pela culpa de Samaria e dizem: \"Pela vida do seu deus, Dã!\" e \"Pela vida do caminho de Berseba!\" vão cair e nunca mais vão se levantar."
    ],
    9: [
      "Vi o Senhor de pé junto ao altar. Ele disse: Bate no alto das colunas, até as bases tremerem, e quebra tudo sobre a cabeça de todos eles. O resto deles eu vou matar à espada. Nenhum vai conseguir fugir, nenhum vai escapar.",
      "Se cavarem até o mundo dos mortos, de lá a minha mão vai pegá-los. Se subirem até o céu, de lá eu vou derrubá-los.",
      "Se se esconderem no alto do Carmelo, lá vou procurá-los e pegá-los. Se se esconderem dos meus olhos no fundo do mar, lá vou mandar a serpente mordê-los.",
      "Se forem para o cativeiro diante dos seus inimigos, lá vou mandar a espada matá-los. Vou pôr os meus olhos neles para o mal, e não para o bem.",
      "O Senhor DEUS dos exércitos toca a terra, e ela derrete, e todos os que moram nela ficam de luto. Ela inteira sobe como o Nilo e baixa como o rio do Egito.",
      "Ele constrói no céu os seus aposentos altos e firma sobre a terra a sua abóbada. Chama as águas do mar e as derrama sobre a face da terra. SENHOR é o seu nome.",
      "Para mim, vocês não são como os cuxitas, povo de Israel? diz o SENHOR. Eu não tirei Israel da terra do Egito, os filisteus de Caftor e os sírios de Quir?",
      "Vejam: os olhos do Senhor DEUS estão sobre o reino pecador. Vou eliminá-lo da face da terra. Mas não vou destruir por completo a casa de Jacó, diz o SENHOR.",
      "Pois vejam: vou dar a ordem e sacudir o povo de Israel entre todas as nações, como se sacode a peneira, e nenhuma pedrinha vai cair no chão.",
      "Todos os pecadores do meu povo vão morrer à espada, os que dizem: \"A desgraça não vai chegar perto nem nos alcançar.\"",
      "Naquele dia, vou levantar a tenda caída de Davi. Vou consertar as suas brechas, reerguer as suas ruínas e reconstruí-la como nos dias antigos,",
      "para que eles tomem posse do resto de Edom e de todas as nações que são chamadas pelo meu nome, diz o SENHOR, que vai fazer isso.",
      "Vêm aí dias, diz o SENHOR, em que quem ara vai alcançar quem colhe, e quem pisa as uvas vai alcançar quem semeia. Os montes vão escorrer vinho novo, e todas as colinas vão se derreter em vinho.",
      "Vou mudar a sorte do meu povo Israel. Eles vão reconstruir as cidades arrasadas e morar nelas, plantar vinhas e beber o seu vinho, cultivar pomares e comer o seu fruto.",
      "Vou plantá-los na sua terra, e nunca mais vão ser arrancados da terra que eu dei a eles, diz o SENHOR, o seu Deus."
    ]
  },

  // Notas curtas de "o que isso queria dizer na época"
  notas: {
    "1.1": "\"Criador de ovelhas\" (noqed): palavra rara, usada só aqui e para Mesa, rei de Moabe (2 Reis 3:4). Pode indicar um criador com rebanho próprio, não um empregado. Amós era gente do campo, mas não necessariamente pobre.",
    "1.2": "O livro começa com Deus rugindo como leão. Amós volta à imagem em 3:4-8: \"O leão rugiu: quem não vai ter medo?\"",
    "1.3": "\"Por três crimes, e por quatro\": fórmula de quem conta até a medida transbordar. \"Crime\" (pesha') é rebelião, quebra de confiança. \"Não vou voltar atrás\" (lo' ashivennu): a sentença está dada.",
    "1.11": "Edom descendia de Esaú, irmão de Jacó. Por isso o crime é contra o \"irmão\": a violência entre povos aparentados.",
    "2.4": "Repare a armadilha: Amós começa pelos vizinhos (o público de Israel concorda), passa por Judá (o rival) e só então chega a Israel, o verdadeiro alvo e o que recebe mais versículos.",
    "2.6": "\"Por um par de sandálias\": o pobre era vendido como escravo por uma dívida mínima. A lei mandava proteger o devedor (Levítico 25:39-43).",
    "2.8": "A lei mandava devolver antes do pôr do sol a capa tomada como garantia, porque era o cobertor do pobre (Êxodo 22:26-27). Em Israel, ela virava tapete ao lado do altar.",
    "3.2": "\"Conheci\" (yada'): é o conhecimento de uma relação íntima, de aliança. A conclusão surpreende: privilégio não dá imunidade, dá responsabilidade.",
    "3.12": "Pela lei, o pastor que perdia uma ovelha para uma fera trazia um pedaço como prova de que não a roubou (Êxodo 22:13). O \"resgate\" de Samaria vai ser só a prova da destruição.",
    "4.1": "Basã, a leste do Jordão, era famosa pelo gado gordo. Amós chama as mulheres ricas de Samaria de \"vacas de Basã\": bem tratadas, engordadas à custa dos pobres.",
    "4.4": "Ironia pura: Amós imita o convite dos sacerdotes para o culto (\"Venham a Betel!\") e completa com \"e pequem!\".",
    "4.6": "As desgraças do capítulo (fome, seca, praga, gafanhoto, peste, guerra) são as mesmas maldições da aliança listadas em Levítico 26 e Deuteronômio 28. Deus vinha avisando.",
    "5.5": "Dois trocadilhos no hebraico: \"Gilgal galoh yigleh\" (Gilgal vai mesmo para o exílio) e Betel, \"casa de Deus\", vai virar \"aven\", nada. Oseias chega a chamar Betel de Bete-Áven, \"casa do nada\" (Oseias 4:15).",
    "5.10": "\"No tribunal\" é, literalmente, \"no portão\": os anciãos julgavam as causas no portão da cidade.",
    "5.18": "O povo esperava o \"dia do SENHOR\" como o dia em que Deus derrotaria os inimigos de Israel. Amós vira a expectativa ao contrário: para um Israel injusto, esse dia é escuridão.",
    "5.24": "\"Direito\" (mishpat) e \"justiça\" (tsedaqah) aparecem juntos em todo o Antigo Testamento. \"Rio que nunca seca\" (nachal etan) contrasta com os riachos que só têm água na chuva. Martin Luther King citou este versículo no discurso \"Eu tenho um sonho\" (1963).",
    "6.4": "Placas de marfim encontradas nas escavações de Samaria confirmam o luxo dos móveis descritos por Amós.",
    "6.13": "Mais trocadilhos: Lo-Debar soa como \"coisa nenhuma\", e Carnaim significa \"chifres\", símbolo de força. Eles se orgulham de uma vitória sobre \"coisa nenhuma\".",
    "7.3": "\"Desistiu\" (niham): Deus responde à intercessão do profeta. Não é mudança de caráter: é o Deus que ouve.",
    "7.7": "\"Prumo\" ('anakh): esta palavra só aparece aqui (quatro vezes) em toda a Bíblia hebraica. O sentido tradicional é o fio de prumo; alguns estudiosos defendem \"estanho\". De qualquer forma, a imagem é de medir e de julgar.",
    "7.14": "Amós não pertencia a uma escola de profetas e não vivia disso. \"Cuidar de sicômoros\": o figo do sicômoro precisava ser furado para amadurecer. Era trabalho de agricultor.",
    "8.2": "Trocadilho que só funciona em hebraico: \"qayits\" (frutas do fim do verão) e \"qets\" (fim). O cesto maduro anuncia que o tempo de Israel acabou.",
    "8.5": "Os comerciantes nem esperam o sábado acabar para voltar a roubar: diminuem a medida, aumentam o preço e adulteram a balança.",
    "9.7": "Deus também guiou a história de outros povos: os filisteus vieram de Caftor (Creta) e os sírios de Quir. Israel não tem o monopólio de Deus.",
    "9.11": "\"Tenda (sukkah) de Davi\": a casa real caída, que Deus promete reerguer. Em Atos 15:16-17, Tiago lê este texto como cumprido em Jesus e na entrada dos não judeus no povo de Deus."
  },

  // Comentários. Spurgeon: obra em domínio público (adaptado). Demais: resumo de ideias, não citação literal.
  autores: {
    spurgeon: { nome: "C. H. Spurgeon", linha: "Batista · 1834–1892", tipo: "Domínio público" },
    lewis: { nome: "C. S. Lewis", linha: "Anglicano · 1898–1963", tipo: "Resumo de ideias" },
    keller: { nome: "Tim Keller", linha: "Reformado (presbiteriano) · 1950–2023", tipo: "Resumo de ideias" },
    stott: { nome: "John Stott", linha: "Evangélico anglicano · 1921–2011", tipo: "Resumo de ideias" },
    fee: { nome: "Gordon Fee", linha: "Pentecostal (Assembleias de Deus) · 1934–2022", tipo: "Resumo de ideias" },
    heschel: { nome: "Abraham J. Heschel", linha: "Judeu, rabino e filósofo · 1907–1972", tipo: "Resumo de ideias" },
    king: { nome: "Martin Luther King Jr.", linha: "Batista, pastor · 1929–1968", tipo: "Resumo de ideias" }
  },
  comentarios: {
    "1.3": [
      { a: "stott", t: "Stott observa que Deus julga povos que nunca receberam a lei de Moisés por crimes contra a humanidade: guerra cruel, tráfico de pessoas, quebra de acordos. Para ele, isso mostra que a justiça de Deus vale para todas as nações, e que a fé cristã não pode ser indiferente à injustiça pública.", f: "Na linha de O Cristão em uma Sociedade Não Cristã (Issues Facing Christians Today, 1984)" }
    ],
    "2.6": [
      { a: "keller", t: "Keller usa Amós 2:6-7 para mostrar que, na Bíblia, ignorar e explorar o pobre é um pecado tão grave quanto a idolatria e o adultério, que aparecem na mesma lista.", f: "Artigo \"O evangelho e os pobres\" (The Gospel and the Poor, 2008)" }
    ],
    "3.8": [
      { a: "heschel", t: "Heschel descreve o profeta como alguém que sente o que Deus sente. Amós não fala com frieza: a ira de Deus que ele anuncia é a reação de quem se importa com os pobres, não um acesso de raiva. Um Deus indiferente não rugiria.", f: "Os Profetas (The Prophets, 1962), capítulo sobre Amós" }
    ],
    "4.6": [
      { a: "fee", t: "Fee e Stuart explicam que os profetas não inventavam uma moral nova: eram como fiscais da aliança de Moisés, lembrando ao povo as bênçãos e as maldições já combinadas. A sequência de desgraças de Amós 4 segue exatamente essa lógica.", f: "Na linha de Entendes o que lês? (com Douglas Stuart), capítulo sobre os profetas" }
    ],
    "4.12": [
      { a: "spurgeon", t: "Spurgeon pregou um sermão inteiro sobre esta frase. Para ele, \"prepare-se para encontrar o seu Deus\" é ao mesmo tempo ameaça e convite: o encontro é certo para todos, e a única preparação real é se reconciliar com Deus antes, enquanto ainda há tempo.", f: "Sermão nº 923, \"Prepare-se para encontrar o seu Deus\" (27 de março de 1870), adaptado" }
    ],
    "5.18": [
      { a: "lewis", t: "Lewis nota que os antigos israelitas imaginavam o julgamento de Deus como uma causa civil em que eles eram os autores, esperando finalmente ser vingados. Amós vira o tribunal: Israel acha que é a vítima pedindo justiça, mas está sentado no banco dos réus.", f: "Conexão com Reflexões sobre os Salmos (1958), capítulo \"O julgamento nos Salmos\"" }
    ],
    "5.21": [
      { a: "heschel", t: "Para Heschel, Amós ataca a ideia de que o culto pode substituir a justiça. Deus não precisa das ofertas; o que ele quer é ver o direito acontecendo na vida do povo.", f: "Os Profetas (The Prophets, 1962)" }
    ],
    "5.24": [
      { a: "keller", t: "Keller explica as duas palavras: mishpat é dar a cada um o que é devido, inclusive proteção a quem é vulnerável; tsedaqah é viver em relações justas com os outros. Quando aparecem juntas, como aqui (e mais de trinta vezes na Bíblia), a expressão que melhor traduz é \"justiça social\".", f: "Justiça Generosa (Generous Justice, 2010)" },
      { a: "king", t: "King usou este versículo como lema da luta pelos direitos civis nos Estados Unidos. Na \"Carta da prisão de Birmingham\" (1963), quando o chamaram de extremista, respondeu lembrando que Amós também foi um \"extremista pela justiça\". No mesmo ano, citou Amós 5:24 no discurso \"Eu tenho um sonho\".", f: "Carta da prisão de Birmingham e discurso \"Eu tenho um sonho\" (1963)" }
    ],
    "7.14": [
      { a: "stott", t: "Stott gostava de lembrar que Deus chama gente comum. Amós não tinha título nem posição; tinha uma palavra recebida de Deus. A autoridade do mensageiro vinha de quem o enviou.", f: "Na linha de Eu Creio na Pregação (I Believe in Preaching, 1982)" }
    ],
    "8.11": [
      { a: "spurgeon", t: "Spurgeon via nesta fome o pior castigo possível: não a falta de pão, mas o silêncio de Deus. Quem despreza a palavra quando ela é abundante pode um dia procurá-la e não encontrar.", f: "Ideia recorrente em seus sermões sobre a pregação, adaptado" }
    ],
    "9.9": [
      { a: "spurgeon", t: "Spurgeon pregou o sermão \"A peneira\" sobre este versículo. Deus sacode o seu povo pelas provações, mas a peneira está na mão dele: nenhum grão verdadeiro se perde. A disciplina corrige, não destrói.", f: "Sermão nº 825, \"A peneira\" (16 de agosto de 1868), adaptado" }
    ],
    "9.11": [
      { a: "fee", t: "Fee e Stuart lembram que as promessas dos profetas costumam ter mais de um horizonte: a volta do exílio, a vinda de Cristo e a nova criação. O uso de Amós 9:11-12 em Atos 15 mostra os apóstolos lendo a tenda de Davi como cumprida em Jesus.", f: "Na linha de Entendes o que lês? (capítulo sobre os profetas)" }
    ]
  }
};
