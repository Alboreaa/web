// ---------------------------------------------------------------------------
// home.js — SOLO la página de inicio (index.html):
//  A) Logo ALBOR: al hacer clic en el símbolo salta por encima del texto hasta la izquierda; otro clic lo devuelve.
//  B) Reloj digital pequeño (12 h con AM/PM, sin segundos) y saludo según la hora, en el idioma elegido.
//  C) Fondo: foto según el momento del día (mañana 5–12 h, tarde 12–18 h, noche el resto).
//  D) Al pasar el ratón por el reloj: "Wow, estás en <País>" 5 s; luego el saludo en el idioma de ese país 10 s.
//  E) Terminal que se "escribe sola" y letras del logo que entran una a una.
// Todo ocurre en el navegador: no se envía ni se consulta nada en internet.
// ---------------------------------------------------------------------------
(function () {
  'use strict';
  const I = window.I18N;   // traducciones (js/i18n.js)

  // ======================= A) LOGO ALBOR =====================================
  const logo = document.getElementById('alborico');     // contenedor del logo
  const text = logo.querySelector('a');                 // el texto "Al Bor"
  const ico = document.getElementById('ico');           // el símbolo
  // Letras del logo: cada letra va en su propio <span class="ch"> para animarla una tras otra (CSS, sección 9).
  // Se hace aquí, antes de calcular medidas. El enlace conserva su texto para lectores de pantalla (aria-label).
  text.setAttribute('aria-label', 'Al Bor');
  let n = 0;
  (function wrap(node) {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {                                    // nodo de texto: separar en letras
        const frag = document.createDocumentFragment();
        for (const ch of c.textContent) {
          if (ch.trim() === '') { frag.appendChild(document.createTextNode(ch)); continue; }   // los espacios no se animan
          const sp = document.createElement('span');
          sp.className = 'ch'; sp.style.setProperty('--i', n++); sp.textContent = ch; sp.setAttribute('aria-hidden', 'true');
          frag.appendChild(sp);
        }
        c.replaceWith(frag);
      } else wrap(c);                                           // elemento (por ejemplo "Bor"): seguir dentro
    });
  })(text.querySelector('h3'));
  const GAP = 12;        // px entre símbolo y texto (igual que "gap" en style.css)
  const EDGE = 24;       // px entre el símbolo y el borde izquierdo de la ventana
  let swapped = false;   // true = el símbolo está a la izquierda
  let busy = false;      // true mientras dura la animación (se ignoran más clics)

  // Calcula cuánto debe moverse cada pieza y lo deja en variables CSS (--ico-dx, --txt-dx, --ico-hop)
  function placeLogo() {
    const left = logo.getBoundingClientRect().left;
    const icoW = parseFloat(getComputedStyle(ico).width);
    const icoH = parseFloat(getComputedStyle(ico).height);
    const icoNatural = left + text.offsetWidth + GAP;          // posición normal: a la derecha del texto
    const icoFinal = Math.min(EDGE, left);                      // lo más a la izquierda posible
    logo.style.setProperty('--ico-dx', (icoFinal - icoNatural) + 'px');
    logo.style.setProperty('--txt-dx', (icoFinal + icoW + GAP - left) + 'px');
    // altura del salto: lo justo para pasar por encima del texto sin salirse de la página
    const room = ico.getBoundingClientRect().top - 10;
    logo.style.setProperty('--ico-hop', Math.max(0, Math.min(icoH / 2 + text.offsetHeight / 2 + 8, room / 1.08)) + 'px');
  }
  function toggleLogo() {
    if (busy) return;
    busy = true;
    swapped = !swapped;
    placeLogo();
    logo.classList.add('logo-moving');               // arranca el salto
    logo.classList.toggle('logo-swapped', swapped);  // mueve símbolo y texto
    setTimeout(() => { logo.classList.remove('logo-moving'); busy = false; }, 850);
  }
  ico.addEventListener('click', toggleLogo);
  // Con el símbolo a la izquierda, un clic en ALBOR lo devuelve a su sitio (en vez de recargar la página)
  text.addEventListener('click', (e) => { if (swapped) { e.preventDefault(); toggleLogo(); } });
  // Si cambia el tamaño de la ventana con el símbolo a la izquierda, se recoloca sin animar
  window.addEventListener('resize', () => {
    if (!swapped) return;
    logo.classList.add('logo-nomotion');
    placeLogo();
    void logo.offsetWidth;   // fuerza al navegador a aplicar el cambio antes de quitar la clase
    requestAnimationFrame(() => logo.classList.remove('logo-nomotion'));
  });

  // ======================= B) RELOJ Y SALUDO =================================
  const clock = document.getElementById('time');
  const greeting = document.getElementById('greeting');
  const pad = (n) => String(n).padStart(2, '0');

  // Muestra la hora como "2:11" y, pequeño, "PM"
  function showTime() {
    const d = new Date(), h = d.getHours();
    clock.replaceChildren(document.createTextNode((h % 12 || 12) + ':' + pad(d.getMinutes())));
    const ap = document.createElement('span');
    ap.className = 'ampm';
    ap.textContent = h >= 12 ? 'PM' : 'AM';
    clock.appendChild(ap);
  }

  // Saludos por idioma: [mañana, tarde, noche]. Se usan al pasar el ratón por el reloj,
  // con el idioma del país detectado. Si el idioma no está en la lista se usa el inglés.
  const GREET = {
    en: ['Good morning', 'Good afternoon', 'Good evening'], de: ['Guten Morgen', 'Guten Tag', 'Guten Abend'],
    es: ['Buenos días', 'Buenas tardes', 'Buenas noches'], pl: ['Dzień dobry', 'Dzień dobry', 'Dobry wieczór'],
    fr: ['Bonjour', 'Bon après-midi', 'Bonsoir'], it: ['Buongiorno', 'Buon pomeriggio', 'Buonasera'],
    pt: ['Bom dia', 'Boa tarde', 'Boa noite'], nl: ['Goedemorgen', 'Goedemiddag', 'Goedenavond'],
    sv: ['God morgon', 'God eftermiddag', 'God kväll'], da: ['God morgen', 'God eftermiddag', 'God aften'],
    nb: ['God morgen', 'God ettermiddag', 'God kveld'], no: ['God morgen', 'God ettermiddag', 'God kveld'],
    fi: ['Hyvää huomenta', 'Hyvää päivää', 'Hyvää iltaa'], cs: ['Dobré ráno', 'Dobré odpoledne', 'Dobrý večer'],
    sk: ['Dobré ráno', 'Dobré popoludnie', 'Dobrý večer'], hu: ['Jó reggelt', 'Jó napot', 'Jó estét'],
    ro: ['Bună dimineața', 'Bună ziua', 'Bună seara'], el: ['Καλημέρα', 'Καλό απόγευμα', 'Καλησπέρα'],
    tr: ['Günaydın', 'İyi günler', 'İyi akşamlar'], ru: ['Доброе утро', 'Добрый день', 'Добрый вечер'],
    uk: ['Доброго ранку', 'Добрий день', 'Добрий вечір'], bg: ['Добро утро', 'Добър ден', 'Добър вечер'],
    hr: ['Dobro jutro', 'Dobar dan', 'Dobra večer'], sr: ['Dobro jutro', 'Dobar dan', 'Dobro veče'],
    sl: ['Dobro jutro', 'Dober dan', 'Dober večer'], ca: ['Bon dia', 'Bona tarda', 'Bona nit'],
    ja: ['おはようございます', 'こんにちは', 'こんばんは'], zh: ['早上好', '下午好', '晚上好'],
    ko: ['좋은 아침', '안녕하세요', '좋은 저녁'], ar: ['صباح الخير', 'مساء الخير', 'مساء الخير'],
    he: ['בוקר טוב', 'צהריים טובים', 'ערב טוב'], hi: ['सुप्रभात', 'नमस्ते', 'शुभ संध्या'],
    id: ['Selamat pagi', 'Selamat siang', 'Selamat malam'], ms: ['Selamat pagi', 'Selamat petang', 'Selamat malam'],
    vi: ['Chào buổi sáng', 'Chào buổi chiều', 'Chào buổi tối'], th: ['สวัสดีตอนเช้า', 'สวัสดีตอนบ่าย', 'สวัสดีตอนเย็น']
  };
  let override = null;   // código de idioma temporal del saludo (o null = usar el idioma elegido)

  // Escribe el saludo y cambia la foto de fondo según la hora (C)
  function update() {
    const h = new Date().getHours();
    const part = h >= 5 && h < 12 ? 0 : h >= 12 && h < 18 ? 1 : 2;           // 0 mañana, 1 tarde, 2 noche
    const name = ['morning', 'afternoon', 'night'][part];
    greeting.textContent = override
      ? (GREET[override] || GREET.en)[part]
      : I.t('greet.' + ['morning', 'afternoon', 'evening'][part]);
    document.body.style.backgroundImage = 'url("img/signuppage/' + name + '.jpg")';
  }

  // ======================= D) "WOW, ESTÁS EN <PAÍS>" ==========================
  // El país se deduce de la zona horaria del navegador (js/tz-country.json) o, si no, de su idioma/región.
  // Es aproximado y NO usa ningún servicio externo ni la ubicación exacta.
  const card = document.getElementById('clock-card');
  const tip = document.createElement('div');                // el mensaje (solo texto)
  tip.className = 'clock-tip';
  card.appendChild(tip);
  let country = null;   // { code: 'DE', name: 'Alemania' }
  let running = false;  // true mientras dura la secuencia (no se reinicia si el ratón sigue encima)

  function findCountry() {
    if (country) return Promise.resolve();
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignorar */ }
    return fetch('js/tz-country.json').then((r) => r.json()).catch(() => ({})).then((map) => {
      let code = map[tz];
      if (!code) {   // plan B: la región del idioma del navegador (por ejemplo "es-CL" -> CL)
        for (const l of navigator.languages || [navigator.language || '']) {
          const m = /[-_]([A-Za-z]{2})$/.exec(l);
          if (m) { code = m[1].toUpperCase(); break; }
        }
      }
      if (!code) return;
      let name = code;
      try { name = new Intl.DisplayNames([I.lang], { type: 'region' }).of(code); } catch (e) { /* queda el código */ }
      country = { code, name };
    });
  }

  card.addEventListener('mouseenter', () => {
    if (running) return;
    running = true;
    findCountry().then(() => {
      if (!country) { running = false; return; }
      tip.textContent = I.t('clock.wow', { country: country.name });
      tip.classList.add('show');                       // 1.º: "Wow, estás en…" durante 5 s
      setTimeout(() => {
        tip.classList.remove('show');                  // desaparece aunque el ratón siga encima
        try { override = new Intl.Locale('und-' + country.code).maximize().language; } catch (e) { override = null; }
        update();                                      // 2.º: saludo en el idioma del país durante 10 s
        setTimeout(() => { override = null; update(); running = false; }, 10000);   // y vuelve al idioma elegido
      }, 5000);
    });
  });

  // ======================= E) TERMINAL QUE SE ESCRIBE SOLA ======================
  // Muestra 3 "comandos": se escriben letra a letra y debajo aparece su resultado.
  // Los comandos van en inglés (así es una terminal real); los resultados salen de las traducciones.
  const body = document.getElementById('term-body');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // sin animación si el usuario lo pide
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

  async function terminal() {
    const lines = [
      ['whoami', () => I.t('term.whoami')],
      ['ls ~/labs', () => '<b>pfsense-lan-dmz</b>  <b>apache-balancer</b>  <b>vet-clinic-network</b>'],   // nombres de tus 3 laboratorios (My Work)
      ['cat interests.txt', () => I.t('term.interests')]
    ];
    await wait(1700);                                   // espera a que entre la tarjeta
    for (const [cmd, out] of lines) {
      const row = document.createElement('div');        // línea del comando: "$ whoami"
      row.innerHTML = '<span class="t-prompt">$</span> <span class="t-cmd"></span><span class="t-caret"></span>';
      body.appendChild(row);
      const typed = row.querySelector('.t-cmd'), caret = row.querySelector('.t-caret');
      for (const ch of cmd) { typed.textContent += ch; await wait(55); }   // escribe letra a letra
      await wait(300);
      caret.remove();
      const o = document.createElement('p');            // resultado del comando
      o.className = 't-out';
      o.innerHTML = out();                              // (texto propio: es seguro usar innerHTML aquí)
      body.appendChild(o);
      await wait(450);
    }
    const last = document.createElement('div');         // prompt final con el cursor parpadeando
    last.innerHTML = '<span class="t-prompt">$</span> <span class="t-caret"></span>';
    body.appendChild(last);
  }

  // Arranque: cuando las traducciones están cargadas se muestra la hora y se actualiza cada 10 s
  I.ready.then(() => {
    showTime(); update();
    terminal();
    setInterval(showTime, 10000);
    setInterval(update, 60000);
  });
})();
