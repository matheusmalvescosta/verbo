# VERBO — app gamificado da Bíblia

Leia este arquivo inteiro antes de mexer no projeto. Ele substitui o histórico da conversa original.

## O que é
App web (HTML/CSS/JS puro, sem build) pra **entender a Bíblia**, feito pro Matheus (dono do projeto, fala português do Brasil, não é programador; explique tudo em português simples).
Piloto completo: **livro de Jonas**. Meta: os 66 livros.

Cada livro tem:
- **Introdução**: data, autor, local, contexto, personagens, versículos pra decorar, propósito, estrutura, "Jesus no livro", comentaristas.
- **Leitor** com 3 abas: **2026** (paráfrase fiel em português comum de um paulista de 2026, sem gírias exageradas, mantendo a voz de cada autor), **Almeida** (reimpressão de 1911, domínio público, ortografia antiga mantida) e **Hebraico/Grego** palavra por palavra (lê-se da direita pra esquerda, blocos numerados).
- **Notas** "o que isso queria dizer na época" e **comentários**: Spurgeon (domínio público, adaptado), C. S. Lewis, Tolkien, Tim Keller, John Stott, Gordon Fee, Augustus Nicodemus. Os não-domínio-público aparecem SÓ como resumo de ideias com a obra de origem, nunca como citação literal inventada.
- **Jogo** por capítulo (história por passos + minijogos).
- **Vídeo-resumo** contínuo em motion graphics, narrado.
- Gamificação: XP, níveis (250 XP/nível), sequência de dias, missões diárias, conquistas, grifos, memorização.
- **Personalização total**: 6 temas + cores, fontes, tamanhos, número de versículo/capítulo, separação, grifo (altura, intensidade, 4 cores).

