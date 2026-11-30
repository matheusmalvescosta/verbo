/* VERBO — "fábrica" de livros.
   Todo livro da BIBLIA (js/biblia.js) abre na Almeida 1911. Os livros em PRONTOS têm o pacote completo do VERBO
   (texto 2026, notas, comentários, original palavra por palavra, jogo, vídeo, memorização).
   Pra adicionar um livro: criar os arquivos em js/data/<id>-*.js (mesmo formato de Jonas) e registrar aqui. */
window.PRONTOS = {
  jonas: {
    arquivos: ['js/data/jonas.js', 'js/data/jonas-fontes.js', 'js/data/jonas-lexico.js', 'js/data/jonas-jogo.js', 'js/data/jonas-vozes.js', 'js/data/jonas-video.js', 'js/data/jonas-narracao.js'],
    tagline: 'O profeta que fugiu de Deus e descobriu que a misericórdia dele é maior do que ele queria.',
    original: 'Hebraico', jogo: true, video: true
  },
  amos: {
    arquivos: ['js/data/amos.js', 'js/data/amos-fontes.js', 'js/data/amos-lexico.js'],
    tagline: 'Um criador de ovelhas do interior grita contra um país rico e religioso que esmaga os pobres.',
    original: 'Hebraico', jogo: false, video: false, cena: 'cidade'
  }
};

/* Carregador: injeta os scripts de um livro uma vez só e avisa quando terminou. */
window.Livros = (function(){
  const cache = {};
  const script = src => new Promise((ok, erro) => {
    const s = document.createElement('script'); s.src = src; s.async = false;
    s.onload = ok; s.onerror = () => erro(new Error('Falhou: ' + src)); document.head.appendChild(s);
  });
  function info(id){ return (window.BIBLIA || []).find(b => b.id === id) || null; }
  function carregar(id){
    if (!info(id)) return Promise.reject(new Error('Livro não encontrado: ' + id));
    if (!cache[id]) {
      const P = window.PRONTOS[id];
      const lista = [`js/data/almeida/${id}.js`].concat(P ? P.arquivos : []);
      cache[id] = Promise.all(lista.map(script)).catch(e => { delete cache[id]; throw e; });
    }
    return cache[id];
  }
  const pronto = id => !!window.PRONTOS[id];
  return { info, carregar, pronto };
})();
