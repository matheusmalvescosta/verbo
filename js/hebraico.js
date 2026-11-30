/* VERBO Hebraico conectado — explica cada palavra: palavra-base, gramática em português, onde mais aparece, pronúncia.
   Códigos de morfologia do STEPBible TAHOT (CC BY). */
(function(){
  const PESSOA = { 1:'1ª pessoa', 2:'2ª pessoa', 3:'3ª pessoa' };
  const GEN = { m:'masculino', f:'feminino', b:'comum', c:'comum' };
  const NUM = { s:'singular', p:'plural', d:'dual (par)' };
  const ESTADO = { a:'', c:'forma ligada ("…de")', d:'' };
  const TRONCO = {
    q:['Qal', 'forma simples'], N:['Nifal', 'passiva ou reflexiva'], p:['Piel', 'intensiva'], P:['Pual', 'intensiva passiva'],
    h:['Hifil', 'causativa ("fazer…")'], H:['Hofal', 'causativa passiva'], t:['Hitpael', 'reflexiva ("a si mesmo")'],
    o:['Polel', 'intensiva'], O:['Polal', 'intensiva passiva'], r:['Hitpolel', 'reflexiva'], m:['Poel', 'intensiva'], M:['Poal', 'intensiva passiva'],
    k:['Palel', 'intensiva'], K:['Pulal', 'intensiva passiva'], Q:['Qal passivo', 'passiva simples'], l:['Pilpel', 'repetitiva'], L:['Polpal', 'repetitiva passiva'],
    f:['Hitpalpel', 'reflexiva'], D:['Nitpael', 'reflexiva'], j:['Hishtafel', 'reflexiva'], i:['Hitpaal', 'reflexiva'], u:['Hotpaal', 'reflexiva passiva'], c:['Tifil', 'causativa'], v:['Hishtafel', 'reflexiva'], w:['Pilel', 'intensiva'], y:['Pulal', 'intensiva passiva'], z:['Hitpoel', 'reflexiva']
  };
  const TIPO = {
    p:['perfeito', 'ação vista como completa (geralmente passado)'],
    q:['perfeito com "e"', 'continua uma sequência (geralmente futuro ou ordem)'],
    i:['imperfeito', 'ação vista como incompleta (geralmente futuro ou repetida)'],
    w:['imperfeito com "e"', 'o tempo da narrativa: "e ele fez…"'],
    u:['imperfeito com "e"', 'ação ligada à anterior ("para que…", "e que…")'],
    h:['coortativo', 'vontade ou decisão: "vamos…", "que eu…"'],
    j:['jussivo', 'desejo ou pedido: "que ele…", "não faças…"'],
    v:['imperativo', 'ordem: "faz!", "vai!"'],
    r:['particípio ativo', 'quem faz a ação, ou ação em andamento ("…ando")'],
    s:['particípio passivo', 'quem sofre a ação ("…ado")'],
    a:['infinitivo absoluto', 'a ação em si, muitas vezes para dar ênfase'],
    c:['infinitivo construto', 'como o nosso infinitivo: "ir", "dizer"']
  };
  const SUF = (p, g, n) => {
    const t = { '1s':'meu, me', '1p':'nosso, nos', '2ms':'teu, te', '2fs':'teu, te', '2mp':'vosso, vos', '2fp':'vosso, vos', '3ms':'dele, o', '3fs':'dela, a', '3mp':'deles, os', '3fp':'delas, as' };
    return t[p + (p === '1' ? n : g + n)] || '';
  };

  // um segmento do código (ex.: "Vqw3ms", "Ncmsc", "R", "Sp3ms") → { t: título, d: explicação }
  const PREP = { H9003:'"em", "com"', H9004:'"como"', H9005:'"para", "a"', H9006:'"de", "desde"' };
  function seg(c, sg){
    const k = c[0], r = c.slice(1);
    if (k === 'C' || k === 'c') return { t:'conjunção', d:'"e" (vav): liga esta palavra à anterior' };
    if (k === 'R') { const p = PREP[sg] || 'em, para, de, como…'; return r === 'd' ? { t:'preposição + artigo', d:p + ' + "o/a"' } : { t:'preposição', d:p }; }
    if (k === 'D') return { t:'advérbio', d:'' };
    if (k === 'T') return ({ d:{ t:'artigo', d:'"o", "a" (ha-)' }, i:{ t:'partícula interrogativa', d:'transforma em pergunta' }, j:{ t:'interjeição', d:'' },
      m:{ t:'partícula de ênfase', d:'' }, n:{ t:'negação', d:'"não"' }, o:{ t:'marca de objeto', d:'sem tradução: aponta o objeto do verbo' },
      r:{ t:'partícula relativa', d:'"que"' }, c:{ t:'conjunção', d:'"que", "porque", "se"…' }, a:{ t:'partícula', d:'' }, e:{ t:'partícula de pedido', d:'' } })[r[0]] || { t:'partícula', d:'' };
    if (k === 'S') {
      if (r[0] === 'd') return { t:'sufixo de direção', d:'"-ah": "para lá", "rumo a"' };
      if (r[0] === 'h') return { t:'sufixo de ênfase', d:'' };
      if (r[0] === 'n') return { t:'sufixo', d:'' };
      if (r[0] === 'p') return { t:'pronome no fim da palavra', d:`"${SUF(r[1], r[2], r[3])}" (${PESSOA[r[1]]}, ${r[1] !== '1' ? GEN[r[2]] + ', ' : ''}${NUM[r[3]]})` };
    }
    if (k === 'P') {
      const nome = ({ p:'pronome pessoal', d:'pronome demonstrativo', i:'pronome interrogativo', r:'pronome relativo', f:'pronome indefinido' })[r[0]] || 'pronome';
      const info = r.length > 1 ? [PESSOA[r[1]], GEN[r[2]], NUM[r[3]]].filter(Boolean).join(', ') : '';
      return { t:nome, d:info };
    }
    if (k === 'N') {
      if (r[0] === 'p') return { t:'nome próprio', d:({ m:'de pessoa', l:'de lugar', t:'título divino', g:'de povo' })[r[1]] || '' };
      const tipo = r[0] === 'g' ? 'substantivo pátrio' : 'substantivo';
      return { t:tipo, d:[GEN[r[1]], NUM[r[2]], ESTADO[r[3]]].filter(Boolean).join(', ') };
    }
    if (k === 'A') {
      const tipo = ({ a:'adjetivo', c:'número', o:'número ordinal', g:'adjetivo pátrio' })[r[0]] || 'adjetivo';
      return { t:tipo, d:[GEN[r[1]], NUM[r[2]], ESTADO[r[3]]].filter(Boolean).join(', ') };
    }
    if (k === 'V') {
      const tr = TRONCO[r[0]] || [r[0], ''], ti = TIPO[r[1]] || [r[1], ''];
      const rest = r.slice(2);
      let pessoa = '';
      if (/[rs]/.test(r[1])) pessoa = [GEN[rest[0]], NUM[rest[1]], ESTADO[rest[2]]].filter(Boolean).join(', ');
      else if (rest) pessoa = [PESSOA[rest[0]], GEN[rest[1]], NUM[rest[2]]].filter(Boolean).join(', ');
      return { t:`verbo ${tr[0]} · ${tr[1]}`, d:`${ti[0]}: ${ti[1]}${pessoa ? ' · ' + pessoa : ''}` };
    }
    return { t:c, d:'' };
  }
  function morph(code, st){
    const ss = (st || '').replace(/\\H\d+[A-Za-z]?/g, '').split('/').map(x => (x.match(/H\d+/) || [''])[0]);
    return (code || '').split('/').filter(Boolean).map((c, i) => seg(c, ss[i]));
  }

  // número de Strong principal (entre chaves), sem zeros à esquerda nem letra de desambiguação
  function strong(st){ const m = /\{(H\d+)[A-Za-z]?\}/.exec(st || '') || /(H\d+)/.exec(st || ''); return m ? m[1].replace(/^H0*/, 'H') : null; }

  // pronúncia: voz hebraica do aparelho, se houver (iPhone/Mac têm "Carmit")
  let voz = null;
  function acharVoz(){ if (!('speechSynthesis' in window)) return null; voz = speechSynthesis.getVoices().find(v => /^he|^iw/i.test(v.lang)) || null; return voz; }
  if ('speechSynthesis' in window) { acharVoz(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', acharVoz); }
  function podeFalar(){ return !!(voz || acharVoz()); }
  function falar(heb){
    if (!podeFalar()) return false;
    const txt = heb.replace(/[֑-ֽ֯׀׃־\/\\׃]/g, '');  // tira acentos de cantilação e pontuação
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.voice = voz; u.lang = voz.lang; u.rate = .75; speechSynthesis.speak(u); return true;
  }

  window.Hebraico = { morph, strong, falar, podeFalar };
})();
