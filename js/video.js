/* VERBO Video — resumo em motion graphics com as cenas cartoon do jogo.
   Sincronia por frase, transições variadas, câmera dinâmica, texto cinético organizado e trilha procedural. */
(function(){
  const G = window.gsap;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmt = ms => { const s = Math.round(ms/1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; };

  function mount(host, V, hooks={}){
    const beats = V.beats;
    let rate = 1, idx = -1, playing = false, caps = false, done = false, speakingIdx = -1, raf = 0, last = 0, t = 0, bTimer = null, curScene = null, transing = false;
    /* Narração pré-gravada (tools/gerar-narracao.py): um mp3 só; o relógio do vídeo passa a ser o tempo do áudio.
       Se o arquivo falhar, volta pra voz do aparelho (speechSynthesis). */
    const N = hooks.narracao || null; let el = null, nFail = false;
    if (N) {
      el = new Audio(N.src); el.preload = 'auto'; el.setAttribute('playsinline', ''); el.preservesPitch = true; el.webkitPreservesPitch = true;
      el.onerror = () => { nFail = true; };
      el.onended = () => { if (playing && useN()) finish(); };
    }
    const useN = () => !!el && !nFail;
    const nSeg = i => ((i < beats.length-1 ? N.beats[i+1].s : N.total) - N.beats[i].s) * 1000;
    const dur = i => useN() ? nSeg(i) / rate : Math.max(1700, beats[i].f.split(/\s+/).length * 340 + 550) / rate;
    const starts = () => { let a = 0; return beats.map((_, i) => { const s = a; a += dur(i); return s; }); };
    const total = () => beats.reduce((a, _, i) => a + dur(i), 0);
    const chapters = () => { const st = starts(); return beats.map((b,i)=>b.cap?{ i, label:b.cap, t:st[i] }:null).filter(Boolean); };
    const idxAt = ms => { const st = starts(); let i = 0; while (i < st.length-1 && ms >= st[i+1]) i++; return i; };
    const moodAt = i => { for (let k = i; k >= 0; k--) if (beats[k].mus) return beats[k].mus; return 'intro'; };

    host.innerHTML = `
      <div class="vp v3" id="vp">
        <div class="vs" id="vs"></div>
        <div class="vov" id="vov"></div>
        <div class="vk-scrim"></div>
        <div class="vk" id="vk"></div>
        <div class="vp-cap" id="vpCap"></div>
        <div class="vtr" id="vtr"></div>
        <div class="vp-chap" id="vpChap"></div>
        <button class="vp-big" id="vpBig" aria-label="Reproduzir"><span>${ICON('play')}</span></button>
        <div class="vp-bar">
          <button class="vb" id="vpPlay" aria-label="Play">${ICON('play')}</button>
          <div class="tl"><input type="range" id="vpTl" min="0" max="1000" value="0" step="1" aria-label="Tempo"><div class="ticks" id="vpTicks"></div></div>
          <span class="vtime" id="vpTime">0:00</span>
          <button class="vb" id="vpSnd" aria-label="Som">${ICON(Sound.on?'sound':'mute')}</button>
          <button class="vb wide" id="vpCc" aria-label="Legenda">CC</button>
          <button class="vb wide" id="vpRate" aria-label="Velocidade">1×</button>
          <button class="vb" id="vpFs" aria-label="Tela cheia">${ICON('expand')}</button>
        </div>
      </div>`;
    const $ = s => host.querySelector(s);
    const vp = $('#vp'), vs = $('#vs'), vtr = $('#vtr');
    const stage = new Motion.Stage(vs);
    const ro = new ResizeObserver(() => { const r = vp.getBoundingClientRect(); vp.classList.toggle('port', r.width / r.height < 1.05); });
    ro.observe(vp);

    const ptVoice = () => { if (!('speechSynthesis' in window)) return null; const vs2 = speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)); return vs2.find(v => /pt-BR/i.test(v.lang) && /(Google|Francisca|Antonio|Thalita|Luciana|Felipe|Natural)/i.test(v.name)) || vs2.find(v => /pt-BR/i.test(v.lang)) || vs2[0]; };
    if ('speechSynthesis' in window) speechSynthesis.getVoices();

    function drawTicks(){ const tt = total(); $('#vpTicks').innerHTML = chapters().slice(1).map(c => `<i style="left:${c.t/tt*100}%" title="${esc(c.label)}"></i>`).join(''); hooks.onChapters && hooks.onChapters(chapters(), fmt); }

    /* ---------- transições ---------- */
    function transition(type, swap){
      G.killTweensOf([vs, vtr]); vtr.innerHTML = ''; G.set(vs, { clearProps:'clipPath,opacity,scale,x' });
      if (!type) { swap(); G.fromTo(vs, { scale:1.06 }, { scale:1, duration:.45, ease:'power3.out' }); return; }
      transing = true; Sound.sfx(type === 'flash' ? 'boom' : 'whoosh');
      const end = () => { transing = false; vtr.innerHTML = ''; };
      const tl = G.timeline({ onComplete:end });
      if (type === 'flash') { vtr.innerHTML = '<i class="flash"></i>'; const f = vtr.firstChild; tl.fromTo(f, { opacity:0 }, { opacity:1, duration:.12 }).add(swap).to(f, { opacity:0, duration:.45, ease:'power2.out' }); }
      else if (type === 'wipe') { vtr.innerHTML = '<i class="wipe"></i>'; const f = vtr.firstChild; tl.fromTo(f, { xPercent:-130 }, { xPercent:0, duration:.32, ease:'power3.in' }).add(swap).to(f, { xPercent:130, duration:.38, ease:'power3.out' }); }
      else if (type === 'push') { vtr.innerHTML = '<i class="push"></i>'; const f = vtr.firstChild; tl.fromTo(f, { xPercent:100 }, { xPercent:0, duration:.3, ease:'power3.in' }).add(swap).to(f, { xPercent:-100, duration:.36, ease:'power3.out' }).fromTo(vs, { x:60 }, { x:0, duration:.5, ease:'power3.out' }, '<'); }
      else if (type === 'iris') { tl.to(vs, { clipPath:'circle(0% at 50% 50%)', duration:.32, ease:'power3.in' }).add(swap).fromTo(vs, { clipPath:'circle(0% at 50% 50%)' }, { clipPath:'circle(80% at 50% 50%)', duration:.5, ease:'power3.out' }).set(vs, { clearProps:'clipPath' }); }
      else if (type === 'zoom') { tl.to(vs, { scale:1.6, opacity:0, duration:.3, ease:'power3.in' }).add(swap).fromTo(vs, { scale:.82, opacity:0 }, { scale:1, opacity:1, duration:.5, ease:'power3.out' }); }
      else if (type === 'stripes') { vtr.innerHTML = Array.from({length:6},(_,k)=>`<i class="stripe ${k%2?'b':''}" style="left:${k*16.67}%"></i>`).join(''); const s = vtr.querySelectorAll('.stripe'); tl.fromTo(s, { scaleY:0, transformOrigin:'50% 0%' }, { scaleY:1, duration:.28, stagger:.04, ease:'power2.in' }).add(swap).to(s, { scaleY:0, transformOrigin:'50% 100%', duration:.3, stagger:.04, ease:'power2.out' }); }
      else if (type === 'shutter') { vtr.innerHTML = '<i class="sh top"></i><i class="sh bot"></i>'; const [a,b] = vtr.querySelectorAll('.sh'); tl.fromTo(a, { yPercent:-100 }, { yPercent:0, duration:.28, ease:'power3.in' }).fromTo(b, { yPercent:100 }, { yPercent:0, duration:.28, ease:'power3.in' }, '<').add(swap).to(a, { yPercent:-100, duration:.36, ease:'power3.out' }).to(b, { yPercent:100, duration:.36, ease:'power3.out' }, '<'); }
      else swap();
    }

    /* ---------- texto cinético sincronizado com a fala ---------- */
    let words = [], revealed = 0, wpos = [];
    const nrm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
    function setText(b){
      const vk = $('#vk');
      vk.className = 'vk' + (b.big ? ' big' : '') + (b.pos === 'bottom' ? ' bottom' : '');
      vp.classList.toggle('bigtxt', !!b.big);
      const toks = b.k.split(/\s+/).map(tk => { const [w, anc] = tk.split('@'); return { hi:/\*/.test(w), w:w.replace(/\*/g,''), anc:(anc||w).replace(/\*/g,'') }; });
      vk.innerHTML = `<div class="line">${toks.map(t => `<span class="w${t.hi?' hi':''}">${esc(t.w)}</span>`).join(' ')}</div>`;
      words = [...vk.querySelectorAll('.w')]; revealed = 0;
      // posição (em caracteres) em que cada palavra é falada na narração
      const F = nrm(b.f); let cur = 0;
      wpos = toks.map(t => { const key = nrm(t.anc).replace(/[^a-z0-9]/g,''); if (key.length < 1) return -1;
        const re = new RegExp('(^|[^a-z0-9])(' + key.split('').join('[^a-z0-9]?') + ')', 'g'); re.lastIndex = cur; const m = re.exec(F); if (m) { const p = m.index + m[1].length; cur = p + 1; return p; } return -1; });
      for (let k = wpos.length - 1, nextPos = Infinity; k >= 0; k--) { if (wpos[k] < 0) wpos[k] = nextPos; else nextPos = wpos[k]; }
      G.set(words, { opacity:0, y:24, scale:.6 });
    }
    function reveal(n){
      n = Math.min(words.length, n);
      for (; revealed < n; revealed++) {
        const w = words[revealed], hi = w.classList.contains('hi');
        G.to(w, { opacity:1, y:0, scale:1, rotation: hi ? -2 : 0, duration: hi ? .32 : .22, ease: hi ? 'back.out(3)' : 'power3.out' });
        if (hi) Sound.sfx('pop');
      }
    }
    function revealTo(charPos){ let n = revealed; while (n < words.length && wpos[n] <= charPos + 1) n++; reveal(n); }
    /* ---------- gráficos extras ---------- */
    function setOv(b, d){
      const ov = $('#vov'); G.killTweensOf(ov.querySelectorAll('*')); ov.innerHTML = '';
      if (!b.ov) return; const D = d/1000;
      if (b.ov.startsWith('mapa')) {
        const fi = stage.fitInfo || { s:1, ox:0, oy:0 }; ov.innerHTML = `<svg viewBox="0 0 800 500" class="vmap" style="left:${fi.ox}px;top:${fi.oy}px;width:${800*fi.s}px;height:${500*fi.s}px">
          <path id="rE" d="M480 258 C 560 240, 640 220, 692 212" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round"/>
          <path id="rX" d="M560 220 l24 24 M584 220 l-24 24" stroke="#d33" stroke-width="8" stroke-linecap="round" opacity="0"/>
          <path id="rW" d="M462 262 C 360 240, 200 250, 88 242" fill="none" stroke="#111" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/>
          <g id="bt" opacity="0"><g transform="translate(-30 -44) scale(.28)">${SCN.ship({x:0,y:0,s:1})}</g></g></svg>`;
        const e = ov.querySelector('#rE'), w = ov.querySelector('#rW'), bt = ov.querySelector('#bt'), x = ov.querySelector('#rX');
        const Le = e.getTotalLength(), Lw = w.getTotalLength();
        e.style.strokeDasharray = Le; e.style.strokeDashoffset = Le;
        if (b.ov === 'mapa-oposto') {
          G.set(w, { opacity:0 });
          G.to(e, { strokeDashoffset:0, duration:D*.35, ease:'power2.inOut' });
          G.to(x, { opacity:1, scale:1.2, transformOrigin:'50% 50%', duration:.3, delay:D*.4, ease:'back.out(3)' });
          G.to(e, { opacity:.3, duration:.3, delay:D*.45 });
          G.fromTo(w, { opacity:1, strokeDashoffset:Lw }, { strokeDashoffset:0, duration:D*.4, delay:D*.5, ease:'power2.inOut' });
          w.style.strokeDasharray = Lw;
        } else {
          e.style.strokeDashoffset = 0; e.style.opacity = .3; G.set(x, { opacity:1 });
          const st = { p:0 }; G.set(bt, { opacity:1 });
          G.to(st, { p:1, duration:D*.85, ease:'sine.inOut', onUpdate:()=>{ const pt = w.getPointAtLength(st.p*Lw); bt.setAttribute('transform', `translate(${pt.x} ${pt.y})`); } });
        }
      } else if (b.ov.startsWith('conta:')) {
        const n = +b.ov.split(':')[1];
        ov.innerHTML = `<div class="vcount">0</div>`; const el = ov.firstChild, st = { v:0 };
        G.fromTo(el, { opacity:0, scale:.5 }, { opacity:1, scale:1, duration:.5, ease:'back.out(2)' });
        G.to(st, { v:n, duration:Math.min(1.4, D*.55), ease:'power2.out', onUpdate:()=>{ el.textContent = Math.round(st.v).toLocaleString('pt-BR'); } });
      } else if (b.ov === 'sorte') {
        ov.innerHTML = `<div class="vlots">${['','','JONAS','',''].map(x=>`<span class="lot ${x?'win':''}">${x}</span>`).join('')}</div>`;
        const lots = ov.querySelectorAll('.lot');
        G.fromTo(lots, { y:-120, opacity:0, rotation:()=>G.utils.random(-90,90) }, { y:0, opacity:1, rotation:0, duration:.55, stagger:.08, ease:'bounce.out' });
        G.to(ov.querySelectorAll('.lot:not(.win)'), { opacity:.2, duration:.3, delay:D*.5 });
        G.to(ov.querySelector('.win'), { scale:1.4, duration:.45, delay:D*.5, ease:'back.out(3)' });
      } else if (b.ov === 'planta') {
        ov.innerHTML = `<div class="vstick"><span>${ICON('leaf')}</span><span>${ICON('worm')}</span><span>${ICON('sun')}</span></div>`;
        G.fromTo(ov.querySelectorAll('span'), { opacity:0, scale:0, rotation:-30 }, { opacity:1, scale:1, rotation:0, duration:.5, stagger:D*.28, ease:'back.out(3)' });
      }
    }

    /* ---------- beat ---------- */
    function enter(i, fromSeek){
      const first = idx === -1; idx = i; done = false; speakingIdx = -1;
      const b = beats[i], d = dur(i);
      const swap = () => {
        if (b.cena !== curScene || first || fromSeek) { stage.show(b.cena, { instant:true, sound:false, cam:b.cam||'in' }); curScene = b.cena; }
        else stage.camera(b.cam || 'in');
        setOv(b, d);
        if (b.shake) G.fromTo(vs, { x:-6 }, { x:6, duration:.07, repeat:9, yoyo:true, ease:'none', onComplete:()=>G.set(vs,{x:0}) });
      };
      transition((first || fromSeek) ? null : (b.cena !== curScene ? (b.tr || 'zoom') : null), swap);
      setText(b);
      $('#vpCap').innerHTML = caps ? `<span>${esc(b.f)}</span>` : '';
      const chap = [...beats.slice(0, i+1)].reverse().find(x => x.cap);
      $('#vpChap').textContent = chap ? chap.cap : '';
      hooks.onBeat && hooks.onBeat(i, chap && chap.cap);
      t = starts()[i];
      if (playing) { if (b.mus) Sound.music(b.mus); startBeat(i); } else reveal(words.length);
    }
    let cps = 14, spStart = 0, lastB = -1, spIdx = -1;
    function startBeat(i){
      const b = beats[i];
      if (b.sfx) setTimeout(() => Sound.sfx(b.sfx), 120);
      clearTimeout(bTimer); lastB = -1; spIdx = i; spStart = performance.now() + 260;
      if (useN()) { speakingIdx = -1; return; }
      const v = Sound.on && ptVoice();
      if (v) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(b.f); u.voice = v; u.lang = 'pt-BR'; u.rate = Math.min(2, 1.1 * rate);
        u.onstart = () => { spStart = performance.now(); Sound.duck(true); };
        u.onboundary = e => { if (idx === i) lastB = e.charIndex; };
        u.onend = u.onerror = () => { if (speakingIdx === i) { speakingIdx = -1; const d = (performance.now() - spStart)/1000; if (d > .4) cps = cps*.6 + (b.f.length/d)*.4; reveal(words.length); Sound.duck(false); } };
        speakingIdx = i; setTimeout(() => { if (idx === i && playing) speechSynthesis.speak(u); }, 260);
      } else { speakingIdx = -1; }
    }
    function syncWords(){
      if (!playing || spIdx !== idx || revealed >= words.length) return;
      if (useN()) { const nb = N.beats[idx], ct = el.currentTime; if (ct < nb.a) return; if (ct >= nb.e) return reveal(words.length);
        return revealTo((ct - nb.a) / (nb.e - nb.a) * beats[idx].f.length); }
      const now = performance.now(); if (now < spStart) return;
      const est = (now - spStart)/1000 * cps;
      const pos = lastB >= 0 ? Math.max(lastB, est*.9) : est;
      revealTo(pos);
      if (pos >= beats[idx].f.length) reveal(words.length);
    }
    function loop(now){
      const dt = Math.min(100, now - last); last = now;
      if (playing && idx >= 0 && useN()) {
        t = Math.min(total(), el.currentTime * 1000 / rate);
        const j = idxAt(t); if (j !== idx) { enter(j, false); t = el.currentTime * 1000 / rate; }
        stage.setProgress(Math.min(1, Math.max(0, (t - starts()[idx]) / dur(idx)))); syncWords();
      } else if (playing && idx >= 0) {
        const end = starts()[idx] + dur(idx);
        if (speakingIdx === idx && now - spStart > dur(idx)*2.2 + 2500) { speakingIdx = -1; reveal(words.length); Sound.duck(false); } // segurança se a voz travar
        const waitVoice = speakingIdx === idx;
        if (t + dt < end || !waitVoice) t += dt;
        stage.setProgress(Math.min(1, Math.max(0, (t - starts()[idx]) / dur(idx)))); syncWords();
        if (t >= end && !waitVoice) { if (idx < beats.length-1) enter(idx+1, false); else finish(); }
      }
      const tt = total();
      $('#vpTl').value = Math.round(t/tt*1000); $('#vpTl').style.setProperty('--p', (t/tt*100)+'%');
      $('#vpTime').textContent = `${fmt(t)} / ${fmt(tt)}`;
      raf = requestAnimationFrame(loop);
    }

    function playN(){
      el.playbackRate = rate; el.muted = !Sound.on; el.volume = 1;
      if (Math.abs(el.currentTime - starts()[idx] * rate / 1000) > .25) el.currentTime = starts()[idx] * rate / 1000;
      Sound.duck(true);
      const p = el.play(); if (p && p.catch) p.catch(() => { nFail = true; drawTicks(); t = starts()[idx]; if (playing) startBeat(idx); });
    }
    function play(){ Sound.init(); if (done) { done = false; idx = -1; enter(0, true); } playing = true; vp.classList.add('playing'); $('#vpPlay').innerHTML = ICON('pause'); Sound.music(moodAt(idx)); startBeat(idx); if (useN()) playN(); }
    function pause(){ playing = false; vp.classList.remove('playing'); el && el.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); speakingIdx = -1; $('#vpPlay').innerHTML = ICON('play'); Sound.duck(false); Sound.stopMusic(); }
    function finish(){ pause(); done = true; t = total(); $('#vpBig span').innerHTML = ICON('replay'); Sound.sfx('end'); hooks.onEnd && hooks.onEnd(); }
    function seek(ms){ const i = idxAt(Math.max(0, Math.min(total()-1, ms))); if (useN()) el.currentTime = starts()[i] * rate / 1000; enter(i, true); if (playing) Sound.music(moodAt(i)); }

    $('#vpBig').onclick = play;
    $('#vpPlay').onclick = () => playing ? pause() : play();
    $('#vpTl').addEventListener('input', e => seek(e.target.value/1000*total()));
    $('#vpSnd').onclick = e => { Sound.init(); Sound.setOn(!Sound.on); e.currentTarget.innerHTML = ICON(Sound.on?'sound':'mute'); if (useN()) { el.muted = !Sound.on; return; } if (!Sound.on && 'speechSynthesis' in window) { speechSynthesis.cancel(); speakingIdx = -1; } else if (playing) startBeat(idx); };
    $('#vpCc').onclick = e => { caps = !caps; e.currentTarget.classList.toggle('on', caps); $('#vpCap').innerHTML = caps ? `<span>${esc(beats[idx].f)}</span>` : ''; };
    $('#vpRate').onclick = e => { rate = rate===1?1.25:rate===1.25?1.5:rate===1.5?.85:1; e.currentTarget.textContent = `${String(rate).replace('.',',')}×`; drawTicks(); if (useN()) { el.playbackRate = rate; t = el.currentTime * 1000 / rate; return; } t = starts()[idx]; if (playing) startBeat(idx); };
    $('#vpFs').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else vp.requestFullscreen && vp.requestFullscreen(); };
    vp.addEventListener('click', e => { if (e.target.closest('.vp-bar, .vp-big')) return; playing ? pause() : play(); });
    function onKey(e){ if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.body.contains(vp)) { e.preventDefault(); playing ? pause() : play(); } }
    addEventListener('keydown', onKey);
    const onVis = () => { if (document.hidden && playing) pause(); }; document.addEventListener('visibilitychange', onVis);

    drawTicks(); enter(0, true); last = performance.now(); raf = requestAnimationFrame(loop);
    return { seek, play, pause, chapters, fmt,
      destroy(){ cancelAnimationFrame(raf); pause(); if (el) { el.onended = el.onerror = null; el.removeAttribute('src'); el.load(); } ro.disconnect(); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); clearTimeout(bTimer); stage.destroy(); } };
  }
  // mesmo hash do tools/gerar-narracao.py: se alguma frase mudou depois de gerar o áudio, não usa o arquivo
  const hash = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x; };
  function narracao(V, N){
    if (!N || !N.beats || N.beats.length !== V.beats.length) return null;
    return V.beats.every((b, i) => N.beats[i].h === hash(b.f)) ? N : null;
  }
  window.VideoPlayer = { mount, narracao };
})();
