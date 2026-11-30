/* VERBO Game — história por passos (narração no topo, balões de fala) + minijogos variados. */
(function(){
  const G = window.gsap;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const vib = ms => window.Haptic && Haptic.vib(ms);
  const NOMES = { jonas:'Jonas', hirao:'Hirão (você)', capitao:'Capitão', rei:'Rei de Nínive', deus:'O Senhor', povo:'Povo de Nínive' };
  const CHAR = { jonas:'jonas', hirao:'hirao', capitao:'capitao', rei:'rei', povo:'povo' };
  const hash = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x; }; // = tools/gerar-jogo.py
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const SVGW = inner => `<svg class="g2svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

  /* ---------- entrada: inclinação (giroscópio / mouse / setas) ---------- */
  function tiltInput(host){
    let v = 0, src = 'mouse', keys = 0;
    const onOri = e => { if (e.gamma == null) return; src = 'tilt'; v = Math.max(-1, Math.min(1, e.gamma / 30)); };
    const onMove = e => { if (src === 'tilt') return; const r = host.getBoundingClientRect(); v = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2.2)); };
    const onKey = e => { if (e.key === 'ArrowLeft') keys = -1; else if (e.key === 'ArrowRight') keys = 1; };
    const onKeyUp = e => { if (/Arrow(Left|Right)/.test(e.key)) keys = 0; };
    addEventListener('deviceorientation', onOri); host.addEventListener('pointermove', onMove); addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp);
    return { get value(){ if (keys) { v = Math.max(-1, Math.min(1, v + keys*.06)); } return v; }, get src(){ return src; },
      stop(){ removeEventListener('deviceorientation', onOri); host.removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); } };
  }
  function motionPermBtn(L){
    const need = (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') || (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function');
    if (!need || !(navigator.maxTouchPoints > 0)) return;
    const b = document.createElement('button'); b.className = 'g2perm'; b.textContent = 'Ativar sensor de movimento';
    b.onclick = async e => { e.stopPropagation(); try { if (DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); if (DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); } catch(err){} b.remove(); };
    L.appendChild(b);
  }

  /* ---------- minijogos ---------- */
  const MINI = {
    trace(L, st, api){
      // arrastar o barco pela rota, de Jope até Társis (destino sempre visível)
      L.innerHTML = SVGW(`<path id="guide" d="M470 262 C 360 240, 200 250, 80 242" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="2 16" stroke-linecap="round"/>
        <path id="prog" d="M470 262 C 360 240, 200 250, 80 242" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round"/>
        <g transform="translate(80 242)"><circle r="20" fill="var(--accent)" fill-opacity=".35" class="g2pulse"/><path d="M0 0 V-50 L30 -40 L0 -30" fill="#fff" stroke="#111" stroke-width="3"/></g>
        <g id="boat" style="cursor:grab"><circle r="46" fill="var(--accent)" fill-opacity=".25" class="g2pulse"/><g transform="translate(-34 -40) scale(.3)">${SCN.ship({x:0,y:0,s:1})}</g><circle r="50" fill="transparent"/></g>`);
      const svg = L.querySelector('svg'), guide = L.querySelector('#guide'), prog = L.querySelector('#prog'), boat = L.querySelector('#boat');
      const len = guide.getTotalLength(), N = 80, pts = Array.from({length:N}, (_,i)=>guide.getPointAtLength(i/(N-1)*len));
      prog.style.strokeDasharray = len; prog.style.strokeDashoffset = len;
      let k = 0, on = false;
      const put = () => { boat.setAttribute('transform', `translate(${pts[k].x} ${pts[k].y})`); prog.style.strokeDashoffset = len * (1 - k/(N-1)); };
      put();
      const P = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      boat.addEventListener('pointerdown', e => { e.stopPropagation(); on = true; boat.style.cursor = 'grabbing'; svg.setPointerCapture(e.pointerId); Sound.sfx('tap'); });
      svg.addEventListener('pointermove', e => { if (!on) return; const p = P(e);
        let best = k, bd = 1e9; for (let j = Math.max(0, k-3); j <= Math.min(N-1, k+8); j++) { const d = Math.hypot(p.x-pts[j].x, p.y-pts[j].y); if (d < bd) { bd = d; best = j; } }
        if (bd < 110 && best > k) { k = best; put(); if (k % 8 === 0) Sound.sfx('tap'); }
        if (k >= N-1) { on = false; vib(60); api.done(); } });
      const up = () => { on = false; boat.style.cursor = 'grab'; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    },

    balance(L, st, api){
      // as caixas são as do próprio navio; toque nelas pra jogar no mar
      L.style.pointerEvents = 'none';
      L.innerHTML = `<div class="g2gauge"><div class="arc"><i id="needle"></i></div><span id="glab">Equilibre!</span></div>`;
      motionPermBtn(L);
      const cam = api.stage.cur && api.stage.cur.cam;
      const crates = cam ? [...cam.querySelectorAll('[data-tag="crate"]')] : [];
      const tilt = tiltInput(api.host); let left = crates.length, t0 = performance.now(), raf;
      crates.forEach(c => c.classList.add('g2hot'));
      (function loop(now){
        const t = (now - t0)/1000, storm = Math.sin(t*1.3)*.8 + Math.sin(t*2.7)*.35, ang = (storm - tilt.value) * 28;
        G.set(L.querySelector('#needle'), { rotation: Math.max(-80, Math.min(80, ang*2)) });
        const ok = Math.abs(ang) < 14, lab = L.querySelector('#glab'); if (lab) { lab.textContent = ok ? 'Equilibrado' : (ang > 0 ? '← incline pra esquerda' : 'incline pra direita →'); lab.className = ok ? 'ok' : ''; }
        if (cam) G.set(cam, { rotation: ang*.22 });
        raf = requestAnimationFrame(loop);
      })(t0);
      const handlers = crates.map(c => { const h = e => { e.stopPropagation(); if (c.dataset.gone) return; c.dataset.gone = 1; c.classList.remove('g2hot'); Sound.sfx('whoosh'); vib(30);
          G.to(c, { x: (Math.random()>.5?1:-1)*G.utils.random(240,320), y: 240, rotation: G.utils.random(-140,140), duration:1, ease:'power2.in', onComplete:()=>{ Sound.sfx('splash'); G.set(c,{opacity:0}); } });
          if (--left === 0) setTimeout(()=>api.done(), 1050); }; c.addEventListener('pointerdown', h); return h; });
      if (!crates.length) setTimeout(()=>api.done(), 800);
      return () => { cancelAnimationFrame(raf); tilt.stop(); crates.forEach((c,i)=>{ c.removeEventListener('pointerdown', handlers[i]); c.classList.remove('g2hot'); }); if (cam) G.to(cam, { rotation:0, duration:.6 }); };
    },

    hatch(L, st, api){
      // a porta da cabine já está no navio; agora ela brilha e pode ser tocada
      L.style.pointerEvents = 'none'; L.innerHTML = '';
      const door = api.stage.cur && api.stage.cur.cam.querySelector('[data-tag="door"]');
      if (!door) { setTimeout(()=>api.done(), 500); return; }
      door.classList.add('g2hot');
      const h = e => { e.stopPropagation(); door.removeEventListener('pointerdown', h); door.classList.remove('g2hot'); Sound.sfx('creak'); vib(40);
        G.to(door.querySelector('.minner'), { scaleX:.15, transformOrigin:'0% 50%', duration:.45, ease:'power2.out' }); setTimeout(()=>api.done(), 850); };
      door.addEventListener('pointerdown', h);
      return () => { door.removeEventListener('pointerdown', h); door.classList.remove('g2hot'); };
    },

    shake(L, st, api){
      // sacudir o aparelho (sensor) OU esfregar o dedo/mouse pra lá e pra cá OU tocar rápido no botão
      L.innerHTML = `<div class="g2rub" id="rub"></div><div class="g2meter top"><span>Acorda, Jonas!</span><div class="bar"><i id="pb"></i></div><button class="g2btn ghost" id="tapalt">ou toque aqui várias vezes</button></div>`;
      motionPermBtn(L);
      let p = 0, lastA = null, lastDx = 0, lastX = null, acc = 0;
      const jonas = () => api.stage.cur && api.stage.cur.cam.querySelector('[data-char="jonas"] .minner');
      const add = n => { if (p >= 100) return; p = Math.min(100, p + n); G.set(L.querySelector('#pb'), { width: p+'%' }); const j = jonas(); if (j) G.fromTo(j, { x:-6 }, { x:0, duration:.25, ease:'elastic.out(1,.3)' }); if (Math.random() < .3) Sound.sfx('tap'); vib(10); if (p >= 100) { Sound.sfx('yawn'); vib(120); setTimeout(()=>api.done(), 500); } };
      const onMotion = e => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return; const m = Math.hypot(a.x, a.y, a.z); if (lastA != null && Math.abs(m - lastA) > 12) add(5); lastA = m; };
      const rub = L.querySelector('#rub');
      const onMove = e => { e.preventDefault(); if (lastX != null) { const dx = e.clientX - lastX; acc += Math.abs(dx); if (Math.abs(dx) > 3 && lastDx && Math.sign(dx) !== Math.sign(lastDx) && acc > 18) { add(4); acc = 0; } if (Math.abs(dx) > 2) lastDx = dx; } lastX = e.clientX; };
      const onDown = e => { e.stopPropagation(); lastX = e.clientX; lastDx = 0; acc = 0; try { rub.setPointerCapture(e.pointerId); } catch(err){} };
      const onUp = () => { lastX = null; };
      addEventListener('devicemotion', onMotion);
      rub.addEventListener('pointerdown', onDown); rub.addEventListener('pointermove', onMove); rub.addEventListener('pointerup', onUp); rub.addEventListener('pointercancel', onUp);
      // no PC o mouse conta mesmo sem clicar
      const hostMove = e => { if (e.pointerType === 'mouse') onMove(e); };
      api.host.addEventListener('pointermove', hostMove);
      L.querySelector('#tapalt').addEventListener('pointerdown', e => { e.stopPropagation(); add(5); });
      return () => { removeEventListener('devicemotion', onMotion); api.host.removeEventListener('pointermove', hostMove); };
    },

    lots(L, st, api){
      L.innerHTML = `<div class="g2lots">${[0,1,2,3,4].map(i=>`<span class="lot" data-i="${i}">${i===2?'':''}</span>`).join('')}</div><div class="g2meter"><div class="bar"><i id="pb"></i></div><button class="g2btn" id="hold">Segure</button></div>`;
      const lots = [...L.querySelectorAll('.lot')]; let p = 0, holding = false, raf, jig;
      const start = e => { e.preventDefault(); e.stopPropagation(); if (holding) return; holding = true; jig = G.to(lots, { x:()=>G.utils.random(-8,8), y:()=>G.utils.random(-6,6), rotation:()=>G.utils.random(-25,25), duration:.08, repeat:-1, yoyo:true, repeatRefresh:true }); (function loop(){ if (!holding) return; p = Math.min(100, p + 1.4); G.set('#pb', { width:p+'%' }); if (Math.random()<.25) Sound.sfx('tap'); raf = requestAnimationFrame(loop); })(); };
      const end = e => { if (!holding) return; holding = false; cancelAnimationFrame(raf); jig && jig.kill();
        if (p < 35) { api.toast('Segure um pouco mais'); G.to(lots, { x:0, y:0, rotation:0, duration:.3 }); return; }
        vib(80); Sound.sfx('whoosh');
        G.to(lots, { y:-120, rotation:()=>G.utils.random(-200,200), duration:.4, ease:'power2.out', stagger:.05 });
        G.to(lots, { y:0, x:0, rotation:0, duration:.6, delay:.45, ease:'bounce.out', stagger:.05, onComplete: () => {} });
        setTimeout(() => { lots[2].textContent = 'JONAS'; lots[2].classList.add('win'); lots.forEach((l,i)=>{ if (i!==2) G.to(l, { opacity:.25, duration:.4 }); }); G.fromTo(lots[2], { scale:1 }, { scale:1.35, duration:.5, ease:'back.out(3)' }); Sound.sfx('boom'); setTimeout(()=>api.done(), 1100); }, 1200);
        L.querySelector('#hold').remove(); };
      const b = L.querySelector('#hold');
      b.addEventListener('pointerdown', start); addEventListener('pointerup', end); addEventListener('pointercancel', end);
      const kd = e => { if (e.code==='Space') start(e); }, ku = e => { if (e.code==='Space') end(e); };
      addEventListener('keydown', kd); addEventListener('keyup', ku);
      return () => { removeEventListener('pointerup', end); removeEventListener('pointercancel', end); removeEventListener('keydown', kd); removeEventListener('keyup', ku); cancelAnimationFrame(raf); };
    },

    row(L, st, api){
      L.innerHTML = `<div class="g2row"><div class="track"><span class="shore">TERRA</span><span class="boat" id="boat">${ICON('boat')}</span></div><div class="timer"><i id="tm"></i></div><button class="g2btn" id="rowb">Remar!</button></div>`;
      let p = 10, t0 = performance.now(), raf, over = false; const T = 7500;
      const stroke = e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (over) return; p = Math.min(86, p + 5); Sound.sfx('tap'); vib(15); G.fromTo('#rowb', { scale:.92 }, { scale:1, duration:.2 }); };
      (function loop(now){ const t = now - t0; p = Math.max(0, p - (.05 + t/T*.55)); G.set('#boat', { left: p+'%' }); G.set('#tm', { width: (100 - t/T*100)+'%' });
        if (t >= T && !over) { over = true; api.done(); return; } raf = requestAnimationFrame(loop); })(t0);
      L.querySelector('#rowb').addEventListener('pointerdown', stroke);
      const kd = e => { if (e.code==='Space' && !e.repeat) stroke(e); }; addEventListener('keydown', kd);
      return () => { cancelAnimationFrame(raf); removeEventListener('keydown', kd); };
    },

    dragsea(L, st, api){
      // copia o Jonas do convés pra uma camada própria por cima de tudo (arrasto simples e robusto no iPhone)
      const el = api.stage.cur && api.stage.cur.cam.querySelector('[data-char="jonas"]');
      const hr = api.host.getBoundingClientRect();
      const deckY = api.w2s(0, 282)[1], seaTop = api.w2s(0, 305)[1];
      L.innerHTML = `<div class="g2sea" style="top:${seaTop}px;height:auto;bottom:0"><span>MAR</span></div>`;
      let rect;
      if (el) { rect = el.getBoundingClientRect(); G.set(el, { opacity:0 }); }
      else { const [x, y] = api.w2s(448, 280), s = api.scale(); rect = { left: hr.left + x - 50*s, top: hr.top + y - 100*s, width: 100*s, height: 100*s }; }
      const pad = 22, w = Math.max(rect.width, 60), h = Math.max(rect.height, 80);
      const d = document.createElement('div'); d.className = 'g2drag';
      Object.assign(d.style, { left:(rect.left - hr.left - (w-rect.width)/2 - pad)+'px', top:(rect.top - hr.top - (h-rect.height) - pad)+'px', width:(w+pad*2)+'px', height:(h+pad*2)+'px', padding:pad+'px' });
      d.innerHTML = `<svg viewBox="-60 -150 120 160" width="100%" height="100%">${SCN.P(Object.assign({x:0,y:0,s:1,mood:'scared',arms:'up'}, SCN.JONAS))}</svg><span class="g2dragtip">segure e arraste ↓</span>`;
      L.appendChild(d);
      let ox, oy, drag = false, dx = 0, dy = 0;
      const dn = e => { e.preventDefault(); e.stopPropagation(); drag = true; try { d.setPointerCapture(e.pointerId); } catch(err){} ox = e.clientX; oy = e.clientY; d.classList.add('on'); Haptic.tap(); };
      const mv = e => { if (!drag) return; e.preventDefault(); dx = e.clientX - ox; dy = e.clientY - oy; G.set(d, { x:dx, y:dy, rotation:dx*.05 }); };
      const up = () => { if (!drag) return; drag = false; d.classList.remove('on');
        const r = d.getBoundingClientRect(), bottom = r.top + r.height - pad - hr.top;
        if (bottom > seaTop + 6 || dy > (seaTop - deckY) + 30) { Haptic.heavy(); G.to(d, { y:'+=220', rotation:30, opacity:0, duration:.6, ease:'power2.in' }); setTimeout(()=>{ Sound.sfx('splash'); Haptic.boom(); }, 550); setTimeout(()=>api.done(), 1050); }
        else { api.toast('Arraste mais pra baixo, até o mar'); Haptic.error(); G.to(d, { x:0, y:0, rotation:0, duration:.5, ease:'back.out(2)' }); } };
      d.addEventListener('pointerdown', dn); d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
      return () => { if (el) G.set(el, { opacity:1 }); };
    },

    lantern(L, st, api){
      const [tx, ty] = api.w2s(400, 330);
      L.innerHTML = `<div class="g2dark" id="dark" style="--x:-300px;--y:-300px"></div>`;
      const pre = api.host.querySelector('#g2pre'); if (pre) pre.remove();
      const dk = L.querySelector('#dark'); let acc = 0, last = performance.now(), found = false;
      const mv = e => { const r = api.host.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; dk.style.setProperty('--x', x+'px'); dk.style.setProperty('--y', y+'px');
        const now = performance.now(); const near = Math.hypot(x - tx, y - ty) < 85 * Math.max(.7, api.scale()); acc = near ? acc + (now - last) : 0; last = now;
        if (acc > 450 && !found) { found = true; Sound.sfx('correct'); vib(60); dk.classList.add('gone'); setTimeout(()=>api.done(), 900); } };
      api.host.addEventListener('pointermove', mv); api.host.addEventListener('pointerdown', mv);
      return () => { api.host.removeEventListener('pointermove', mv); api.host.removeEventListener('pointerdown', mv); };
    },

    order(L, st, api){
      const itens = st.itens, sh = itens.map((t,i)=>({t,i})).sort(()=>Math.random()-.5); let picked = 0;
      L.innerHTML = `<div class="g2card pop">${sh.map(o=>`<button class="gopt" data-i="${o.i}"><span class="k">·</span>${esc(o.t)}</button>`).join('')}</div>`;
      L.querySelectorAll('.gopt').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); if (b.classList.contains('right')) return;
        if (+b.dataset.i !== picked) { Sound.sfx('wrong'); b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'), 400); return; }
        picked++; Sound.sfx('good'); b.classList.add('right'); b.querySelector('.k').textContent = picked; if (picked === itens.length) { Sound.sfx('correct'); setTimeout(()=>api.done(), 600); } }));
    },

    speak(L, st, api){
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      L.innerHTML = `<div class="g2card pop" style="text-align:center"><p class="gq" style="font-size:24px">“${esc(st.frase)}!”</p>${SR?`<button class="g2btn big" id="mic">${ICON('mic')} Falar</button><p class="muted2" id="heard"></p>`:''}<button class="g2btn ghost" id="alt">${SR?'Prefiro tocar nas palavras':'Toque nas palavras na ordem'}</button><div class="g2words" id="ws"></div></div>`;
      const ok = () => { Sound.sfx('correct'); vib(80); setTimeout(()=>api.done(), 500); };
      const tiles = () => { const ws = st.frase.split(' '); let k = 0; const box = L.querySelector('#ws'); box.innerHTML = ws.map((w,i)=>({w,i})).sort(()=>Math.random()-.5).map(o=>`<button data-i="${o.i}">${esc(o.w)}</button>`).join('');
        box.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); if (+b.dataset.i === k) { k++; b.classList.add('used'); Sound.sfx('good'); if (k === ws.length) ok(); } else { Sound.sfx('wrong'); b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),400); } })); };
      L.querySelector('#alt').addEventListener('pointerdown', e => { e.stopPropagation(); e.currentTarget.remove(); tiles(); });
      if (!SR) return;
      let rec;
      L.querySelector('#mic').addEventListener('pointerdown', e => { e.stopPropagation(); const h = L.querySelector('#heard');
        try { rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false; rec.maxAlternatives = 3;
          rec.onresult = ev => { const alts = [...ev.results[0]].map(a=>a.transcript); const hit = alts.some(a => /salva/.test(norm(a)) && /senhor/.test(norm(a))); h.textContent = `Ouvi: “${alts[0]}”`; if (hit) ok(); else h.textContent += ' — tenta de novo.'; };
          rec.onerror = ev => { h.textContent = ev.error === 'not-allowed' ? 'Sem acesso ao microfone. Use as palavras abaixo.' : 'Não entendi. Tenta de novo.'; };
          rec.onend = () => L.querySelector('#mic') && (L.querySelector('#mic').innerHTML = ICON('mic') + ' Falar');
          rec.start(); e.currentTarget.textContent = 'Ouvindo…'; } catch(err) { h.textContent = 'Microfone indisponível. Use as palavras.'; } });
      return () => { try { rec && rec.abort(); } catch(e){} };
    },

    swipe(L, st, api){
      L.innerHTML = `<div class="g2swipe"><span>${ICON('up')}</span><b>Deslize pra cima</b></div>`;
      let y0 = null, t0 = 0, fired = false;
      const go = () => { if (fired) return; fired = true; vib(120); Sound.sfx('whoosh'); setTimeout(()=>Sound.sfx('splash'), 300); G.to(L.firstChild, { y:-200, opacity:0, duration:.5 }); if (api.stage.cur) G.fromTo(api.stage.cur.cam, { y:0 }, { y:-30, duration:.15, yoyo:true, repeat:3 }); setTimeout(()=>api.done(), 900); };
      const dn = e => { y0 = e.clientY; t0 = performance.now(); }, up = e => { if (y0 != null && y0 - e.clientY > 70 && performance.now() - t0 < 1000) go(); y0 = null; };
      const wh = e => { if (e.deltaY < -30) go(); }, kd = e => { if (e.key === 'ArrowUp') go(); };
      api.host.addEventListener('pointerdown', dn); api.host.addEventListener('pointerup', up); api.host.addEventListener('wheel', wh, { passive:true }); addEventListener('keydown', kd);
      return () => { api.host.removeEventListener('pointerdown', dn); api.host.removeEventListener('pointerup', up); api.host.removeEventListener('wheel', wh); removeEventListener('keydown', kd); };
    },

    rhythm(L, st, api){
      const BPM = 650, GOAL = 9;
      L.innerHTML = `<div class="g2rhythm"><div class="ring" id="ring"><span>${ICON('steps')}</span></div><div class="days"><div class="bar"><i id="pb"></i></div><div class="lbl"><span>Dia 1</span><span>Dia 2</span><span>Dia 3</span></div></div><b id="fb">Toque no ritmo</b></div>`;
      let good = 0, t0 = performance.now(), iv;
      const ring = L.querySelector('#ring');
      iv = setInterval(() => { Sound.sfx('beat'); G.fromTo(ring, { scale:1.25 }, { scale:1, duration:.4, ease:'power2.out' }); }, BPM);
      const hit = e => { if (e) { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); }
        const ph = ((performance.now() - t0) % BPM); const off = Math.min(ph, BPM - ph);
        const fb = L.querySelector('#fb');
        if (off < 170) { good++; Sound.sfx('good'); vib(20); fb.textContent = 'Isso!'; G.to('#pb', { width:(good/GOAL*100)+'%', duration:.2 }); if (good >= GOAL) { clearInterval(iv); fb.textContent = 'Três dias de caminhada!'; setTimeout(()=>api.done(), 600); } }
        else fb.textContent = 'Quase… espere a batida'; };
      L.addEventListener('pointerdown', hit);
      const kd = e => { if (e.code === 'Space' && !e.repeat) hit(e); }; addEventListener('keydown', kd);
      return () => { clearInterval(iv); removeEventListener('keydown', kd); };
    },

    scale(L, st, api){
      L.innerHTML = `<div class="g2card pop g2zoomcard"><div class="zoomwin" id="zw"><div class="zoomin" id="zi"><svg viewBox="0 0 300 200" width="100%" height="100%">
        <rect x="145" y="40" width="10" height="130" fill="#7a5530"/><rect x="100" y="170" width="100" height="14" rx="4" fill="#5f3820"/>
        <path d="M60 50 H240" stroke="#111" stroke-width="5"/><path d="M60 50 L40 110 H80Z M240 50 L220 110 H260Z" fill="none" stroke="#111" stroke-width="2"/>
        <ellipse cx="60" cy="112" rx="30" ry="6" fill="#c9a23a" stroke="#111" stroke-width="2"/><ellipse cx="240" cy="112" rx="30" ry="6" fill="#c9a23a" stroke="#111" stroke-width="2"/>
        <rect x="228" y="92" width="24" height="18" rx="3" fill="#8a8a8a" stroke="#111" stroke-width="2"/>
        <g id="fake" style="cursor:pointer"><rect x="48" y="92" width="24" height="18" rx="3" fill="#8a8a8a" stroke="#111" stroke-width="2"/><text x="60" y="104" font-size="4.2" text-anchor="middle" fill="#a11" font-family="Inter">falso</text><rect x="38" y="80" width="44" height="40" fill="transparent"/></g>
      </svg></div></div><div class="row" style="justify-content:center;gap:8px"><button class="g2btn ghost" id="zo">−</button><span class="muted2" id="zl">zoom 1×</span><button class="g2btn ghost" id="zp">+</button></div></div>`;
      const zi = L.querySelector('#zi'); let z = 1;
      const setZ = v => { z = Math.max(1, Math.min(3.4, v)); G.to(zi, { scale:z, duration:.25, transformOrigin:'20% 55%' }); L.querySelector('#zl').textContent = `zoom ${z.toFixed(1)}×`; };
      L.querySelector('#zp').addEventListener('pointerdown', e => { e.stopPropagation(); setZ(z+.6); });
      L.querySelector('#zo').addEventListener('pointerdown', e => { e.stopPropagation(); setZ(z-.6); });
      const zw = L.querySelector('#zw');
      zw.addEventListener('wheel', e => { e.preventDefault(); setZ(z - e.deltaY*.004); }, { passive:false });
      const pts = new Map(); let d0 = 0, z0 = 1;
      zw.addEventListener('pointerdown', e => { e.stopPropagation(); pts.set(e.pointerId, e); if (pts.size === 2) { const [a,b] = [...pts.values()]; d0 = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY); z0 = z; } });
      zw.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a,b] = [...pts.values()]; setZ(z0 * Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY) / d0); } });
      const clr = e => pts.delete(e.pointerId); zw.addEventListener('pointerup', clr); zw.addEventListener('pointercancel', clr);
      L.querySelector('#fake').addEventListener('click', e => { e.stopPropagation(); if (z < 2) { api.toast('Aproxime mais pra ver qual é o falso'); return; }
        Sound.sfx('whoosh'); vib(60); G.to(e.currentTarget, { y:140, x:-30, rotation:-60, opacity:0, duration:.8, ease:'power2.in', transformOrigin:'50% 50%' }); setTimeout(()=>{ Sound.sfx('correct'); api.done(); }, 900); });
    },

    king(L, st, api){
      // o rei da cena some e aparece no mesmo lugar, pronto pra interação (sem duplicar)
      const sk = api.stage.cur && api.stage.cur.cam.querySelector('[data-char="rei"]'); if (sk) G.set(sk, { opacity:0 });
      const K = o => SCN.P(Object.assign({ x:400, y:430, s:1.15, hair:'#222', beardC:'#333', mood:'calm', arms:'down', robe:'#7a2a6a', crown:true }, o));
      L.innerHTML = SVGW(`<g id="kg">${K({})}</g>
        <circle id="ring" cx="400" cy="292" r="26" fill="none" stroke="var(--accent)" stroke-width="4" class="g2pulse"/>
        <circle id="h1" cx="400" cy="292" r="30" fill="transparent" style="cursor:pointer"/>
        <rect id="h2" x="368" y="350" width="64" height="80" fill="transparent" style="cursor:pointer"/>
        <ellipse id="h3" cx="575" cy="455" rx="80" ry="28" fill="transparent" style="cursor:pointer"/>`);
      let step = 0; const kg = L.querySelector('#kg'), ring = L.querySelector('#ring');
      const wrong = () => { Sound.sfx('wrong'); api.toast(['Primeiro a coroa','Agora o manto','Agora a cinza'][step]); };
      const mv = (cx, cy, r) => G.set(ring, { attr:{ cx, cy, r } });
      L.querySelector('#h1').addEventListener('pointerdown', e => { e.stopPropagation(); if (step !== 0) return wrong(); step = 1; Sound.sfx('whoosh'); kg.innerHTML = K({ crown:false, mood:'sad' }); mv(400, 392, 44); });
      L.querySelector('#h2').addEventListener('pointerdown', e => { e.stopPropagation(); if (step !== 1) return wrong(); step = 2; Sound.sfx('good'); kg.innerHTML = K({ crown:false, sack:true, mood:'sad' }); mv(575, 455, 60); });
      L.querySelector('#h3').addEventListener('pointerdown', e => { e.stopPropagation(); if (step !== 2) return wrong(); step = 3; ring.remove(); Sound.sfx('correct'); vib(60);
        G.to(kg, { x:175, duration:.6, ease:'power2.inOut' }); setTimeout(()=>{ kg.innerHTML = K({ crown:false, sack:true, mood:'pray', arms:'pray' }); }, 620); setTimeout(()=>api.done(), 1300); });
      return () => { if (sk) G.set(sk, { opacity:1 }); };
    },

    hold40(L, st, api){
      L.innerHTML = `<div class="g2days"><div class="sun" id="sun"></div><b id="dn">0</b><span>dias</span><button class="g2btn big" id="hb">Segure</button></div>`;
      let n = 0, holding = false, iv;
      const tick = () => { if (!holding || n >= 40) return; n++; L.querySelector('#dn').textContent = n; G.set('#sun', { y: 80 - n*2, opacity: .3 + n/40*.7 }); if (n % 5 === 0) Sound.sfx('tap'); if (n >= 40) { holding = false; clearInterval(iv); Sound.sfx('grow'); vib(100); setTimeout(()=>api.done(), 600); } };
      const s = e => { e.preventDefault(); e.stopPropagation(); if (holding) return; holding = true; clearInterval(iv); iv = setInterval(tick, 85); };
      const en = () => { holding = false; clearInterval(iv); };
      L.querySelector('#hb').addEventListener('pointerdown', s); addEventListener('pointerup', en); addEventListener('pointercancel', en);
      const kd = e => { if (e.code === 'Space') s(e); }, ku = e => { if (e.code === 'Space') en(); }; addEventListener('keydown', kd); addEventListener('keyup', ku);
      return () => { clearInterval(iv); removeEventListener('pointerup', en); removeEventListener('pointercancel', en); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
    },

    grow(L, st, api){
      L.innerHTML = SVGW(`<g id="pl" style="transform-origin:290px 335px;transform:scale(.05)"><path d="M300 335 C 310 260, 290 220, 280 160" fill="none" stroke="#3f7a2a" stroke-width="8" stroke-linecap="round"/>${[[230,170,-25],[300,150,20],[250,210,-10],[320,200,30],[190,200,-35]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="52" ry="22" fill="#62a83a" stroke="#111" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>`) + `<div class="g2tap">Toque!</div>`;
      let n = 0; const pl = L.querySelector('#pl');
      const tap = e => { e.stopPropagation(); if (n >= 5) return; n++; Sound.sfx('grow'); vib(15); G.to(pl, { scale: .05 + n*.19, duration:.5, ease:'back.out(2)' }); if (n >= 5) { L.querySelector('.g2tap').remove(); setTimeout(()=>api.done(), 700); } };
      L.addEventListener('pointerdown', tap);
    },

    worm(L, st, api){
      L.innerHTML = `<div class="g2card pop g2zoomcard"><div class="zoomwin" id="zw"><div class="zoomin" id="zi"><svg viewBox="0 0 300 200" width="100%" height="100%">
        <rect width="300" height="200" fill="#f6d9a8"/><path d="M150 200 C 160 140, 140 100, 135 40" fill="none" stroke="#3f7a2a" stroke-width="7" stroke-linecap="round"/>
        ${[[110,60,-25],[165,45,20],[120,100,-10],[175,95,30],[95,95,-35]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="38" ry="15" fill="#62a83a" stroke="#111" stroke-width="2.5" transform="rotate(${r} ${x} ${y})" class="lf"/>`).join('')}
        <g id="wm" style="cursor:pointer"><path d="M150 150 q2 -3 4 0 t4 0" fill="none" stroke="#d88aa0" stroke-width="2.2" stroke-linecap="round"/><circle cx="158.5" cy="149.6" r=".6" fill="#111"/><circle cx="154" cy="150" r="12" fill="transparent"/></g>
      </svg></div></div><div class="row" style="justify-content:center;gap:8px"><button class="g2btn ghost" id="zo">−</button><span class="muted2" id="zl">zoom 1×</span><button class="g2btn ghost" id="zp">+</button></div></div>`;
      const zi = L.querySelector('#zi'); let z = 1;
      const setZ = v => { z = Math.max(1, Math.min(4, v)); G.to(zi, { scale:z, duration:.25, transformOrigin:'51% 75%' }); L.querySelector('#zl').textContent = `zoom ${z.toFixed(1)}×`; };
      L.querySelector('#zp').addEventListener('pointerdown', e => { e.stopPropagation(); setZ(z+.7); });
      L.querySelector('#zo').addEventListener('pointerdown', e => { e.stopPropagation(); setZ(z-.7); });
      const zw = L.querySelector('#zw'); zw.addEventListener('wheel', e => { e.preventDefault(); setZ(z - e.deltaY*.004); }, { passive:false });
      const pts = new Map(); let d0 = 0, z0 = 1;
      zw.addEventListener('pointerdown', e => { e.stopPropagation(); pts.set(e.pointerId, e); if (pts.size === 2) { const [a,b] = [...pts.values()]; d0 = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY); z0 = z; } });
      zw.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a,b] = [...pts.values()]; setZ(z0 * Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY) / d0); } });
      const clr = e => pts.delete(e.pointerId); zw.addEventListener('pointerup', clr); zw.addEventListener('pointercancel', clr);
      L.querySelector('#wm').addEventListener('click', e => { e.stopPropagation(); if (z < 2.2) { api.toast('Aproxime mais'); return; }
        Sound.sfx('correct'); vib(60); G.to(L.querySelectorAll('.lf'), { attr:{ fill:'#a08a50' }, duration:1.2 }); setTimeout(()=>api.done(), 1300); });
    },

    shade(L, st, api){
      const [jx, jy] = api.w2s(200, 300); const sc = api.scale();
      L.innerHTML = `<div class="g2shade" id="sh" style="top:${jy - 150*sc}px;width:${170*sc}px;height:${200*sc}px"></div><div class="g2meter top"><span>Alívio</span><div class="bar"><i id="pb"></i></div></div>`;
      motionPermBtn(L);
      const sh = L.querySelector('#sh'), tilt = tiltInput(api.host); let t0 = performance.now(), raf, relief = 0; const T = 8000;
      (function loop(now){ const t = now - t0, W = api.host.clientWidth, drift = Math.sin(t/700)*.35;
        const x = (tilt.value*.5 + .5 + drift*.4) * W; const wF = Math.max(0, 1 - t/T);
        G.set(sh, { left: x - sh.offsetWidth/2, scaleX: .3 + wF*.7, opacity: .2 + wF*.6 });
        const over = Math.abs(x - jx) < sh.offsetWidth*.35*(.3+wF*.7);
        relief = Math.max(0, Math.min(100, relief + (over ? .9 : -.5))); G.set('#pb', { width: relief+'%' });
        if (t >= T) { api.done(); return; } raf = requestAnimationFrame(loop); })(t0);
      return () => { cancelAnimationFrame(raf); tilt.stop(); };
    }
  };

  /* ---------- motor ---------- */
  function mount(host, cap, ctx){
    host.innerHTML = `<div class="g2" id="g2">
      <div class="scn" id="g2scn"></div>
      <div class="g2top" id="g2top"><p id="g2narr"></p><button class="g2ref" id="g2ref"></button></div>
      <div class="g2hud"><span class="gt">JONAS ${ctx.ch}<span class="gtt"> · ${esc(cap.titulo.toUpperCase())}</span></span><span class="g2hint" id="g2hint">toque<span class="hx"> pra continuar</span> ▸</span><div class="row" style="gap:8px">${ctx.soundCtl}<span id="g2xp">+0 XP</span></div></div>
      <div class="g2bubbles" id="g2b"></div>
      <div class="g2mini" id="g2mini"></div>
      
      <div class="g2prog"><i id="g2pr"></i></div>
    </div>`;
    const $ = s => host.querySelector(s);
    const root = $('#g2'), stage = new Motion.Stage($('#g2scn'), { alignY:'bottom' });
    const steps = cap.passos;
    let i = -1, typing = null, waiting = false, curScene = null, miniClean = null, gained = 0, mouthT = null, busy = false;
    const api = {
      host: root, stage, toast: ctx.toast,
      scale(){ return stage.fitInfo ? stage.fitInfo.s : 1; },
      w2s(x, y){ return stage.w2s(x, y); }
    };
    const hint = on => $('#g2hint').classList.toggle('on', on);
    function gain(x, el){ if (!x) return; gained += x; $('#g2xp').textContent = `+${gained} XP`; Sound.sfx('xp'); ctx.onXP(x, el || root); }

    /* vozes gravadas (tools/gerar-jogo.py): arquivo = hash de "voz|texto"; sem arquivo, usa o balbucio */
    const VZ = ctx.vozes, vset = VZ ? new Set(VZ.h) : null;
    const vurl = (voz, txt) => { if (!vset || !txt) return null; const k = hash(voz + '|' + txt); return vset.has(k) ? VZ.pasta + k + '.mp3' : null; };
    const stepVoice = st => st && (st.n ? vurl('narrador', st.n) : st.s ? vurl(st.s, st.t) : null);
    let tTok = 0;
    function type(el, txt, voz, done){
      clearInterval(typing); typing = null; const cid = CHAR[voz], tok = ++tTok;
      const shut = () => { clearTimeout(mouthT); if (cid) stage.mouth(cid, false); };
      const url = Sound.on ? vurl(voz, txt) : null;
      const run = (per, voiced) => {
        if (tok !== tTok) return;
        if (!ctx.anim || ctx.vel === 'instante') { el.textContent = txt; done && done(); return; }
        let k = 0, flap = false; el.textContent = '';
        typing = setInterval(() => { const c = txt[k++]; el.textContent = txt.slice(0, k);
          if (voiced) { if (cid && /[A-Za-zÀ-ú]/.test(c||'') && k % 3 === 0) { flap = !flap; stage.mouth(cid, flap); } }
          else if (Sound.babble(voz, c) && cid) { stage.mouth(cid, true); clearTimeout(mouthT); mouthT = setTimeout(()=>stage.mouth(cid,false), 85); }
          if (k >= txt.length) { clearInterval(typing); typing = null; shut(); done && done(); } }, per);
        type.finish = () => { clearInterval(typing); typing = null; el.textContent = txt; shut(); done && done(); };
      };
      type.finish = null;
      if (url) Sound.voice(url).then(v => run(v ? Math.max(18, v.dur * 1000 * .9 / txt.length) : (({ lento:44, rapido:13 })[ctx.vel] || 26), !!v));
      else { Sound.voiceStop(); run(({ lento:44, rapido:13 })[ctx.vel] || 26, false); }
    }
    function narr(text, ref, opts={}){
      const top = $('#g2top'); top.classList.add('on'); top.classList.remove('dim');
      $('#g2ref').textContent = ref ? `Jonas ${ref.replace('.',':')}` : ''; $('#g2ref').onclick = e => { e.stopPropagation(); ref && ctx.openVerse(ref); };
      if (opts.instant) { $('#g2narr').textContent = text; return; }
      type($('#g2narr'), text, 'narrador', () => { waiting = true; hint(true); });
    }
    function clearBubbles(){ const b = $('#g2b'); [...b.children].forEach(c => { c.classList.add('out'); setTimeout(()=>c.remove(), 260); }); }
    function bubble(who, text){
      clearBubbles(); $('#g2top').classList.add('dim');
      const b = document.createElement('div'); b.className = 'g2bubble' + (who==='deus' ? ' deus' : '');
      b.innerHTML = `<span class="nm">${esc(NOMES[who]||who)}</span><p></p><i class="tail"></i>`;
      $('#g2b').appendChild(b);
      const place = () => {
        const W = root.clientWidth, el = stage.cur && stage.cur.cam.querySelector(`[data-char="${CHAR[who]}"]`);
        const bw = Math.min(320, W*.72); b.style.width = bw + 'px';
        let cx = W/2, topY = root.clientHeight*.32;
        if (el && who !== 'deus') { const r = el.getBoundingClientRect(), hr = root.getBoundingClientRect(); cx = r.left - hr.left + r.width/2; topY = r.top - hr.top + r.height*.08; }
        const bh = b.offsetHeight; const left = Math.max(10, Math.min(W - bw - 10, cx - bw/2));
        const tb = $('#g2top'), minTop = tb.classList.contains('on') ? tb.offsetTop + tb.offsetHeight + 20 : 20;
        let top = topY - bh - 16; let below = false; if (top < minTop) { top = Math.max(minTop, topY + 10); below = true; }
        top = Math.min(top, root.clientHeight - bh - 56);
        b.style.left = left + 'px'; b.style.top = top + 'px';
        const tail = b.querySelector('.tail'); tail.style.left = Math.max(16, Math.min(bw - 30, cx - left - 8)) + 'px'; b.classList.toggle('below', below); if (who==='deus') tail.style.display = 'none';
      };
      place(); G.fromTo(b, { opacity:0, scale:.8, y:10 }, { opacity:1, scale:1, y:0, duration:.35, ease:'back.out(2)', transformOrigin:'50% 100%' });
      type(b.querySelector('p'), text, who, () => { waiting = true; hint(true); });
      const mo = () => place(); b._re = setInterval(mo, 400); setTimeout(()=>clearInterval(b._re), 1600);
    }

    function next(){
      if (busy) return;
      waiting = false; hint(false);
      i++; $('#g2pr').style.width = (i/(steps.length-1)*100) + '%';
      const st = steps[i]; if (!st) return;
      [steps[i+1], steps[i+2]].forEach(s => { const u = stepVoice(s); if (u) Sound.voiceLoad(u); });
      if (!st.n && !st.s) Sound.voiceStop();
      if (st.cena && st.cena !== curScene) { stage.show(st.cena, { cam:'idle' }); if (curScene) Sound.sfx('whoosh'); curScene = st.cena; if (st.cena === 'calmaria') Sound.sfx('splash'); }
      const pre = $('#g2pre'); if (st.dark && !pre) { const d = document.createElement('div'); d.id = 'g2pre'; d.className = 'g2pre'; root.insertBefore(d, $('#g2top')); } else if (!st.dark && pre && !st.mini) pre.remove();
      if (st.n) { clearBubbles(); narr(st.n, st.ref); }
      else if (st.s) bubble(st.s, st.t);
      else if (st.mini) startMini(st);
      else if (st.q) quiz(st);
      else if (st.end) end(st.end);
    }
    function startMini(st){
      clearBubbles(); busy = true; root.classList.add('mini'); root.style.touchAction = 'none';
      requestAnimationFrame(() => { const tb = $('#g2top'); root.style.setProperty('--topH', (tb.offsetTop + tb.offsetHeight + 14) + 'px'); });
      narr(st.i, st.ref, { instant:true }); $('#g2top').classList.add('task');
      const oldL = $('#g2mini'), L = oldL.cloneNode(false); oldL.replaceWith(L); L.innerHTML = ''; L.className = 'g2mini on'; L.style.pointerEvents = '';
      setTimeout(() => {
        const fn = MINI[st.mini];
        miniClean = fn ? fn(L, st, Object.assign({}, api, { done }), ) : null;
        if (!fn) done();
        if (/^(hatch|balance|dragsea)$/.test(st.mini)) stage.calm(.25);
        const fi = stage.fitInfo; if (fi) L.querySelectorAll('.g2svg').forEach(s => { s.setAttribute('preserveAspectRatio','none'); Object.assign(s.style, { inset:'auto', left:fi.ox+'px', top:fi.oy+'px', width:(800*fi.s)+'px', height:(500*fi.s)+'px' }); });
      }, st.cena ? 1200 : 150);
      let fin = false;
      function done(){ if (fin) return; fin = true; stage.calm(1); root.style.touchAction = ''; try { miniClean && miniClean(); } catch(e){} miniClean = null;
        gain(st.xp, L); Sound.sfx('correct'); if (st.then) { stage.show(st.then, { cam:'idle' }); curScene = st.then; }
        L.classList.add('fade'); setTimeout(()=>{ L.innerHTML = ''; L.className = 'g2mini'; }, 420);
        root.classList.remove('mini'); $('#g2top').classList.remove('task'); busy = false;
        if (st.after) narr(st.after, st.ref); else setTimeout(next, 500);
      }
    }
    function quiz(st){
      busy = true; clearBubbles(); const q = st.q; const L = $('#g2mini'); L.className = 'g2mini on'; L.style.pointerEvents = ''; let tries = 0;
      L.innerHTML = `<div class="g2card pop"><span class="eyebrow2">Pergunta</span><p class="gq">${esc(q.q)}</p>${q.ops.map((o,k)=>`<button class="gopt" data-i="${k}"><span class="k">${'ABC'[k]}</span>${esc(o)}</button>`).join('')}</div>`;
      L.querySelectorAll('.gopt').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); const ok = +b.dataset.i === q.certa;
        L.querySelectorAll('.gopt').forEach(x => { x.style.pointerEvents = 'none'; });
        if (!ok) { Sound.sfx('wrong'); vib(80); tries++; b.classList.add('wrong','shake'); b.style.pointerEvents = 'none'; setTimeout(()=>b.classList.remove('shake'), 400); ctx.toast('Não é essa. Tenta de novo.'); L.querySelectorAll('.gopt').forEach(x => { if (!x.classList.contains('wrong')) x.style.pointerEvents = ''; }); return; }
        b.classList.add('right'); Sound.sfx('correct'); gain(tries === 0 ? q.xp : Math.round(q.xp/2*(tries===1?1:0)), b);
        setTimeout(() => { L.innerHTML = ''; L.className = 'g2mini'; busy = false; next(); }, 1000); }));
    }
    function end(e){
      busy = true; clearBubbles(); Sound.sfx('end'); const L = $('#g2mini'); L.className = 'g2mini on'; L.style.pointerEvents = '';
      L.innerHTML = `<div class="g2card pop end"><span class="eyebrow2">Capítulo ${ctx.ch} · lição</span><p class="gq">${esc(e.licao)}</p>${e.reflexao?`<p style="font-weight:600;margin:4px 0">${esc(e.reflexao)}</p><textarea class="refl" id="refl" placeholder="Escreve aqui. Fica salvo só neste aparelho.">${esc(ctx.getReflexao())}</textarea>`:''}<button class="g2btn big" id="fin" style="width:100%">Concluir capítulo</button></div>`;
      L.querySelector('#fin').addEventListener('click', ev => { ev.stopPropagation();
        if (e.reflexao) { const r = L.querySelector('#refl').value; if (r.trim().length < 3) { ctx.toast('Escreve pelo menos uma frase'); return; } ctx.setReflexao(r); }
        ctx.onEnd(gained, L.querySelector('#fin'), L); });
      L.querySelector('.g2card').addEventListener('pointerdown', ev => ev.stopPropagation());
    }

    root.addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, textarea, input, .g2card, .g2drag, .snd')) return;
      if (busy) return;
      Sound.init();
      if (typing && type.finish) { type.finish(); return; }
      if (waiting || i < 0) next();
    });
    const kd = e => { if ((e.code === 'Enter' || e.code === 'ArrowRight') && !busy) { if (typing && type.finish) type.finish(); else if (waiting) next(); } };
    addEventListener('keydown', kd);

    next();
    return { destroy(){ clearInterval(typing); tTok++; Sound.voiceStop(); try { miniClean && miniClean(); } catch(e){} stage.destroy(); Sound.stopAmbient(); removeEventListener('keydown', kd); }, root };
  }

  window.Game = { mount, MINI };
})();