## Como rodar
```
node server.js        → http://localhost:5173   (no iPhone, mesma rede: http://IP-DO-PC:5173)
```
`.claude/launch.json` tem a config "verbo" pro painel de visualização. ATENÇÃO: nesta sessão o painel continuava servindo a pasta temporária antiga; o jeito seguro é rodar `node server.js` num terminal na pasta do projeto e abrir o painel por URL (http://localhost:5173).
Vibração: `js/haptics.js` (Android = Vibration API; iPhone iOS 18+ = "tique" via `<input type=checkbox switch>`, só dentro de um toque). Os efeitos sonoros principais já disparam vibração (audio.js → sfx).
Publicação: GitHub Pages (ver seção Publicação).

## Estrutura
```
index.html            casca: topo, menu de baixo, painel (sheet), ordem dos scripts
server.js             servidor estático local (porta 5173)
css/app.css           todo o visual (tokens em :root, temas aplicados por JS)
js/icons.js           ícones SVG próprios — ICON('nome'). NUNCA usar emoji/símbolos Unicode na UI (iPhone vira emoji)
js/lib/gsap.min.js    GSAP 3.12.5 (animação). Não renomear a pasta pra "vendor" (o app não copia "vendor")
js/scenes.js          desenhos cartoon (personagem P(), navio, peixe, ondas...) + window.SCN com helpers
js/motion.js          motor de cenas em camadas (Motion.Stage): cada peça móvel é um <div> com SVG próprio animado por GSAP (transform/GPU). Cenas em SC{}; área segura 760x440 sempre visível
js/audio.js           som 100% sintetizado (Web Audio): ambientes por cena, efeitos, balbucio por personagem, trilha procedural (6 climas) com "ducking". Desbloqueio iOS (touchend + áudio silencioso)
js/game.js            motor do jogo (Game.mount) + 18 minijogos (MINI{})
js/video.js           player do vídeo (VideoPlayer.mount): frases sincronizadas com a fala, 7 transições, câmera, contadores, mapa
js/app.js             app: estado (localStorage verbo.state, v2 com chaves por livro), configurações (verbo.settings), rotas, telas, busca/seletor
js/biblia.js          GERADO: catálogo dos 66 livros (id, nome, abv, grupo, versículos por capítulo)
js/livros.js          PRONTOS (livros com pacote completo + lista de arquivos) e carregador Livros.carregar(id)
js/data/almeida/<id>.js  GERADO: Almeida 1911 de cada livro (66 arquivos, 3,8 MB; carregados só quando o livro abre)
js/data/jonas.js          conteúdo: intro, texto 2026, notas, comentários, autores
js/data/jonas-fontes.js   Almeida 1911 + hebraico (WLC via STEPBible TAHOT, CC BY) com glosas PT
js/data/jonas-lexico.js   GERADO: Strong/morfologia por palavra + palavras-base (significado PT, ocorrências)
js/hebraico.js            gramática em PT e pronúncia da ficha da palavra
js/data/jonas-jogo.js     roteiro do jogo (passos)
js/data/jonas-video.js    roteiro do vídeo (beats)
js/data/jonas-narracao.js GERADO: onde cada frase começa/termina no mp3 (não editar à mão)
audio/jonas-video.mp3     GERADO: narração do vídeo (todas as frases num arquivo só)
audio/jonas-jogo/         GERADO: uma fala do jogo por mp3 (nome = hash)
js/data/jonas-vozes.js    GERADO: quais falas do jogo têm áudio
tools/                    NÃO publicado (.gitignore): Python venv, vozes Piper/Kokoro, gerar-narracao.py, amostras/
assets/dore/          gravuras de Doré (NÃO usadas mais; navio.jpg está corrompido). Não publicar.
```

## Vozes (pré-geradas, gratuitas) — APROVADO: Chatterbox
- O Matheus reprovou Piper e Kokoro ("nenhuma é boa o suficiente") e aprovou o **Chatterbox Multilingual** (Resemble AI, licença MIT, permite uso comercial). Venv `tools/cb-venv` (precisa `setuptools<81` por causa do marcador de áudio "perth"). Roda na CPU (PC tem AMD RX 7600, sem CUDA): ~30–90 s por frase.
- **Elenco** (voz clonada de 10 s de leitores brasileiros do LibriVox, domínio público; trechos em `tools/refs/raw`, cortes em `tools/refs`): ver `ELENCO` em `tools/chatterbox_voz.py` (narrador ab_13, jonas ab_19, hirao ab_29, capitao cb_04, rei ab_09, povo ab_21, deus cb_07 + eco). Trocar leitor = mudar ali e apagar os mp3 daquele personagem.
- **Jogo**: `tools\cb-venv\Scripts\python.exe tools\gerar-jogo.py jonas` → `audio/jonas-jogo/<hash>.mp3` + `js/data/jonas-vozes.js`. Cobre `n`, `s/t` e `after` (instruções de minijogo não têm voz). Só gera o que falta (arquivo = hash de "voz|texto"). No app: `Sound.voice()` (Web Audio, toca fora do toque no iPhone), texto digita no ritmo da fala, boca mexe; sem arquivo → balbucio antigo.
- **Vídeo**: `tools\cb-venv\Scripts\python.exe tools\gerar-narracao.py jonas chatterbox:ab_13`.
- Descartados: XTTS/F5/Fish (licença não comercial), Edge TTS (uso não oficial). Azure (plano grátis F0, ~15 vozes pt-BR) ficou como alternativa: `tools/azure-amostras.js` + `tools/azure.json` (chave, não publicar).
- Antigo/alternativo: `tools/tts-venv` (Piper/Kokoro) com `gerar-narracao.py jonas piper:faber`. Usa ffmpeg (instalado via winget).
- O vídeo usa o mp3 como relógio (pular capítulo, velocidade com `preservesPitch`, fim pelo `ended`). Cada frase tem hash: se o texto mudou e não regerou, o app volta sozinho pra voz do aparelho (speechSynthesis).
- Comparar vozes: `tools/amostras/index.html` (abrir por http://localhost:5173/tools/amostras/).
- server.js agora aceita Range (necessário pra pular no áudio) e `PORT=xxxx`.

## Hebraico conectado
- Dados: `tools/stepbible/` (TAHOT completo + TBESH, baixados do GitHub STEPBible/STEPBible-Data; NÃO publicado).
- `node tools/extrai-lexico.js Jon jonas` → bruto (Strong, morfologia, ocorrências no AT inteiro); `tools/lexico-pt-<livro>.json` = significados em PT escritos à mão a partir do hebraico (um por palavra-base); `node tools/monta-lexico.js jonas Jon` → `js/data/jonas-lexico.js` (64 KB). O monta recusa se faltar significado em PT.
- `js/hebraico.js`: decodifica a morfologia do TAHOT em português (tronco/tipo do verbo, pessoa, prefixos/sufixos) e faz a pronúncia (speechSynthesis he-IL). Ficha da palavra: `openWord()` em app.js.
- Para outro livro (receita usada em Amós): `node tools/extrai-lexico.js Amo amos` → listas `tools/stepbible/amos-glosas-en.json` (glosas inglesas distintas) e `amos-lemas-novos.json` → traduzir para `tools/stepbible/amos-glosas-pt.json` ({inglês: PT}) e `tools/lexico-pt-amos.json` (só palavras-base novas) → `node tools/monta-fontes.js amos` (Almeida + hebraico com glosas; ajusta mishpat=direito, tsedaqah=justiça) → `node tools/monta-lexico.js amos Amo` (reaproveita significados de todos os livros; referências emprestadas viram "(Jn 1:17)"). Grego (NT) vai precisar do TAGNT + TBESG.

## Fábrica de livros e navegação (30/11/2026)
- Todo livro abre na Almeida 1911 (`node tools/gera-almeida.js` gera `js/data/almeida/*.js` e `js/biblia.js` a partir de `tools/almeida/almeida.json`, baixado de api.getbible.net/v2/almeida.json; a pasta tools não é publicada).
- Livro com pacote completo = entrada em `window.PRONTOS` (js/livros.js) com `arquivos` (mesmos formatos de Jonas: BOOKS, SOURCES, LEXICO, JOGOS, VOZES_JOGO, VIDEOS, NARRACAO, todos com a chave = id), `tagline`, `original` ('Hebraico'/'Grego'), `jogo`, `video`. Os dados são carregados sob demanda (index.html NÃO carrega mais os arquivos de Jonas).
- No app, `K` = livro aberto (usarLivro). Chaves do progresso: read/games `id.cap`, memo `id:ref`, marks `id|aba:ref`. Estado antigo (só Jonas) é migrado sozinho (S0.v < 2).
- Rotas: `#/` início · `#/biblia[/AT|NT]` encontrar · `#/livro/<id>` · `#/ler/<id>/<cap>[/<vers>]` (rola e pisca o versículo) · `#/jogar/<id>/<cap>` · `#/video/<id>` · `#/decorar/<id>[/<n>]` · `#/perfil`. Jogo/vídeo de livro sem pacote redirecionam pro livro ativo.
- UX pedida pelo Matheus ("página inicial com muita informação", "difícil achar livro/capítulo/versículo"): início enxuto (título, nível, BUSCA, continuar, missões recolhidas, livros completos, AT/NT); menu de baixo com aba **Bíblia**; seletor livro → capítulo → versículo (página e painel); busca entende "jo 3:16" (João), "jó 3", "sl 23", "1 sm 3", "jn 2:9"; no leitor, o título abre o seletor e há setas de capítulo anterior/próximo; página do livro com resumo + lista de capítulos e o resto em seções que abrem (details).

## Personalizar (4 abas) — 30/11/2026
- **Aparência** (tema, cores, fontes da interface, cantos, grão, animações) · **Leitura** (fonte/tamanho do texto, versículos, capítulo, grifo, "começar pela versão": 2026/Almeida/última usada → T.abrirEm, T.ultAba) · **Estante** (como os livros aparecem) · **Sons e toque** (som, volume, vozes do jogo T.gVoz, velocidade do texto do jogo T.gVel, vibração Haptic.set).
- Estante: 3 estilos bem diferentes (T.pkStyle): **Lista** (nomes agrupados), **Estante** (lombadas coloridas por grupo, altura = tamanho do livro, livro completo em destaque), **Sumário** (índice de Bíblia impressa, 2 colunas, serifado). Opções: T.pkTest abas|seguido (Novo Testamento logo depois do Antigo, só rolar — pedido do Matheus), T.pkOrder biblica|alfa|tamanho, T.pkGroups, T.pkTop (completos primeiro), T.pkInfo caps|prog|nada, T.pkNum compacto|normal|grande, T.pkVerso perguntar|direto. Prévia ao vivo dentro da aba; muda a página Bíblia na hora.
- Grupo dos 5 primeiros livros = "Pentateuco". No leitor, o botão "Resumo e contexto de <livro>" fica acima das versões.

## Formatos de conteúdo
- **Jogo** (`JOGOS.<livro>.caps[n].passos`): `{cena, n:'narração', ref}` | `{s:'jonas', t:'fala'}` (balão; vozes: narrador, jonas, hirao, capitao, rei, povo, deus) | `{mini:'tipo', i:'instrução', ref, xp, after?, then?:'cena-depois'}` | `{q:{q,ops,certa,xp}}` | `{dark:true}` (começa escuro) | `{end:{licao, reflexao?}}`.
- **Vídeo** (`VIDEOS.<livro>.beats`): `{cap?, mus?, cena, cam:in|out|pl|pr, tr?:flash|wipe|push|iris|zoom|stripes|shutter, f:'fala', k:'texto *destaque*', big?, pos?:'bottom', ov?:mapa-oposto|mapa-rota|conta:N|sorte|planta, sfx?, shake?}`. `palavra@ancora` faz a palavra aparecer quando o narrador diz a âncora (ex.: `*40*@quarenta`).
- **Cenas** disponíveis (motion.js): porto, mapa, mapa2, tempestade(2,3), porao, sorte, lancar, calmaria, peixe, peixe2, barriga, oracao, praia, cidade, jejum, trono, rei, amanhecer, colina0, colina, sol, titulo, pergunta. Objetos interativos usam `tag` (door, crate) ou `char` (data-char).

## Regras aprendidas (o Matheus pediu explicitamente — não repetir os erros)
1. **Nada tremido**: nunca animar `transform` em elementos pequenos com loop curto, nem textura animada, nem animar dentro de SVG grande. Use GSAP em camadas (div por peça). Indicações tipo "toque pra continuar" e setas ficam **paradas** (sem pulsar/piscar).
2. **Nada escondido nem cortado**: respeitar a área segura; HUD/controles fora da imagem (barra própria); balões não cobrem narração; instruções não cobrem o personagem da ação.
3. **Imagem = história**: a cena mostra exatamente o momento do texto (ex.: em 2:10 Jonas está DENTRO do peixe; rei não aparece duplicado; cap. 2 começa escuro). Objetos interativos já existem na cena antes de virarem clicáveis (porta, caixas, Jonas no convés).
4. **Minijogos variados**, sempre com alternativa PC/celular, e sempre representando o texto bíblico; o resultado nunca muda a história. Resposta errada: mostra que errou, NÃO revela a certa, dá outra chance.
5. **Vídeo**: palavras aparecem quando o narrador as fala; CC começa desligado; transições variadas; estilo cartoon do jogo (o Matheus NÃO gostou do estilo Doré).
6. **Identidade**: estilo "Concreto" (streetwear/skate, clean, minimalista). Ícones só SVG próprio (js/icons.js).
7. **iPhone**: link `http` bloqueia sensor de movimento e microfone (precisa `https` + permissão). Áudio só libera no fim do toque. Testar sempre em largura de celular (375px).
8. Ao testar no navegador, usar uma **aba separada** — não recarregar a aba que o Matheus está usando.
9. Fidelidade: texto 2026 fiel ao original; comentários de autores com direitos autorais só como resumo de ideias + obra de origem.

## Status (30/11/2026)
- Jonas completo: leitor, intro, notas, comentários, jogo (4 caps, 18 minijogos), vídeo (~2 min), memorização, perfil, personalização.
- Testado em desktop e emulação de celular; som e iPhone real parcialmente testados pelo Matheus.
- Pendências conhecidas: sensores/microfone só funcionam com `https`.

## Próximos passos (aprovados pelo Matheus)
1. **Publicar no GitHub Pages** (https) — destrava sensores/microfone no iPhone e "Adicionar à Tela de Início".
2. **Fechar Jonas**: jogar tudo no iPhone; ~~texto 2026~~ revisado (30/11, fiel ao hebraico); ~~comentários~~ revisados (30/11: fontes conferidas; Nicodemus REMOVIDO de Jonas por não ter obra/pregação verificável sobre o livro — volta em livros onde houver fonte real); ~~glosas do hebraico~~ revisadas (30/11: 96 de 688 corrigidas direto do hebraico, alinhadas ao texto 2026).
3. ~~Hebraico conectado~~ FEITO (30/11): tocar numa palavra (aba Hebraico ou "Ver no hebraico") abre ficha com palavra-base, significado em PT, gramática em PT, ocorrências no AT + exemplos, outros versículos de Jonas e "Ouvir" (voz hebraica do aparelho, se houver; iPhone tem). +3 XP por palavra-base nova; conquista "Garimpeiro" (20 palavras). Ver seção Hebraico conectado.
4. ~~"Fábrica" de livros~~ FEITO (30/11): motor × conteúdo separados, Almeida completa, nova navegação (ver seção Fábrica). Falta: grego do NT (TAGNT + TBESG) quando o primeiro livro do NT entrar.
5. **Amós** (30/11, EM ANDAMENTO): pacote de texto pronto (intro, texto 2026 dos 146 versículos fiel ao hebraico, 26 notas, 15 comentários com fonte conferida: Spurgeon sermões 825 e 923, Keller Justiça Generosa e "The Gospel and the Poor", Heschel Os Profetas, King 1963, Lewis Reflexões sobre os Salmos, Stott, Fee & Stuart), hebraico palavra por palavra (2.033 palavras) e léxico. Registrado em PRONTOS com jogo:false e video:false. Falta: jogo (precisa de cenas novas: Tecoa, Betel, gafanhotos, prumo, cesto de frutas) e vídeo + vozes. Depois Rute.
6. **Plano de leitura + lembretes**, **diário** (reflexões + grifos com exportação), **sincronizar entre aparelhos** (conta), **app na App Store** no futuro.
7. ~~Narração melhor e gratuita~~ FEITO (30/11/2026): Chatterbox, vídeo + 43 falas do jogo com voz por personagem (ver seção Vozes). Pendente: o Matheus ouvir tudo no iPhone; opcional: voz nas instruções dos minijogos. Evitar ferramentas de "engenharia reversa" do ElevenLabs/Edge (violam termos).

## Publicação
- Repositório GitHub do Matheus (conta dele, logada no Chrome). GitHub Pages servindo a raiz.
- **No ar:** https://matheusmalvescosta.github.io/verbo/ (repo público `matheusmalvescosta/verbo`, branch `main`, raiz, HTTPS obrigatório).
- Git for Windows instalado em `C:\Program Files\Git\cmd\git.exe` (pode não estar no PATH de terminais antigos). Login do GitHub salvo no Git Credential Manager.
- **Atualizar o site:** `git add -A` → `git commit -m "..."` → `git push` (o Pages republica em ~1 min). Se o push pedir login, rodar no terminal do app (o shell não-interativo não abre a janela de login).
- Progresso/configurações ficam por endereço: o site https e o link local http têm progressos separados.
- Publicar só: index.html, server.js (opcional), css/, js/ (incluindo js/lib), audio/, CLAUDE.md, README.md. NÃO publicar assets/dore nem tools/.
- Créditos obrigatórios (já no app): STEPBible.org (CC BY) pelo hebraico; Almeida 1911 domínio público.
