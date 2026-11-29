/* Cenas cartoon 2D em SVG (800x500). Animações suaves por CSS (classes a-*). */
(function(){
  const OL = '#1b1b1b';            // contorno
  const SK = '#d9a273', SK2 = '#b9805a';
  let uid = 0;

  /* ---------- personagem ---------- */
  function P(o){
    o = Object.assign({ x:0, y:0, s:1, robe:'#2f6f8f', skin:SK, hair:'#2b1d14', beard:true, beardC:null, cap:null, mood:'calm', arms:'down', flip:false, crown:false, sack:false, cls:'' }, o);
    const robe = o.sack ? '#8b7a5a' : o.robe;
    const bc = o.beardC || o.hair;
    const sw = `stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const arm = { down:[[-18,-64,-27,-30],[18,-64,27,-30]], up:[[-18,-64,-36,-112],[18,-64,36,-112]], pray:[[-18,-64,-3,-74],[18,-64,3,-74]], point:[[-18,-64,-27,-30],[18,-64,58,-84]], row:[[-18,-64,30,-46],[18,-64,44,-46]], hold:[[-18,-64,-30,-56],[18,-64,30,-56]], cross:[[-18,-64,12,-52],[18,-64,-12,-52]], wave:[[-18,-64,-27,-30],[18,-64,40,-108]] }[o.arms] || [];
    const eyes = {
      calm:`<circle cx="-7" cy="-94" r="2.6" fill="${OL}"/><circle cx="7" cy="-94" r="2.6" fill="${OL}"/>`,
      scared:`<ellipse cx="-7" cy="-95" rx="4.5" ry="5.5" fill="#fff" ${sw} stroke-width="2"/><ellipse cx="7" cy="-95" rx="4.5" ry="5.5" fill="#fff" ${sw} stroke-width="2"/><circle cx="-7" cy="-95" r="1.6" fill="${OL}"/><circle cx="7" cy="-95" r="1.6" fill="${OL}"/><path d="M-12 -104 l8 -3 M12 -104 l-8 -3" ${sw} stroke-width="2.4"/>`,
      angry:`<circle cx="-7" cy="-93" r="2.6" fill="${OL}"/><circle cx="7" cy="-93" r="2.6" fill="${OL}"/><path d="M-13 -102 l10 4 M13 -102 l-10 4" ${sw} stroke-width="3"/>`,
      sad:`<circle cx="-7" cy="-93" r="2.4" fill="${OL}"/><circle cx="7" cy="-93" r="2.4" fill="${OL}"/><path d="M-12 -99 l9 -3 M12 -99 l-9 -3" ${sw} stroke-width="2.4"/>`,
      happy:`<path d="M-11 -93 q4 -5 8 0 M3 -93 q4 -5 8 0" fill="none" ${sw} stroke-width="2.6"/>`,
      sleep:`<path d="M-11 -93 q4 4 8 0 M3 -93 q4 4 8 0" fill="none" ${sw} stroke-width="2.6"/>`,
      pray:`<path d="M-11 -93 q4 3 8 0 M3 -93 q4 3 8 0" fill="none" ${sw} stroke-width="2.6"/>`
    }[o.mood];
    const mouth = { calm:'M-4 -82 h8', scared:'', angry:'M-6 -80 q6 -5 12 0', sad:'M-6 -80 q6 -5 12 0', happy:'M-7 -84 q7 7 14 0', sleep:'M-3 -82 h6', pray:'M-3 -82 h6' }[o.mood];
    const mouthEl = o.mood==='scared' ? `<ellipse cx="0" cy="-81" rx="3.6" ry="4.6" fill="#5a1e1e" ${sw} stroke-width="2"/>` : `<path d="${mouth}" fill="none" ${sw} stroke-width="2.6"/>`;
    return `<g class="${o.cls}"><g transform="translate(${o.x} ${o.y}) scale(${o.flip?-o.s:o.s} ${o.s})">
      <ellipse cx="0" cy="2" rx="30" ry="6" fill="#000" opacity=".18"/>
      <rect x="-15" y="-14" width="10" height="14" rx="4" fill="${SK2}" ${sw}/><rect x="5" y="-14" width="10" height="14" rx="4" fill="${SK2}" ${sw}/>
      ${arm.map(a=>`<path d="M${a[0]} ${a[1]} L${a[2]} ${a[3]}" ${sw} stroke-width="11" stroke="${OL}"/><path d="M${a[0]} ${a[1]} L${a[2]} ${a[3]}" stroke="${robe}" stroke-width="6" stroke-linecap="round"/>`).join('')}
      <path d="M-27 -10 L-19 -70 Q0 -78 19 -70 L27 -10 Q0 -4 -27 -10Z" fill="${robe}" ${sw}/>
      ${o.sack?`<path d="M-20 -55 L20 -55 M-23 -38 L23 -38 M-25 -22 L25 -22" stroke="#6d5f44" stroke-width="2"/>`:`<path d="M-21 -46 L21 -46" stroke="${OL}" stroke-width="5"/><path d="M-21 -46 L21 -46" stroke="#e8c770" stroke-width="2.4"/>`}
      ${arm.map(a=>`<circle cx="${a[2]}" cy="${a[3]}" r="5.5" fill="${o.skin}" ${sw} stroke-width="2.4"/>`).join('')}
      <circle cx="0" cy="-92" r="20" fill="${o.skin}" ${sw}/>
      <path d="M-20 -95 Q-18 -116 0 -114 Q18 -116 20 -95 Q12 -106 0 -105 Q-12 -106 -20 -95Z" fill="${o.hair}" ${sw} stroke-width="2.4"/>
      ${o.beard?`<path d="M-17 -88 Q-16 -64 0 -62 Q16 -64 17 -88 Q10 -78 0 -78 Q-10 -78 -17 -88Z" fill="${bc}" ${sw} stroke-width="2.4"/>`:''}
      ${o.cap?`<path d="M-21 -100 Q0 -126 21 -100Z" fill="${o.cap}" ${sw} stroke-width="2.4"/>`:''}
      ${o.crown?`<path d="M-16 -110 L-16 -124 L-8 -116 L0 -128 L8 -116 L16 -124 L16 -110Z" fill="#f2c94c" ${sw} stroke-width="2.4"/>`:''}
      ${eyes}<g class="m-c">${mouthEl}</g><g class="m-o"><ellipse cx="0" cy="-80" rx="5" ry="6.5" fill="#5a1e1e" ${sw} stroke-width="2"/></g>
    </g></g>`;
  }

  /* ---------- peças ---------- */
  const sky = (id, stops) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>`;
  function waves(y, c, cls, amp=16, op=1){
    let d = `M-400 ${y}`; for (let x=-400; x<=1300; x+=100) d += ` q25 ${-amp} 50 0 t50 0`;
    return `<path class="${cls}" d="${d} V520 H-400Z" fill="${c}" opacity="${op}" stroke="${OL}" stroke-width="3"/>`;
  }
  const sun = (x,y,r,c='#ffd25a',cls='') => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r*1.5}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${OL}" stroke-width="3"/></g>`;
  const cloud = (x,y,s,c='#fff',cls='') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 30 Q-4 6 22 8 Q30 -12 54 0 Q78 -10 88 14 Q110 14 108 30Z" fill="${c}" stroke="${OL}" stroke-width="3"/></g></g>`;
  const gull = (x,y,d) => `<g class="a-gull" style="animation-delay:-${d}s"><path d="M${x} ${y} q8 -8 16 0 q8 -8 16 0" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/></g>`;
  function ship(o){
    o = Object.assign({x:300,y:250,s:1,cls:'',crew:'',sail:'#f2ead8'},o);
    return `<g class="${o.cls}"><g transform="translate(${o.x} ${o.y}) scale(${o.s})">
      <rect x="96" y="-150" width="9" height="160" fill="#7a4a2a" stroke="${OL}" stroke-width="3"/>
      <path d="M104 -146 Q170 -100 160 -10 L104 -10Z" fill="${o.sail}" stroke="${OL}" stroke-width="3"/>
      <path d="M104 -96 Q160 -80 165 -60 L104 -60Z" fill="var(--accent)" stroke="${OL}" stroke-width="2.5"/>
      <path d="M96 -136 Q40 -90 48 -16 L96 -16Z" fill="${o.sail}" stroke="${OL}" stroke-width="3"/>
      ${o.crew}
      <path d="M-20 0 L230 0 Q220 50 190 62 L20 62 Q0 46 -20 0Z" fill="#8a5432" stroke="${OL}" stroke-width="3"/>
      <path d="M-8 20 L222 20 M4 40 L212 40" stroke="#5f3820" stroke-width="3"/>
      <path d="M-20 0 Q-40 -18 -34 -36" fill="none" stroke="${OL}" stroke-width="6"/><path d="M-20 0 Q-40 -18 -34 -36" fill="none" stroke="#8a5432" stroke-width="3"/>
      ${[30,70,110,150,190].map(x=>`<circle cx="${x}" cy="10" r="4" fill="#3a2414"/>`).join('')}
    </g></g>`;
  }
  const crate = (x,y,cls='') => `<g class="${cls}"><rect x="${x}" y="${y}" width="34" height="28" fill="#b9874f" stroke="${OL}" stroke-width="3"/><path d="M${x} ${y} l34 28 M${x+34} ${y} l-34 28" stroke="#7a5530" stroke-width="2.5"/></g>`;
  const rain = () => { let s=''; for(let i=0;i<80;i++){ const x=(i*41)%900-40, y=(i*59)%520-20; s+=`<line class="a-rain" style="animation-delay:-${((i%10)*.07).toFixed(2)}s" x1="${x}" y1="${y}" x2="${x-10}" y2="${y+26}" stroke="#c9d6e3" stroke-width="2" opacity=".5" stroke-linecap="round"/>`; } return s; };
  const bubbles = (n=14) => { let s=''; for(let i=0;i<n;i++){ s+=`<circle class="a-bub" style="animation-delay:-${(i*.53).toFixed(2)}s;animation-duration:${(5+(i%4)).toFixed(1)}s" cx="${50+(i*53)%720}" cy="${470-(i%5)*14}" r="${3+(i%4)*2}" fill="#ffffff" fill-opacity=".15" stroke="#e8f6ff" stroke-width="2"/>`; } return s; };
  const stars = (n=40) => { let s=''; for(let i=0;i<n;i++) s+=`<circle class="a-twinkle" style="animation-delay:-${(i*.37).toFixed(2)}s" cx="${(i*97)%800}" cy="${(i*43)%230}" r="${1+(i%3)*.7}" fill="#fff8e1"/>`; return s; };
  const rays = (c='#e8f8ff', op=.12) => `<g class="a-glow">${[120,260,420,560,690].map((x,i)=>`<path d="M${x} -20 L${x+70} -20 L${x+160+i*10} 520 L${x+40} 520Z" fill="${c}" opacity="${op}"/>`).join('')}</g>`;
  function fish(o){
    o = Object.assign({x:200,y:150,s:1,cls:'',mouth:'closed',body:'#4f7fa3',belly:'#a9cde0',part:'all'},o);
    const m = o.mouth==='open' ? `<path d="M0 118 L80 90 L80 150Z" fill="#7a2d3a" stroke="${OL}" stroke-width="3"/>` : `<path d="M8 124 Q50 132 92 122" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
    const tail = `<path d="M440 110 L540 30 Q520 110 540 190Z" fill="${o.body}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    if (o.part==='tail') return `<g transform="translate(${o.x} ${o.y}) scale(${o.s})">${tail}</g>`;
    return `<g class="${o.cls}"><g transform="translate(${o.x} ${o.y}) scale(${o.s})">
      ${o.part==='body'?'':`<g class="a-tail">${tail}</g>`}
      <path d="M0 118 C 40 10, 330 -10, 450 100 C 330 240, 60 240, 0 118Z" fill="${o.body}" stroke="${OL}" stroke-width="4"/>
      <path d="M40 150 C 140 210, 320 200, 420 120 C 330 230, 90 230, 40 150Z" fill="${o.belly}" stroke="${OL}" stroke-width="3"/>
      <path d="M200 40 Q240 -20 290 30" fill="${o.body}" stroke="${OL}" stroke-width="4"/>
      <g class="a-fin"><path d="M210 150 Q240 200 280 160" fill="${o.belly}" stroke="${OL}" stroke-width="3"/></g>
      ${m}
      <circle cx="96" cy="86" r="16" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="92" cy="86" r="7" fill="${OL}"/><circle cx="89" cy="82" r="2.4" fill="#fff"/>
      <path d="M150 70 q6 30 0 60 M172 70 q6 30 0 60" fill="none" stroke="#3b6280" stroke-width="3"/>
    </g></g>`;
  }
  const wrap = (inner) => `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="overflow:hidden">${inner}</svg>`;

  const JONAS = { robe:'#2f6f8f', hair:'#3a2618' };
  const HIRAO = { robe:'#c94f3d', hair:'#1e1410', beard:false, cap:'#efe6cf' };
  const CAP = { robe:'#3d3d6b', hair:'#8a8a8a', beardC:'#cfcfcf', cap:'#b83a3a' };

  const S = {
    porto: () => wrap(sky('g'+(++uid),[[0,'#8fd3f4'],[1,'#fbe8c4']]) + sun(640,110,46,'#ffd25a','a-bob-slow') + cloud(80,60,1,'#fff','a-drift') + cloud(420,40,.8,'#fff','a-drift-r') +
      `<path d="M0 260 Q160 200 330 250 T800 230 V320 H0Z" fill="#c9b48a" stroke="${OL}" stroke-width="3"/>` +
      `<g>${[[30,180,70,90],[110,160,60,110],[180,200,80,70]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e7d6b0" stroke="${OL}" stroke-width="3"/><path d="M${x+w/2-9} ${y+h} v-22 a9 9 0 0 1 18 0 v22" fill="#8a6a4a" stroke="${OL}" stroke-width="2.5"/>`).join('')}</g>` +
      waves(300,'#3f8fbf','a-wave',8) + ship({x:420,y:262,s:.85,cls:'a-bob'}) + waves(330,'#2f77a6','a-wave-r',6) +
      `<rect x="0" y="360" width="420" height="40" fill="#9a6a40" stroke="${OL}" stroke-width="3"/>${[40,120,200,280,360].map(x=>`<rect x="${x}" y="400" width="14" height="100" fill="#7a4f2c" stroke="${OL}" stroke-width="3"/>`).join('')}` +
      P(Object.assign({x:250,y:366,s:.95,mood:'sad',arms:'hold',cls:'a-walk'},JONAS)) + `<rect x="270" y="300" width="30" height="24" rx="5" fill="#a77b4c" stroke="${OL}" stroke-width="3" class="a-walk"/>` +
      P(Object.assign({x:110,y:366,s:.95,mood:'happy',arms:'wave',flip:false},HIRAO)) + gull(500,80,0) + gull(300,120,6)),

    tempestade: () => wrap(sky('g'+(++uid),[[0,'#1d2733'],[1,'#4a5a6b']]) +
      `<rect class="a-flash" width="800" height="500" fill="#e9f3ff"/>` +
      cloud(-20,30,1.6,'#56606c','a-drift') + cloud(380,10,1.9,'#4a535e','a-drift-r') + cloud(200,70,1.2,'#606b77','a-drift') +
      `<path class="a-flash" d="M560 60 L530 160 L565 160 L520 280" fill="none" stroke="#ffe86a" stroke-width="7" stroke-linejoin="round"/>` + rain() +
      waves(300,'#2c4a63','a-wave-fast',38) +
      ship({x:270,y:280,s:1,cls:'a-rock',crew: P(Object.assign({x:20,y:0,s:.6,mood:'scared',arms:'up'},HIRAO)) + P(Object.assign({x:200,y:0,s:.6,mood:'scared',arms:'up',flip:true},CAP)) + P({x:150,y:0,s:.55,robe:'#5f8a3a',hair:'#222',mood:'scared',arms:'pray'})}) +
      crate(560,230,'a-fall') + waves(350,'#1c3448','a-wave-fast-r',30)),

    porao: () => wrap(sky('g'+(++uid),[[0,'#3b2617'],[1,'#21150c']]) +
      `${[0,1,2,3,4,5,6,7].map(i=>`<path d="M0 ${60+i*58} H800" stroke="#2a1a0f" stroke-width="4"/>`).join('')}` +
      `<path d="M560 0 L640 0 L760 330 L700 330Z" fill="#5a3a22" stroke="${OL}" stroke-width="3"/>${[0,1,2,3,4,5].map(i=>`<path d="M${575+i*22} ${40+i*52} h70" stroke="${OL}" stroke-width="5"/>`).join('')}` +
      `<g class="a-swing" style="transform-origin:400px 0px"><path d="M400 0 V70" stroke="${OL}" stroke-width="3"/><rect x="386" y="70" width="28" height="36" rx="6" fill="#f2c94c" stroke="${OL}" stroke-width="3"/><circle cx="400" cy="88" r="40" fill="#ffd77a" fill-opacity=".25" class="a-glow"/></g>` +
      `<ellipse cx="400" cy="420" rx="420" ry="70" fill="#4a2f1b"/>` +
      `${[[150,330],[230,350],[90,360]].map(([x,y])=>`<path d="M${x} ${y} q40 -40 80 0 q10 40 -40 46 q-50 -6 -40 -46Z" fill="#c8a26a" stroke="${OL}" stroke-width="3"/>`).join('')}` +
      `<g transform="translate(250 345) rotate(-78)">${P(Object.assign({x:0,y:0,s:.95,mood:'sleep',arms:'down'},JONAS))}</g>` +
      `<g fill="#fff" font-family="Anton,sans-serif">${[0,1,2].map(i=>`<text class="a-zz" style="animation-delay:-${i*1.1}s" x="${200+i*16}" y="270" font-size="${22+i*6}">Z</text>`).join('')}</g>` +
      P(Object.assign({x:650,y:330,s:1,mood:'angry',arms:'point',flip:true},CAP))),

    sorte: () => wrap(sky('g'+(++uid),[[0,'#27313d'],[1,'#56677a']]) + rain() +
      `<rect x="0" y="330" width="800" height="170" fill="#8a5432" stroke="${OL}" stroke-width="3"/>${[360,400,440,480].map(y=>`<path d="M0 ${y} H800" stroke="#5f3820" stroke-width="3"/>`).join('')}` +
      `<ellipse cx="400" cy="345" rx="120" ry="26" fill="#ffe86a" fill-opacity=".3" class="a-glow"/>` +
      P(Object.assign({x:150,y:350,s:1,mood:'scared',arms:'point'},HIRAO)) + P(Object.assign({x:640,y:350,s:1,mood:'angry',arms:'point',flip:true},CAP)) + P({x:540,y:340,s:.85,robe:'#5f8a3a',hair:'#222',mood:'scared',arms:'hold',flip:true}) +
      P(Object.assign({x:400,y:350,s:1.15,mood:'scared',arms:'down'},JONAS)) +
      `${[[320,250],[470,240],[400,215]].map(([x,y],i)=>`<g class="a-toss" style="animation-delay:-${i*.5}s"><ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="#e7e1d1" stroke="${OL}" stroke-width="3"/></g>`).join('')}`),

    lancar: () => wrap(sky('g'+(++uid),[[0,'#2a3644'],[1,'#6d8194']]) + cloud(60,30,1.4,'#5d6875','a-drift') + rain() +
      ship({x:420,y:220,s:1,cls:'a-rock-slow',crew: P(Object.assign({x:30,y:0,s:.6,mood:'sad',arms:'hold',flip:true},HIRAO)) + P(Object.assign({x:-5,y:0,s:.6,mood:'sad',arms:'pray',flip:true},CAP))}) +
      waves(310,'#2c4a63','a-wave',26) +
      `<g class="a-dive">${P(Object.assign({x:300,y:250,s:.8,mood:'sleep',arms:'up'},JONAS))}</g>` +
      `<g class="a-splash">${[0,1,2,3,4].map(i=>`<path d="M${270+i*14} 330 q${-10+i*5} -40 ${-4+i*3} -60" stroke="#e8f6ff" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>` +
      waves(345,'#1c3448','a-wave-r',20)),

    calmaria: () => wrap(sky('g'+(++uid),[[0,'#ffcf8a'],[.6,'#ffe9c2'],[1,'#bfe3e8']]) + sun(400,230,70,'#ffd25a','a-bob-slow') +
      waves(300,'#7fbcc9','a-wave-slow',5) +
      ship({x:280,y:262,s:.95,cls:'a-bob',crew: P(Object.assign({x:20,y:0,s:.58,mood:'pray',arms:'pray'},HIRAO)) + P(Object.assign({x:190,y:0,s:.58,mood:'pray',arms:'pray',flip:true},CAP)) + `<rect x="128" y="-22" width="26" height="22" fill="#9a8a70" stroke="${OL}" stroke-width="3"/>` + [0,1,2].map(i=>`<circle class="a-smoke" style="animation-delay:-${i*1.3}s" cx="141" cy="-30" r="${8+i*3}" fill="#fff" opacity=".7"/>`).join('')}) +
      waves(335,'#5aa3b5','a-wave-slow-r',4)),

    peixe: () => wrap(sky('g'+(++uid),[[0,'#1f6f8f'],[1,'#062033']]) + rays() + bubbles() +
      `${[60,140,700,740].map((x,i)=>`<path class="a-sway" style="animation-delay:-${i}s" d="M${x} 500 q-20 -60 0 -120 q20 -50 0 -100" fill="none" stroke="#2f8a5a" stroke-width="10" stroke-linecap="round"/>`).join('')}` +
      fish({x:330,y:140,s:.85,cls:'a-swim',mouth:'open'}) +
      `<g class="a-sink">${P(Object.assign({x:200,y:300,s:.75,mood:'scared',arms:'up'},JONAS))}</g>`),

    barriga: () => wrap(sky('g'+(++uid),[[0,'#5a1f2e'],[1,'#1f0a12']]) +
      `${[0,1,2,3,4,5].map(i=>`<path d="M${60+i*130} 0 Q${100+i*130} 250 ${60+i*130} 500" fill="none" stroke="#7a3446" stroke-width="22" stroke-linecap="round" opacity=".7"/>`).join('')}` +
      `<ellipse cx="400" cy="450" rx="430" ry="80" fill="#3a1220"/>` +
      `<circle class="a-glow" cx="400" cy="290" r="150" fill="var(--accent)" fill-opacity=".22"/>` +
      `<path d="M330 300 q20 -30 40 -10 q20 20 40 -10" fill="none" stroke="#2f8a5a" stroke-width="6" stroke-linecap="round"/>` +
      P(Object.assign({x:400,y:420,s:1.15,mood:'pray',arms:'pray'},JONAS)) + `<path d="M378 312 q22 -20 44 0" fill="none" stroke="#2f8a5a" stroke-width="6" stroke-linecap="round"/>` + bubbles(8)),

    oracao: () => wrap(sky('g'+(++uid),[[0,'#5a1f2e'],[1,'#1f0a12']]) + rays('var(--accent)',.14) +
      `${[0,1,2,3,4,5].map(i=>`<path d="M${60+i*130} 0 Q${100+i*130} 250 ${60+i*130} 500" fill="none" stroke="#7a3446" stroke-width="22" stroke-linecap="round" opacity=".5"/>`).join('')}` +
      `<circle class="a-glow" cx="400" cy="270" r="200" fill="var(--accent)" fill-opacity=".3"/>` +
      P(Object.assign({x:400,y:420,s:1.2,mood:'happy',arms:'up'},JONAS)) + bubbles(10)),

    praia: () => wrap(sky('g'+(++uid),[[0,'#9fdcf2'],[1,'#fff1d2']]) + sun(150,110,50) + cloud(500,60,.9,'#fff','a-drift') +
      waves(270,'#4aa3c9','a-wave-slow',8) +
      fish({x:430,y:170,s:.6,mouth:'open',cls:'a-bob'}) +
      `<path d="M0 330 Q260 290 520 320 T800 310 V500 H0Z" fill="#f0d79a" stroke="${OL}" stroke-width="3"/>` +
      `${[[90,420],[600,450],[700,400]].map(([x,y])=>`<path d="M${x} ${y} q6 -8 12 0" fill="none" stroke="#c9a868" stroke-width="3"/>`).join('')}` +
      `<g transform="translate(330 360) rotate(-12)">${P(Object.assign({x:0,y:0,s:.9,mood:'scared',arms:'up'},JONAS))}</g>` + gull(560,90,3)),

    cidade: () => wrap(sky('g'+(++uid),[[0,'#f6c37a'],[1,'#fbe6c0']]) + sun(660,100,40) +
      `<path d="M300 220 L330 220 L330 180 L360 180 L360 140 L440 140 L440 180 L470 180 L470 220 L500 220 L500 250 L300 250Z" fill="#d9a35a" stroke="${OL}" stroke-width="3"/>` +
      `<rect x="0" y="240" width="800" height="110" fill="#c98f4a" stroke="${OL}" stroke-width="3"/>${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>`<rect x="${i*52}" y="226" width="30" height="16" fill="#c98f4a" stroke="${OL}" stroke-width="3"/>`).join('')}` +
      `<path d="M340 350 V280 a60 60 0 0 1 120 0 V350Z" fill="#5a3a22" stroke="${OL}" stroke-width="3"/>` +
      `<rect x="0" y="350" width="800" height="150" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>` +
      `<g><path d="M60 360 L180 360 L170 300 L70 300Z" fill="#b84a3a" stroke="${OL}" stroke-width="3"/><path d="M620 360 L740 360 L730 300 L630 300Z" fill="#3a7ab8" stroke="${OL}" stroke-width="3"/></g>` +
      P(Object.assign({x:400,y:430,s:1.05,mood:'angry',arms:'up'},JONAS)) +
      P({x:200,y:470,s:.9,robe:'#8a4fa0',hair:'#111',beard:false,mood:'scared',arms:'hold'}) + P({x:600,y:470,s:.9,robe:'#3a8a6a',hair:'#3a2a1a',mood:'scared',arms:'down',flip:true}) + P({x:100,y:480,s:.8,robe:'#c9a23a',hair:'#222',mood:'calm',arms:'down'}) + P({x:700,y:485,s:.85,robe:'#a33a5a',hair:'#111',beard:false,mood:'sad',arms:'pray',flip:true})),

    jejum: () => wrap(sky('g'+(++uid),[[0,'#b9b2a6'],[1,'#e2dccf']]) +
      `<rect x="0" y="230" width="800" height="120" fill="#a8977a" stroke="${OL}" stroke-width="3"/>` +
      `<rect x="0" y="350" width="800" height="150" fill="#cdbf9f" stroke="${OL}" stroke-width="3"/>` +
      [[120,440,'pray'],[260,460,'pray'],[400,430,'up'],[540,460,'pray'],[680,440,'pray']].map(([x,y,a],i)=>P({x,y,s:.9,sack:true,hair:['#111','#3a2a1a','#222','#5a3a22','#111'][i],beard:i%2===0,mood:'pray',arms:a,flip:i>2})).join('') +
      `<g transform="translate(330 470)"><ellipse cx="0" cy="0" rx="46" ry="26" fill="#8b7a5a" stroke="${OL}" stroke-width="3"/><circle cx="-46" cy="-10" r="16" fill="#c9b48a" stroke="${OL}" stroke-width="3"/><path d="M-30 20 v14 M30 20 v14" stroke="${OL}" stroke-width="5"/></g>`),

    rei: () => wrap(sky('g'+(++uid),[[0,'#4a2f4f'],[1,'#7a5a6a']]) +
      `${[80,240,560,720].map(x=>`<rect x="${x-24}" y="40" width="48" height="330" fill="#c9a26a" stroke="${OL}" stroke-width="3"/><rect x="${x-34}" y="30" width="68" height="20" fill="#b38a52" stroke="${OL}" stroke-width="3"/>`).join('')}` +
      `<rect x="0" y="370" width="800" height="130" fill="#6a4a3a" stroke="${OL}" stroke-width="3"/>` +
      `<path d="M330 370 L330 200 Q400 160 470 200 L470 370Z" fill="#c9393a" stroke="${OL}" stroke-width="3" opacity=".55"/>` +
      `<ellipse cx="400" cy="430" rx="110" ry="26" fill="#8a8a8a" stroke="${OL}" stroke-width="3"/>` +
      P({x:400,y:430,s:1.15,sack:true,hair:'#222',beardC:'#333',crown:false,mood:'pray',arms:'pray'}) +
      `<g transform="translate(520 420) rotate(25)"><path d="M-16 0 L-16 -14 L-8 -6 L0 -18 L8 -6 L16 -14 L16 0Z" fill="#f2c94c" stroke="${OL}" stroke-width="2.4"/></g>` +
      `<path d="M560 430 q40 -30 90 -10 l-10 30 q-40 -10 -80 -20Z" fill="#7a2a6a" stroke="${OL}" stroke-width="3"/>` +
      P({x:180,y:440,s:.85,robe:'#3a5a8a',hair:'#111',mood:'sad',arms:'hold'}) + P({x:640,y:440,s:.85,robe:'#3a5a8a',hair:'#111',mood:'sad',arms:'pray',flip:true})),

    amanhecer: () => wrap(sky('g'+(++uid),[[0,'#ff9e6a'],[.5,'#ffd59a'],[1,'#fff0d6']]) + sun(400,300,110,'#ffd25a','a-rise') +
      `<path d="M300 260 L330 260 L330 220 L360 220 L360 180 L440 180 L440 220 L470 220 L470 260 L500 260 L500 300 L300 300Z" fill="#c98f4a" stroke="${OL}" stroke-width="3"/>` +
      `<rect x="0" y="290" width="800" height="70" fill="#b8803e" stroke="${OL}" stroke-width="3"/><rect x="0" y="360" width="800" height="140" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>` +
      [[130,450,'#8a4fa0'],[270,470,'#3a8a6a'],[420,455,'#c9a23a'],[560,470,'#a33a5a'],[690,450,'#3a7ab8']].map(([x,y,c],i)=>P({x,y,s:.85,robe:c,hair:'#222',beard:i%2===1,mood:'happy',arms:'up',flip:i>2,cls:'a-jump',})).join('') + gull(200,80,2) + gull(500,110,8)),

    colina: () => wrap(sky('g'+(++uid),[[0,'#8fd3f4'],[1,'#fbe1b0']]) + sun(660,90,42) +
      `<g opacity=".55"><rect x="520" y="250" width="200" height="40" fill="#c98f4a" stroke="${OL}" stroke-width="2"/><path d="M590 250 L600 230 L640 230 L650 250Z" fill="#d9a35a" stroke="${OL}" stroke-width="2"/></g>` +
      `<path d="M0 330 Q260 220 520 300 T800 290 V500 H0Z" fill="#c9a86a" stroke="${OL}" stroke-width="3"/>` +
      `<path d="M120 330 L120 230 M260 330 L260 230 M110 232 L270 232" stroke="#7a4f2c" stroke-width="8" stroke-linecap="round"/><path d="M110 232 Q190 205 270 232" fill="none" stroke="#5f8a3a" stroke-width="10" stroke-linecap="round"/>` +
      `<g class="a-grow"><path d="M300 335 C 310 260, 290 220, 280 160" fill="none" stroke="#3f7a2a" stroke-width="8" stroke-linecap="round"/>${[[230,170,-25],[300,150,20],[250,210,-10],[320,200,30],[190,200,-35]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="52" ry="22" fill="#62a83a" stroke="${OL}" stroke-width="3" transform="rotate(${r} ${x} ${y})" class="a-leaf"/>`).join('')}</g>` +
      P(Object.assign({x:200,y:340,s:1.05,mood:'angry',arms:'cross'},JONAS))),

    sol: () => wrap(sky('g'+(++uid),[[0,'#ffb35a'],[1,'#ffe0a0']]) + sun(560,130,90,'#ffcc33','a-pulse-slow') +
      `${[0,1,2,3,4].map(i=>`<path class="a-heat" style="animation-delay:-${i*.5}s" d="M${60+i*30} ${100+i*45} q40 -14 80 0 t80 0 t80 0" fill="none" stroke="#c4561e" stroke-width="3" opacity=".45" stroke-linecap="round"/>`).join('')}` +
      `<path d="M0 330 Q260 220 520 300 T800 290 V500 H0Z" fill="#c9a86a" stroke="${OL}" stroke-width="3"/>` +
      `<path d="M120 330 L120 230 M260 330 L260 230 M110 232 L270 232" stroke="#7a4f2c" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M300 335 C 310 300, 330 290, 350 300" fill="none" stroke="#8a6d3b" stroke-width="7" stroke-linecap="round"/>${[[350,305],[330,318]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="18" ry="7" fill="#a08a50" stroke="${OL}" stroke-width="2.5"/>`).join('')}` +
      `<g class="a-worm"><path d="M300 338 q8 -10 16 0 t16 0" fill="none" stroke="#d88aa0" stroke-width="7" stroke-linecap="round"/><circle cx="334" cy="336" r="2" fill="${OL}"/></g>` +
      `<g transform="translate(200 345)">${P(Object.assign({x:0,y:0,s:1,mood:'sad',arms:'down'},JONAS))}</g>`),

    mapa: () => wrap(sky('g'+(++uid),[[0,'#7cc7e8'],[1,'#4aa3c9']]) +
      `<path d="M0 330 C 120 300, 190 350, 300 320 S 420 270, 470 300 L 470 500 L 0 500Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>` +
      `<path d="M470 150 C 560 130, 700 170, 800 150 V500 H 470 C 500 400, 470 300, 470 150Z" fill="#e8cf9e" stroke="${OL}" stroke-width="3"/>` +
      `<path d="M0 0 H800 V150 C 700 170, 560 130, 470 150 C 360 170, 240 130, 0 170Z" fill="#d9bd88" stroke="${OL}" stroke-width="3"/>` +
      `<path id="rotaT" d="M470 262 C 360 240, 200 250, 80 242" fill="none" stroke="${OL}" stroke-width="4" stroke-dasharray="10 10" class="a-dash"/>` +
      `<path d="M480 258 C 560 240, 640 220, 700 212" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/><path d="M480 258 C 560 240, 640 220, 700 212" fill="none" stroke="${OL}" stroke-width="2" stroke-dasharray="2 12"/>` +
      `<g font-family="Anton,sans-serif" font-size="22" fill="${OL}"><circle cx="470" cy="262" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="440" y="300">JOPE</text><circle cx="700" cy="212" r="12" fill="var(--accent)" stroke="${OL}" stroke-width="3" class="a-pulse"/><text x="660" y="190">NÍNIVE</text><circle cx="80" cy="242" r="9" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="40" y="225">TÁRSIS</text></g>` +
      `<g><g transform="translate(-26 -40) scale(.25)">${ship({x:0,y:0,s:1}).replace(/^<g class="">|<\/g>$/g,'')}</g><animateMotion dur="7s" repeatCount="indefinite" path="M470 262 C 360 240, 200 250, 80 242" rotate="0" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/></g>`),

    titulo: () => wrap(sky('g'+(++uid),[[0,'#0b1d33'],[1,'#1f4f6f']]) + stars() + `<circle cx="620" cy="110" r="46" fill="#fff4cf" stroke="${OL}" stroke-width="3"/><circle cx="604" cy="100" r="8" fill="#e8dcb0"/>` +
      waves(330,'#2a5f80','a-wave-slow',12) + fish({x:190,y:250,s:.6,cls:'a-swim-wide',body:'#1c3c55',belly:'#2a5470'}) + waves(370,'#173a52','a-wave-slow-r',10)),

    pergunta: () => wrap(sky('g'+(++uid),[[0,'#0b1430'],[1,'#3a2a5a']]) + stars(60) +
      `<g>${Array.from({length:40},(_,i)=>`<rect x="${380+(i*37)%400}" y="${300-(i%5)*14}" width="${18+(i%3)*10}" height="${30+(i%5)*14}" fill="#1a1530" stroke="${OL}" stroke-width="2"/><rect class="a-twinkle" style="animation-delay:-${i*.3}s" x="${386+(i*37)%400}" y="${306-(i%5)*14}" width="5" height="7" fill="#ffd77a"/>`).join('')}</g>` +
      `<path d="M0 360 Q220 260 420 350 V500 H0Z" fill="#14102a" stroke="${OL}" stroke-width="3"/>` +
      `<g transform="translate(220 320)">${P(Object.assign({x:0,y:0,s:.9,mood:'sad',arms:'down'},JONAS))}</g>`),

    cover: () => wrap(sky('g'+(++uid),[[0,'#0b1d33'],[1,'#1f4f6f']]) + stars(25) + waves(300,'#2a5f80','a-wave-slow',12) + fish({x:150,y:150,s:.75,cls:'a-swim-wide'}) + waves(350,'#173a52','a-wave-slow-r',10))
  };
  S.planta = S.colina; S.tempestade2 = S.tempestade;
  window.SCENE = (name, still) => { const s = (S[name] || S.titulo)(); return still ? s.replace(/class="a-[^"]*"/g,'') : s; };
  window.SCN = { P, sky, waves, sun, cloud, ship, crate, fish, OL, JONAS, HIRAO, CAP, uid: () => ++uid };
  window.SCENE_LIST = Object.keys(S);
})();
