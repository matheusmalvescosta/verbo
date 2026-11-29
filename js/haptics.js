/* VERBO Haptics — vibração.
   Android: Vibration API completa (padrões).
   iPhone: o Safari não tem Vibration API; no iOS 18+ um <input type="checkbox" switch> gera o "tique"
   do sistema ao ser tocado. Só funciona dentro de um toque do usuário (gesto). */
(function(){
  const canVibe = typeof navigator.vibrate === 'function';
  let lbl = null;
  function iosTick(){
    try {
      if (!lbl) {
        const id = 'hapt-sw'; const inp = document.createElement('input'); inp.type = 'checkbox'; inp.id = id; inp.setAttribute('switch', '');
        lbl = document.createElement('label'); lbl.htmlFor = id;
        const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        box.append(inp, lbl); document.body.appendChild(box);
      }
      lbl.click();
    } catch(e){}
  }
  let on = true; try { on = localStorage.getItem('verbo.haptic') !== '0'; } catch(e){}
  function vib(p){
    if (!on) return;
    if (canVibe) { try { navigator.vibrate(p); } catch(e){} return; }
    const n = Array.isArray(p) ? Math.ceil(p.length/2) : 1;
    iosTick(); for (let i = 1; i < Math.min(n, 3); i++) setTimeout(iosTick, i*90);
  }
  window.Haptic = {
    vib,
    tap:     () => vib(12),
    choice:  () => vib(20),
    success: () => vib([30, 60, 30]),
    error:   () => vib([60, 40, 60]),
    heavy:   () => vib(80),
    boom:    () => vib([120, 50, 200]),
    thunder: () => vib([40, 30, 220]),
    xp:      () => vib([15, 40, 15]),
    get on(){ return on; },
    set(v){ on = v; try { localStorage.setItem('verbo.haptic', v ? '1' : '0'); } catch(e){} }
  };
})();
