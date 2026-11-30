/* Ícones do VERBO — SVG próprio (traço grosso, cantos redondos), herdam a cor do texto.
   Nunca usar emoji/símbolos Unicode na interface: o iPhone troca por emoji colorido. */
(function(){
  const P = {
    home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
    play:'<path d="M8 4.5v15l12-7.5z" fill="currentColor"/>',
    pause:'<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" fill="currentColor"/>',
    replay:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>',
    film:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l4.6-2.8z" fill="currentColor"/>',
    user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    flame:'<path d="M12 3c.6 3.2 5.5 5.6 5.5 10.2A5.5 5.5 0 0 1 6.5 13.2c0-2.4 1.3-3.9 2.4-4.9.1 1.9 1 3 2.1 3.2C11 9 10.6 6 12 3z"/>',
    sound:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
    mute:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    star:'<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>',
    pen:'<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    palette:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
    check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    bolt:'<path d="M13.5 2.5 5 13.5h6.5l-1 8 8.5-11h-6.5z" fill="currentColor"/>',
    fish:'<path d="M3 12c3.5-5 10-5.5 13.5 0-3.5 5.5-10 5-13.5 0z"/><path d="M16.5 12l4.5-3.5v7z"/><circle cx="7.5" cy="11" r="1.1" fill="currentColor"/>',
    city:'<path d="M3 20.5h18M4.5 20.5V10l4-2.5 4 2.5v10.5M12.5 20.5V13h7v7.5M7 12.5h3M7 15.5h3M15 16h2"/>',
    question:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.8-2.4 2-2.4 3.7"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>',
    boat:'<path d="M3 16h18l-2.5 4h-13z" fill="currentColor"/><path d="M12 3v12M12 4.5l6 9.5h-6M11 6.5 6.5 14H11"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    up:'<path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/>',
    steps:'<path d="M8.5 3.5c1.8 0 2.4 2.6 2 5.2-.4 2.4-3.4 2.6-4 .2-.6-2.4.2-5.4 2-5.4zM15.5 10.5c1.8 0 2.4 2.6 2 5.2-.4 2.4-3.4 2.6-4 .2-.6-2.4.2-5.4 2-5.4zM6.5 12.5h3.5M13.5 19.5H17"/>',
    leaf:'<path d="M5 20c0-9 6-15 15-15 0 9-6 15-15 15z"/><path d="M5 20l8-8"/>',
    worm:'<path d="M3 15c2-4.5 4-4.5 6 0s4 4.5 6 0 4-4.5 6 0"/><circle cx="20" cy="13.5" r=".9" fill="currentColor"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    pad:'<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10v4M5.5 12h4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/>',
    arrow:'<path d="M4 12h15M13 6l6 6-6 6"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
    left:'<path d="M15 5l-7 7 7 7"/>',
    right:'<path d="M9 5l7 7-7 7"/>',
    down:'<path d="M5 9l7 7 7-7"/>',
    bible:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M12 6.5v7M9.5 9h5"/>'
  };
  window.ICON = (name, size) => `<svg class="ico" viewBox="0 0 24 24" width="${size||'1em'}" height="${size||'1em'}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]||''}</svg>`;
  const paint = root => (root||document).querySelectorAll('[data-i]').forEach(el => { if (!el.dataset.iDone) { el.innerHTML = ICON(el.dataset.i); el.dataset.iDone = 1; } });
  window.paintIcons = paint;
  document.addEventListener('DOMContentLoaded', () => paint());
})();
