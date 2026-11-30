(function(){
'use strict';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const view = $('#view');
let cleanup = () => {};

/* ---------------- LIVRO ATUAL ----------------
   K = contexto do livro aberto: catálogo (nome, versículos por capítulo), Almeida e, se for um livro PRONTO,
   o pacote completo (texto 2026, notas, comentários, original, léxico). */
let K = null;
function usarLivro(id){
  const cat = Livros.info(id);
  const P = window.PRONTOS[id];
  K = { id, cat, P, pronto: !!P,
    B: P ? window.BOOKS[id] : null,
    SRC: P ? window.SOURCES[id] : null,
    LEX: P && window.LEXICO ? window.LEXICO[id] : null,
    alm: window.ALMEIDA[id] };
  return K;
}
const BIBLIA = window.BIBLIA;
const PRINCIPAL = 'jonas';                 // livro completo usado quando nenhum outro está aberto (jogo, vídeo, missões)
const livroAtivo = () => (S.last && S.last.id && Livros.pronto(S.last.id)) ? S.last.id : PRINCIPAL;
const nCaps = id => Livros.info(id).v.length;
// livro completo que tem jogo/vídeo (o ativo, se tiver; senão o primeiro que tiver)
const comRecurso = rec => { const at = livroAtivo(); return window.PRONTOS[at][rec] ? at : (Object.keys(window.PRONTOS).find(id => window.PRONTOS[id][rec]) || PRINCIPAL); };

/* ---------------- STATE ---------------- */
const today = () => new Date().toISOString().slice(0,10);
const DEF_STATE = { v:2, xp:0, streak:0, lastDay:null, read:{}, games:{}, video:false, memo:{}, marks:{}, origOpens:0, badges:{}, reflexao:'', daily:{}, last:null, lex:{} };
const S0 = JSON.parse(localStorage.getItem('verbo.state')||'{}');
let S = Object.assign({}, DEF_STATE, S0);
// migração: antes tudo era só de Jonas (chaves sem o livro)
if (!S0.v || S0.v < 2) {
  const pre = (o, f) => Object.fromEntries(Object.entries(o||{}).map(([k,v]) => [f(k), v]));
  if (S.hl) { S.marks = S.marks || {}; Object.keys(S.hl).forEach(r => { (S.marks['2026:'+r] = S.marks['2026:'+r] || []).push([0, 9999, 'a']); }); delete S.hl; }
  S.read = pre(S.read, k => `jonas.${k}`);
  S.games = pre(S.games, k => `jonas.${k}`);
  S.memo = pre(S.memo, k => `jonas:${k}`);
  S.marks = pre(S.marks, k => k.includes('|') ? k : `jonas|${k}`);
  if (S.last && S.last.h) { S.last.id = 'jonas'; }
  S.v = 2;
}
const save = () => localStorage.setItem('verbo.state', JSON.stringify(S));
save();
const dly = () => (S.daily[today()] = S.daily[today()] || {});
function touchDay(){
  const t = today(); if (S.lastDay === t) return;
  const y = new Date(Date.now()-864e5).toISOString().slice(0,10);
  S.streak = (S.lastDay === y) ? S.streak + 1 : 1; S.lastDay = t; save(); updateTop();
}
const level = xp => Math.floor(xp/250)+1;
const lvlProg = xp => (xp % 250) / 250;
function addXP(n, src){
  if (!n) return;
  const before = level(S.xp); S.xp += n; touchDay(); save(); updateTop();
  const r = src && src.getBoundingClientRect ? src.getBoundingClientRect() : {left:innerWidth/2,top:innerHeight/2,width:0};
  const f = document.createElement('div'); f.className='xpfly'; f.textContent = '+'+n;
  f.style.left = (r.left + r.width/2 - 24)+'px'; f.style.top = (r.top - 10)+'px';
  document.body.appendChild(f); setTimeout(()=>f.remove(), 1200);
  if (level(S.xp) > before) { toast(`Nível ${level(S.xp)} desbloqueado`, 'UP'); confetti(); }
  checkBadges();
}
function toast(msg, chip){
  const t = document.createElement('div'); t.className='toast';
  t.innerHTML = (chip?`<b>${esc(chip)}</b>`:'') + esc(msg);
  $('#toasts').appendChild(t); setTimeout(()=>t.remove(), 3100);
}
function updateTop(){ $('#xpN').textContent = S.xp.toLocaleString('pt-BR'); $('#streakN').textContent = S.streak; }

const lidosDe = id => Object.keys(S.read).filter(k => k.startsWith(id + '.')).length;
const BADGES = [
  { id:'primeiro', ic:'¶', t:'Primeiro passo', d:'Leia um capítulo', ok:()=>Object.keys(S.read).length>=1 },
  { id:'jonas', ic:'J', t:'Jonas completo', d:'Leia os 4 capítulos de Jonas', ok:()=>[1,2,3,4].every(c=>S.read['jonas.'+c]) },
  { id:'tempestade', ic:ICON('bolt'), t:'Sobreviveu à tempestade', d:'Jogue Jonas 1', ok:()=>S.games['jonas.1'] },
  { id:'fundo', ic:ICON('fish'), t:'Do fundo do mar', d:'Jogue Jonas 2', ok:()=>S.games['jonas.2'] },
  { id:'ninive', ic:ICON('city'), t:'Nínive de pé', d:'Jogue Jonas 3', ok:()=>S.games['jonas.3'] },
  { id:'pergunta', ic:ICON('question'), t:'Respondeu a Deus', d:'Escreva sua resposta em Jonas 4', ok:()=>S.reflexao.trim().length>10 },
  { id:'cinema', ic:ICON('film'), t:'Sessão de cinema', d:'Assista a um resumo inteiro', ok:()=>S.video },
  { id:'memoria', ic:ICON('star'), t:'Memória afiada', d:'Decore os 3 versículos de Jonas', ok:()=>['2.9','4.2','2.7'].every(r=>S.memo['jonas:'+r]) },
  { id:'exegeta', ic:'א', t:'Exegeta', d:'Abra o original 5 vezes', ok:()=>S.origOpens>=5 },
  { id:'garimpeiro', ic:'ש', t:'Garimpeiro', d:'Explore 20 palavras do original', ok:()=>Object.keys(S.lex||{}).length>=20 },
  { id:'grifo', ic:ICON('pen'), t:'Marca-texto', d:'Grife 5 trechos', ok:()=>Object.values(S.marks).reduce((a,m)=>a+m.length,0)>=5 },
  { id:'explorador', ic:ICON('bible'), t:'Explorador', d:'Leia capítulos de 3 livros diferentes', ok:()=>new Set(Object.keys(S.read).map(k=>k.split('.')[0])).size>=3 },
  { id:'sequencia', ic:ICON('flame'), t:'Constância', d:'3 dias seguidos', ok:()=>S.streak>=3 },
  { id:'nivel3', ic:'III', t:'Nível 3', d:'Chegue a 500 XP', ok:()=>S.xp>=500 }
];
function checkBadges(){ BADGES.forEach(b => { if (!S.badges[b.id] && b.ok()) { S.badges[b.id] = today(); save(); setTimeout(()=>{ toast(b.t, 'CONQUISTA'); confetti(); }, 500); } }); }

/* ---------------- SETTINGS ---------------- */
const PRESETS = {
  concreto:{ nome:'Concreto', bg:'#EDEBE6', surface:'#F7F6F2', ink:'#111111', muted:'#6B6862', line:'#D6D3CC', accent:'#C8FF2E', accentInk:'#111111' },
  noite:{ nome:'Noite', bg:'#0E0E0E', surface:'#171717', ink:'#E9E1D3', muted:'#8A8478', line:'#2B2B2B', accent:'#FF6A2B', accentInk:'#0E0E0E' },
  zine:{ nome:'Zine', bg:'#F4EFE4', surface:'#FBF8F1', ink:'#1B2B6B', muted:'#5D6690', line:'#D9D1BD', accent:'#FF4F7B', accentInk:'#FFFFFF' },
  areia:{ nome:'Areia', bg:'#F3EBDD', surface:'#FBF6EE', ink:'#2A2420', muted:'#7A6E63', line:'#E0D4C2', accent:'#E07A3F', accentInk:'#FFFFFF' },
  oceano:{ nome:'Oceano', bg:'#0F1A1F', surface:'#14232A', ink:'#DDEBEA', muted:'#7F9A9C', line:'#22363D', accent:'#5EF2D6', accentInk:'#0F1A1F' },
  contraste:{ nome:'Alto contraste', bg:'#000000', surface:'#0D0D0D', ink:'#FFFFFF', muted:'#BBBBBB', line:'#444444', accent:'#FFE600', accentInk:'#000000' }
};
const FONTS_DISPLAY = { "Anton":"'Anton',sans-serif", "Archivo Black":"'Archivo Black',sans-serif", "Space Grotesk":"'Space Grotesk',sans-serif", "Instrument Serif":"'Instrument Serif',serif", "Inter":"'Inter',sans-serif" };
const FONTS_READ = { "Inter":"'Inter',sans-serif", "Literata (serifada)":"'Literata',serif", "Atkinson (legibilidade)":"'Atkinson Hyperlegible',sans-serif", "Space Grotesk":"'Space Grotesk',sans-serif", "Instrument Serif":"'Instrument Serif',serif", "Space Mono":"'Space Mono',monospace", "Sistema":"system-ui,sans-serif" };
const FONTS_UI = { "Inter":"'Inter',sans-serif", "Space Grotesk":"'Space Grotesk',sans-serif", "Atkinson Hyperlegible":"'Atkinson Hyperlegible',sans-serif", "Sistema":"system-ui,sans-serif" };
const HL = { a:'Destaque', p:'Rosa', b:'Azul', o:'Laranja' };
const DEF_SET = Object.assign({ preset:'concreto', fDisplay:'Anton', fRead:'Inter', fUI:'Inter', fs:18, lh:1.7, ls:0, measure:680, radius:14, vnSize:.62, vnStyle:'super', layout:'flow', verseGap:.2, chapStyle:'big', chapSize:120, grain:false, anim:true, dots:true, hlSize:42, hlOp:.85, hlA:'#C8FF2E', hlP:'#FF8FC2', hlB:'#7CCBFF', hlO:'#FFB547', abrirEm:'2026', pkStyle:'lista', pkTest:'abas', pkOrder:'biblica', pkGroups:true, pkTop:false, pkInfo:'caps', pkNum:'normal', pkVerso:'perguntar', gVoz:true, gVel:'normal' }, PRESETS.concreto);
let T = Object.assign({}, DEF_SET, JSON.parse(localStorage.getItem('verbo.settings')||'{}'));
const saveT = () => localStorage.setItem('verbo.settings', JSON.stringify(T));
function isDark(){ const c=T.bg.replace('#',''); const n=parseInt(c,16); return ((n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114) < 128; }
function applySettings(){
  const r = document.documentElement.style;
  [['--bg',T.bg],['--surface',T.surface],['--ink',T.ink],['--muted',T.muted],['--line',T.line],['--accent',T.accent],['--accent-ink',T.accentInk],
   ['--font-display',FONTS_DISPLAY[T.fDisplay]||FONTS_DISPLAY.Anton],['--font-read',FONTS_READ[T.fRead]||FONTS_READ.Inter],['--font-body',FONTS_UI[T.fUI]||FONTS_UI.Inter],
   ['--fs',T.fs+'px'],['--lh',T.lh],['--ls',T.ls+'px'],['--measure',T.measure+'px'],['--radius',T.radius+'px'],['--vnum-size',T.vnSize+'em'],['--verse-gap',T.verseGap+'em'],['--chap-size',T.chapSize+'px'],
   ['--grain',T.grain?(isDark()?.09:.06):0],['--hl-size',T.hlSize+'%'],['--hl-op',T.hlOp],['--hl-a',T.hlA],['--hl-p',T.hlP],['--hl-b',T.hlB],['--hl-o',T.hlO]].forEach(([k,v])=>r.setProperty(k,v));
  const b = document.body.classList;
  ['vn-super','vn-inline','vn-badge','vn-hide','lay-flow','lay-lines','lay-cards'].forEach(c=>b.remove(c));
  b.add('vn-'+T.vnStyle); b.add('lay-'+T.layout); b.toggle('no-anim', !T.anim); b.toggle('no-dots', !T.dots);
  $('meta[name=theme-color]').setAttribute('content', T.bg);
  $$('.chapnum').forEach(el => { el.className = 'chapnum ' + chapCls(); });
}
const chapCls = () => T.chapStyle==='big'?'':T.chapStyle==='inline'?'inline':'hide';

let setTab = 'aparencia';
const SET_TABS = [['aparencia','Aparência'],['leitura','Leitura'],['estante','Estante'],['sons','Sons e toque']];
function openSettings(){
  const seg = (key, opts) => `<div class="seg" data-seg="${key}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(T[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
  const rng = (key, label, min, max, step, unit='') => `<div class="field"><label>${label}</label><input type="range" data-k="${key}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${T[key]}"><output data-o="${key}">${T[key]}${unit}</output></div>`;
  const sel = (key, label, obj) => `<div class="field"><label>${label}</label><select data-k="${key}">${Object.keys(obj).map(k=>`<option ${T[key]===k?'selected':''}>${k}</option>`).join('')}</select><span></span></div>`;
  const col = (key, label) => `<div class="field"><label>${label}</label><input type="color" data-k="${key}" value="${T[key]}"><span></span></div>`;
  const tog = (key, label) => `<div class="field"><label>${label}</label>${seg(key,[[true,'Ligado'],[false,'Desligado']])}<span></span></div>`;
  const opt = (key, label, opts, hint) => `<div class="field wide"><label>${label}${hint?`<small>${hint}</small>`:''}</label>${seg(key, opts)}</div>`;
  // cartões grandes pra escolher o estilo da estante (cada um com um mini-desenho)
  const estilos = [
    ['lista', 'Lista', 'Nomes por extenso, agrupados. Clara e direta.', '<i></i><i></i><i></i><i></i>'],
    ['estante', 'Estante', 'Lombadas coloridas por tipo de livro. Os 66 de uma vez.', '<b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b>'],
    ['sumario', 'Sumário', 'Como o índice de uma Bíblia impressa, em colunas.', '<u></u><u></u><u></u><u></u><u></u><u></u>']
  ];
  const preview = {
    aparencia: `<div class="row" style="justify-content:space-between;align-items:center;gap:8px"><span class="display" style="font-size:30px">Jonas</span><span class="row" style="gap:6px"><span class="btn sm acc">Ler</span><span class="btn sm">Resumo</span><span class="btn sm ghost">Jogar</span></span></div><div class="row" style="gap:6px;margin-top:10px"><span class="tag acc">Completo</span><span class="tag">Profetas menores</span><span class="tag">4 capítulos</span></div>`, leitura: textPreview(),
    estante: `<div class="picker in-set" id="setPk"></div>`,
    sons: ''
  }[setTab];
  openSheet(`
    <div class="set-head"><h3>Personalizar</h3><button class="iconbtn" id="closeSet" aria-label="Fechar">${ICON('x')}</button></div>
    <div class="set-tabs" role="tablist">${SET_TABS.map(([k,l])=>`<button data-st="${k}" class="${setTab===k?'on':''}">${l}</button>`).join('')}</div>
    ${preview ? `<div class="set-preview ${setTab==='estante'?'pk':''}">${preview}</div>` : ''}
    <div class="set-scroll">
    ${setTab==='aparencia' ? `
      <div class="set-sec">Tema</div>
      <div class="presets">${Object.entries(PRESETS).map(([k,p])=>`<button class="preset ${T.preset===k?'on':''}" data-preset="${k}" style="background:${p.bg};color:${p.ink}"><div class="sw"><i style="background:${p.bg}"></i><i style="background:${p.ink}"></i><i style="background:${p.accent}"></i></div><span>${p.nome}</span></button>`).join('')}</div>
      <div class="set-sec">Cores</div>
      ${col('bg','Fundo')}${col('surface','Cartões')}${col('ink','Texto')}${col('muted','Texto suave')}${col('accent','Destaque')}${col('accentInk','Texto no destaque')}
      <div class="set-sec">Fontes da interface</div>
      ${sel('fDisplay','Títulos',FONTS_DISPLAY)}${sel('fUI','Botões e menus',FONTS_UI)}
      <div class="set-sec">Acabamento</div>
      ${rng('radius','Cantos',0,30,1,'px')}${tog('grain','Textura de grão')}${tog('anim','Animações')}
    ` : ''}
    ${setTab==='leitura' ? `
      <div class="set-sec">Texto bíblico</div>
      ${sel('fRead','Fonte',FONTS_READ)}
      ${rng('fs','Tamanho',14,32,1,'px')}${rng('lh','Entrelinha',1.2,2.4,.05)}${rng('ls','Espaço letras',-1,3,.1,'px')}${rng('measure','Largura',420,960,10,'px')}
      <div class="set-sec">Versículos</div>
      <div class="field"><label>Número</label>${seg('vnStyle',[['super','Sobrescrito'],['inline','Na linha'],['badge','Etiqueta'],['hide','Oculto']])}<span></span></div>
      ${rng('vnSize','Tamanho nº',.4,1.4,.02,'em')}
      <div class="field"><label>Separação</label>${seg('layout',[['flow','Corrido'],['lines','Um por linha'],['cards','Cartões']])}<span></span></div>
      ${rng('verseGap','Espaço entre',0,1.6,.05,'em')}
      ${tog('dots','Sinal de comentário')}
      <div class="set-sec">Capítulo</div>
      <div class="field"><label>Número</label>${seg('chapStyle',[['big','Grande'],['inline','Capitular'],['hide','Oculto']])}<span></span></div>
      ${rng('chapSize','Tamanho',40,260,2,'px')}
      <div class="set-sec">Grifo</div>
      ${rng('hlSize','Altura',8,100,1,'%')}${rng('hlOp','Intensidade',.2,1,.05)}
      ${col('hlA','Cor 1')}${col('hlP','Cor 2')}${col('hlB','Cor 3')}${col('hlO','Cor 4')}
      <div class="set-sec">Ao abrir um livro</div>
      ${opt('abrirEm','Começar pela versão', [['2026','2026'],['almeida','Almeida'],['lembrar','A última que usei']], 'Nos livros que têm o texto 2026.')}
    ` : ''}
    ${setTab==='estante' ? `
      <div class="set-sec">Estilo</div>
      <div class="pkstyles">${estilos.map(([k,n,d,art])=>`<button class="pkstyle ${T.pkStyle===k?'on':''}" data-pkstyle="${k}"><span class="art a-${k}">${art}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div>
      <div class="set-sec">Organização</div>
      ${opt('pkTest','Antigo e Novo Testamento', [['abas','Em abas'],['seguido','Em sequência']], 'Em sequência: o Novo vem logo depois do Antigo, é só rolar.')}
      ${opt('pkOrder','Ordem dos livros', [['biblica','Da Bíblia'],['alfa','Alfabética'],['tamanho','Do menor pro maior']])}
      ${opt('pkGroups','Mostrar grupos', [[true,'Sim (Pentateuco, Profetas…)'],[false,'Não']])}
      ${opt('pkTop','Livros completos do VERBO', [[false,'No lugar de sempre'],[true,'Primeiro, em destaque']])}
      ${opt('pkInfo','Mostrar ao lado do nome', [['caps','Nº de capítulos'],['prog','Quanto já li'],['nada','Nada']])}
      <div class="set-sec">Capítulos e versículos</div>
      ${opt('pkNum','Tamanho dos números', [['compacto','Compacto'],['normal','Normal'],['grande','Grande']])}
      ${opt('pkVerso','Depois de escolher o capítulo', [['perguntar','Mostrar versículos'],['direto','Abrir o capítulo direto']])}
    ` : ''}
    ${setTab==='sons' ? `
      <div class="set-sec">Som</div>
      <div class="field wide"><label>Som do app</label><div class="seg" data-snd="on"><button data-v="1" class="${Sound.on?'on':''}">Ligado</button><button data-v="0" class="${!Sound.on?'on':''}">Desligado</button></div></div>
      <div class="field"><label>Volume</label><input type="range" data-snd="vol" min="0" max="1" step="0.05" value="${Sound.vol}"><output>${Math.round(Sound.vol*100)}%</output></div>
      ${opt('gVoz','Vozes dos personagens no jogo', [[true,'Vozes gravadas'],[false,'Só os bipes']])}
      ${opt('gVel','Velocidade do texto no jogo', [['lento','Devagar'],['normal','Normal'],['rapido','Rápido'],['instante','De uma vez']], 'Quando a fala tem voz, o texto acompanha a voz.')}
      <div class="set-sec">Toque</div>
      <div class="field wide"><label>Vibração<small>Android vibra; iPhone faz um "tique" leve.</small></label><div class="seg" data-hap="1"><button data-v="1" class="${window.Haptic&&Haptic.on?'on':''}">Ligada</button><button data-v="0" class="${!(window.Haptic&&Haptic.on)?'on':''}">Desligada</button></div></div>
    ` : ''}
    <div class="row" style="margin:22px 0 6px"><button class="btn ghost sm" id="resetSet">Restaurar o padrão desta aba</button></div>
    </div>
  `, 'side');
  const body = $('#sheetBody');
  // a prévia mostra a parte que está sendo mexida: lista de livros, grade de capítulos ou de versículos
  const pkPrev = ov => { const h = $('#setPk'); if (h) { seletor(h, Object.assign({ passo:'livro', t:'AT', preview:true }, ov || {})); h.scrollTop = 0; } if (location.hash.startsWith('#/biblia') || /^#\/livro\/[^/]+$/.test(location.hash)) route(); };
  pkPrev();
  body.addEventListener('input', e => {
    if (e.target.dataset.snd === 'vol') { Sound.init(); Sound.setVol(+e.target.value); e.target.nextElementSibling.textContent = Math.round(e.target.value*100)+'%'; return; }
    const k = e.target.dataset.k; if (!k) return;
    let v = e.target.value; if (e.target.type==='range') v = parseFloat(v);
    T[k] = v; if (['bg','surface','ink','muted','line','accent','accentInk'].includes(k)) { T.preset='custom'; $$('.preset',body).forEach(p=>p.classList.remove('on')); }
    const o = body.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v + (e.target.dataset.u||'');
    saveT(); applySettings(); flashPreview();
  });
  body.addEventListener('click', e => {
    const st = e.target.closest('[data-st]');
    if (st) { setTab = st.dataset.st; openSettings(); return; }
    const p = e.target.closest('[data-preset]');
    if (p) { Object.assign(T, PRESETS[p.dataset.preset], {preset:p.dataset.preset}); if (p.dataset.preset!=='concreto') T.hlA = PRESETS[p.dataset.preset].accent; saveT(); applySettings(); const sc=$('.set-scroll').scrollTop; openSettings(); $('.set-scroll').scrollTop=sc; return; }
    const ps = e.target.closest('[data-pkstyle]');
    if (ps) { T.pkStyle = ps.dataset.pkstyle; saveT(); $$('.pkstyle',body).forEach(x=>x.classList.toggle('on', x===ps)); pkPrev(); return; }
    const sb = e.target.closest('.seg button');
    if (sb) {
      const sg = sb.parentElement;
      if (sg.dataset.snd) { Sound.init(); Sound.setOn(sb.dataset.v === '1'); }
      else if (sg.dataset.hap) { Haptic.set(sb.dataset.v === '1'); if (sb.dataset.v === '1') Haptic.tap(); }
      else { const key = sg.dataset.seg; let v = sb.dataset.v; if (v==='true') v=true; else if (v==='false') v=false; T[key]=v; saveT(); applySettings(); flashPreview(); if (key === 'pkNum') pkPrev({ passo:'cap', id:'genesis' }); else if (key === 'pkVerso') pkPrev(v === 'direto' ? { passo:'cap', id:'genesis', nota:'Tocou no capítulo, ele abre direto. Sem a etapa dos versículos.' } : { passo:'vers', id:'genesis', c:1, nota:'Depois do capítulo, você escolhe o versículo (ou lê o capítulo inteiro).' }); else if (key.startsWith('pk')) pkPrev(); }
      $$('button',sg).forEach(x=>x.classList.toggle('on', x===sb));
    }
    if (e.target.id==='resetSet') {
      const KEYS = { aparencia:['preset','bg','surface','ink','muted','line','accent','accentInk','fDisplay','fUI','radius','grain','anim'],
        leitura:['fRead','fs','lh','ls','measure','vnStyle','vnSize','layout','verseGap','dots','chapStyle','chapSize','hlSize','hlOp','hlA','hlP','hlB','hlO','abrirEm'],
        estante:['pkStyle','pkTest','pkOrder','pkGroups','pkTop','pkInfo','pkNum','pkVerso'], sons:['gVoz','gVel'] }[setTab];
      KEYS.forEach(k => T[k] = DEF_SET[k]); if (setTab==='sons') { Sound.setOn(true); Sound.setVol(.7); Haptic.set(true); }
      saveT(); applySettings(); openSettings();
    }
    if (e.target.closest('#closeSet')) closeSheet();
  });
}
function textPreview(){
  return `<div class="row" style="justify-content:space-between"><span class="display" style="font-size:30px">Jonas 2</span><span class="btn sm acc">Botão</span></div>
      <div class="reader" style="max-width:none"><div class="chapnum ${chapCls()}" style="--chap-size:${Math.min(T.chapSize,90)}px">2</div>
      <div class="text"><span class="v"><sup class="n">8</sup><span class="vt">Quem se apega a ídolos vazios abandona o amor leal que poderia ter.</span><button class="cm" tabindex="-1">${CM_ICON}</button> </span><span class="v"><sup class="n">9</sup><span class="vt">Mas eu, com gratidão na voz, vou oferecer sacrifício a ti. <mark class="hl hl-a">A salvação vem do Senhor!</mark></span> </span></div></div>`;
}
function flashPreview(){ const p=$('.set-preview'); if(!p) return; p.classList.remove('flash'); void p.offsetWidth; p.classList.add('flash'); }

/* ---------------- SHEET ---------------- */
function openSheet(html, mode){
  $('#sheetBody').replaceWith(Object.assign(document.createElement('div'),{id:'sheetBody',innerHTML:html}));
  const sh = $('#sheet'); sh.classList.toggle('side', mode==='side'); sh.classList.add('on');
  document.body.classList.toggle('drawer-open', mode==='side');
  $('#sheetBack').classList.toggle('on', mode!=='side'); sh.scrollTop=0;
}
function closeSheet(){ $('#sheet').classList.remove('on'); $('#sheetBack').classList.remove('on'); document.body.classList.remove('drawer-open'); }
$('#sheetBack').onclick = closeSheet;
document.addEventListener('keydown', e => { if (e.key==='Escape') { closeSheet(); hideTool(); } });
$('#openSettings').onclick = () => $('#sheet').classList.contains('on') && $('#sheet').classList.contains('side') ? closeSheet() : openSettings();

/* ---------------- HELPERS ---------------- */
const CM_ICON = `<svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><path d="M3 3h10a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 13 11H7l-3 2.5V11H3a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 3 3z" fill="currentColor"/></svg>`;
const initials = n => n.split(/[ .]+/).filter(w=>w.length>1).slice(0,2).map(w=>w[0]).join('');
const refFmt = (r, id) => `${(id ? Livros.info(id) : K.cat).nome} ${r.replace('.',':')}`;
const almeidaV = (r, id) => { const [c,v] = r.split('.').map(Number); const A = window.ALMEIDA[id || K.id]; return (A && A[c-1] && A[c-1][v-1]) || ''; };
function verse2026(r, id){ const B = window.BOOKS[id || K.id]; if (!B) return ''; const [c,v] = r.split('.').map(Number); return (B.texto[c]||[])[v-1] || ''; }
const textoV = (tab, r, id) => tab === 'almeida' ? almeidaV(r, id) : verse2026(r, id);
const hasCom = r => K.pronto ? (K.B.comentarios[r]||[]).length + (K.B.notas[r]?1:0) : 0;
const mkKey = (tab, r, id) => `${id || K.id}|${tab}:${r}`;
function hebWords(ref){ const ws = (K.SRC && K.SRC.hebraico[ref])||[]; return ws.map(([h,t,g],i)=>`<span class="w" role="button" tabindex="0" data-hw="${ref}|${i}" aria-label="Explicar a palavra ${esc(t)}"><span class="wi">${i+1}</span><span class="h">${esc(h)}</span><span class="tr">${esc(t)}</span><span class="g">${esc(g)}</span></span>`).join(''); }
const go = h => { if (location.hash === h) route(); else location.hash = h; };

/* ---------------- ORIGINAL CONECTADO: ficha da palavra ---------------- */
function openWord(ref, i){
  const w = (K.SRC && K.SRC.hebraico[ref]||[])[i]; if (!w) return;
  const [heb, tr, glosa] = w;
  const info = K.LEX && (K.LEX.palavras[ref]||[])[i];
  const s = info && Hebraico.strong(info[0]);
  const L = s && K.LEX.lemas[s];
  const partes = info ? Hebraico.morph(info[1], info[0]) : [];
  const nova = L && !(S.lex = S.lex || {})[s];
  const aqui = L ? L.aqui.filter(r => r !== ref) : [];
  openSheet(`
    <div class="wsheet">
      <div class="wtop">
        <div class="wheb" lang="he" dir="rtl">${esc(heb.replace(/[\/\\]/g,''))}</div>
        <div class="wtr">${esc(tr)} ${Hebraico.podeFalar() ? `<button class="btn ghost sm" id="wSay">${ICON('sound')} Ouvir</button>` : ''}</div>
        <div class="wgl">"${esc(glosa)}" <span class="muted">· ${refFmt(ref)}, palavra ${i+1}</span></div>
      </div>
      ${L ? `<div class="set-sec">Palavra-base</div>
      <div class="wlema"><span class="h" lang="he" dir="rtl">${esc(L.h)}</span><span class="t">${esc(L.t)}</span><b>${esc(L.g)}</b></div>
      <p class="wdef">${esc(L.d)}</p>` : ''}
      ${partes.length ? `<div class="set-sec">Gramática</div>
      <ol class="wgram">${partes.map(p=>`<li><b>${esc(p.t)}</b>${p.d?`<span>${esc(p.d)}</span>`:''}</li>`).join('')}</ol>
      ${partes.length>1?`<p class="muted wnote">Em hebraico, preposições, "e", artigo e pronomes vêm grudados na palavra. A lista segue a ordem em que aparecem.</p>`:''}` : ''}
      ${L ? `<div class="set-sec">Na Bíblia</div>
      <p class="wocc"><b>${L.n.toLocaleString('pt-BR')}</b> ${L.n===1?'vez':'vezes'} no Antigo Testamento${L.lv>1?`, em <b>${L.lv}</b> livros`:''}.${L.n===1?' Só aparece aqui.':''}</p>
      ${L.ex.length ? `<p class="wex"><span class="muted">Por exemplo:</span> ${L.ex.map(esc).join(' · ')}</p>` : ''}
      ${aqui.length ? `<p class="wex"><span class="muted">Em ${esc(K.cat.nome)} também:</span> ${aqui.map(r=>`<a href="javascript:void 0" data-open="${r}">${r.replace('.',':')}</a>`).join(' · ')}</p>` : ''}
      <p class="disclaimer">Número de Strong ${esc(s)}. Análise e contagem: STEPBible.org (CC BY). Explicação em português feita pro VERBO.</p>` : ''}
    </div>`);
  const say = $('#wSay'); if (say) say.onclick = () => Hebraico.falar(heb);
  $$('#sheetBody [data-open]').forEach(el=>el.onclick=()=>openVerse(el.dataset.open));
  if (nova) { S.lex[s] = today(); save(); addXP(3, $('.wheb')); }
}
document.addEventListener('click', e => { const w = e.target.closest('[data-hw]'); if (!w) return; const [r, i] = w.dataset.hw.split('|'); openWord(r, +i); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const w = e.target.closest && e.target.closest('[data-hw]'); if (w) { const [r, i] = w.dataset.hw.split('|'); openWord(r, +i); } });

/* marks (grifos) */
function markedHTML(text, key){
  const ms = S.marks[key]; if (!ms || !ms.length) return esc(text);
  const col = new Array(text.length).fill(null);
  ms.forEach(([s,e,c]) => { for (let i=Math.max(0,s); i<Math.min(e,text.length); i++) col[i]=c; });
  let out='', i=0;
  while (i < text.length) { const c = col[i]; let j=i; while (j<text.length && col[j]===c) j++; const seg = esc(text.slice(i,j)); out += c ? `<mark class="hl hl-${c}" data-s="${i}">${seg}</mark>` : seg; i=j; }
  return out;
}
function offsetIn(el, node, off){ const r = document.createRange(); r.setStart(el, 0); r.setEnd(node, off); return r.toString().length; }

const tool = Object.assign(document.createElement('div'), {className:'seltool', id:'seltool'}); document.body.appendChild(tool);
function hideTool(){ tool.classList.remove('on'); }
function showTool(rect, html){
  tool.innerHTML = html; tool.classList.add('on');
  const w = tool.offsetWidth;
  tool.style.left = Math.max(8, Math.min(innerWidth - w - 8, rect.left + rect.width/2 - w/2)) + 'px';
  tool.style.top = Math.max(70, rect.top - 54) + 'px';
}
addEventListener('scroll', hideTool, {passive:true});

function openVerse(ref, tab='2026'){
  const P = K.pronto;
  if (!P) tab = 'almeida';
  const coms = P ? (K.B.comentarios[ref] || []) : [];
  const nota = P ? K.B.notas[ref] : null;
  const temOrig = P && K.SRC && K.SRC.hebraico[ref];
  openSheet(`
    <div class="eyebrow">versículo</div>
    <h3>${refFmt(ref)}</h3>
    <div class="cmp">
      ${nota?`<div class="note"><b>O que isso queria dizer</b>${esc(nota)}</div>`:''}
      ${P?`<div><b>2026</b>${markedHTML(verse2026(ref),mkKey('2026',ref))}</div>`:''}
      <div style="font-family:'Literata',serif"><b>Almeida (1911)</b>${markedHTML(almeidaV(ref),mkKey('almeida',ref))}</div>
    </div>
    <div class="row">${temOrig?`<button class="btn sm" id="vOrig">Ver no ${K.P.original.toLowerCase()}</button>`:''}<button class="btn ghost sm" id="vHl">Grifar versículo inteiro</button><button class="btn ghost sm" id="vCopy">Copiar</button></div>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">Dica: no texto, selecione só um pedaço do versículo pra grifar apenas o trecho.</p>
    <div id="vOrigBox"></div>
    ${P ? (coms.length?`<div class="set-sec">Comentários</div>`+coms.map(c=>comHTML(c)).join(''):'<p class="muted" style="margin-top:18px">Ainda sem comentários neste versículo.</p>') : `<p class="muted" style="margin-top:18px">${esc(K.cat.nome)} ainda não tem o texto 2026, notas e comentários do VERBO. Por enquanto, a Almeida.</p>`}
    ${coms.length?`<p class="disclaimer">Spurgeon é domínio público e aparece adaptado. Os demais aparecem como resumo das ideias, sem citação literal, com a obra de origem pra você ir na fonte.</p>`:''}
  `);
  const vo = $('#vOrig'); if (vo) vo.onclick = (e) => { $('#vOrigBox').innerHTML = `<div class="heb-verse" style="margin-top:16px"><div class="rtl-hint"><span>←</span> leia da direita pra esquerda</div><div class="words">${hebWords(ref)}</div></div>`; S.origOpens++; save(); addXP(5, e.target); e.target.remove(); };
  $('#vHl').onclick = (e) => { const k=mkKey(tab,ref); const t = textoV(tab, ref); (S.marks[k]=S.marks[k]||[]).push([0,t.length,'a']); save(); addXP(2,e.target); refreshReader(); openVerse(ref, tab); };
  $('#vCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(`${textoV(tab, ref)} (${refFmt(ref)}${tab==='almeida'?', Almeida 1911':''})`); toast('Versículo copiado'); };
}
function comHTML(c, showRef){
  const a = K.B.autores[c.a];
  return `<div class="com">${showRef?`<a class="com-ref" href="javascript:void 0" data-open="${showRef}">${refFmt(showRef)} ↗</a><p class="com-verse">${esc(verse2026(showRef))}</p>`:`<div class="who"><div class="av">${initials(a.nome)}</div><div><b>${a.nome}</b><small>${a.linha}</small></div></div>`}<p>${esc(c.t)}</p><div class="src"><span>${esc(c.f)}</span><span>${a.tipo}</span></div></div>`;
}
function openAuthor(key){
  const a = K.B.autores[key];
  const list = Object.entries(K.B.comentarios).flatMap(([r,cs]) => cs.filter(c=>c.a===key).map(c=>({r,c}))).sort((x,y)=>{ const [a1,b1]=x.r.split('.').map(Number),[a2,b2]=y.r.split('.').map(Number); return a1-a2||b1-b2; });
  openSheet(`
    <div class="who" style="display:flex;gap:14px;align-items:center;margin-bottom:6px"><div class="av big">${initials(a.nome)}</div><div><h3 style="margin:0">${a.nome}</h3><span class="muted">${a.linha} · ${a.tipo}</span></div></div>
    <p class="muted" style="margin:10px 0 18px">${list.length} comentário${list.length>1?'s':''} em ${esc(K.cat.nome)}</p>
    ${list.map(({r,c})=>comHTML(c, r)).join('')}
  `);
  $$('#sheetBody [data-open]').forEach(el=>el.onclick=()=>openVerse(el.dataset.open));
}

/* ---------------- ENCONTRAR: busca + seletor livro → capítulo → versículo ---------------- */
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// "jonas 2:9", "jn 2 9", "1 sm 3", "salmos 23", "joao" → { livros:[...], c, v }
function buscar(q){
  const m = /^\s*([1-3]?\s*[^\d:.,]+?)\s*(\d+)?(?:\s*[:.,\s]\s*(\d+))?\s*$/.exec(q || '');
  if (!m) return { livros: [], c: null, v: null };
  const k = norm(m[1]); if (!k) return { livros: [], c: null, v: null };
  const cru = m[1].toLowerCase().replace(/\s+/g,'');   // com acento: "jo" = João, "jó" = Jó
  const score = b => { const n = norm(b.nome), a = norm(b.abv);
    if (b.abv.toLowerCase() === cru || b.nome.toLowerCase().replace(/\s+/g,'') === cru) return -1;
    if (a === k || n === k) return 0; if (n.startsWith(k)) return 1; if (a.startsWith(k)) return 2; if (n.includes(k)) return 3; return 9; };
  const livros = BIBLIA.map(b => [score(b), b]).filter(([s]) => s < 9).sort((x, y) => x[0] - y[0] || (Livros.pronto(y[1].id) - Livros.pronto(x[1].id)) || x[1].n - y[1].n).map(([, b]) => b);
  return { livros, c: m[2] ? +m[2] : null, v: m[3] ? +m[3] : null };
}
const refHash = (id, c, v) => `#/ler/${id}/${c}${v ? '/' + v : ''}`;
const tagPronto = id => Livros.pronto(id) ? `<span class="tag acc">Completo</span>` : '';

// desenha o seletor dentro de "host" (página Bíblia ou painel). st = { passo, id, c, t, q }
function seletor(host, st, onGo){
  st = Object.assign({ passo:'livro', t: 'AT', q:'' }, st);
  const render = () => {
    if (st.passo === 'livro') {
      const res = st.q ? buscar(st.q) : null;
      let lista;
      if (res) {
        const top = res.livros[0];
        const atalho = top && res.c && res.c <= top.v.length ? `<a class="pk-jump" href="${refHash(top.id, res.c, res.v && res.v <= top.v[res.c-1] ? res.v : null)}">${ICON('arrow')} Ir para <b>${esc(top.nome)} ${res.c}${res.v && res.v <= top.v[res.c-1] ? ':' + res.v : ''}</b></a>` : '';
        lista = atalho + (res.livros.length ? bloco('', res.livros) : `<p class="muted pk-empty">Nenhum livro com esse nome. Tente "Salmos 23" ou "Jo 3:16".</p>`);
      } else {
        lista = '';
        if (T.pkTop) lista += bloco('Completos no VERBO', BIBLIA.filter(b => Livros.pronto(b.id)), 'destaque');
        if (T.pkTest === 'seguido') lista += ['AT','NT'].map(t => `<div class="pk-test"><span>${t==='AT'?'Antigo Testamento':'Novo Testamento'}</span><small>${t==='AT'?'39 livros':'27 livros'}</small></div>` + secoes(BIBLIA.filter(b => b.t === t))).join('');
        else lista += secoes(BIBLIA.filter(b => b.t === st.t));
      }
      // o campo de busca é criado uma vez só (recriar fecharia o teclado do celular); só a lista é redesenhada
      if (!$('#pkQ', host)) {
        host.innerHTML = `
          <label class="pk-search">${ICON('search')}<input id="pkQ" type="search" inputmode="search" autocomplete="off" placeholder="Ex.: Salmos 23 ou Jo 3:16" value="${esc(st.q)}"></label>
          <div class="seg pk-seg"><button data-t="AT">Antigo Testamento</button><button data-t="NT">Novo Testamento</button></div>
          <div class="pk-body"></div>`;
        const inp = $('#pkQ', host);
        inp.oninput = () => { st.q = inp.value; render(); };
        inp.onkeydown = e => { if (e.key === 'Enter') { const j = $('.pk-jump', host) || $('.pk-row', host); if (j) j.click(); } };
        $$('.pk-seg button', host).forEach(b => b.onclick = () => { st.t = b.dataset.t; render(); });
      }
      $('.pk-seg', host).style.display = st.q || T.pkTest === 'seguido' ? 'none' : '';
      $$('.pk-seg button', host).forEach(b => b.classList.toggle('on', b.dataset.t === st.t));
      $('.pk-body', host).innerHTML = lista;
      $$('.pk-row', host).forEach(a => a.onclick = e => { e.preventDefault(); st.passo = 'cap'; st.id = a.dataset.id; render(); host.scrollTop = 0; });
      $$('.pk-jump', host).forEach(a => a.onclick = () => onGo && onGo());
    } else if (st.passo === 'cap') {
      const b = Livros.info(st.id), lid = c => S.read[`${b.id}.${c}`];
      host.innerHTML = `
        ${st.nota ? `<div class="pk-nota">${esc(st.nota)}</div>` : ''}<div class="pk-head"><button class="pk-back" data-back="livro">${ICON('left')} Livros</button><b>${esc(b.nome)}</b>${tagPronto(b.id)}</div>
        ${Livros.pronto(b.id) ? `<a class="pk-about" href="#/livro/${b.id}">Sobre o livro: resumo, vídeo, jogo e mais ${ICON('right')}</a>` : ''}
        <div class="pk-g">Escolha o capítulo</div>
        <div class="numgrid n-${T.pkNum}">${b.v.map((_, i) => `<button data-c="${i+1}" class="${lid(i+1)?'lido':''}">${i+1}</button>`).join('')}</div>`;
      $$('[data-back]', host).forEach(x => x.onclick = () => { st.passo = 'livro'; render(); });
      $$('.numgrid button', host).forEach(x => x.onclick = () => { st.c = +x.dataset.c; if (b.v[st.c-1] <= 1 || (T.pkVerso === 'direto' && !st.preview)) { go(refHash(b.id, st.c)); onGo && onGo(); return; } st.passo = 'vers'; render(); host.scrollTop = 0; });
    } else {
      const b = Livros.info(st.id);
      host.innerHTML = `
        ${st.nota ? `<div class="pk-nota">${esc(st.nota)}</div>` : ''}<div class="pk-head"><button class="pk-back" data-back="cap">${ICON('left')} Capítulos</button><b>${esc(b.nome)} ${st.c}</b></div>
        <a class="btn acc pk-all" href="${refHash(b.id, st.c)}">Ler o capítulo ${st.c} inteiro</a>
        <div class="pk-g">Ou vá direto pro versículo</div>
        <div class="numgrid n-${T.pkNum}">${Array.from({ length: b.v[st.c-1] }, (_, i) => `<a href="${refHash(b.id, st.c, i+1)}">${i+1}</a>`).join('')}</div>`;
      $$('[data-back]', host).forEach(x => x.onclick = () => { st.passo = 'cap'; render(); });
      $$('a', host).forEach(a => a.addEventListener('click', () => onGo && onGo()));
    }
  };
  // ---- os 3 estilos de estante (Personalizar → Estante) ----
  const GRUPOS = [...new Set(BIBLIA.map(b => b.g))];
  const alfa = n => norm(n.replace(/^(\d)\s+(.*)$/, '$2 $1'));   // "1 Samuel" fica junto de "Samuel"
  const ordenar = arr => T.pkOrder === 'alfa' ? [...arr].sort((a, b) => alfa(a.nome).localeCompare(alfa(b.nome)) || a.n - b.n)
    : T.pkOrder === 'tamanho' ? [...arr].sort((a, b) => a.v.length - b.v.length || a.n - b.n) : arr;
  const pct = b => Math.round(lidosDe(b.id) / b.v.length * 100);
  const infoDe = b => T.pkInfo === 'caps' ? `${b.v.length} cap.` : T.pkInfo === 'prog' ? `${pct(b)}% lido` : '';
  const item = b => {
    const pr = Livros.pronto(b.id), inf = infoDe(b), at = `href="#/livro/${b.id}" data-id="${b.id}" title="${esc(b.nome)} · ${b.v.length} capítulos"`;
    if (T.pkStyle === 'estante') {
      const h = Math.round(Math.max(74 + Math.sqrt(b.v.length) * 9, 58 + b.nome.length * 7));   // lombada mais alta = livro mais longo (e o nome sempre cabe)
      return `<a class="pk-row spine ${pr?'pronto':''}" ${at} style="--h:${h}px;--gi:${GRUPOS.indexOf(b.g)}"><span class="sp-abv">${esc(b.abv)}</span><span class="sp-nm">${esc(b.nome)}</span>${T.pkInfo!=='nada' && inf ? `<span class="sp-n">${T.pkInfo==='caps'?b.v.length:pct(b)+'%'}</span>` : ''}</a>`;
    }
    if (T.pkStyle === 'sumario') return `<a class="pk-row toc ${pr?'pronto':''}" ${at}><span class="tc-nm">${esc(b.nome)}${pr?' <i>completo</i>':''}</span><span class="tc-dots"></span><span class="tc-n">${T.pkInfo==='caps'?b.v.length:T.pkInfo==='prog'?pct(b)+'%':''}</span></a>`;
    return `<a class="pk-row ${pr?'pronto':''}" ${at}><span class="pk-abv">${esc(b.abv)}</span><span class="pk-nm">${esc(b.nome)}</span><span class="pk-meta">${pr?'<i>completo</i>':''}${pr && inf ? ' · ' : ''}${inf}</span></a>`;
  };
  const bloco = (titulo, arr, extra) => `${titulo ? `<div class="pk-g">${esc(titulo)}</div>` : ''}<div class="pk-${T.pkStyle} pk-n-${T.pkNum} ${extra||''}">${ordenar(arr).map(item).join('')}</div>`;
  const secoes = arr => (T.pkGroups && T.pkOrder === 'biblica') ? [...new Set(arr.map(b => b.g))].map(g => bloco(g, arr.filter(b => b.g === g))).join('') : bloco('', arr);
  render();
  return st;
}
function openPicker(st){
  openSheet(`<div class="eyebrow">Ir para</div><div id="pkHost" class="picker in-sheet"></div>`);
  seletor($('#pkHost'), st, closeSheet);
  if (!st || st.passo === 'livro' || !st.passo) setTimeout(() => { const q = $('#pkQ'); if (q && matchMedia('(pointer:fine)').matches) q.focus(); }, 80);
}

function confetti(){
  if (!T.anim) return;
  const c = document.createElement('canvas'); c.className='confetti'; c.width=innerWidth; c.height=innerHeight; document.body.appendChild(c);
  const x = c.getContext('2d'); const cols=[T.accent,T.ink,'#ff8fc2','#7ccbff'];
  const P = Array.from({length:120},()=>({x:innerWidth/2,y:innerHeight/3,vx:(Math.random()-.5)*16,vy:Math.random()*-14-4,s:4+Math.random()*7,r:Math.random()*6,c:cols[Math.random()*4|0]}));
  let f=0; (function loop(){ x.clearRect(0,0,c.width,c.height); P.forEach(p=>{p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore();}); if(++f<110) requestAnimationFrame(loop); else c.remove(); })();
}

/* ---------------- HOME ---------------- */
function vHome(){
  const d = dly();
  const at = livroAtivo(), caps = nCaps(at);
  const prox = Array.from({length:caps},(_,i)=>i+1).find(c=>!S.read[`${at}.${c}`]) || 1;
  const last = S.last && S.last.h ? S.last : null;
  const progLast = last && last.id ? Math.round(lidosDe(last.id) / nCaps(last.id) * 100) : 0;
  const missions = [
    { k:'read', t:'Ler um capítulo', h: last && last.id ? refHash(last.id, last.ch || 1) : `#/ler/${at}/${prox}`, xp:50 },
    { k:'game', t:'Jogar uma cena', h:`#/jogar/${comRecurso('jogo')}/${Array.from({length:caps},(_,i)=>i+1).find(c=>!S.games[`${at}.${c}`])||1}`, xp:60 },
    { k:'video', t:'Assistir ao resumo animado', h:`#/video/${comRecurso('video')}`, xp:80 },
    { k:'memo', t:'Decorar um versículo', h:`#/decorar/${at}`, xp:40 }
  ];
  const feitas = missions.filter(m=>d[m.k]).length;
  const prontos = Object.keys(window.PRONTOS);
  view.innerHTML = `<div class="page home2">
    <section class="h2top">
      <div>
        <div class="eyebrow">Bíblia em português de 2026</div>
        <h1 class="display">Entender a <em>Bíblia</em>.</h1>
      </div>
      <a class="h2lvl" href="#/perfil" aria-label="Seu nível e conquistas">
        <span><small>Nível</small><b>${level(S.xp)}</b></span>
        <span class="bar"><i style="width:${lvlProg(S.xp)*100}%"></i></span>
        <span><small>Sequência</small><b>${S.streak}d</b></span>
      </a>
    </section>

    <button class="h2search" id="hSearch">${ICON('search')}<span>Buscar livro, capítulo ou versículo</span></button>

    ${last ? `<a class="resume" href="${last.h}">
      <div class="thumb mf" id="mfish"></div>
      <div class="rinfo"><span class="eyebrow">Continuar de onde parou</span><b>${esc(last.label)}</b><span class="muted">${esc(last.sub||'')}${last.id?` · ${progLast}% de ${esc(Livros.info(last.id).nome)} lido`:''}</span><div class="bar sm"><i style="width:${progLast}%"></i></div></div>
      <span class="rgo">${ICON('arrow')}</span>
    </a>` : `<a class="resume" href="#/livro/${PRINCIPAL}">
      <div class="thumb mf" id="mfish"></div>
      <div class="rinfo"><span class="eyebrow">Por onde começar</span><b>Jonas</b><span class="muted">4 capítulos · o livro piloto, com tudo: texto 2026, jogo, vídeo e original</span></div>
      <span class="rgo">${ICON('arrow')}</span>
    </a>`}

    <details class="h2miss">
      <summary><span>Missões de hoje</span><span class="muted">${feitas}/${missions.length}</span>${ICON('down')}</summary>
      <div class="missions">${missions.map(m=>`<a class="mission ${d[m.k]?'done':''}" href="${m.h}"><span class="ck">${d[m.k]?ICON('check'):''}</span><span class="mt">${m.t}</span><span class="xp">+${m.xp} XP</span></a>`).join('')}</div>
    </details>

    <h2 class="sec">Livros completos</h2>
    ${prontos.map(id => { const P = window.PRONTOS[id]; const pr = Math.round(lidosDe(id)/nCaps(id)*100); return `
    <div class="bookcard">
      <a class="bc-main" href="#/livro/${id}">
        <span class="eyebrow">${esc(Livros.info(id).g)} · ${nCaps(id)} capítulos</span>
        <b class="display">${esc(Livros.info(id).nome)}</b>
        <p>${esc(P.tagline||'')}</p>
        <span class="bar sm"><i style="width:${pr}%"></i></span>
      </a>
      <div class="bc-acts">
        <a class="btn acc sm" href="#/ler/${id}/${Array.from({length:nCaps(id)},(_,i)=>i+1).find(c=>!S.read[`${id}.${c}`])||1}">${ICON('book')} Ler</a>
        ${P.video?`<a class="btn sm" href="#/video/${id}">${ICON('play')} Resumo</a>`:''}
        ${P.jogo?`<a class="btn ghost sm" href="#/jogar/${id}/1">${ICON('pad')} Jogar</a>`:''}
      </div>
    </div>`; }).join('')}

    <h2 class="sec">Toda a Bíblia</h2>
    <p class="muted" style="margin:-6px 0 12px">Os 66 livros já abrem na Almeida 1911. Os próximos a ganhar o pacote completo: Amós e Rute.</p>
    <div class="h2bible">
      <a href="#/biblia/AT"><b>Antigo Testamento</b><span>39 livros · Gênesis a Malaquias</span>${ICON('right')}</a>
      <a href="#/biblia/NT"><b>Novo Testamento</b><span>27 livros · Mateus a Apocalipse</span>${ICON('right')}</a>
    </div>
  </div>`;
  $('#hSearch').onclick = () => openPicker({ passo:'livro' });
  cleanup = Motion.miniFish($('#mfish'));
  requestAnimationFrame(()=>$$('.bar>i').forEach(i=>{const w=i.style.width;i.style.width='0';requestAnimationFrame(()=>i.style.width=w);}));
}

/* ---------------- BÍBLIA (encontrar) ---------------- */
function vBiblia(t){
  view.innerHTML = `<div class="page biblia"><div class="eyebrow">Bíblia</div><h1 class="display" style="font-size:52px;margin:0 0 14px">Encontrar</h1><div id="pkPage" class="picker"></div></div>`;
  seletor($('#pkPage'), { passo:'livro', t: t === 'NT' ? 'NT' : 'AT' });
}

/* ---------------- LIVRO ---------------- */
function vBook(){
  const id = K.id;
  if (!K.pronto) {
    view.innerHTML = `<div class="page">
      <div class="eyebrow">${esc(K.cat.g)} · livro ${K.cat.n} de 66</div>
      <h1 class="display" style="font-size:64px;margin:4px 0 8px">${esc(K.cat.nome)}</h1>
      <p class="muted" style="margin:0 0 18px">${K.cat.v.length} capítulos. Por enquanto na Almeida 1911. O texto 2026, notas, comentários, jogo e vídeo chegam quando o livro entrar na fila do VERBO.</p>
      <div id="pkBook" class="picker"></div>
    </div>`;
    seletor($('#pkBook'), { passo:'cap', id });
    $('#pkBook .pk-head').style.display = 'none';
    return;
  }
  const B = K.B, I = B.intro, P = K.P;
  const count = k => Object.values(B.comentarios).flat().filter(c=>c.a===k).length;
  view.innerHTML = `<div class="page book2">
    <section class="bhero">
      <div class="bg">${SCENE(P.cena || 'tempestade', true)}</div>
      <div class="row"><span class="tag acc">${B.numero} / 66</span><span class="tag">${esc(K.cat.g)}</span><span class="tag">${B.capitulos} capítulos</span></div>
      <h1 class="display">${B.nome}</h1>
      <p class="tl">${esc(B.tagline)}</p>
      <div class="row" style="margin-top:14px">
        <a class="btn acc" href="#/ler/${id}/1">${ICON('book')} Ler</a>
        ${P.video?`<a class="btn" href="#/video/${id}">${ICON('play')} Resumo animado</a>`:''}
        ${P.jogo?`<a class="btn ghost" href="#/jogar/${id}/1">${ICON('pad')} Jogar</a>`:''}
      </div>
    </section>

    <h2 class="sec">Em resumo</h2>
    <p class="purpose">${esc(I.proposito)}</p>

    <h2 class="sec">Capítulos</h2>
    <div class="chaplist">${I.estrutura.map(c=>`<a class="cl-row" href="#/ler/${id}/${c.cap}">
      <span class="cl-n">${c.cap}</span>
      <span class="cl-t"><b>${esc(c.titulo)}</b><small>${esc(c.resumo)}</small></span>
      <span class="cl-st">${S.read[`${id}.${c.cap}`]?`<i class="ok">${ICON('check')} lido</i>`:''}${S.games[`${id}.${c.cap}`]?`<i class="ok">${ICON('check')} jogado</i>`:''}</span>
    </a>`).join('')}</div>

    <div class="accs">
      <details class="acc"><summary>Contexto: quando, quem e onde ${ICON('down')}</summary>
        <div class="facts">
          <div class="card fact"><div class="eyebrow">Data</div><p>${esc(I.data)}</p></div>
          <div class="card fact"><div class="eyebrow">Autor</div><p>${esc(I.autor)}</p></div>
          <div class="card fact"><div class="eyebrow">Onde</div><p>${esc(I.local)}</p></div>
          <div class="card fact" style="grid-column:1/-1"><div class="eyebrow">Contexto</div><p>${esc(I.contexto)}</p></div>
        </div>
      </details>
      <details class="acc"><summary>Personagens ${ICON('down')}</summary>
        <div class="chars">${I.personagens.map(p=>`<div class="char"><div class="av">${p.nome.replace(/^(O |Os )/,'')[0]}</div><h4>${p.nome}</h4><p>${esc(p.desc)}</p></div>`).join('')}</div>
      </details>
      <details class="acc"><summary>Jesus em ${esc(B.nome)} ${ICON('down')}</summary><p class="purpose">${esc(I.jesus)}</p></details>
      <details class="acc"><summary>Versículos pra decorar ${ICON('down')}</summary>
        <div class="memo">${I.decorar.map(v=>`<blockquote>“${esc(v.texto)}”<cite>${refFmt(v.ref)} ${S.memo[`${id}:${v.ref}`]?'· decorado':''}</cite></blockquote>`).join('')}</div>
        <div class="row" style="margin-top:14px"><a class="btn acc sm" href="#/decorar/${id}">Treinar memorização</a></div>
      </details>
      <details class="acc"><summary>Comentaristas ${ICON('down')}</summary>
        <p class="muted" style="margin:0 0 14px">Toque num comentarista pra ver tudo o que ele comentou em ${esc(B.nome)}.</p>
        <div class="chars">${Object.entries(B.autores).map(([k,a])=>`<button class="char clickable" data-author="${k}"><div class="av">${initials(a.nome)}</div><h4>${a.nome}</h4><p>${a.linha}</p><span class="tag" style="margin-top:10px">${count(k)} comentário${count(k)>1?'s':''} ${ICON('right')}</span></button>`).join('')}</div>
      </details>
    </div>
    <p class="disclaimer">Fontes: Almeida, reimpressão de 1911 (domínio público). ${P.original}: Westminster Leningrad Codex via STEPBible.org (CC BY), com glosas em português conferidas direto com o original. Texto 2026: paráfrase fiel feita pra este app.</p>
  </div>`;
  $$('[data-author]').forEach(b=>b.onclick=()=>openAuthor(b.dataset.author));
}

/* ---------------- LEITOR ---------------- */
let readerTab = '2026', lastRoute = '', readerAt = null;
function refreshReader(){ if (location.hash.startsWith('#/ler') && readerAt) { const y = scrollY; vReader(readerAt.c); scrollTo(0,y); } }
function vReader(ch, verso){
  const id = K.id, N = nCaps(id);
  ch = Math.min(N, Math.max(1, ch|0)); readerAt = { id, c: ch };
  if (!K.pronto) readerTab = 'almeida';
  const nv = K.cat.v[ch-1];
  const R = i => `${ch}.${i+1}`;
  let body = '';
  if (readerTab === 'original') {
    body = `<div class="rtl-banner"><div class="rtl-arrow"><span>começa aqui</span><b>←←←</b></div><p>O ${K.P.original.toLowerCase()} se lê da <b>direita pra esquerda</b>: a primeira palavra fica na ponta direita. Os números em cada bloco mostram a ordem. Embaixo da palavra vem a pronúncia (letra maiúscula = sílaba forte) e o significado literal. <b>Toque numa palavra</b> pra ver a explicação completa.</p></div>` +
      Array.from({length:nv},(_,i)=>{ const r=R(i); return `<div class="heb-verse" data-r="${r}"><div class="ref"><span>${refFmt(r)}</span><a href="javascript:void 0" data-open="${r}">comparar ↗</a></div><div class="heb-line">${(K.SRC.hebraico[r]||[]).map(w=>esc(w[0])).join(' ')}</div><div class="words">${hebWords(r)}</div></div>`; }).join('');
  } else {
    const alm = readerTab==='almeida';
    body = `<div class="chapnum ${chapCls()}">${ch}</div><div class="text ${alm?'almeida':''}" id="rtext">` +
      Array.from({length:nv},(_,i)=>{ const r=R(i); const t = textoV(readerTab, r); const n = hasCom(r);
        return `<span class="v" data-r="${r}"><sup class="n">${i+1}</sup><span class="vt">${markedHTML(t, mkKey(readerTab, r))}</span>${n?`<button class="cm" data-cm="${r}" title="${n} nota${n>1?'s':''} ou comentário${n>1?'s':''}" aria-label="Ver comentários">${CM_ICON}</button>`:''} </span>`; }).join('') + `</div>`;
  }
  const comCount = K.pronto ? Array.from({length:nv},(_,i)=>hasCom(R(i))).filter(Boolean).length : 0;
  const tabs = K.pronto ? [['2026','2026'],['almeida','Almeida'],['original',K.P.original]] : [['almeida','Almeida 1911']];
  const lido = S.read[`${id}.${ch}`];
  view.innerHTML = `<div class="page reader">
    <div class="rhead">
      <div class="rtop">
        <button class="rnav" id="rPrev" ${ch<=1?'disabled':''} aria-label="Capítulo anterior">${ICON('left')}</button>
        <button class="rtitle" id="rPick" aria-label="Escolher livro, capítulo ou versículo"><span class="t">${esc(K.cat.nome)} ${ch}</span>${ICON('down')}</button>
        <button class="rnav" id="rNext" ${ch>=N?'disabled':''} aria-label="Próximo capítulo">${ICON('right')}</button>
      </div>
      <a class="rbook" href="#/livro/${id}">${ICON('book')}<span>${K.pronto?'Resumo e contexto de ':'Sobre '}<b>${esc(K.cat.nome)}</b></span>${ICON('right')}</a>
      <div class="tabs ${tabs.length===1?'one':''}" role="tablist">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${readerTab===k?'on':''}">${l}</button>`).join('')}</div>
    </div>
    ${readerTab!=='original' && K.pronto?`<div class="rlegend"><span class="cm static">${CM_ICON}</span> ${comCount} versículos com nota ou comentário · selecione um trecho pra grifar</div>`:''}
    ${readerTab==='almeida'?`<div class="helpbox">Almeida, reimpressão de 1911. A ortografia antiga foi mantida (“fallou”, “tres”), como no original.${K.pronto?'':` O texto 2026 de ${esc(K.cat.nome)} ainda vai ser feito.`}</div>`:''}
    ${body}
    <div class="finish">
      ${lido?`<span class="tag acc">${ICON('check')} Capítulo lido</span>`:`<button class="btn acc" id="doneCh">Concluí o capítulo · +50 XP</button>`}
      <div class="row" style="justify-content:center">
        ${K.pronto && K.P.jogo?`<a class="btn ghost sm" href="#/jogar/${id}/${ch}">Jogar o capítulo ${ch}</a>`:''}
        ${ch<N?`<a class="btn sm" href="${refHash(id, ch+1)}">Capítulo ${ch+1} ${ICON('right')}</a>`:(K.pronto?`<a class="btn sm" href="#/decorar/${id}">Decorar versículos ${ICON('right')}</a>`:`<a class="btn sm" href="#/biblia">Escolher outro livro</a>`)}
      </div>
    </div>
  </div>`;
  S.last = { h: refHash(id, ch), id, ch, label:`${K.cat.nome} ${ch}`, sub: K.pronto ? 'Lendo' : 'Lendo na Almeida' }; save();
  $('#rPick').onclick = () => openPicker({ passo:'vers', id, c: ch });
  $('#rPrev').onclick = () => ch > 1 && go(refHash(id, ch-1));
  $('#rNext').onclick = () => ch < N && go(refHash(id, ch+1));
  $$('.tabs button').forEach(b=>b.onclick=()=>{ readerTab=b.dataset.tab; if (K.pronto) { T.ultAba = readerTab; saveT(); } if(readerTab==='original'){S.origOpens++;save();checkBadges();} vReader(ch); });
  $$('[data-open]').forEach(a=>a.onclick=()=>openVerse(a.dataset.open, readerTab));
  const d = $('#doneCh'); if (d) d.onclick = () => { S.read[`${id}.${ch}`]=today(); dly().read=1; save(); addXP(50, d); confetti(); vReader(ch); };
  if (verso) requestAnimationFrame(() => { const el = $(`[data-r="${ch}.${verso}"]`); if (!el) return; el.scrollIntoView({ block:'center' }); el.classList.add('flash'); setTimeout(()=>el.classList.remove('flash'), 2400); });
  const rt = $('#rtext'); if (!rt) return;
  rt.addEventListener('click', e => {
    const cm = e.target.closest('.cm'); if (cm) { e.stopPropagation(); openVerse(cm.dataset.cm, readerTab); return; }
    if (String(getSelection()).length) return;
    const mk = e.target.closest('mark.hl');
    const v = e.target.closest('.v'); if (!v) return;
    if (mk) {
      const r = v.dataset.r, key = mkKey(readerTab, r), pos = +mk.dataset.s;
      showTool(mk.getBoundingClientRect(), `<button data-act="rm">Remover grifo</button><button data-act="open">Abrir versículo</button>`);
      tool.onclick = ev => { const a = ev.target.dataset.act; if (a==='rm') { S.marks[key] = (S.marks[key]||[]).filter(([s,e2])=>!(pos>=s && pos<e2)); if(!S.marks[key].length) delete S.marks[key]; save(); hideTool(); refreshReader(); } if (a==='open') { hideTool(); openVerse(r, readerTab); } };
      return;
    }
    $$('.v.sel').forEach(x=>x.classList.remove('sel')); v.classList.add('sel'); openVerse(v.dataset.r, readerTab);
  });
  const onSel = () => setTimeout(() => {
    const sel = getSelection(); if (!sel.rangeCount || sel.isCollapsed) return;
    const range = sel.getRangeAt(0); if (!rt.contains(range.commonAncestorContainer)) return;
    const parts = $$('.vt', rt).filter(vt => range.intersectsNode(vt)).map(vt => {
      const len = vt.textContent.length;
      const s = vt.contains(range.startContainer) ? offsetIn(vt, range.startContainer, range.startOffset) : 0;
      const e = vt.contains(range.endContainer) ? offsetIn(vt, range.endContainer, range.endOffset) : len;
      return { r: vt.parentElement.dataset.r, s, e };
    }).filter(p => p.e > p.s);
    if (!parts.length) return;
    showTool(range.getBoundingClientRect(), Object.keys(HL).map(c=>`<button class="sw" data-c="${c}" style="background:var(--hl-${c})" aria-label="Grifar ${HL[c]}"></button>`).join('') + `<button data-act="x" aria-label="Cancelar">${ICON('x')}</button>`);
    tool.onclick = ev => {
      const c = ev.target.closest('[data-c]') && ev.target.closest('[data-c]').dataset.c;
      if (c) { parts.forEach(p => (S.marks[mkKey(readerTab, p.r)] = S.marks[mkKey(readerTab, p.r)] || []).push([p.s, p.e, c])); save(); addXP(2, ev.target); getSelection().removeAllRanges(); hideTool(); refreshReader(); }
      else if (ev.target.closest('[data-act="x"]')) { getSelection().removeAllRanges(); hideTool(); }
    };
  }, 10);
  rt.addEventListener('mouseup', onSel); rt.addEventListener('touchend', onSel);
}

/* ---------------- JOGO (história por passos + minijogos) ---------------- */
function soundCtl(){
  return `<div class="snd"><button id="sndBtn" aria-label="Som">${ICON(Sound.on?'sound':'mute')}</button><input type="range" id="sndVol" min="0" max="1" step="0.05" value="${Sound.vol}" aria-label="Volume"></div>`;
}
function bindSound(){
  const b = $('#sndBtn'), v = $('#sndVol'); if (!b) return;
  b.onclick = e => { e.stopPropagation(); Sound.init(); Sound.setOn(!Sound.on); b.innerHTML = ICON(Sound.on?'sound':'mute'); };
  v.oninput = e => { Sound.init(); Sound.setVol(+e.target.value); if (!Sound.on) { Sound.setOn(true); b.innerHTML = ICON('sound'); } };
  [b, v].forEach(x => x.addEventListener('pointerdown', e => e.stopPropagation()));
}
function vGame(ch){
  const id = K.id, J = window.JOGOS[id], N = Object.keys(J.caps).length;
  ch = Math.min(N, Math.max(1, ch|0));
  const cap = J.caps[ch];
  S.last = { h:`#/jogar/${id}/${ch}`, id, ch, label:`Jogo · ${K.cat.nome} ${ch}: ${cap.titulo}`, sub:'Jogando' }; save();
  view.innerHTML = `<div class="page game">
    <div id="ghost"></div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><p class="muted" style="font-size:13px;margin:0;max-width:540px">${esc(J.intro)} No PC, Enter ou seta pra direita também avançam.</p><div class="chapnav">${Object.keys(J.caps).map(c=>`<a href="#/jogar/${id}/${c}" class="${+c===ch?'on':''}">${c}</a>`).join('')}</div></div>
  </div>`;
  const game = Game.mount($('#ghost'), cap, {
    ch, anim: T.anim, vel: T.gVel, soundCtl: soundCtl(), toast, vozes: T.gVoz ? (window.VOZES_JOGO && window.VOZES_JOGO[id]) : null,
    onXP: (x, el) => addXP(x, el),
    openVerse: r => openVerse(r),
    getReflexao: () => S.reflexao, setReflexao: r => { S.reflexao = r; save(); },
    onEnd: (gained, btn, L) => {
      const first = !S.games[`${id}.${ch}`]; S.games[`${id}.${ch}`] = today(); dly().game = 1; save();
      if (first) addXP(60, btn); else checkBadges();
      confetti();
      L.innerHTML = `<div class="g2card pop end" style="text-align:center"><span class="eyebrow2">Capítulo ${ch} concluído</span><div class="display" style="font-size:60px;color:#111">+${gained + (first?60:0)} XP</div><p style="line-height:1.5;margin:0 0 6px">Agora lê o texto real do capítulo ${ch} e repara em tudo que você viveu no jogo.</p><div class="row" style="justify-content:center"><a class="btn" href="${refHash(id, ch)}">Ler ${esc(K.cat.nome)} ${ch}</a>${ch<N?`<a class="btn acc" href="#/jogar/${id}/${ch+1}">Capítulo ${ch+1} ${ICON('right')}</a>`:`<a class="btn acc" href="#/perfil">Conquistas</a>`}</div></div>`;
    }
  });
  bindSound();
  cleanup = () => game.destroy();
}

/* ---------------- VÍDEO (resumo contínuo) ---------------- */
function vVideo(){
  const id = K.id, V = window.VIDEOS[id];
  const N = VideoPlayer.narracao(V, window.NARRACAO && window.NARRACAO[id]);
  S.last = { h:`#/video/${id}`, id, label:`Resumo animado de ${K.cat.nome}`, sub:'Vídeo' }; save();
  view.innerHTML = `<div class="page">
    <div class="eyebrow">Resumo em vídeo</div><div class="display" style="font-size:56px;margin-bottom:14px">${esc(K.cat.nome)}</div>
    <div id="vhost"></div>
    <h2 class="sec">Capítulos</h2>
    <div class="missions vchaps" id="vchaps"></div>
    <p class="disclaimer">${esc(V.creditos)} ${N ? `Narração: ${esc(N.voz)}.` : 'Narração com a voz em português do seu aparelho.'}</p>
  </div>`;
  let player;
  player = VideoPlayer.mount($('#vhost'), V, {
    narracao: N,
    onChapters: (chs, fmt) => { $('#vchaps').innerHTML = chs.map((c,k)=>`<a class="mission" href="javascript:void 0" data-t="${c.t}" data-c="${esc(c.label)}"><span class="ck">${k+1}</span><span class="mt">${esc(c.label)}</span><span class="xp">${fmt(c.t)}</span></a>`).join(''); $$('#vchaps a').forEach(a=>a.onclick=()=>{ player.seek(+a.dataset.t); $('#vhost').scrollIntoView({behavior:'smooth', block:'center'}); }); },
    onBeat: (i, cap) => $$('#vchaps a').forEach(a=>a.classList.toggle('on', a.dataset.c===cap)),
    onEnd: () => { dly().video=1; if (!S.video) { S.video = true; save(); addXP(80, $('#vhost')); confetti(); } else save(); }
  });
  cleanup = () => player.destroy();
}

/* ---------------- MEMORIZAR ---------------- */
function vMemo(pick){
  const id = K.id, vs = K.B.intro.decorar; const v = vs[pick|0] || vs[0];
  const words = v.texto.split(' ');
  const longW = words.map((w,i)=>({w:w.replace(/[.,!?;:”]/g,''),i})).filter(o=>o.w.length>3);
  const target = (words.length <= 8 ? longW : longW.filter((_,k)=>k%2===0)).map(o=>o.i);
  let pos = 0;
  view.innerHTML = `<div class="page reader">
    <div class="eyebrow">Memorização · ${esc(K.cat.nome)}</div><div class="display" style="font-size:56px">Decorar</div>
    <div class="gpicker">${vs.map((x,i)=>`<a href="#/decorar/${id}/${i}" class="${x===v?'on':''}"><b>${x.ref.replace('.',':')}</b>${S.memo[`${id}:${x.ref}`]?'decorado':'treinar'}</a>`).join('')}</div>
    <div class="card"><div class="cloze" id="cz">${words.map((w,i)=>target.includes(i)?`<span class="gap" data-i="${i}">${esc(w)}</span>`:esc(w)).join(' ')}</div><div class="eyebrow" style="margin-top:12px">${refFmt(v.ref)}</div></div>
    <div class="set-sec">Toque nas palavras na ordem</div>
    <div class="wordbank" id="wb">${target.map(i=>words[i]).map((w,k)=>({w,k})).sort(()=>Math.random()-.5).map(o=>`<button data-w="${esc(o.w)}">${esc(o.w.replace(/[.,!?;:“”]/g,''))}</button>`).join('')}</div>
    <div id="mdone"></div>
  </div>`;
  $$('#wb button').forEach(b=>b.onclick=()=>{
    const need = words[target[pos]];
    if (b.dataset.w === need) { b.classList.add('used'); $(`.gap[data-i="${target[pos]}"]`).classList.add('ok'); pos++;
      if (pos === target.length) { const mk = `${id}:${v.ref}`, first=!S.memo[mk]; S.memo[mk]=today(); dly().memo=1; save(); if(first) addXP(40,b); else checkBadges(); confetti(); $('#mdone').innerHTML = `<div class="finish"><span class="tag acc">${ICON('check')} Versículo completo</span><div class="row"><button class="btn ghost sm" id="again">Treinar de novo</button>${(pick|0)<vs.length-1?`<a class="btn sm" href="#/decorar/${id}/${(pick|0)+1}">Próximo ${ICON('right')}</a>`:`<a class="btn sm" href="#/perfil">Conquistas</a>`}</div></div>`; $('#again').onclick=()=>vMemo(pick); }
    } else { b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),400); }
  });
}

/* ---------------- PERFIL ---------------- */
async function vPerfil(){
  const ids = [...new Set(Object.keys(S.marks).map(k => k.split('|')[0]))].filter(id => Livros.info(id));
  await Promise.all(ids.map(id => Livros.carregar(id).catch(()=>{})));
  const marks = Object.entries(S.marks).flatMap(([k,ms])=>{ const [id, rest] = k.split('|'); const [tab,r] = rest.split(':'); const t = textoV(tab, r, id); return ms.map(([s,e,c])=>({id,r,tab,c,txt:t.slice(s,e)})); }).filter(m => m.txt.trim());
  const totalCaps = Object.keys(S.read).length, livrosLidos = new Set(Object.keys(S.read).map(k=>k.split('.')[0])).size;
  view.innerHTML = `<div class="page">
    <div class="eyebrow">Perfil</div><div class="display" style="font-size:72px;margin-bottom:18px">Seu caminho</div>
    <div class="stats">
      <div class="stat"><span class="eyebrow">Nível</span><b>${level(S.xp)}</b></div>
      <div class="stat"><span class="eyebrow">XP</span><b>${S.xp}</b></div>
      <div class="stat"><span class="eyebrow">Sequência</span><b>${S.streak}</b></div>
      <div class="stat"><span class="eyebrow">Capítulos lidos</span><b>${totalCaps}</b></div>
      <div class="stat"><span class="eyebrow">Livros</span><b>${livrosLidos}</b></div>
      <div class="stat"><span class="eyebrow">Grifos</span><b>${marks.length}</b></div>
    </div>
    <h2 class="sec">Conquistas</h2>
    <div class="badges">${BADGES.map(b=>`<div class="badge ${S.badges[b.id]?'on':''}"><div class="ic">${b.ic}</div><h5>${b.t}</h5><p>${b.d}</p></div>`).join('')}</div>
    ${S.reflexao?`<h2 class="sec">Sua resposta a Jonas 4:11</h2><blockquote class="purpose">${esc(S.reflexao)}</blockquote>`:''}
    ${marks.length?`<h2 class="sec">Seus grifos</h2><div class="missions">${marks.map(m=>`<a class="mission" href="${refHash(m.id, +m.r.split('.')[0], +m.r.split('.')[1])}"><span class="ck" style="background:var(--hl-${m.c})"></span><span class="mt">“${esc(m.txt.trim())}”</span><span class="xp">${esc(Livros.info(m.id).abv)} ${m.r.replace('.',':')}${m.tab==='almeida'?' · Almeida':''}</span></a>`).join('')}</div>`:''}
    <div class="row" style="margin-top:40px"><button class="btn ghost sm" id="resetAll">Zerar progresso</button></div>
  </div>`;
  $('#resetAll').onclick = () => { if (confirm('Zerar todo o progresso (XP, conquistas, grifos)? Não dá pra desfazer.')) { S = JSON.parse(JSON.stringify(DEF_STATE)); save(); updateTop(); vPerfil(); } };
}

/* ---------------- ROTAS ----------------
   #/                     início
   #/biblia[/AT|NT]       encontrar livro → capítulo → versículo
   #/livro/<id>           sobre o livro
   #/ler/<id>/<c>[/<v>]   leitor (vai até o versículo)
   #/jogar/<id>/<c>  #/video/<id>  #/decorar/<id>[/<n>]  #/perfil */
let rota = 0;
async function route(){
  try { cleanup(); } catch(e){ console.error(e); } cleanup = () => {}; hideTool();
  if (!$('#sheet').classList.contains('side')) closeSheet();
  const [path, qs] = location.hash.replace(/^#\/?/,'').split('?');
  const p = (path||'').split('/');
  const tabQ = qs && (qs.match(/tab=(\w+)/)||[])[1];
  const nav = { '':'home', livro:'biblia', biblia:'biblia', ler:'biblia', jogar:'jogar', video:'video', perfil:'perfil', decorar:'home' }[p[0]] || 'home';
  $$('#bottomnav a').forEach(a=>a.classList.toggle('on', a.dataset.nav===nav));
  const precisaLivro = ['livro','ler','jogar','video','decorar'].includes(p[0]);
  let id = p[1];
  if (p[0] === 'jogar' || p[0] === 'video' || p[0] === 'decorar') { if (!id || !Livros.pronto(id) || (p[0]==='jogar' && !window.PRONTOS[id].jogo) || (p[0]==='video' && !window.PRONTOS[id].video)) { location.replace(`#/${p[0]}/${p[0]==='decorar' ? livroAtivo() : comRecurso(p[0]==='jogar' ? 'jogo' : 'video')}${p[0]==='jogar'?'/1':''}`); return; } }
  if (precisaLivro) {
    if (!Livros.info(id)) { location.replace('#/biblia'); return; }
    const minha = ++rota;
    if (!window.ALMEIDA || !window.ALMEIDA[id] || (Livros.pronto(id) && !window.BOOKS[id])) view.innerHTML = `<div class="page"><p class="muted loading">Abrindo ${esc(Livros.info(id).nome)}…</p></div>`;
    try { await Livros.carregar(id); } catch(e) { console.error(e); view.innerHTML = `<div class="page"><p>Não consegui abrir ${esc(Livros.info(id).nome)}. Confira a internet e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>`; return; }
    if (minha !== rota) return;                 // o usuário já foi pra outra tela
    usarLivro(id);
    document.title = `VERBO · ${K.cat.nome}`;
  } else document.title = 'VERBO';
  if (p[0]==='ler') { if (tabQ) readerTab = tabQ; else if (lastRoute !== 'ler' || !readerAt || readerAt.id !== id) readerTab = !K.pronto ? 'almeida' : T.abrirEm === 'almeida' ? 'almeida' : T.abrirEm === 'lembrar' ? (T.ultAba || '2026') : '2026'; }
  lastRoute = p[0];
  // atalhos do menu de baixo seguem o livro ativo
  const at = livroAtivo();
  $('#bottomnav [data-nav="jogar"]').setAttribute('href', `#/jogar/${comRecurso('jogo')}/1`);
  $('#bottomnav [data-nav="video"]').setAttribute('href', `#/video/${comRecurso('video')}`);
  if (p[0]==='livro') vBook();
  else if (p[0]==='ler') vReader(+p[2]||1, +p[3]||0);
  else if (p[0]==='jogar') vGame(+p[2]||1);
  else if (p[0]==='video') vVideo();
  else if (p[0]==='decorar') vMemo(+p[2]||0);
  else if (p[0]==='biblia') vBiblia(p[1]);
  else if (p[0]==='perfil') await vPerfil();
  else vHome();
  applySettings();
  if (!(p[0]==='ler' && p[3])) scrollTo({top:0, behavior:'auto'});
}
addEventListener('hashchange', route);
applySettings(); updateTop(); touchDay(); route();
})();
