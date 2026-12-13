// ---------------------------------------------------------------------------
// site.js — comportamiento común a TODAS las páginas (se carga al final del <body>):
//  1) Menú: abre y cierra el panel de enlaces con el botón de tres líneas.
//  2) Carga: quita el aro que gira cuando la página está lista.
//  3) Inactividad: tras 2 minutos sin tocar nada, vuelve al Home (excepto en el propio Home).
//  4) Adorno: cada 20 s el botón de menú da una vuelta de 400 ms (no abre el menú).
// ---------------------------------------------------------------------------
(function () {
  'use strict';

  // --- 1) MENÚ ------------------------------------------------------------
  const btn = document.querySelector('.menu-btn');        // el botón de tres líneas
  const menu = document.querySelector('.menu');           // capa del menú
  const nav = document.querySelector('.menu-nav');        // panel de enlaces
  const items = document.querySelectorAll('.nav-item');   // cada enlace (entran uno tras otro)

  // Añade o quita la clase "show" (o "close" en el botón) de todas las piezas a la vez
  function toggleMenu() {
    const open = !menu.classList.contains('show');
    btn.classList.toggle('close', open);
    menu.classList.toggle('show', open);
    nav.classList.toggle('show', open);
    items.forEach((i) => i.classList.toggle('show', open));
  }
  btn.addEventListener('click', toggleMenu);

  // --- 2) CARGA LISTA -----------------------------------------------------
  // Cuando termina "load" y el idioma ya está aplicado (o a los 2,5 s como máximo) se oculta el aro.
  let done = false;
  function ready() { if (!done) { done = true; document.documentElement.classList.add('ui-ready'); } }
  const loaded = new Promise((res) => {
    if (document.readyState === 'complete') res(); else window.addEventListener('load', res);
  });
  Promise.all([loaded, window.I18N ? window.I18N.ready : Promise.resolve()]).then(ready);
  setTimeout(ready, 2500);

  // --- 3) VOLVER AL HOME POR INACTIVIDAD ------------------------------------
  const isHome = document.body.id === 'home-page';
  if (!isHome) {
    let idle;
    const arm = () => { clearTimeout(idle); idle = setTimeout(() => { location.href = 'index.html'; }, 2 * 60 * 1000); };
    // Cualquier movimiento, clic, tecla o scroll reinicia la cuenta atrás de 2 minutos
    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel', 'click'].forEach((ev) =>
      window.addEventListener(ev, arm, { passive: true, capture: true }));
    arm();
  }

  // --- 4) GIRO DE ADORNO DEL BOTÓN ------------------------------------------
  btn.addEventListener('animationend', (e) => { if (e.target === btn) btn.classList.remove('ui-spin'); });
  setInterval(() => {
    if (document.hidden || btn.classList.contains('close') || btn.classList.contains('ui-spin')) return;
    btn.classList.add('ui-spin');
    setTimeout(() => btn.classList.remove('ui-spin'), 500);   // por si no llega el evento 'animationend'
  }, 20000);
})();
