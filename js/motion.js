/* VERBO Motion — cenas em camadas animadas com GSAP (transform na GPU, sem redesenhar SVG).
   Cada peça móvel é um <div> com seu próprio SVG; só o div se move. Mundo = 800x500. */
(function(){
  const { P, sky, waves, sun, cloud, ship, crate, fish, OL, JONAS, HIRAO, CAP } = window.SCN;
  const G = window.gsap;
  const W = 800, H = 500;
  const svgBox = (b, inner) => `<svg viewBox="${b[0]} ${b[1]} ${b[2]} ${b[3]}" width="100%" height="100%" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;display:block">${inner}</svg>`;
  const cbox = (x,y,s=1) => [x-80*s, y-152*s, 160*s, 166*s];
  const gull = (x,y) => `<path d="M${x} ${y} q8 -8 16 0 q8 -8 16 0" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
  const POVO = (o) => Object.assign({ robe:'#8a4fa0', hair:'#111' }, o);

  /* ---------- construtor de cena ---------- */
  function rig(){
    const r = { bg:'', layers:[], fx:null, flash:false, amb:'quiet' };
    r.add = (inner, box, o={}) => { r.layers.push(Object.assign({ inner, box, depth:.5 }, o)); return r; };
    r.char = (id, po, o={}) => r.add(P(po), o.box || cbox(po.x, po.y, po.s||1), Object.assign({ char:id, anim:[['breathe']], depth:.85 }, o));
    r.wave = (y, c, dur, amp, o={}) => r.add(waves(y, c, '', amp), [-400, y-amp-6, 1700, H-(y-amp-6)+20], Object.assign({ anim:[['wave', dur, o.rev]] , depth:.5 }, o));
    return r;
  }

  /* ---------- cenas ---------- */
  const SC = {
    porto(){ const r = rig(); r.amb='sea';
      r.bg = sky('m'+SCN.uid(),[[0,'#8fd3f4'],[1,'#fbe8c4']]) +
        `<path d="M0 260 Q160 200 330 250 T800 230 V320 H0Z" fill="#c9b48a" stroke="${OL}" stroke-width="3"/>` +
        [[30,180,70,90],[110,160,60,110],[180,200,80,70]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e7d6b0" stroke="${OL}" stroke-width="3"/><path d="M${x+w/2-9} ${y+h} v-22 a9 9 0 0 1 18 0 v22" fill="#8a6a4a" stroke="${OL}" stroke-width="2.5"/>`).join('');
      r.add(sun(640,110,46), [560,30,160,160], { depth:.05, anim:[['bob',6,7]] });
      r.add(cloud(80,60,1), [70,45,130,50], { depth:.12, anim:[['drift',40,18]] });
      r.add(cloud(420,40,.8), [410,28,100,40], { depth:.12, anim:[['drift',-30,22]] });
      r.add(gull(0,0)+gull(40,30), [-10,-12,100,50], { depth:.2, anim:[['fly',[-120,90],[900,60],24]] });
      r.wave(300,'#3f8fbf',10,8,{depth:.35});
      r.add(ship({x:420,y:262,s:.85}), [380,130,250,190], { depth:.45, anim:[['bob',5,3.6],['tilt',2,5.2,'40% 90%']] });
      r.wave(330,'#2f77a6',13,6,{depth:.55,rev:true});
      r.add(`<rect x="0" y="360" width="420" height="40" fill="#9a6a40" stroke="${OL}" stroke-width="3"/>${[40,120,200,280,360].map(x=>`<rect x="${x}" y="400" width="14" height="100" fill="#7a4f2c" stroke="${OL}" stroke-width="3"/>`).join('')}`, [-4,356,430,150], { depth:.9 });
      r.char('jonas', Object.assign({x:250,y:366,s:.95,mood:'sad',arms:'hold'},JONAS), { anim:[['breathe'],['bob',3,.7]] });
      r.add(`<rect x="270" y="300" width="30" height="24" rx="5" fill="#a77b4c" stroke="${OL}" stroke-width="3"/>`, [266,296,38,32], { depth:.85, anim:[['bob',3,.7]] });
      r.char('hirao', Object.assign({x:110,y:366,s:.95,mood:'happy',arms:'wave'},HIRAO));
      return r; },

    tempestade(o={}){ const r = rig(); r.amb='storm'; r.fx='rain'; r.flash=true;
      r.bg = sky('m'+SCN.uid(),[[0,'#1d2733'],[1,'#4a5a6b']]);
      r.add(cloud(-20,30,1.6,'#56606c'), [-40,10,220,70], { depth:.1, anim:[['drift',50,14]] });
      r.add(cloud(380,10,1.9,'#4a535e'), [360,-10,250,80], { depth:.1, anim:[['drift',-40,16]] });
      r.add(cloud(200,70,1.2,'#606b77'), [190,55,150,55], { depth:.15, anim:[['drift',30,11]] });
      r.add(`<path d="M560 60 L530 160 L565 160 L520 280" fill="none" stroke="#ffe86a" stroke-width="7" stroke-linejoin="round"/>`, [510,50,70,240], { depth:.1, bolt:true });
      r.wave(300,'#2c4a63',4.8,38,{depth:.35});
      // navio como grupo: casco + cabine com porta + caixas + tripulação, tudo balançando junto
      const kids = [
        { inner: ship({x:270,y:280,s:1}), box:[220,120,320,230] },
        { inner:`<rect x="258" y="244" width="34" height="36" fill="#7a4a2a" stroke="${OL}" stroke-width="3"/><path d="M254 244 h42 l-6 -10 h-30z" fill="#5f3820" stroke="${OL}" stroke-width="3"/>`, box:[252,232,46,50] },
        { inner:`<rect x="266" y="252" width="16" height="28" rx="2" fill="#3a2414" stroke="${OL}" stroke-width="2.5"/><circle cx="278" cy="267" r="2" fill="#e8c770"/>`, box:[262,248,24,34], tag:'door' },
        { inner: crate(330,252), box:[326,248,42,36], tag:'crate' },
        { inner: crate(366,252), box:[362,248,42,36], tag:'crate' },
        { inner: crate(348,224), box:[344,220,42,36], tag:'crate' },
        { inner: P(Object.assign({x:312,y:280,s:.6,mood:'scared',arms:'up'},HIRAO)), box:cbox(312,280,.6), char:'hirao' },
        { inner: P({x:422,y:280,s:.55,robe:'#5f8a3a',hair:'#222',mood:'scared',arms:'pray'}), box:cbox(422,280,.55), char:'povo' },
        { inner: P(Object.assign({x:478,y:280,s:.6,mood:'scared',arms:'up',flip:true},CAP)), box:cbox(478,280,.6), char:'capitao' }
      ];
      if (o.jonas) kids.splice(8, 0, { inner: P(Object.assign({x:448,y:280,s:.62,mood:'sad',arms:'down'},JONAS)), box:cbox(448,280,.62), char:'jonas' });
      if (o.noCrates) for (let k = kids.length-1; k >= 0; k--) if (kids[k].tag === 'crate') kids.splice(k,1);
      r.add('', [220,120,320,230], { depth:.5, group:kids, anim:[['rock',6,10,3.4]] });
      r.wave(350,'#1c3448',3.8,30,{depth:.65,rev:true});
      return r; },

    porao(){ const r = rig(); r.amb='hold';
      r.bg = sky('m'+SCN.uid(),[[0,'#3b2617'],[1,'#21150c']]) + [0,1,2,3,4,5,6,7].map(i=>`<path d="M0 ${60+i*58} H800" stroke="#2a1a0f" stroke-width="4"/>`).join('') +
        `<path d="M560 0 L640 0 L760 330 L700 330Z" fill="#5a3a22" stroke="${OL}" stroke-width="3"/>${[0,1,2,3,4,5].map(i=>`<path d="M${575+i*22} ${40+i*52} h70" stroke="${OL}" stroke-width="5"/>`).join('')}` +
        `<ellipse cx="400" cy="420" rx="420" ry="70" fill="#4a2f1b"/>` + [[150,330],[230,350],[90,360]].map(([x,y])=>`<path d="M${x} ${y} q40 -40 80 0 q10 40 -40 46 q-50 -6 -40 -46Z" fill="#c8a26a" stroke="${OL}" stroke-width="3"/>`).join('');
      r.add(`<circle cx="400" cy="88" r="70" fill="#ffd77a" fill-opacity=".22"/><path d="M400 0 V70" stroke="${OL}" stroke-width="3"/><rect x="386" y="70" width="28" height="36" rx="6" fill="#f2c94c" stroke="${OL}" stroke-width="3"/>`, [330,0,140,160], { depth:.3, anim:[['swing',8,3.4,'50% 0%']] });
      r.add(`<g transform="translate(250 345) rotate(-78)">${P(Object.assign({x:0,y:0,s:.95,mood:'sleep',arms:'down'},JONAS))}</g>`, [90,250,260,140], { char:'jonas', depth:.7, anim:[['breathe']] });
      r.add(`<text x="0" y="0" font-family="Anton,sans-serif" font-size="30" fill="#fff">Z</text>`, [0,-30,30,34], { depth:.7, pos:[200,250], anim:[['float',2.8,0]] });
      r.add(`<text x="0" y="0" font-family="Anton,sans-serif" font-size="22" fill="#fff">z</text>`, [0,-24,24,28], { depth:.7, pos:[214,262], anim:[['float',2.8,1.4]] });
      r.char('capitao', Object.assign({x:650,y:330,s:1,mood:'angry',arms:'point',flip:true},CAP));
      return r; },

    sorte(){ const r = rig(); r.amb='storm'; r.fx='rain';
      r.bg = sky('m'+SCN.uid(),[[0,'#27313d'],[1,'#56677a']]) + `<rect x="0" y="330" width="800" height="170" fill="#8a5432" stroke="${OL}" stroke-width="3"/>${[360,400,440,480].map(y=>`<path d="M0 ${y} H800" stroke="#5f3820" stroke-width="3"/>`).join('')}`;
      r.add(`<ellipse cx="400" cy="345" rx="120" ry="26" fill="#ffe86a" fill-opacity=".35"/>`, [276,316,248,58], { depth:.8, anim:[['glow']] });
      r.char('hirao', Object.assign({x:150,y:350,s:1,mood:'scared',arms:'point'},HIRAO));
      r.char('capitao', Object.assign({x:640,y:350,s:1,mood:'angry',arms:'point',flip:true},CAP));
      r.char('povo', {x:540,y:340,s:.85,robe:'#5f8a3a',hair:'#222',mood:'scared',arms:'hold',flip:true});
      r.char('jonas', Object.assign({x:400,y:350,s:1.15,mood:'scared',arms:'down'},JONAS));
      [[320,250],[470,240],[400,215]].forEach(([x,y],i)=>r.add(`<ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#e7e1d1" stroke="${OL}" stroke-width="3"/>`, [x-14,y-11,28,22], { depth:.85, anim:[['bob',-22,.8+i*.15]] }));
      return r; },

    lancar(){ const r = rig(); r.amb='storm'; r.fx='rain';
      r.bg = sky('m'+SCN.uid(),[[0,'#2a3644'],[1,'#6d8194']]);
      r.add(cloud(60,30,1.4,'#5d6875'), [50,15,170,60], { depth:.1, anim:[['drift',40,14]] });
      r.add(ship({x:420,y:220,s:1,crew: P(Object.assign({x:30,y:0,s:.6,mood:'sad',arms:'hold',flip:true},HIRAO)) + P(Object.assign({x:-5,y:0,s:.6,mood:'sad',arms:'pray',flip:true},CAP))}), [370,60,320,240], { depth:.45, anim:[['rock',4,8,5]] });
      r.wave(310,'#2c4a63',8,26,{depth:.5});
      r.add(P(Object.assign({x:300,y:250,s:.8,mood:'sleep',arms:'up'},JONAS)), cbox(300,250,.8), { char:'jonas', depth:.6, anim:[['dive']] });
      r.add([0,1,2,3,4].map(i=>`<path d="M${270+i*14} 330 q${-10+i*5} -40 ${-4+i*3} -60" stroke="#e8f6ff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join(''), [250,262,90,72], { depth:.6, anim:[['splash']] });
      r.wave(345,'#1c3448',10,20,{depth:.7,rev:true});
      return r; },

    calmaria(){ const r = rig(); r.amb='calm';
      r.bg = sky('m'+SCN.uid(),[[0,'#ffcf8a'],[.6,'#ffe9c2'],[1,'#bfe3e8']]);
      r.add(sun(400,230,70), [290,120,220,220], { depth:.05, anim:[['bob',5,9]] });
      r.wave(300,'#7fbcc9',18,5,{depth:.35});
      r.add(ship({x:280,y:262,s:.95,crew: P(Object.assign({x:20,y:0,s:.58,mood:'pray',arms:'pray'},HIRAO)) + P(Object.assign({x:190,y:0,s:.58,mood:'pray',arms:'pray',flip:true},CAP)) + `<rect x="128" y="-22" width="26" height="22" fill="#9a8a70" stroke="${OL}" stroke-width="3"/>`}), [240,110,280,220], { depth:.5, anim:[['bob',4,4.5]] });
      [0,1,2].forEach(i=>r.add(`<circle cx="0" cy="0" r="${10+i*3}" fill="#fff" fill-opacity=".75"/>`, [-16,-16,32,32], { depth:.5, pos:[414,228], anim:[['smoke',4,i*1.3]] }));
      r.wave(335,'#5aa3b5',22,4,{depth:.6,rev:true});
      return r; },

    peixe(){ const r = rig(); r.amb='underwater'; r.fx='bubbles';
      r.bg = sky('m'+SCN.uid(),[[0,'#1f6f8f'],[1,'#062033']]);
      r.add([120,260,420,560,690].map((x,i)=>`<path d="M${x} -20 L${x+70} -20 L${x+160+i*10} 520 L${x+40} 520Z" fill="#e8f8ff" fill-opacity=".12"/>`).join(''), [100,-20,820,540], { depth:.1, anim:[['glow']] });
      [60,140,700,740].forEach((x,i)=>r.add(`<path d="M${x} 500 q-20 -60 0 -120 q20 -50 0 -100" fill="none" stroke="#2f8a5a" stroke-width="10" stroke-linecap="round"/>`, [x-30,270,60,240], { depth:.9, anim:[['sway',6,4+i*.6,'50% 100%']] }));
      r.add('', [0,0,W,H], { depth:.55, group:[
        { inner: fish({x:330,y:140,s:.85,mouth:'open',part:'body'}), box:[320,110,410,220] },
        { inner: fish({x:330,y:140,s:.85,part:'tail'}), box:[700,160,96,146], anim:[['sway',10,1.6,'4% 51%']] }
      ], anim:[['swim',24,10,7]] });
      r.add(P(Object.assign({x:200,y:300,s:.75,mood:'scared',arms:'up'},JONAS)), cbox(200,300,.75), { char:'jonas', depth:.7, anim:[['bob',14,3],['tilt',4,3.4,'50% 60%']] });
      return r; },

    barriga(){ const r = rig(); r.amb='belly'; r.fx='bubbles';
      r.bg = sky('m'+SCN.uid(),[[0,'#5a1f2e'],[1,'#1f0a12']]) + [0,1,2,3,4,5].map(i=>`<path d="M${60+i*130} 0 Q${100+i*130} 250 ${60+i*130} 500" fill="none" stroke="#7a3446" stroke-width="22" stroke-linecap="round" opacity=".7"/>`).join('') + `<ellipse cx="400" cy="450" rx="430" ry="80" fill="#3a1220"/>`;
      r.add(`<circle cx="400" cy="290" r="150" fill="var(--accent)" fill-opacity=".22"/>`, [250,140,300,300], { depth:.4, anim:[['glow'],['pulse',1.06,3]] });
      r.char('jonas', Object.assign({x:400,y:420,s:1.15,mood:'pray',arms:'pray'},JONAS), { box:[300,240,200,195] });
      r.add(`<path d="M378 312 q22 -20 44 0" fill="none" stroke="#2f8a5a" stroke-width="6" stroke-linecap="round"/>`, [372,296,56,20], { depth:.85, anim:[['breathe']] });
      return r; },

    oracao(){ const r = rig(); r.amb='belly'; r.fx='bubbles';
      r.bg = sky('m'+SCN.uid(),[[0,'#5a1f2e'],[1,'#1f0a12']]) + [0,1,2,3,4,5].map(i=>`<path d="M${60+i*130} 0 Q${100+i*130} 250 ${60+i*130} 500" fill="none" stroke="#7a3446" stroke-width="22" stroke-linecap="round" opacity=".5"/>`).join('');
      r.add([120,260,420,560,690].map((x,i)=>`<path d="M${x} -20 L${x+70} -20 L${x+160+i*10} 520 L${x+40} 520Z" fill="var(--accent)" fill-opacity=".14"/>`).join(''), [100,-20,820,540], { depth:.1, anim:[['glow']] });
      r.add(`<circle cx="400" cy="270" r="200" fill="var(--accent)" fill-opacity=".3"/>`, [200,70,400,400], { depth:.4, anim:[['glow'],['pulse',1.08,3.5]] });
      r.char('jonas', Object.assign({x:400,y:420,s:1.2,mood:'happy',arms:'up'},JONAS), { anim:[['breathe'],['bob',-6,1.8]] });
      return r; },

    praia(){ const r = rig(); r.amb='beach';
      r.bg = sky('m'+SCN.uid(),[[0,'#9fdcf2'],[1,'#fff1d2']]) + sun(150,110,50);
      r.add(cloud(500,60,.9), [490,46,110,44], { depth:.12, anim:[['drift',40,20]] });
      r.add(gull(0,0), [-6,-10,44,20], { depth:.2, anim:[['fly',[-60,90],[900,120],18]] });
      r.wave(270,'#4aa3c9',16,8,{depth:.3});
      r.add(fish({x:430,y:170,s:.6,mouth:'open'}), [420,150,340,160], { depth:.4, anim:[['bob',8,3]] });
      r.add(`<path d="M0 330 Q260 290 520 320 T800 310 V500 H0Z" fill="#f0d79a" stroke="${OL}" stroke-width="3"/>`, [-4,286,808,220], { depth:.8 });
      r.add(`<g transform="translate(330 360) rotate(-12)">${P(Object.assign({x:0,y:0,s:.9,mood:'scared',arms:'up'},JONAS))}</g>`, [230,200,200,175], { char:'jonas', depth:.85, anim:[['breathe']] });
      return r; },

    cidade(){ const r = rig(); r.amb='city';
      r.bg = sky('m'+SCN.uid(),[[0,'#f6c37a'],[1,'#fbe6c0']]) + sun(660,100,40) +
        `<path d="M300 220 L330 220 L330 180 L360 180 L360 140 L440 140 L440 180 L470 180 L470 220 L500 220 L500 250 L300 250Z" fill="#d9a35a" stroke="${OL}" stroke-width="3"/>` +
        `<rect x="0" y="240" width="800" height="110" fill="#c98f4a" stroke="${OL}" stroke-width="3"/>${Array.from({length:16},(_,i)=>`<rect x="${i*52}" y="226" width="30" height="16" fill="#c98f4a" stroke="${OL}" stroke-width="3"/>`).join('')}` +
        `<path d="M340 350 V280 a60 60 0 0 1 120 0 V350Z" fill="#5a3a22" stroke="${OL}" stroke-width="3"/><rect x="0" y="350" width="800" height="150" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>` +
        `<path d="M60 360 L180 360 L170 300 L70 300Z" fill="#b84a3a" stroke="${OL}" stroke-width="3"/><path d="M620 360 L740 360 L730 300 L630 300Z" fill="#3a7ab8" stroke="${OL}" stroke-width="3"/>`;
      r.char('jonas', Object.assign({x:400,y:430,s:1.05,mood:'angry',arms:'up'},JONAS));
      r.char('povo', {x:200,y:470,s:.9,robe:'#8a4fa0',hair:'#111',beard:false,mood:'scared',arms:'hold'});
      r.char('povo', {x:600,y:470,s:.9,robe:'#3a8a6a',hair:'#3a2a1a',mood:'scared',arms:'down',flip:true});
      r.char('povo', {x:100,y:480,s:.8,robe:'#c9a23a',hair:'#222',mood:'calm',arms:'down'});
      r.char('povo', {x:700,y:485,s:.85,robe:'#a33a5a',hair:'#111',beard:false,mood:'sad',arms:'pray',flip:true});
      return r; },

    jejum(){ const r = rig(); r.amb='quiet';
      r.bg = sky('m'+SCN.uid(),[[0,'#b9b2a6'],[1,'#e2dccf']]) + `<rect x="0" y="230" width="800" height="120" fill="#a8977a" stroke="${OL}" stroke-width="3"/><rect x="0" y="350" width="800" height="150" fill="#cdbf9f" stroke="${OL}" stroke-width="3"/>`;
      [[120,440,'pray'],[260,460,'pray'],[400,430,'up'],[540,460,'pray'],[680,440,'pray']].forEach(([x,y,a],i)=>r.char('povo', {x,y,s:.9,sack:true,hair:['#111','#3a2a1a','#222','#5a3a22','#111'][i],beard:i%2===0,mood:'pray',arms:a,flip:i>2}));
      r.add(`<g transform="translate(330 470)"><ellipse cx="0" cy="0" rx="46" ry="26" fill="#8b7a5a" stroke="${OL}" stroke-width="3"/><circle cx="-46" cy="-10" r="16" fill="#c9b48a" stroke="${OL}" stroke-width="3"/><path d="M-30 20 v14 M30 20 v14" stroke="${OL}" stroke-width="5"/></g>`, [266,440,116,70], { depth:.9, anim:[['breathe']] });
      return r; },

    rei(){ const r = rig(); r.amb='quiet';
      r.bg = sky('m'+SCN.uid(),[[0,'#4a2f4f'],[1,'#7a5a6a']]) + [80,240,560,720].map(x=>`<rect x="${x-24}" y="40" width="48" height="330" fill="#c9a26a" stroke="${OL}" stroke-width="3"/><rect x="${x-34}" y="30" width="68" height="20" fill="#b38a52" stroke="${OL}" stroke-width="3"/>`).join('') +
        `<rect x="0" y="370" width="800" height="130" fill="#6a4a3a" stroke="${OL}" stroke-width="3"/><path d="M330 370 L330 200 Q400 160 470 200 L470 370Z" fill="#c9393a" stroke="${OL}" stroke-width="3" opacity=".55"/><ellipse cx="400" cy="430" rx="110" ry="26" fill="#8a8a8a" stroke="${OL}" stroke-width="3"/>` +
        `<g transform="translate(520 420) rotate(25)"><path d="M-16 0 L-16 -14 L-8 -6 L0 -18 L8 -6 L16 -14 L16 0Z" fill="#f2c94c" stroke="${OL}" stroke-width="2.4"/></g><path d="M560 430 q40 -30 90 -10 l-10 30 q-40 -10 -80 -20Z" fill="#7a2a6a" stroke="${OL}" stroke-width="3"/>`;
      r.char('rei', {x:400,y:430,s:1.15,sack:true,hair:'#222',beardC:'#333',mood:'pray',arms:'pray'});
      r.char('povo', {x:180,y:440,s:.85,robe:'#3a5a8a',hair:'#111',mood:'sad',arms:'hold'});
      r.char('povo', {x:640,y:440,s:.85,robe:'#3a5a8a',hair:'#111',mood:'sad',arms:'pray',flip:true});
      return r; },

    amanhecer(){ const r = rig(); r.amb='dawn';
      r.bg = sky('m'+SCN.uid(),[[0,'#ff9e6a'],[.5,'#ffd59a'],[1,'#fff0d6']]);
      r.add(sun(400,300,110), [230,130,340,340], { depth:.05, anim:[['rise']] });
      r.add(`<path d="M300 260 L330 260 L330 220 L360 220 L360 180 L440 180 L440 220 L470 220 L470 260 L500 260 L500 300 L300 300Z" fill="#c98f4a" stroke="${OL}" stroke-width="3"/><rect x="0" y="290" width="800" height="70" fill="#b8803e" stroke="${OL}" stroke-width="3"/><rect x="0" y="360" width="800" height="140" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>`, [-4,176,808,330], { depth:.6 });
      r.add(gull(0,0)+gull(50,25), [-6,-10,100,50], { depth:.2, anim:[['fly',[-120,80],[900,50],20]] });
      [[130,450,'#8a4fa0'],[270,470,'#3a8a6a'],[420,455,'#c9a23a'],[560,470,'#a33a5a'],[690,450,'#3a7ab8']].forEach(([x,y,c],i)=>r.char('povo', {x,y,s:.85,robe:c,hair:'#222',beard:i%2===1,mood:'happy',arms:'up',flip:i>2}, { anim:[['breathe'],['jump',.5+i*.07]] }));
      return r; },

    colina(){ const r = rig(); r.amb='hill';
      r.bg = sky('m'+SCN.uid(),[[0,'#8fd3f4'],[1,'#fbe1b0']]) + sun(660,90,42) +
        `<g opacity=".55"><rect x="520" y="250" width="200" height="40" fill="#c98f4a" stroke="${OL}" stroke-width="2"/><path d="M590 250 L600 230 L640 230 L650 250Z" fill="#d9a35a" stroke="${OL}" stroke-width="2"/></g>` +
        `<path d="M0 330 Q260 220 520 300 T800 290 V500 H0Z" fill="#c9a86a" stroke="${OL}" stroke-width="3"/><path d="M120 330 L120 230 M260 330 L260 230 M110 232 L270 232" stroke="#7a4f2c" stroke-width="8" stroke-linecap="round"/><path d="M110 232 Q190 205 270 232" fill="none" stroke="#5f8a3a" stroke-width="10" stroke-linecap="round"/>`;
      r.add('', [0,0,W,H], { depth:.7, grow:'285px 335px', group:[
        { inner:`<path d="M300 335 C 310 260, 290 220, 280 160" fill="none" stroke="#3f7a2a" stroke-width="8" stroke-linecap="round"/>`, box:[270,150,50,190] },
        ...[[230,170,-25],[300,150,20],[250,210,-10],[320,200,30],[190,200,-35]].map(([x,y,rot],i)=>({ inner:`<ellipse cx="${x}" cy="${y}" rx="52" ry="22" fill="#62a83a" stroke="${OL}" stroke-width="3" transform="rotate(${rot} ${x} ${y})"/>`, box:[x-60,y-40,120,80], anim:[['sway',4,3+i*.4,'50% 50%']] }))
      ]});
      r.char('jonas', Object.assign({x:200,y:340,s:1.05,mood:'angry',arms:'cross'},JONAS));
      return r; },

    sol(){ const r = rig(); r.amb='hot';
      r.bg = sky('m'+SCN.uid(),[[0,'#ffb35a'],[1,'#ffe0a0']]);
      r.add(sun(560,130,90,'#ffcc33'), [420,-10,280,280], { depth:.05, anim:[['pulse',1.06,4]] });
      [0,1,2,3,4].forEach(i=>r.add(`<path d="M${60+i*30} ${100+i*45} q40 -14 80 0 t80 0 t80 0" fill="none" stroke="#c4561e" stroke-width="3" stroke-opacity=".45" stroke-linecap="round"/>`, [50+i*30,80+i*45,260,30], { depth:.2, anim:[['drift',14,2.6+i*.3]] }));
      r.add(`<path d="M0 330 Q260 220 520 300 T800 290 V500 H0Z" fill="#c9a86a" stroke="${OL}" stroke-width="3"/><path d="M120 330 L120 230 M260 330 L260 230 M110 232 L270 232" stroke="#7a4f2c" stroke-width="8" stroke-linecap="round"/><path d="M300 335 C 310 300, 330 290, 350 300" fill="none" stroke="#8a6d3b" stroke-width="7" stroke-linecap="round"/>${[[350,305],[330,318]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="18" ry="7" fill="#a08a50" stroke="${OL}" stroke-width="2.5"/>`).join('')}`, [-4,200,808,306], { depth:.6 });
      r.add(`<path d="M300 338 q8 -10 16 0 t16 0" fill="none" stroke="#d88aa0" stroke-width="7" stroke-linecap="round"/><circle cx="334" cy="336" r="2" fill="${OL}"/>`, [294,324,46,22], { depth:.7, anim:[['drift',6,1]] });
      r.char('jonas', Object.assign({x:200,y:345,s:1,mood:'sad',arms:'down'},JONAS));
      return r; },

    mapa(){ const r = rig(); r.amb='calm';
      r.bg = sky('m'+SCN.uid(),[[0,'#7cc7e8'],[1,'#4aa3c9']]) +
        `<path d="M0 330 C 120 300, 190 350, 300 320 S 420 270, 470 300 L 470 500 L 0 500Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/><path d="M470 150 C 560 130, 700 170, 800 150 V500 H 470 C 500 400, 470 300, 470 150Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/><path d="M0 0 H800 V150 C 700 170, 560 130, 470 150 C 360 170, 240 130, 0 170Z" fill="#d9bd88" stroke="${OL}" stroke-width="3"/>` +
        `<path d="M470 262 C 360 240, 200 250, 80 242" fill="none" stroke="${OL}" stroke-width="4" stroke-dasharray="10 10"/><path d="M480 258 C 560 240, 640 220, 700 212" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>` +
        `<g font-family="Anton,sans-serif" font-size="22" fill="${OL}"><circle cx="470" cy="262" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="440" y="300">JOPE</text><text x="660" y="190">NÍNIVE</text><circle cx="80" cy="242" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="40" y="225">TÁRSIS</text></g>`;
      r.add(`<circle cx="700" cy="212" r="12" fill="var(--accent)" stroke="${OL}" stroke-width="3"/>`, [684,196,32,32], { depth:.5, anim:[['pulse',1.25,1.2]] });
      r.add(ship({x:0,y:0,s:.25}), [-12,-40,70,58], { depth:.6, pos:[450,250], anim:[['sail']] });
      return r; },

    titulo(){ const r = rig(); r.amb='night'; r.fx='stars';
      r.bg = sky('m'+SCN.uid(),[[0,'#0b1d33'],[1,'#1f4f6f']]) + `<circle cx="620" cy="110" r="46" fill="#fff4cf" stroke="${OL}" stroke-width="3"/><circle cx="604" cy="100" r="8" fill="#e8dcb0"/>`;
      r.wave(330,'#2a5f80',18,12,{depth:.35});
      r.add('', [0,0,W,H], { depth:.5, group:[
        { inner: fish({x:190,y:250,s:.6,body:'#1c3c55',belly:'#2a5470',part:'body'}), box:[180,230,280,150] },
        { inner: fish({x:190,y:250,s:.6,part:'tail',body:'#1c3c55'}), box:[450,262,70,108], anim:[['sway',10,1.8,'6% 50%']] }
      ], anim:[['swim',50,14,12]] });
      r.wave(370,'#173a52',22,10,{depth:.6,rev:true});
      return r; },

    pergunta(){ const r = rig(); r.amb='night'; r.fx='stars';
      r.bg = sky('m'+SCN.uid(),[[0,'#0b1430'],[1,'#3a2a5a']]) + Array.from({length:40},(_,i)=>`<rect x="${380+(i*37)%400}" y="${300-(i%5)*14}" width="${18+(i%3)*10}" height="${30+(i%5)*14}" fill="#1a1530" stroke="${OL}" stroke-width="2"/><rect x="${386+(i*37)%400}" y="${306-(i%5)*14}" width="5" height="7" fill="#ffd77a" opacity="${.4+(i%3)*.3}"/>`).join('') +
        `<path d="M0 360 Q220 260 420 350 V500 H0Z" fill="#14102a" stroke="${OL}" stroke-width="3"/>`;
      r.char('jonas', Object.assign({x:220,y:320,s:.9,mood:'sad',arms:'down'},JONAS));
      return r; }
  };
  SC.mapa2 = () => { const r = rig(); r.amb = 'calm';
    r.bg = sky('m'+SCN.uid(),[[0,'#7cc7e8'],[1,'#4aa3c9']]) +
      `<path d="M0 330 C 120 300, 190 350, 300 320 S 420 270, 470 300 L 470 500 L 0 500Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/><path d="M470 150 C 560 130, 700 170, 800 150 V500 H 470 C 500 400, 470 300, 470 150Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/><path d="M0 0 H800 V150 C 700 170, 560 130, 470 150 C 360 170, 240 130, 0 170Z" fill="#d9bd88" stroke="${OL}" stroke-width="3"/>` +
      `<g font-family="Anton,sans-serif" font-size="22" fill="${OL}"><circle cx="470" cy="262" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="440" y="300">JOPE</text><circle cx="700" cy="212" r="11" fill="var(--accent)" stroke="${OL}" stroke-width="3"/><text x="660" y="190">NÍNIVE</text><circle cx="80" cy="242" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="40" y="225">TÁRSIS</text></g>`;
    r.wave(520,'#4aa3c9',20,4,{depth:.2});
    return r; };
  SC.tempestade2 = () => SC.tempestade({ jonas:true, noCrates:true });
  SC.tempestade3 = () => SC.tempestade({ noCrates:true });
  SC.peixe2 = () => { const r = rig(); r.amb='underwater'; r.fx='bubbles';
    r.bg = sky('m'+SCN.uid(),[[0,'#2a86a8'],[1,'#0a3048']]);
    r.add([120,260,420,560,690].map((x,i)=>`<path d="M${x} -20 L${x+70} -20 L${x+160+i*10} 520 L${x+40} 520Z" fill="#e8f8ff" fill-opacity=".16"/>`).join(''), [100,-20,820,540], { depth:.1, anim:[['glow']] });
    [60,140,700,740].forEach((x,i)=>r.add(`<path d="M${x} 500 q-20 -60 0 -120 q20 -50 0 -100" fill="none" stroke="#2f8a5a" stroke-width="10" stroke-linecap="round"/>`, [x-30,270,60,240], { depth:.9, anim:[['sway',6,4+i*.6,'50% 100%']] }));
    r.add('', [0,0,W,H], { depth:.55, group:[
      { inner: fish({x:150,y:150,s:.95,mouth:'closed',part:'body'}), box:[140,120,450,240] },
      { inner: fish({x:150,y:150,s:.95,part:'tail'}), box:[565,175,104,163], anim:[['sway',12,1.3,'3% 50%']] }
    ], anim:[['swim',30,12,6]] });
    return r; };
  SC.trono = () => { const r = SC.rei();
    r.bg = r.bg.replace(/<g transform="translate\(520 420\) rotate\(25\)">[\s\S]*?<\/g><path d="M560 430[^>]*\/>/, '').replace('<ellipse cx="400" cy="430" rx="110" ry="26" fill="#8a8a8a" stroke="#1b1b1b" stroke-width="3"/>', '<ellipse cx="575" cy="455" rx="70" ry="18" fill="#8a8a8a" stroke="#1b1b1b" stroke-width="3"/><rect x="350" y="300" width="100" height="130" rx="8" fill="#c9a23a" stroke="#1b1b1b" stroke-width="3"/>');
    r.layers = r.layers.map(L => L.char === 'rei' ? Object.assign({}, L, { inner: P({x:400,y:430,s:1.15,robe:'#7a2a6a',hair:'#222',beardC:'#333',crown:true,mood:'calm',arms:'down'}) }) : L);
    return r; };
  SC.planta = SC.colina;
  SC.colina0 = () => { const r = SC.colina(); r.layers = r.layers.filter(l => !l.grow); return r; };

  /* ---------- animações (todas com easing senoidal = fluidas) ---------- */
  const rnd = (a,b) => a + Math.random()*(b-a);
  function animate(el, a, tws){
    const [k, p1, p2, p3, p4] = a; const S = { repeat:-1, yoyo:true, ease:'sine.inOut' };
    const push = t => tws.push(t);
    switch(k){
      case 'bob': push(G.to(el, Object.assign({ y:p1, duration:p2||3, delay:-rnd(0,p2||3) }, S))); break;
      case 'tilt': G.set(el,{transformOrigin:p3||'50% 100%'}); push(G.fromTo(el,{rotation:-p1},Object.assign({ rotation:p1, duration:p2 }, S))); break;
      case 'rock': G.set(el,{transformOrigin:'50% 90%'}); push(G.fromTo(el,{rotation:-p1},Object.assign({ rotation:p1, duration:p3 }, S))); push(G.to(el, Object.assign({ y:p2, duration:p3/2 }, S))); break;
      case 'drift': push(G.to(el, Object.assign({ x:p1, duration:p2, delay:-rnd(0,p2) }, S))); break;
      case 'wave': push(G.fromTo(el, { x: p2 ? -200 : 0 }, { x: p2 ? 0 : -200, duration:p1, repeat:-1, ease:'none' })); break;
      case 'breathe': G.set(el,{transformOrigin:'50% 100%'}); push(G.to(el, Object.assign({ scaleY:1.022, scaleX:.99, duration:rnd(1.6,2.4), delay:-rnd(0,2) }, S))); break;
      case 'swing': G.set(el,{transformOrigin:p3}); push(G.fromTo(el,{rotation:-p1},Object.assign({ rotation:p1, duration:p2 }, S))); break;
      case 'sway': G.set(el,{transformOrigin:p3||'50% 100%'}); push(G.fromTo(el,{rotation:-p1},Object.assign({ rotation:p1, duration:p2, delay:-rnd(0,p2) }, S))); break;
      case 'swim': push(G.to(el, Object.assign({ x:-p1, duration:p3, }, S))); push(G.to(el, Object.assign({ y:p2, duration:p3*.55 }, S))); break;
      case 'glow': push(G.fromTo(el,{opacity:.6},Object.assign({ opacity:1, duration:2.6 }, S))); break;
      case 'pulse': push(G.to(el, Object.assign({ scale:p1, duration:p2, transformOrigin:'50% 50%' }, S))); break;
      case 'jump': push(G.to(el, { y:-16, duration:p1, repeat:-1, yoyo:true, ease:'power1.out', delay:-rnd(0,1) })); break;
      case 'fly': push(G.fromTo(el, { x:p1[0], y:p1[1] }, { x:p2[0], y:p2[1], duration:p3, repeat:-1, ease:'none', delay:-rnd(0,p3) })); break;
      case 'float': push(G.fromTo(el, { x:0, y:0, opacity:0, scale:.6 }, { keyframes:[{opacity:1, duration:.4},{x:28, y:-80, opacity:0, scale:1.2, duration:p1-.4, ease:'sine.out'}], repeat:-1, delay:p2 })); break;
      case 'smoke': push(G.fromTo(el, { y:0, scale:.5, opacity:.9 }, { y:-80, scale:1.5, opacity:0, duration:p1, repeat:-1, ease:'sine.out', delay:p2 })); break;
      case 'fall': push(G.timeline({repeat:-1, repeatDelay:.6}).fromTo(el,{x:0,y:0,rotation:0,opacity:1},{x:80,y:200,rotation:80,duration:2.2,ease:'power2.in'}).to(el,{opacity:0,duration:.3},'-=.3')); break;
      case 'dive': push(G.timeline({repeat:-1, repeatDelay:.8}).fromTo(el,{y:-30,rotation:0,opacity:1},{y:120,rotation:12,duration:2.4,ease:'power2.in'}).to(el,{opacity:0,duration:.4},'-=.4')); break;
      case 'splash': G.set(el,{transformOrigin:'50% 100%'}); push(G.timeline({repeat:-1, repeatDelay:.8}).fromTo(el,{scaleY:0,opacity:0},{scaleY:0,opacity:0,duration:2.1}).to(el,{scaleY:1,opacity:1,duration:.35,ease:'power2.out'}).to(el,{opacity:0,duration:.6})); break;
      case 'rise': push(G.from(el, { y:150, duration:5, ease:'power2.out' })); break;
      case 'sail': push(G.fromTo(el, { x:0 }, { x:-380, duration:7, repeat:-1, ease:'sine.inOut', repeatDelay:1 })); push(G.to(el, { y:-8, duration:.9, repeat:-1, yoyo:true, ease:'sine.inOut' })); break;
    }
  }

  /* ---------- efeitos em canvas (chuva, bolhas, estrelas) ---------- */
  function fxCanvas(kind, host){
    const c = document.createElement('canvas'); c.className = 'mfx'; host.appendChild(c);
    const ctx = c.getContext('2d'); const k = Math.min(2, (window.devicePixelRatio||1) * 1.2);
    c.width = W*k; c.height = H*k; ctx.scale(k,k);
    const N = kind==='rain' ? 140 : kind==='bubbles' ? 26 : 70;
    const ps = Array.from({length:N}, () => ({ x:rnd(-40,W+40), y:rnd(0,H), v:kind==='rain'?rnd(9,14):rnd(.4,1.1), r:rnd(2,7), p:rnd(0,6.28) }));
    let raf, last = performance.now();
    (function loop(now){
      const dt = Math.min(50, now-last)/16.67; last = now;
      ctx.clearRect(0,0,W,H);
      if (kind==='rain'){ ctx.strokeStyle='rgba(205,220,235,.45)'; ctx.lineWidth=2; ctx.lineCap='round'; ctx.beginPath();
        ps.forEach(p=>{ p.y += p.v*dt; p.x -= p.v*.35*dt; if (p.y>H){ p.y=-20; p.x=rnd(-40,W+80); } ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+4,p.y-14); }); ctx.stroke(); }
      else if (kind==='bubbles'){ ps.forEach(p=>{ p.y -= p.v*dt; p.p += .03*dt; if (p.y<-20){ p.y=H+20; p.x=rnd(0,W); } const x = p.x + Math.sin(p.p)*6; ctx.beginPath(); ctx.arc(x,p.y,p.r,0,6.28); ctx.fillStyle='rgba(255,255,255,.12)'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='rgba(232,246,255,.7)'; ctx.stroke(); }); }
      else { ps.forEach(p=>{ p.p += .02*dt; const a = .35 + .65*(.5+.5*Math.sin(p.p)); ctx.globalAlpha=a; ctx.fillStyle='#fff8e1'; ctx.beginPath(); ctx.arc(p.x, p.y*.46, p.r*.25, 0, 6.28); ctx.fill(); }); ctx.globalAlpha=1; }
      raf = requestAnimationFrame(loop);
    })(last);
    return () => cancelAnimationFrame(raf);
  }

  /* ---------- Stage ---------- */
  class Stage {
    constructor(host, opts={}){
      this.alignY = opts.alignY || 'center';
      this.host = host; host.classList.add('mstage');
      this.world = document.createElement('div'); this.world.className = 'mworld'; host.appendChild(this.world);
      this.cur = null; this.fit(); this.ro = new ResizeObserver(()=>this.fit()); this.ro.observe(host);
    }
    fit(){ const w = this.host.clientWidth, h = this.host.clientHeight; if (!w||!h) return;
      // área segura (760x440 do mundo) sempre visível; o resto pode cortar ou sobrar
      const s = Math.min(Math.max(w/W, h/H), w/(this.safeW||760), h/(this.safeH||440));
      this.fitInfo = { s, ox:(w-W*s)/2, oy: this.alignY === 'bottom' ? (h-H*s) : (h-H*s)/2 };
      G.set(this.world, { scale:s, x:this.fitInfo.ox, y:this.fitInfo.oy, transformOrigin:'0 0' }); }
    w2s(x, y){ const f = this.fitInfo || { s:1, ox:0, oy:0 }; return [f.ox + x*f.s, f.oy + y*f.s]; }
    build(name){
      const def = (SC[name]||SC.titulo)();
      const root = document.createElement('div'); root.className = 'mscene';
      const cam = document.createElement('div'); cam.className = 'mcam'; root.appendChild(cam);
      cam.innerHTML = `<div class="mlayer" style="left:0;top:0;width:${W}px;height:${H}px">${svgBox([0,0,W,H], def.bg)}</div>`;
      const tws = [], killers = [], items = [];
      const mk = (L, parent) => {
        const outer = document.createElement('div'); outer.className = 'mlayer';
        const b = L.box, pos = L.pos;
        Object.assign(outer.style, { left:(pos?pos[0]+b[0]:b[0])+'px', top:(pos?pos[1]+b[1]:b[1])+'px', width:b[2]+'px', height:b[3]+'px' });
        const inner = document.createElement('div'); inner.className = 'minner'; outer.appendChild(inner);
        if (L.group) { inner.style.cssText='position:absolute;inset:0'; L.group.forEach(ch => mk(Object.assign({}, ch, { box:[ch.box[0]-b[0], ch.box[1]-b[1], ch.box[2], ch.box[3]], inner: ch.inner, vb: ch.box }), inner)); }
        else inner.innerHTML = svgBox(L.vb || b, L.inner);
        if (L.char) outer.dataset.char = L.char;
        if (L.tag) outer.dataset.tag = L.tag;
        if (L.bolt) { outer.style.opacity = 0; outer.classList.add('mbolt'); }
        (L.anim||[]).forEach(a => animate(inner, a, tws));
        if (L.grow) tws.push(G.from(inner, { scaleY:0, scaleX:.2, transformOrigin:L.grow, duration:3, ease:'power2.out' }));
        parent.appendChild(outer); if (parent === cam) items.push({ el:outer, depth:L.depth||.5 });
      };
      def.layers.forEach(L => mk(L, cam));
      if (def.fx) killers.push(fxCanvas(def.fx, root));
      if (def.flash) {
        const fl = document.createElement('div'); fl.className = 'mflash'; root.appendChild(fl);
        const bolt = cam.querySelector('.mbolt');
        const tl = G.timeline({ repeat:-1, repeatDelay:4.5 });
        tl.to([fl, bolt], { opacity:.8, duration:.08 }).to([fl,bolt], { opacity:.05, duration:.12 }).to([fl,bolt], { opacity:.6, duration:.07 }).to([fl,bolt], { opacity:0, duration:.9, ease:'power2.out' });
        tl.eventCallback('onRepeat', () => window.Sound && Sound.sfx('thunder'));
        tws.push(tl);
      }
      return { name, def, root, cam, items, tws, killers };
    }
    show(name, opts={}){
      const sc = this.build(name);
      this.world.appendChild(sc.root);
      const old = this.cur; this.cur = sc;
      if (opts.instant || !old) { G.set(sc.root, { opacity:1 }); if (old) this.kill(old); }
      else { G.fromTo(sc.root, { opacity:0, scale:1.04, transformOrigin:'50% 50%' }, { opacity:1, scale:1, duration:1.1, ease:'power2.inOut' }); G.to(old.root, { opacity:0, duration:1.1, ease:'power2.inOut', onComplete:()=>this.kill(old) }); }
      if (!opts.instant && old) old.dying = true;
      this.camera(opts.cam || 'idle');
      if (window.Sound && opts.sound !== false) Sound.ambient(sc.def.amb);
      return sc;
    }
    camera(c){
      const sc = this.cur; if (sc.camTw) sc.camTw.kill();
      const CAMS = { idle:[{x:8,y:0,s:1.02},{x:-8,y:3,s:1.02}], in:[{x:0,y:0,s:1},{x:-14,y:6,s:1.16}], out:[{x:-10,y:6,s:1.18},{x:0,y:0,s:1}], pl:[{x:30,y:0,s:1.12},{x:-30,y:0,s:1.12}], pr:[{x:-30,y:0,s:1.12},{x:30,y:0,s:1.12}] };
      const [a,b] = CAMS[c] || CAMS.idle; sc.camA = a; sc.camB = b;
      this.applyCam(a);
      if (c === 'idle') { const st = {p:0}; sc.camTw = G.to(st, { p:1, duration:16, repeat:-1, yoyo:true, ease:'sine.inOut', onUpdate:()=>this.setProgress(st.p) }); }
    }
    setProgress(p){ const sc = this.cur; if (!sc || !sc.camA) return; const e = p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2; const a=sc.camA, b=sc.camB; this.applyCam({ x:a.x+(b.x-a.x)*e, y:a.y+(b.y-a.y)*e, s:a.s+(b.s-a.s)*e }); }
    applyCam(c){
      const sc = this.cur; if (sc.lastS !== c.s) { G.set(sc.cam, { scale:c.s, transformOrigin:'50% 50%', force3D:true }); sc.lastS = c.s; }
      sc.items.forEach(it => G.set(it.el, { x:c.x*(it.depth*1.6), y:c.y*(it.depth*1.6), force3D:true }));
    }
    calm(f){ if (this.cur) this.cur.tws.forEach(t => t.timeScale(f)); }
    mouth(id, open){ if (!this.cur) return; this.cur.cam.querySelectorAll(`[data-char="${id}"]`).forEach((el,i) => { if (id==='povo' && i>1) return; el.classList.toggle('talk', open); }); }
    has(id){ return !!(this.cur && this.cur.cam.querySelector(`[data-char="${id}"]`)); }
    kill(sc){ sc.tws.forEach(t=>t.kill()); sc.killers.forEach(k=>k()); if (sc.camTw) sc.camTw.kill(); sc.root.remove(); }
    destroy(){ if (this.cur) this.kill(this.cur); this.world.querySelectorAll('.mscene').forEach(n=>n.remove()); this.ro.disconnect(); }
  }

  /* ---------- peixinho da tela inicial ---------- */
  function miniFish(host){
    host.innerHTML = `<div class="mf-sea"></div><div class="mf-fish"><svg viewBox="0 0 120 70" width="100%" height="100%"><path d="M8 36 C 18 10, 70 6, 92 32 C 70 60, 20 60, 8 36Z" fill="var(--accent)" stroke="#111" stroke-width="3"/><circle cx="28" cy="30" r="5" fill="#111"/><circle cx="26.5" cy="28.5" r="1.6" fill="#fff"/><path d="M14 42 q8 5 16 1" fill="none" stroke="#111" stroke-width="2.5" stroke-linecap="round"/></svg><div class="mf-tail"><svg viewBox="0 0 40 50" width="100%" height="100%"><path d="M2 25 L36 4 Q28 25 36 46Z" fill="var(--accent)" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg></div></div><div class="mf-wave"><svg viewBox="0 0 400 40" width="100%" height="100%" preserveAspectRatio="none"><path d="M0 20 ${Array.from({length:8},()=>'q12.5 -10 25 0 t25 0').join(' ')} V40 H0Z" fill="#0a2338" stroke="#111" stroke-width="2"/></svg></div>`;
    const tw = [
      G.to(host.querySelector('.mf-fish'), { y:-5, duration:1.6, repeat:-1, yoyo:true, ease:'sine.inOut' }),
      G.to(host.querySelector('.mf-fish'), { x:-6, rotation:-3, duration:2.6, repeat:-1, yoyo:true, ease:'sine.inOut' }),
      G.fromTo(host.querySelector('.mf-tail'), { rotation:-16 }, { rotation:16, duration:.55, repeat:-1, yoyo:true, ease:'sine.inOut', transformOrigin:'5% 50%' }),
      G.fromTo(host.querySelector('.mf-wave'), { x:0 }, { x:'-50%', duration:6, repeat:-1, ease:'none' })
    ];
    return () => tw.forEach(t=>t.kill());
  }

  window.Motion = { Stage, miniFish, scenes: Object.keys(SC) };
})();
