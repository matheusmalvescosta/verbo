(function(){
'use strict';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const view = $('#view');
let cleanup = () => {};
const B = window.BOOKS.jonas;
const SRC = window.SOURCES.jonas;

const LIVROS = ["Gênesis","Êxodo","Levítico","Números","Deuteronômio","Josué","Juízes","Rute","1 Samuel","2 Samuel","1 Reis","2 Reis","1 Crônicas","2 Crônicas","Esdras","Neemias","Ester","Jó","Salmos","Provérbios","Eclesiastes","Cânticos","Isaías","Jeremias","Lamentações","Ezequiel","Daniel","Oseias","Joel","Amós","Obadias","Jonas","Miqueias","Naum","Habacuque","Sofonias","Ageu","Zacarias","Malaquias","Mateus","Marcos","Lucas","João","Atos","Romanos","1 Coríntios","2 Coríntios","Gálatas","Efésios","Filipenses","Colossenses","1 Tessalonicenses","2 Tessalonicenses","1 Timóteo","2 Timóteo","Tito","Filemom","Hebreus","Tiago","1 Pedro","2 Pedro","1 João","2 João","3 João","Judas","Apocalipse"];
const ABV = "Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap".split(' ');

/* ---------------- STATE ---------------- */
const today = () => new Date().toISOString().slice(0,10);
const DEF_STATE = { xp:0, streak:0, lastDay:null, read:{}, games:{}, video:false, memo:{}, marks:{}, origOpens:0, badges:{}, reflexao:'', daily:{}, last:null };
let S = Object.assign({}, DEF_STATE, JSON.parse(localStorage.getItem('verbo.state')||'{}'));
if (S.hl) { Object.keys(S.hl).forEach(r => { const t = verse2026(r); (S.marks['2026:'+r] = S.marks['2026:'+r] || []).push([0, t.length, 'a']); }); delete S.hl; }
const save = () => localStorage.setItem('verbo.state', JSON.stringify(S));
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

const BADGES = [
  { id:'primeiro', ic:'¶', t:'Primeiro passo', d:'Leia um capítulo', ok:()=>Object.keys(S.read).length>=1 },
  { id:'jonas', ic:'J', t:'Jonas completo', d:'Leia os 4 capítulos', ok:()=>[1,2,3,4].every(c=>S.read[c]) },
  { id:'tempestade', ic:ICON('bolt'), t:'Sobreviveu à tempestade', d:'Jogue o capítulo 1', ok:()=>S.games[1] },
  { id:'fundo', ic:ICON('fish'), t:'Do fundo do mar', d:'Jogue o capítulo 2', ok:()=>S.games[2] },
  { id:'ninive', ic:ICON('city'), t:'Nínive de pé', d:'Jogue o capítulo 3', ok:()=>S.games[3] },
  { id:'pergunta', ic:ICON('question'), t:'Respondeu a Deus', d:'Escreva sua resposta no cap. 4', ok:()=>S.reflexao.trim().length>10 },
  { id:'cinema', ic:ICON('film'), t:'Sessão de cinema', d:'Assista ao resumo inteiro', ok:()=>S.video },
  { id:'memoria', ic:ICON('star'), t:'Memória afiada', d:'Decore os 3 versículos', ok:()=>B.intro.decorar.every(v=>S.memo[v.ref]) },
  { id:'exegeta', ic:'א', t:'Exegeta', d:'Abra o hebraico 5 vezes', ok:()=>S.origOpens>=5 },
  { id:'garimpeiro', ic:'ש', t:'Garimpeiro', d:'Explore 20 palavras do hebraico', ok:()=>Object.keys(S.lex||{}).length>=20 },
  { id:'grifo', ic:ICON('pen'), t:'Marca-texto', d:'Grife 5 trechos', ok:()=>Object.values(S.marks).reduce((a,m)=>a+m.length,0)>=5 },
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
const DEF_SET = Object.assign({ preset:'concreto', fDisplay:'Anton', fRead:'Inter', fUI:'Inter', fs:18, lh:1.7, ls:0, measure:680, radius:14, vnSize:.62, vnStyle:'super', layout:'flow', verseGap:.2, chapStyle:'big', chapSize:120, grain:false, anim:true, dots:true, hlSize:42, hlOp:.85, hlA:'#C8FF2E', hlP:'#FF8FC2', hlB:'#7CCBFF', hlO:'#FFB547' }, PRESETS.concreto);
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

function openSettings(){
  const seg = (key, opts) => `<div class="seg" data-seg="${key}">${opts.map(([v,l])=>`<button data-v="${v}" class="${String(T[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
  const rng = (key, label, min, max, step, unit='') => `<div class="field"><label>${label}</label><input type="range" data-k="${key}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${T[key]}"><output data-o="${key}">${T[key]}${unit}</output></div>`;
  const sel = (key, label, obj) => `<div class="field"><label>${label}</label><select data-k="${key}">${Object.keys(obj).map(k=>`<option ${T[key]===k?'selected':''}>${k}</option>`).join('')}</select><span></span></div>`;
  const col = (key, label) => `<div class="field"><label>${label}</label><input type="color" data-k="${key}" value="${T[key]}"><span></span></div>`;
  const tog = (key, label) => `<div class="field"><label>${label}</label>${seg(key,[[true,'Ligado'],[false,'Desligado']])}<span></span></div>`;
  openSheet(`
    <div class="set-head"><h3>Personalizar</h3><button class="iconbtn" id="closeSet" aria-label="Fechar">✕</button></div>
    <div class="set-preview">
      <div class="row" style="justify-content:space-between"><span class="display" style="font-size:30px">Jonas 2</span><span class="btn sm acc">Botão</span></div>
      <div class="reader" style="max-width:none"><div class="chapnum ${chapCls()}" style="--chap-size:${Math.min(T.chapSize,90)}px">2</div>
      <div class="text"><span class="v"><sup class="n">8</sup><span class="vt">Quem se apega a ídolos vazios abandona o amor leal que poderia ter.</span><button class="cm" tabindex="-1">${CM_ICON}</button> </span><span class="v"><sup class="n">9</sup><span class="vt">Mas eu, com gratidão na voz, vou oferecer sacrifício a ti. <mark class="hl hl-a">A salvação vem do Senhor!</mark></span> </span></div></div>
    </div>
    <div class="set-scroll">
    <div class="set-sec">Tema</div>
    <div class="presets">${Object.entries(PRESETS).map(([k,p])=>`<button class="preset ${T.preset===k?'on':''}" data-preset="${k}" style="background:${p.bg};color:${p.ink}"><div class="sw"><i style="background:${p.bg}"></i><i style="background:${p.ink}"></i><i style="background:${p.accent}"></i></div><span>${p.nome}</span></button>`).join('')}</div>
    <div class="set-sec">Cores</div>
    ${col('bg','Fundo')}${col('surface','Cartões')}${col('ink','Texto')}${col('muted','Texto suave')}${col('accent','Destaque')}${col('accentInk','Texto no destaque')}
    <div class="set-sec">Fontes</div>
    ${sel('fDisplay','Títulos',FONTS_DISPLAY)}${sel('fRead','Leitura',FONTS_READ)}${sel('fUI','Interface',FONTS_UI)}
    <div class="set-sec">Texto bíblico</div>
    ${rng('fs','Tamanho',14,32,1,'px')}${rng('lh','Entrelinha',1.2,2.4,.05)}${rng('ls','Espaço letras',-1,3,.1,'px')}${rng('measure','Largura',420,960,10,'px')}
    <div class="set-sec">Grifo</div>
    ${rng('hlSize','Altura',8,100,1,'%')}${rng('hlOp','Intensidade',.2,1,.05)}
    ${col('hlA','Cor 1')}${col('hlP','Cor 2')}${col('hlB','Cor 3')}${col('hlO','Cor 4')}
    <div class="set-sec">Versículos</div>
    <div class="field"><label>Número</label>${seg('vnStyle',[['super','Sobrescrito'],['inline','Na linha'],['badge','Etiqueta'],['hide','Oculto']])}<span></span></div>
    ${rng('vnSize','Tamanho nº',.4,1.4,.02,'em')}
    <div class="field"><label>Separação</label>${seg('layout',[['flow','Corrido'],['lines','Um por linha'],['cards','Cartões']])}<span></span></div>
    ${rng('verseGap','Espaço entre',0,1.6,.05,'em')}
    ${tog('dots','Sinal de comentário')}
    <div class="set-sec">Capítulo</div>
    <div class="field"><label>Número</label>${seg('chapStyle',[['big','Grande'],['inline','Capitular'],['hide','Oculto']])}<span></span></div>
    ${rng('chapSize','Tamanho',40,260,2,'px')}
    <div class="set-sec">Interface</div>
    ${rng('radius','Cantos',0,30,1,'px')}${tog('grain','Textura de grão')}${tog('anim','Animações')}
    <div class="row" style="margin:18px 0 6px"><button class="btn ghost sm" id="resetSet">Restaurar padrão</button></div>
    </div>
  `, 'side');
  const body = $('#sheetBody');
  body.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    let v = e.target.value; if (e.target.type==='range') v = parseFloat(v);
    T[k] = v; if (['bg','surface','ink','muted','line','accent','accentInk'].includes(k)) { T.preset='custom'; $$('.preset',body).forEach(p=>p.classList.remove('on')); }
    const o = body.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v + (e.target.dataset.u||'');
    saveT(); applySettings(); flashPreview();
  });
  body.addEventListener('click', e => {
    const p = e.target.closest('[data-preset]');
    if (p) { Object.assign(T, PRESETS[p.dataset.preset], {preset:p.dataset.preset}); if (p.dataset.preset!=='concreto') T.hlA = PRESETS[p.dataset.preset].accent; saveT(); applySettings(); const st=$('.set-scroll').scrollTop; openSettings(); $('.set-scroll').scrollTop=st; return; }
    const sb = e.target.closest('.seg button');
    if (sb) { const key = sb.parentElement.dataset.seg; let v = sb.dataset.v; if (v==='true') v=true; else if (v==='false') v=false; T[key]=v; saveT(); applySettings(); flashPreview(); $$('button',sb.parentElement).forEach(x=>x.classList.toggle('on', x===sb)); }
    if (e.target.id==='resetSet') { T = Object.assign({}, DEF_SET); saveT(); applySettings(); openSettings(); }
    if (e.target.closest('#closeSet')) closeSheet();
  });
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
const refFmt = r => `Jonas ${r.replace('.',':')}`;
function verse2026(r){ const [c,v] = r.split('.').map(Number); return window.BOOKS.jonas.texto[c][v-1]; }
const hasCom = r => (B.comentarios[r]||[]).length + (B.notas[r]?1:0);
function hebWords(ref){ const ws = SRC.hebraico[ref]||[]; return ws.map(([h,t,g],i)=>`<span class="w" role="button" tabindex="0" data-hw="${ref}|${i}" aria-label="Explicar a palavra ${esc(t)}"><span class="wi">${i+1}</span><span class="h">${esc(h)}</span><span class="tr">${esc(t)}</span><span class="g">${esc(g)}</span></span>`).join(''); }

/* ---------------- HEBRAICO CONECTADO: ficha da palavra ---------------- */
const LEX = window.LEXICO && window.LEXICO.jonas;
function openWord(ref, i){
  const w = (SRC.hebraico[ref]||[])[i]; if (!w) return;
  const [heb, tr, glosa] = w;
  const info = LEX && (LEX.palavras[ref]||[])[i];
  const s = info && Hebraico.strong(info[0]);
  const L = s && LEX.lemas[s];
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
      ${aqui.length ? `<p class="wex"><span class="muted">Em Jonas também:</span> ${aqui.map(r=>`<a href="javascript:void 0" data-open="${r}">${r.replace('.',':')}</a>`).join(' · ')}</p>` : ''}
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
  const coms = B.comentarios[ref] || [];
  const nota = B.notas[ref];
  openSheet(`
    <div class="eyebrow">versículo</div>
    <h3>${refFmt(ref)}</h3>
    <div class="cmp">
      ${nota?`<div class="note"><b>O que isso queria dizer</b>${esc(nota)}</div>`:''}
      <div><b>2026</b>${markedHTML(verse2026(ref),'2026:'+ref)}</div>
      <div style="font-family:'Literata',serif"><b>Almeida (1911)</b>${markedHTML(SRC.almeida[ref]||'','almeida:'+ref)}</div>
    </div>
    <div class="row"><button class="btn sm" id="vOrig">Ver no hebraico</button><button class="btn ghost sm" id="vHl">Grifar versículo inteiro</button><button class="btn ghost sm" id="vCopy">Copiar</button></div>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">Dica: no texto, selecione só um pedaço do versículo pra grifar apenas o trecho.</p>
    <div id="vOrigBox"></div>
    ${coms.length?`<div class="set-sec">Comentários</div>`+coms.map(c=>comHTML(c)).join(''):'<p class="muted" style="margin-top:18px">Ainda sem comentários neste versículo.</p>'}
    ${coms.length?`<p class="disclaimer">Spurgeon é domínio público e aparece adaptado. Os demais aparecem como resumo das ideias, sem citação literal, com a obra de origem pra você ir na fonte.</p>`:''}
  `);
  $('#vOrig').onclick = (e) => { $('#vOrigBox').innerHTML = `<div class="heb-verse" style="margin-top:16px"><div class="rtl-hint"><span>←</span> leia da direita pra esquerda</div><div class="words">${hebWords(ref)}</div></div>`; S.origOpens++; save(); addXP(5, e.target); e.target.remove(); };
  $('#vHl').onclick = (e) => { const k=tab+':'+ref; const t = tab==='almeida'?SRC.almeida[ref]:verse2026(ref); (S.marks[k]=S.marks[k]||[]).push([0,t.length,'a']); save(); addXP(2,e.target); refreshReader(); openVerse(ref, tab); };
  $('#vCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(`${verse2026(ref)} (${refFmt(ref)})`); toast('Versículo copiado'); };
}
function comHTML(c, showRef){
  const a = B.autores[c.a];
  return `<div class="com">${showRef?`<a class="com-ref" href="javascript:void 0" data-open="${showRef}">${refFmt(showRef)} ↗</a><p class="com-verse">${esc(verse2026(showRef))}</p>`:`<div class="who"><div class="av">${initials(a.nome)}</div><div><b>${a.nome}</b><small>${a.linha}</small></div></div>`}<p>${esc(c.t)}</p><div class="src"><span>${esc(c.f)}</span><span>${a.tipo}</span></div></div>`;
}
function openAuthor(key){
  const a = B.autores[key];
  const list = Object.entries(B.comentarios).flatMap(([r,cs]) => cs.filter(c=>c.a===key).map(c=>({r,c}))).sort((x,y)=>{ const [a1,b1]=x.r.split('.').map(Number),[a2,b2]=y.r.split('.').map(Number); return a1-a2||b1-b2; });
  openSheet(`
    <div class="who" style="display:flex;gap:14px;align-items:center;margin-bottom:6px"><div class="av big">${initials(a.nome)}</div><div><h3 style="margin:0">${a.nome}</h3><span class="muted">${a.linha} · ${a.tipo}</span></div></div>
    <p class="muted" style="margin:10px 0 18px">${list.length} comentário${list.length>1?'s':''} em Jonas</p>
    ${list.map(({r,c})=>comHTML(c, r)).join('')}
  `);
  $$('#sheetBody [data-open]').forEach(el=>el.onclick=()=>openVerse(el.dataset.open));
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
  const prog = Math.round([1,2,3,4].filter(c=>S.read[c]).length/4*100);
  const last = S.last || { h:'#/livro/jonas', label:'Comece por Jonas', sub:'Livro 32 · 4 capítulos' };
  const missions = [
    { k:'read', t:'Ler um capítulo', h:`#/ler/jonas/${[1,2,3,4].find(c=>!S.read[c])||1}`, xp:50 },
    { k:'game', t:'Jogar uma cena', h:`#/jogar/jonas/${[1,2,3,4].find(c=>!S.games[c])||1}`, xp:60 },
    { k:'video', t:'Assistir ao resumo animado', h:'#/video/jonas', xp:80 },
    { k:'memo', t:'Decorar um versículo', h:'#/decorar/jonas', xp:40 }
  ];
  const tiles = [
    { h:`#/ler/jonas/${S.last&&S.last.ch||1}`, ic:ICON('book'), t:'Ler', d:'Português de 2026, Almeida e notas que explicam o contexto.' },
    { h:'#/jogar/jonas/1', ic:ICON('pad'), t:'Jogar', d:'Viva a história por dentro e faça escolhas.' },
    { h:'#/video/jonas', ic:ICON('film'), t:'Resumo animado', d:'O livro inteiro em 2 minutos, narrado.' },
    { h:'#/decorar/jonas', ic:ICON('star'), t:'Decorar', d:'Treine os versículos-chave de cada livro.' },
    { h:'#/ler/jonas/1?tab=original', ic:'א', t:'Hebraico e grego', d:'O texto original, palavra por palavra.' },
    { h:'#/livro/jonas', ic:ICON('pen'), t:'Comentários', d:'Spurgeon, Lewis, Tolkien, Keller, Stott e Fee.' }
  ];
  view.innerHTML = `<div class="page">
    <section class="hero">
      <div>
        <div class="eyebrow">Bíblia em português de 2026</div>
        <h1 class="display">Entender<br>a <em>Bíblia</em>.</h1>
        <p>Texto atual e fiel, a Almeida ao lado, o hebraico palavra por palavra, comentários de quem estudou a vida toda e um jogo pra cada livro.</p>
      </div>
      <div class="card level">
        <div class="lvl-top"><div><div class="eyebrow">Nível</div><div class="lvl-n">${level(S.xp)}</div></div><div style="text-align:right"><div class="eyebrow">Sequência</div><div class="lvl-n">${S.streak}<small style="font-size:18px"> dias</small></div></div></div>
        <div class="bar"><i style="width:${lvlProg(S.xp)*100}%"></i></div>
        <div class="row" style="justify-content:space-between"><span class="eyebrow">${S.xp} XP</span><span class="eyebrow">próximo nível: ${level(S.xp)*250}</span></div>
      </div>
    </section>
    <a class="resume" href="${last.h}">
      <div class="thumb mf" id="mfish"></div>
      <div class="rinfo"><span class="eyebrow">${S.last?'Continuar de onde parou':'Por onde começar'}</span><b>${esc(last.label)}</b><span class="muted">${esc(last.sub)} · ${prog}% de Jonas lido</span><div class="bar sm"><i style="width:${prog}%"></i></div></div>
      <span class="rgo">→</span>
    </a>
    <h2 class="sec">Explorar</h2>
    <div class="tiles">${tiles.map(t=>`<a class="tile" href="${t.h}"><span class="ic">${t.ic}</span><b>${t.t}</b><span>${t.d}</span></a>`).join('')}<button class="tile" id="tileSet"><span class="ic">${ICON('palette')}</span><b>Personalizar</b><span>Cores, fontes, tamanhos, grifos. Do seu jeito.</span></button></div>
    <h2 class="sec">Missões de hoje</h2>
    <div class="missions">${missions.map(m=>`<a class="mission ${d[m.k]?'done':''}" href="${m.h}"><span class="ck">${d[m.k]?ICON('check'):''}</span><span class="mt">${m.t}</span><span class="xp">+${m.xp} XP</span></a>`).join('')}</div>
    <h2 class="sec">Os 66 livros</h2>
    <div class="shelf">${LIVROS.map((n,i)=>`<a class="bk ${i===31?'on':''}" ${i===31?'href="#/livro/jonas"':''} title="${n}${i===31?'':' · em breve'}"><span class="num">${String(i+1).padStart(2,'0')}</span><b>${ABV[i]}</b><span class="nm">${n}</span></a>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin-top:14px">Jonas é o piloto. Os outros livros entram aqui conforme forem ficando prontos.</p>
  </div>`;
  $('#tileSet').onclick = openSettings;
  cleanup = Motion.miniFish($('#mfish'));
  requestAnimationFrame(()=>$$('.bar>i').forEach(i=>{const w=i.style.width;i.style.width='0';requestAnimationFrame(()=>i.style.width=w);}));
}

/* ---------------- BOOK ---------------- */
function vBook(){
  const I = B.intro;
  const count = k => Object.values(B.comentarios).flat().filter(c=>c.a===k).length;
  view.innerHTML = `<div class="page">
    <section class="bhero">
      <div class="bg">${SCENE('tempestade', true)}</div>
      <div class="row"><span class="tag acc">${B.numero} / 66</span><span class="tag">${B.testamento}</span><span class="tag">${B.capitulos} capítulos</span></div>
      <h1 class="display">${B.nome}</h1>
      <p class="tl">${esc(B.tagline)}</p>
      <div class="row" style="margin-top:14px">
        <a class="btn acc" href="#/video/jonas">${ICON('play')} Resumo animado</a>
        <a class="btn" href="#/ler/jonas/1">Ler</a>
        <a class="btn ghost" href="#/jogar/jonas/1">Jogar</a>
      </div>
    </section>
    <h2 class="sec">Ficha</h2>
    <div class="facts">
      <div class="card fact"><div class="eyebrow">Data</div><p>${esc(I.data)}</p></div>
      <div class="card fact"><div class="eyebrow">Autor</div><p>${esc(I.autor)}</p></div>
      <div class="card fact"><div class="eyebrow">Onde</div><p>${esc(I.local)}</p></div>
      <div class="card fact" style="grid-column:1/-1"><div class="eyebrow">Contexto</div><p>${esc(I.contexto)}</p></div>
    </div>
    <h2 class="sec">Propósito</h2>
    <p class="purpose">${esc(I.proposito)}</p>
    <h2 class="sec">Personagens</h2>
    <div class="chars">${I.personagens.map(p=>`<div class="char"><div class="av">${p.nome.replace(/^(O |Os )/,'')[0]}</div><h4>${p.nome}</h4><p>${esc(p.desc)}</p></div>`).join('')}</div>
    <h2 class="sec">Pra decorar</h2>
    <div class="memo">${I.decorar.map(v=>`<blockquote>“${esc(v.texto)}”<cite>${refFmt(v.ref)} ${S.memo[v.ref]?'· ✓ decorado':''}</cite></blockquote>`).join('')}</div>
    <div class="row" style="margin-top:14px"><a class="btn acc" href="#/decorar/jonas">Treinar memorização</a></div>
    <h2 class="sec">Capítulos</h2>
    <div class="chaps">${I.estrutura.map(c=>`<div class="chap"><div class="n">${String(c.cap).padStart(2,'0')}</div><h4>${c.titulo}</h4><p>${esc(c.resumo)}</p><div class="st"><span class="${S.read[c.cap]?'ok':''}">${S.read[c.cap]?'✓ lido':'não lido'}</span><span class="${S.games[c.cap]?'ok':''}">${S.games[c.cap]?'✓ jogado':'não jogado'}</span></div><div class="row"><a class="btn sm" href="#/ler/jonas/${c.cap}">Ler</a><a class="btn ghost sm" href="#/jogar/jonas/${c.cap}">Jogar</a></div></div>`).join('')}</div>
    <h2 class="sec">Jesus em Jonas</h2>
    <p class="purpose">${esc(I.jesus)}</p>
    <h2 class="sec">Comentaristas</h2>
    <p class="muted" style="margin:-4px 0 14px">Toque num comentarista pra ver tudo o que ele comentou em Jonas.</p>
    <div class="chars">${Object.entries(B.autores).map(([k,a])=>`<button class="char clickable" data-author="${k}"><div class="av">${initials(a.nome)}</div><h4>${a.nome}</h4><p>${a.linha}</p><span class="tag" style="margin-top:10px">${count(k)} comentário${count(k)>1?'s':''} →</span></button>`).join('')}</div>
    <p class="disclaimer">Fontes: Almeida, reimpressão de 1911 (domínio público). Hebraico: Westminster Leningrad Codex via STEPBible.org (CC BY), com glosas em português conferidas direto com o hebraico. Texto 2026: paráfrase fiel feita pra este app.</p>
  </div>`;
  $$('[data-author]').forEach(b=>b.onclick=()=>openAuthor(b.dataset.author));
}

/* ---------------- READER ---------------- */
let readerTab = '2026', readerCh = 1, lastRoute = '';
function refreshReader(){ if (location.hash.startsWith('#/ler')) { const y = scrollY; vReader(readerCh); scrollTo(0,y); } }
function vReader(ch){
  ch = Math.min(4, Math.max(1, ch|0)); readerCh = ch;
  const verses = B.texto[ch];
  let body = '';
  if (readerTab === 'original') {
    body = `<div class="rtl-banner"><div class="rtl-arrow"><span>começa aqui</span><b>←←←</b></div><p>O hebraico se lê da <b>direita pra esquerda</b>: a primeira palavra fica na ponta direita. Os números em cada bloco mostram a ordem. Embaixo da palavra vem a pronúncia (letra maiúscula = sílaba forte) e o significado literal. <b>Toque numa palavra</b> pra ver a explicação completa.</p></div>` +
      verses.map((_,i)=>{ const r=`${ch}.${i+1}`; return `<div class="heb-verse"><div class="ref"><span>${refFmt(r)}</span><a href="javascript:void 0" data-open="${r}">comparar ↗</a></div><div class="heb-line">${(SRC.hebraico[r]||[]).map(w=>esc(w[0])).join(' ')}</div><div class="words">${hebWords(r)}</div></div>`; }).join('');
  } else {
    const alm = readerTab==='almeida';
    body = `<div class="chapnum ${chapCls()}">${ch}</div><div class="text ${alm?'almeida':''}" id="rtext">` +
      verses.map((_,i)=>{ const r=`${ch}.${i+1}`; const t = alm ? SRC.almeida[r] : verses[i]; const n = hasCom(r);
        return `<span class="v" data-r="${r}"><sup class="n">${i+1}</sup><span class="vt">${markedHTML(t, readerTab+':'+r)}</span>${n?`<button class="cm" data-cm="${r}" title="${n} nota${n>1?'s':''} ou comentário${n>1?'s':''}" aria-label="Ver comentários">${CM_ICON}</button>`:''} </span>`; }).join('') + `</div>`;
  }
  const comCount = verses.filter((_,i)=>hasCom(`${ch}.${i+1}`)).length;
  view.innerHTML = `<div class="page reader">
    <div class="rhead">
      <div class="rtop"><span class="t">Jonas ${ch}</span><div class="chapnav">${[1,2,3,4].map(c=>`<a href="#/ler/jonas/${c}" class="${c===ch?'on':''}">${c}</a>`).join('')}</div></div>
      <div class="tabs" role="tablist">${[['2026','2026'],['almeida','Almeida'],['original','Hebraico']].map(([k,l])=>`<button data-tab="${k}" class="${readerTab===k?'on':''}">${l}</button>`).join('')}</div>
    </div>
    ${readerTab!=='original'?`<div class="rlegend"><span class="cm static">${CM_ICON}</span> ${comCount} versículos com nota ou comentário · selecione um trecho pra grifar</div>`:''}
    ${readerTab==='almeida'?`<div class="helpbox">Almeida, reimpressão de 1911. A ortografia antiga foi mantida (“fallou”, “tres”), como no original.</div>`:''}
    ${body}
    <div class="finish">
      ${S.read[ch]?`<span class="tag acc">✓ Capítulo lido</span>`:`<button class="btn acc" id="doneCh">Concluí o capítulo · +50 XP</button>`}
      <div class="row" style="justify-content:center"><a class="btn ghost sm" href="#/jogar/jonas/${ch}">Jogar o capítulo ${ch}</a>${ch<4?`<a class="btn sm" href="#/ler/jonas/${ch+1}">Capítulo ${ch+1} →</a>`:`<a class="btn sm" href="#/decorar/jonas">Decorar versículos →</a>`}</div>
    </div>
  </div>`;
  S.last = { h:`#/ler/jonas/${ch}`, ch, label:`Jonas ${ch}`, sub:'Lendo' }; save();
  $$('.tabs button').forEach(b=>b.onclick=()=>{ readerTab=b.dataset.tab; if(readerTab==='original'){S.origOpens++;save();checkBadges();} vReader(ch); });
  $$('[data-open]').forEach(a=>a.onclick=()=>openVerse(a.dataset.open));
  const d = $('#doneCh'); if (d) d.onclick = () => { S.read[ch]=today(); dly().read=1; save(); addXP(50, d); confetti(); vReader(ch); };
  const rt = $('#rtext'); if (!rt) return;
  rt.addEventListener('click', e => {
    const cm = e.target.closest('.cm'); if (cm) { e.stopPropagation(); openVerse(cm.dataset.cm, readerTab); return; }
    if (String(getSelection()).length) return;
    const mk = e.target.closest('mark.hl');
    const v = e.target.closest('.v'); if (!v) return;
    if (mk) {
      const r = v.dataset.r, key = readerTab+':'+r, pos = +mk.dataset.s;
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
    showTool(range.getBoundingClientRect(), Object.keys(HL).map(c=>`<button class="sw" data-c="${c}" style="background:var(--hl-${c})" aria-label="Grifar ${HL[c]}"></button>`).join('') + `<button data-act="x" aria-label="Cancelar">✕</button>`);
    tool.onclick = ev => {
      const c = ev.target.dataset.c;
      if (c) { parts.forEach(p => (S.marks[readerTab+':'+p.r] = S.marks[readerTab+':'+p.r] || []).push([p.s, p.e, c])); save(); addXP(2, ev.target); getSelection().removeAllRanges(); hideTool(); refreshReader(); }
      else if (ev.target.dataset.act==='x') { getSelection().removeAllRanges(); hideTool(); }
    };
  }, 10);
  rt.addEventListener('mouseup', onSel); rt.addEventListener('touchend', onSel);
}

/* ---------------- GAME (história por passos + minijogos) ---------------- */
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
  ch = Math.min(4, Math.max(1, ch|0));
  const J = window.JOGOS.jonas, cap = J.caps[ch];
  S.last = { h:`#/jogar/jonas/${ch}`, ch, label:`Jogo · Jonas ${ch}: ${cap.titulo}`, sub:'Jogando' }; save();
  view.innerHTML = `<div class="page game">
    <div id="ghost"></div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><p class="muted" style="font-size:13px;margin:0;max-width:540px">${esc(J.intro)} No PC, Enter ou → também avançam.</p><div class="chapnav">${[1,2,3,4].map(c=>`<a href="#/jogar/jonas/${c}" class="${c===ch?'on':''}">${c}</a>`).join('')}</div></div>
  </div>`;
  const game = Game.mount($('#ghost'), cap, {
    ch, anim: T.anim, soundCtl: soundCtl(), toast, vozes: window.VOZES_JOGO && window.VOZES_JOGO.jonas,
    onXP: (x, el) => addXP(x, el),
    openVerse: r => openVerse(r),
    getReflexao: () => S.reflexao, setReflexao: r => { S.reflexao = r; save(); },
    onEnd: (gained, btn, L) => {
      const first = !S.games[ch]; S.games[ch] = today(); dly().game = 1; save();
      if (first) addXP(60, btn); else checkBadges();
      confetti();
      L.innerHTML = `<div class="g2card pop end" style="text-align:center"><span class="eyebrow2">Capítulo ${ch} concluído</span><div class="display" style="font-size:60px;color:#111">+${gained + (first?60:0)} XP</div><p style="line-height:1.5;margin:0 0 6px">Agora lê o texto real do capítulo ${ch} e repara em tudo que você viveu no jogo.</p><div class="row" style="justify-content:center"><a class="btn" href="#/ler/jonas/${ch}">Ler Jonas ${ch}</a>${ch<4?`<a class="btn acc" href="#/jogar/jonas/${ch+1}">Capítulo ${ch+1} →</a>`:`<a class="btn acc" href="#/perfil">Conquistas</a>`}</div></div>`;
    }
  });
  bindSound();
  cleanup = () => game.destroy();
}

/* ---------------- VIDEO (resumo contínuo) ---------------- */
function vVideo(){
  const V = window.VIDEOS.jonas;
  const N = VideoPlayer.narracao(V, window.NARRACAO && window.NARRACAO.jonas);
  S.last = { h:'#/video/jonas', label:'Resumo animado de Jonas', sub:'Vídeo' }; save();
  view.innerHTML = `<div class="page">
    <div class="eyebrow">Resumo em vídeo</div><div class="display" style="font-size:56px;margin-bottom:14px">Jonas</div>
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

/* ---------------- MEMORIZE ---------------- */
function vMemo(pick){
  const vs = B.intro.decorar; const v = vs[pick|0] || vs[0];
  const words = v.texto.split(' ');
  const longW = words.map((w,i)=>({w:w.replace(/[.,!?;:”]/g,''),i})).filter(o=>o.w.length>3);
  const target = (words.length <= 8 ? longW : longW.filter((_,k)=>k%2===0)).map(o=>o.i);
  let pos = 0;
  view.innerHTML = `<div class="page reader">
    <div class="eyebrow">Memorização</div><div class="display" style="font-size:56px">Decorar</div>
    <div class="gpicker">${vs.map((x,i)=>`<a href="#/decorar/jonas/${i}" class="${x===v?'on':''}"><b>${x.ref.replace('.',':')}</b>${S.memo[x.ref]?'✓ decorado':'treinar'}</a>`).join('')}</div>
    <div class="card"><div class="cloze" id="cz">${words.map((w,i)=>target.includes(i)?`<span class="gap" data-i="${i}">${esc(w)}</span>`:esc(w)).join(' ')}</div><div class="eyebrow" style="margin-top:12px">${refFmt(v.ref)}</div></div>
    <div class="set-sec">Toque nas palavras na ordem</div>
    <div class="wordbank" id="wb">${target.map(i=>words[i]).map((w,k)=>({w,k})).sort(()=>Math.random()-.5).map(o=>`<button data-w="${esc(o.w)}">${esc(o.w.replace(/[.,!?;:“”]/g,''))}</button>`).join('')}</div>
    <div id="mdone"></div>
  </div>`;
  $$('#wb button').forEach(b=>b.onclick=()=>{
    const need = words[target[pos]];
    if (b.dataset.w === need) { b.classList.add('used'); $(`.gap[data-i="${target[pos]}"]`).classList.add('ok'); pos++;
      if (pos === target.length) { const first=!S.memo[v.ref]; S.memo[v.ref]=today(); dly().memo=1; save(); if(first) addXP(40,b); else checkBadges(); confetti(); $('#mdone').innerHTML = `<div class="finish"><span class="tag acc">✓ Versículo completo</span><div class="row"><button class="btn ghost sm" id="again">Treinar de novo</button>${(pick|0)<vs.length-1?`<a class="btn sm" href="#/decorar/jonas/${(pick|0)+1}">Próximo →</a>`:`<a class="btn sm" href="#/perfil">Conquistas</a>`}</div></div>`; $('#again').onclick=()=>vMemo(pick); }
    } else { b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),400); }
  });
}

/* ---------------- PROFILE ---------------- */
function vPerfil(){
  const marks = Object.entries(S.marks).flatMap(([k,ms])=>{ const [tab,r]=k.split(':'); const t = tab==='almeida'?SRC.almeida[r]:verse2026(r); return ms.map(([s,e,c])=>({r,tab,c,txt:t.slice(s,e)})); });
  view.innerHTML = `<div class="page">
    <div class="eyebrow">Perfil</div><div class="display" style="font-size:72px;margin-bottom:18px">Seu caminho</div>
    <div class="stats">
      <div class="stat"><span class="eyebrow">Nível</span><b>${level(S.xp)}</b></div>
      <div class="stat"><span class="eyebrow">XP</span><b>${S.xp}</b></div>
      <div class="stat"><span class="eyebrow">Sequência</span><b>${S.streak}</b></div>
      <div class="stat"><span class="eyebrow">Capítulos lidos</span><b>${Object.keys(S.read).length}/4</b></div>
      <div class="stat"><span class="eyebrow">Cenas jogadas</span><b>${Object.keys(S.games).length}/4</b></div>
      <div class="stat"><span class="eyebrow">Grifos</span><b>${marks.length}</b></div>
    </div>
    <h2 class="sec">Conquistas</h2>
    <div class="badges">${BADGES.map(b=>`<div class="badge ${S.badges[b.id]?'on':''}"><div class="ic">${b.ic}</div><h5>${b.t}</h5><p>${b.d}</p></div>`).join('')}</div>
    ${S.reflexao?`<h2 class="sec">Sua resposta a Jonas 4:11</h2><blockquote class="purpose">${esc(S.reflexao)}</blockquote>`:''}
    ${marks.length?`<h2 class="sec">Seus grifos</h2><div class="missions">${marks.map(m=>`<a class="mission" href="javascript:void 0" data-open="${m.r}"><span class="ck" style="background:var(--hl-${m.c})"></span><span class="mt">“${esc(m.txt.trim())}”</span><span class="xp">${m.r.replace('.',':')}${m.tab==='almeida'?' · Almeida':''}</span></a>`).join('')}</div>`:''}
    <div class="row" style="margin-top:40px"><button class="btn ghost sm" id="resetAll">Zerar progresso</button></div>
  </div>`;
  $$('[data-open]').forEach(a=>a.onclick=()=>openVerse(a.dataset.open));
  $('#resetAll').onclick = () => { if (confirm('Zerar todo o progresso (XP, conquistas, grifos)? Não dá pra desfazer.')) { S = JSON.parse(JSON.stringify(DEF_STATE)); save(); updateTop(); vPerfil(); } };
}

/* ---------------- ROUTER ---------------- */
function route(){
  try { cleanup(); } catch(e){ console.error(e); } cleanup = () => {}; hideTool();
  if (!$('#sheet').classList.contains('side')) closeSheet();
  const [path, qs] = location.hash.replace(/^#\/?/,'').split('?');
  const p = (path||'').split('/');
  const tabQ = qs && (qs.match(/tab=(\w+)/)||[])[1];
  if (p[0]==='ler') { if (tabQ) readerTab = tabQ; else if (lastRoute !== 'ler') readerTab = '2026'; }
  lastRoute = p[0];
  const nav = { '':'home', livro:'home', ler:'ler', jogar:'jogar', video:'video', perfil:'perfil', decorar:'home' }[p[0]] || 'home';
  $$('#bottomnav a').forEach(a=>a.classList.toggle('on', a.dataset.nav===nav));
  if (p[0]==='livro') vBook();
  else if (p[0]==='ler') vReader(+p[2]||1);
  else if (p[0]==='jogar') vGame(+p[2]||1);
  else if (p[0]==='video') vVideo();
  else if (p[0]==='decorar') vMemo(+p[2]||0);
  else if (p[0]==='perfil') vPerfil();
  else vHome();
  applySettings();
  scrollTo({top:0, behavior:'auto'});
}
addEventListener('hashchange', route);
applySettings(); updateTop(); touchDay(); route();
})();
