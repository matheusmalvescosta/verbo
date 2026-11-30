/* VERBO Sound — tudo sintetizado no navegador (Web Audio). Sem arquivos. */
(function(){
  let ctx = null, master, ambBus, sfxBus, voxBus, noise = null;
  let cur = null, wantAmb = null;
  const st = JSON.parse(localStorage.getItem('verbo.sound') || '{"on":true,"vol":0.7}');
  const save = () => localStorage.setItem('verbo.sound', JSON.stringify(st));
  const R = (a,b) => a + Math.random()*(b-a);

  function init(){
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = st.on ? st.vol : 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);
    ambBus = ctx.createGain(); ambBus.gain.value = .55; ambBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .8; sfxBus.connect(master);
    voxBus = ctx.createGain(); voxBus.gain.value = .9; voxBus.connect(master);
    const len = ctx.sampleRate * 3; noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0); let b = 0;
    for (let i=0;i<len;i++){ const w = Math.random()*2-1; b = (b + .02*w)/1.02; d[i] = w*.6 + b*3; }
    if (wantAmb) ambient(wantAmb, true);
    return true;
  }
  ['pointerdown','keydown','touchstart'].forEach(e => addEventListener(e, init, { passive:true }));

  /* iPhone/iPad: o Safari só libera áudio no FIM do toque (touchend/click), e a chave de
     silencioso corta o Web Audio. Tocar um <audio> silencioso em loop muda a sessão de áudio
     pra "reprodução", e aí o som do jogo toca mesmo com a chave no silencioso. */
  let unlocked = false, silentEl = null;
  function silentWav(){
    const n = 4000, buf = new Uint8Array(44 + n), v = new DataView(buf.buffer);
    const w = (o, s) => [...s].forEach((c,i) => buf[o+i] = c.charCodeAt(0));
    w(0,'RIFF'); v.setUint32(4, 36+n, true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
    v.setUint32(24,8000,true); v.setUint32(28,8000,true); v.setUint16(32,1,true); v.setUint16(34,8,true); w(36,'data'); v.setUint32(40,n,true);
    buf.fill(128, 44); let s = ''; buf.forEach(b => s += String.fromCharCode(b)); return 'data:audio/wav;base64,' + btoa(s);
  }
  function unlock(){
    init(); if (!ctx) return;
    if (ctx.state !== 'running') { try { ctx.resume(); } catch(e){} }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(e){}
    if (!silentEl) { try { silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute('playsinline',''); silentEl.setAttribute('webkit-playsinline',''); } catch(e){} }
    if (silentEl && silentEl.paused) silentEl.play().catch(()=>{});
    if (!unlocked) { try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch(e){} }
    if (ctx.state === 'running') unlocked = true;
  }
  ['touchend','click','keydown','pointerup'].forEach(e => addEventListener(e, unlock, { passive:true, capture:true }));
  // sair do site / apagar a tela: silencia tudo; ao voltar, retoma
  function sleep(){ silentEl && silentEl.pause(); try { if (ctx && ctx.state === 'running') ctx.suspend(); } catch(e){} try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} }
  document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else if (ctx && unlocked) { try { ctx.resume(); } catch(e){} } });
  addEventListener('pagehide', sleep); addEventListener('blur', () => { if (document.hidden) sleep(); });

  const now = () => ctx.currentTime;
  function noiseSrc(){ const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = R(0,1); s.start(0, R(0,2)); return s; }
  function filt(type, f, q=1){ const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }
  function gain(v){ const g = ctx.createGain(); g.gain.value = v; return g; }
  function lfo(rate, depth, target, offset){ const o = ctx.createOscillator(); o.frequency.value = rate; const g = gain(depth); o.connect(g).connect(target); o.start(); if (offset!=null) target.value = offset; return o; }
  function env(g, t, a, peak, d){ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t+a); g.gain.exponentialRampToValueAtTime(0.0001, t+a+d); }
  function tone(type, f, t, a, peak, d, bus, f2){ const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+a+d); const g = gain(0); o.connect(g).connect(bus||sfxBus); env(g, t, a, peak, d); o.start(t); o.stop(t+a+d+.05); return o; }
  function burst(t, type, f, q, peak, a, d, bus){ const s = ctx.createBufferSource(); s.buffer = noise; const fl = filt(type, f, q); const g = gain(0); s.connect(fl).connect(g).connect(bus||sfxBus); env(g, t, a, peak, d); s.start(t, R(0,2)); s.stop(t+a+d+.1); return fl; }

  /* ----- ambientes ----- */
  const AMB = {
    sea(o){ bed(o, 'lowpass', 520, .5, .11, .35); bed(o, 'bandpass', 1600, .08, .09, .4, 1.2); every(o, 9, 16, t=>gullCry(t, .05)); },
    calm(o){ bed(o, 'lowpass', 420, .35, .08, .3); every(o, 10, 18, t=>gullCry(t, .03)); },
    beach(o){ bed(o, 'lowpass', 600, .55, .13, .35); every(o, 5, 10, t=>gullCry(t, .06)); },
    storm(o){ bed(o, 'lowpass', 900, .75, .22, .3); bed(o, 'highpass', 3500, .16, 0); bed(o, 'bandpass', 300, .35, .5, .5); },
    hold(o){ bed(o, 'lowpass', 260, .45, .2, .3); every(o, 2.5, 6, t=>creak(t)); every(o, 6, 12, t=>burst(t,'lowpass',140,1,.25,.1,1.6,ambBus)); },
    underwater(o){ bed(o, 'lowpass', 240, .6, .08, .5); every(o, .4, 1.4, t=>tone('sine', R(280,520), t, .005, .05, .12, ambBus, R(700,1200))); },
    belly(o){ bed(o, 'lowpass', 160, .55, .08, .4); every(o, 1.15, 1.15, t=>{ tone('sine', 58, t, .01, .5, .22, ambBus, 40); tone('sine', 52, t+.28, .01, .35, .2, ambBus, 38); }); every(o, .8, 2, t=>tone('sine', R(200,380), t, .005, .03, .1, ambBus, R(500,800))); },
    city(o){ bed(o, 'bandpass', 700, .18, .1, .7); every(o, .12, .35, t=>blip(VOICES.povo, t, ambBus, .25 + Math.random()*.2)); every(o, 4, 9, t=>tone('triangle', R(600,900), t, .01, .03, .5, ambBus)); },
    quiet(o){ bed(o, 'bandpass', 420, .14, .5, .06); every(o, 3, 8, t=>tone('sine', R(300,500), t, .3, .012, 2.5, ambBus)); },
    dawn(o){ bed(o, 'bandpass', 500, .1, .5, .07); every(o, .5, 2.2, t=>chirp(t)); },
    hill(o){ bed(o, 'bandpass', 500, .12, .4, .08); cicada(o, .05); },
    hot(o){ bed(o, 'lowpass', 700, .22, .6, .15); cicada(o, .07); },
    cinema(o){ [55, 82.4, 110].forEach((f,i)=>{ const os = ctx.createOscillator(); os.type = i===2?'triangle':'sine'; os.frequency.value = f; const fl = filt('lowpass', 400, .5), g = gain(i===2?.025:.06); os.connect(fl).connect(g).connect(o.out); os.start(); o.nodes.push(os, lfo(.07+i*.03, (i===2?.025:.06)*.6, g.gain)); }); bed(o, 'lowpass', 300, .06, .05, .5); },
    night(o){ bed(o, 'bandpass', 380, .1, .35, .06); every(o, 1.2, 3, t=>{ for (let i=0;i<3;i++) tone('sine', 4200, t+i*.07, .004, .025, .04, ambBus); }); }
  };
  function bed(o, type, f, vol, lfoRate=0, lfoDepth=0, q=.7){
    const s = noiseSrc(), fl = filt(type, f, q), g = gain(vol);
    s.connect(fl).connect(g).connect(o.out);
    if (lfoRate) o.nodes.push(lfo(lfoRate*R(.85,1.15), vol*lfoDepth, g.gain, vol));
    o.nodes.push(s);
  }
  function every(o, a, b, fn){ const tick = () => { if (o.dead) return; fn(now()+.05); o.timers.push(setTimeout(tick, R(a,b)*1000)); }; o.timers.push(setTimeout(tick, R(0,b)*1000)); }
  function cicada(o, vol){ const s = noiseSrc(), fl = filt('bandpass', 5200, 6), g = gain(vol); s.connect(fl).connect(g).connect(o.out); o.nodes.push(s, lfo(28, vol, g.gain, vol*.5), lfo(.15, vol*.7, g.gain)); }
  function gullCry(t, v){ for (let i=0;i<R(2,4)|0;i++){ tone('sawtooth', 1500, t+i*.28, .02, v, .22, ambBus, 950); } }
  function creak(t){ const o = ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(R(70,110), t); o.frequency.linearRampToValueAtTime(R(130,190), t+.5); const fl = filt('bandpass', 900, 8), g = gain(0); o.connect(fl).connect(g).connect(ambBus); env(g, t, .1, .08, .5); o.start(t); o.stop(t+.7); }
  function chirp(t){ const f = R(2400,4200); for (let i=0;i<(R(2,5)|0);i++) tone('sine', f, t+i*.09, .005, .04, .06, ambBus, f*R(1.2,1.5)); }

  function ambient(name, force){
    wantAmb = name;
    if (!ctx) return;
    if (cur && cur.name === name && !force) return;
    const old = cur;
    const o = { name, nodes:[], timers:[], dead:false, out: gain(0) };
    o.out.connect(ambBus);
    (AMB[name] || AMB.quiet)(o);
    o.out.gain.setValueAtTime(0.0001, now()); o.out.gain.exponentialRampToValueAtTime(1, now()+1.4);
    cur = o;
    if (old) { old.dead = true; old.timers.forEach(clearTimeout); old.out.gain.cancelScheduledValues(now()); old.out.gain.setValueAtTime(old.out.gain.value||1, now()); old.out.gain.exponentialRampToValueAtTime(0.0001, now()+1.4); setTimeout(()=>{ old.nodes.forEach(n=>{ try{ n.stop(); }catch(e){} }); old.out.disconnect(); }, 1600); }
  }
  function stopAmbient(){ wantAmb = null; if (!cur) return; const o = cur; cur = null; o.dead = true; o.timers.forEach(clearTimeout); o.out.gain.setTargetAtTime(0.0001, now(), .3); setTimeout(()=>{ o.nodes.forEach(n=>{ try{ n.stop(); }catch(e){} }); o.out.disconnect(); }, 1500); }

  /* ----- efeitos ----- */
  function sfx(name){
    const H = window.Haptic; if (H) ({ thunder:H.thunder, splash:H.heavy, boom:H.boom, correct:H.success, wrong:H.error, xp:H.xp, choice:H.choice, end:H.success, creak:H.tap, yawn:H.heavy, grow:H.tap, good:H.tap }[name] || (()=>{}))();
    if (!ctx || !st.on) return; const t = now();
    switch(name){
      case 'click': tone('triangle', 880, t, .003, .12, .06); break;
      case 'choice': tone('triangle', 520, t, .005, .16, .08); tone('triangle', 780, t+.06, .005, .14, .12); break;
      case 'correct': [523,659,784,1046].forEach((f,i)=>tone('triangle', f, t+i*.08, .005, .18, .22)); break;
      case 'wrong': tone('sawtooth', 180, t, .01, .12, .3, null, 120); break;
      case 'xp': [988,1318].forEach((f,i)=>tone('sine', f, t+i*.07, .004, .14, .25)); break;
      case 'whoosh': { const fl = burst(t, 'bandpass', 400, 1.2, .3, .25, .55); fl.frequency.exponentialRampToValueAtTime(2400, t+.6); break; }
      case 'splash': burst(t, 'lowpass', 2200, .7, .6, .02, .9); burst(t+.05, 'highpass', 3000, .5, .25, .01, .5); break;
      case 'thunder': { const fl = burst(t, 'lowpass', 900, .7, .9, .02, 2.8, ambBus); fl.frequency.exponentialRampToValueAtTime(120, t+2.5); break; }
      case 'pop': tone('sine', 660, t, .003, .07, .07, null, 990); break;
      case 'swish': { const fl = burst(t, 'bandpass', 900, 1.5, .08, .12, .3); fl.frequency.exponentialRampToValueAtTime(3000, t+.4); break; }
      case 'boom': tone('sine', 90, t, .005, .5, .9, null, 38); burst(t, 'lowpass', 300, .7, .25, .01, .7); break;
      case 'tap': tone('triangle', 1200, t, .002, .08, .04); break;
      case 'beat': tone('sine', 140, t, .003, .35, .12, null, 90); break;
      case 'good': tone('triangle', 880, t, .003, .12, .1, null, 1320); break;
      case 'creak': creak(t); break;
      case 'yawn': tone('sawtooth', 220, t, .1, .06, .9, voxBus, 140); break;
      case 'grow': [392,494,587,784].forEach((f,i)=>tone('sine', f, t+i*.09, .01, .07, .3)); break;
      case 'end': [392,523,659,784].forEach((f,i)=>tone('sine', f, t+i*.12, .01, .16, .7)); break;
    }
  }

  /* ----- balbucio (cada personagem com voz própria) ----- */
  const VOICES = {
    narrador: { type:'sine',     base:210, spread:[0,2,4,7], len:.07, gain:.16, every:3, formant:[700,1300], q:1.5 },
    jonas:    { type:'triangle', base:175, spread:[0,2,3,5,7], len:.065, gain:.2, every:2, formant:[600,1500], q:3, wob:6 },
    hirao:    { type:'square',   base:300, spread:[0,2,4,7,9], len:.045, gain:.07, every:2, formant:[900,2000], q:4 },
    capitao:  { type:'sawtooth', base:105, spread:[0,3,5],   len:.08, gain:.12, every:2, formant:[400,900], q:5, grit:true },
    rei:      { type:'sawtooth', base:92,  spread:[0,2,5],   len:.11, gain:.11, every:3, formant:[350,800], q:5 },
    povo:     { type:'triangle', base:240, spread:[0,2,4,5,7], len:.05, gain:.12, every:2, formant:[700,1700], q:3 },
    deus:     { type:'sine',     base:131, spread:[0,7,12],  len:.5, gain:.11, every:6, formant:[300,600], q:.7, chord:true }
  };
  let cnt = 0;
  function blip(v, t, bus, gmul=1){
    const semi = v.spread[(Math.random()*v.spread.length)|0];
    const f = v.base * Math.pow(2, semi/12) * R(.97,1.03);
    const fl = filt('bandpass', R(v.formant[0], v.formant[1]), v.q);
    const g = gain(0); fl.connect(g).connect(bus||voxBus);
    const mk = (ff, gg=1) => { const o = ctx.createOscillator(); o.type = v.type; o.frequency.setValueAtTime(ff, t); o.frequency.linearRampToValueAtTime(ff*(v.wob? 1+R(-.04,.06):R(.98,1.04)), t+v.len); o.connect(fl); o.start(t); o.stop(t+v.len+.06); };
    mk(f); if (v.chord) { mk(f*1.5); mk(f*2); }
    if (v.grit) { const s = ctx.createBufferSource(); s.buffer = noise; const ng = gain(.25); s.connect(ng).connect(fl); s.start(t, R(0,2)); s.stop(t+v.len); }
    env(g, t, v.chord ? .08 : .008, v.gain*gmul, v.len);
  }
  function babble(who, ch){
    if (!ctx || !st.on) return false;
    if (!/[A-Za-zÀ-ú]/.test(ch||'a')) return false;
    const v = VOICES[who] || VOICES.narrador;
    if ((cnt++ % v.every) !== 0) return false;
    blip(v, now()); return true;
  }

  /* ----- trilha sonora procedural ----- */
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const MOODS = {
    intro:    { bpm:92,  chords:[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]], arp:true,  kick:'half', hat:false, pad:.05, bass:true, lead:.0 },
    storm:    { bpm:124, chords:[[50,57,62,65],[50,56,62,65],[46,53,58,62],[45,52,57,61]], arp:true,  kick:'four', hat:true,  pad:.05, bass:true, tom:true },
    deep:     { bpm:66,  chords:[[38,45,50,53],[36,43,48,51],[34,41,46,50],[33,40,45,49]], arp:false, kick:'heart', hat:false, pad:.07, bass:false },
    hope:     { bpm:96,  chords:[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]], arp:true,  kick:'half', hat:true,  pad:.045, bass:true },
    city:     { bpm:108, chords:[[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,56]], arp:true,  kick:'march', hat:true, pad:.04, bass:true },
    question: { bpm:72,  chords:[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,61]], arp:'sparse', kick:false, hat:false, pad:.05, bass:false }
  };
  let mus = null, musBus = null;
  function ensureMusBus(){ if (!musBus) { musBus = gain(.0001); musBus.connect(master); } }
  function padChord(notes, t, len, v){
    notes.forEach(n => [0, 7].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = det - 3; const f = filt('lowpass', 900, .6), g = gain(0); o.connect(f).connect(g).connect(musBus);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v/notes.length, t + len*.3); g.gain.linearRampToValueAtTime(v/notes.length*.7, t + len*.8); g.gain.linearRampToValueAtTime(0.0001, t + len + .4); o.start(t); o.stop(t + len + .5); }));
  }
  function pluck(n, t, v=.07){ const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = midi(n); const f = filt('lowpass', 2600, 1), g = gain(0); o.connect(f).connect(g).connect(musBus); env(g, t, .004, v, .32); o.start(t); o.stop(t+.4); }
  function bassN(n, t, len){ const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = midi(n - 12); const g = gain(0); o.connect(g).connect(musBus); env(g, t, .01, .22, len*.9); o.start(t); o.stop(t+len); }
  function kick(t, v=.5){ const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t+.18); const g = gain(0); o.connect(g).connect(musBus); env(g, t, .002, v, .3); o.start(t); o.stop(t+.35); }
  function hat(t, v=.05){ const s = ctx.createBufferSource(); s.buffer = noise; const f = filt('highpass', 7000, .7), g = gain(0); s.connect(f).connect(g).connect(musBus); env(g, t, .001, v, .05); s.start(t, R(0,2)); s.stop(t+.08); }
  function tom(t, n, v=.3){ const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(midi(n), t); o.frequency.exponentialRampToValueAtTime(midi(n)*.6, t+.25); const g = gain(0); o.connect(g).connect(musBus); env(g, t, .003, v, .28); o.start(t); o.stop(t+.3); }
  function music(mood){
    if (!ctx) { init(); if (!ctx) return; }
    ensureMusBus();
    const M = MOODS[mood] || MOODS.intro;
    if (mus && mus.mood === mood) return;
    if (!mus) { musBus.gain.cancelScheduledValues(now()); musBus.gain.setTargetAtTime(duckOn ? .12 : .32, now(), .8); }
    const step = 60 / M.bpm / 4;
    const st = { mood, M, step, i: mus ? mus.i : 0, next: mus ? mus.next : now() + .1, timer:null };
    if (mus) clearInterval(mus.timer);
    st.timer = setInterval(() => {
      while (st.next < now() + .15) {
        const t = st.next, s = st.i % 16, bar = Math.floor(st.i / 16), ch = M.chords[bar % M.chords.length];
        if (s === 0) { padChord(ch, t, step*16, M.pad); if (M.bass) bassN(ch[0], t, step*8); }
        if (s === 8 && M.bass) bassN(ch[0] + (bar%2?7:0), t, step*8);
        if (M.arp === true && s % 2 === 0) pluck(ch[(s/2) % ch.length] + 12, t, .05);
        if (M.arp === 'sparse' && (s === 0 || s === 6 || s === 10)) pluck(ch[(s/2|0) % ch.length] + 12, t, .06);
        if (M.kick === 'four' && s % 4 === 0) kick(t, .45);
        if (M.kick === 'half' && (s === 0 || s === 8)) kick(t, .35);
        if (M.kick === 'march' && (s === 0 || s === 8 || s === 10)) kick(t, .32);
        if (M.kick === 'heart' && (s === 0 || s === 3)) kick(t, s===0?.4:.25);
        if (M.hat && s % 4 === 2) hat(t, .04);
        if (M.tom && (s === 12 || s === 14)) tom(t, 45 + (s===14?-5:0), .25);
        st.i++; st.next += step;
      }
    }, 25);
    mus = st;
  }
  let duckOn = false;
  function duck(on){ duckOn = on; if (!ctx || !musBus || !mus) return; musBus.gain.setTargetAtTime(on ? .12 : .32, now(), .25); }
  function stopMusic(){ if (!mus) return; const m = mus; mus = null; musBus.gain.setTargetAtTime(0.0001, now(), .4); setTimeout(()=>clearInterval(m.timer), 1500); }

  /* ----- vozes gravadas (falas do jogo): Web Audio, então toca mesmo fora do toque no iPhone ----- */
  const vcache = new Map(); let vsrc = null, vtok = 0;
  function voiceLoad(url){
    if (!vcache.has(url)) vcache.set(url, fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => { init(); return new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)); }).catch(() => { vcache.delete(url); return null; }));
    return vcache.get(url);
  }
  function voiceStop(){ vtok++; if (vsrc) { try { vsrc.stop(); } catch(e){} vsrc = null; } if (ctx && ambBus) ambBus.gain.setTargetAtTime(.55, now(), .3); }
  // toca a fala; resolve com { dur } (segundos) ou null se não deu (sem som, arquivo faltando)
  async function voice(url){
    voiceStop(); const tok = vtok;
    if (!st.on || !init()) return null;
    const buf = await voiceLoad(url);
    if (!buf || tok !== vtok || !st.on) return null;
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(voxBus); s.start(); vsrc = s;
    ambBus.gain.setTargetAtTime(.25, now(), .15);
    s.onended = () => { if (vsrc === s) { vsrc = null; ambBus.gain.setTargetAtTime(.55, now(), .3); } };
    return { dur: buf.duration };
  }

  function setOn(on){ if (!on) voiceStop(); st.on = on; save(); if (ctx) master.gain.setTargetAtTime(on ? st.vol : 0, now(), .1); }
  function setVol(v){ st.vol = v; save(); if (ctx && st.on) master.gain.setTargetAtTime(v, now(), .05); }

  window.Sound = { init, ambient, stopAmbient, sfx, babble, voice, voiceLoad, voiceStop, setOn, setVol, music, stopMusic, duck, get on(){ return st.on; }, get vol(){ return st.vol; }, voices: Object.keys(VOICES) };
})();
