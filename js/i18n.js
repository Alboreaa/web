// ---------------------------------------------------------------------------
// i18n.js — idiomas del sitio (EN / DE / ES / PL). Se carga en TODAS las páginas, en el <head>.
//
// Cómo funciona:
//  1) Elige el idioma: el que la persona escogió (guardado en localStorage con la clave "albor_lang");
//     si no hay elección, el idioma de su navegador (de, es o pl); si no, inglés.
//     (Esa preferencia se queda SOLO en el navegador de la persona; no se envía a ningún servidor.)
//  2) Descarga js/lang/<idioma>.json y reemplaza los textos de los elementos marcados en el HTML:
//       data-i18n="clave"                 -> cambia el texto (textContent)
//       data-i18n-html="clave"            -> cambia el HTML interno (solo para textos con enlaces)
//       data-i18n-attr="alt:clave"        -> cambia atributos (por ejemplo alt="...")
//     El inglés ya está escrito en el propio HTML: si algo falla, se ve en inglés.
//  3) Dibuja el selector de idioma (arriba a la derecha). Al elegir otro, guarda la elección y
//     recarga la página para que todo cambie a la vez.
//
// Para otros scripts: window.I18N = { ready (promesa), t(clave, {valores}), lang }
// Para añadir un idioma: crea js/lang/xx.json y añade su código a LANGS.
// ---------------------------------------------------------------------------
(function () {
  'use strict';

  const LANGS = { en: 'English', de: 'Deutsch', es: 'Español', pl: 'Polski' };   // idiomas disponibles
  const STORE = 'albor_lang';   // clave de localStorage donde se guarda la elección
  const VERSION = '1';          // sube este número cuando cambies los .json (evita copias viejas en caché)

  // --- 1) Elegir idioma ---------------------------------------------------
  function pick() {
    try { const s = localStorage.getItem(STORE); if (s && LANGS[s]) return s; } catch (e) { /* sin almacenamiento */ }
    const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const p of prefs) {
      const code = String(p).toLowerCase().slice(0, 2);   // "es-ES" -> "es"
      if (LANGS[code]) return code;
    }
    return 'en';
  }
  const lang = pick();
  let dict = {};   // aquí queda el diccionario cargado: { "clave": "texto" }
  document.documentElement.lang = lang;

  // Mientras llega la traducción se oculta la página (solo si no es inglés) para que no "parpadee"
  if (lang !== 'en') {
    const st = document.createElement('style');
    st.textContent = 'html.i18n-wait body{visibility:hidden}';
    document.head.appendChild(st);
    document.documentElement.classList.add('i18n-wait');
  }

  // t("clave", {n: 3}) devuelve el texto traducido; sustituye {n} por el valor dado
  function t(key, params) {
    let s = dict[key];
    if (s === undefined) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? params[k] : m));
    return s;
  }

  // --- 2) Aplicar las traducciones al HTML --------------------------------
  function apply() {
    document.querySelectorAll('[data-i18n]').forEach((n) => { const k = n.getAttribute('data-i18n'); if (k in dict) n.textContent = dict[k]; });
    document.querySelectorAll('[data-i18n-html]').forEach((n) => { const k = n.getAttribute('data-i18n-html'); if (k in dict) n.innerHTML = dict[k]; });
    document.querySelectorAll('[data-i18n-attr]').forEach((n) => {
      n.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
        const i = pair.indexOf(':');
        if (i < 0) return;
        const key = pair.slice(i + 1).trim();
        if (key in dict) n.setAttribute(pair.slice(0, i).trim(), dict[key]);
      });
    });
  }

  // --- 3) Selector desplegable (botón "ES ▾" + lista de idiomas) ----------
  function switcher() {
    const box = document.createElement('div');          // contenedor fijo arriba a la derecha
    box.className = 'lang-switch';

    const btn = document.createElement('button');       // botón con el idioma actual
    btn.type = 'button';
    btn.className = 'lang-current';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.title = t('lang.label');
    btn.append(document.createTextNode(lang.toUpperCase()));
    const caret = document.createElement('span');       // la flechita ▾ (se dibuja con CSS)
    caret.className = 'caret';
    btn.appendChild(caret);

    const list = document.createElement('ul');          // lista de idiomas
    list.className = 'lang-list';
    list.setAttribute('role', 'listbox');
    Object.keys(LANGS).forEach((code) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      if (code === lang) li.setAttribute('aria-selected', 'true');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<b></b><span></span>';
      b.firstChild.textContent = code.toUpperCase();
      b.lastChild.textContent = LANGS[code];
      b.addEventListener('click', () => {
        if (code !== lang) {                              // guardar la elección y recargar
          try { localStorage.setItem(STORE, code); } catch (e) { /* ignorar */ }
          location.reload();
        }
        close();
      });
      li.appendChild(b);
      list.appendChild(li);
    });

    function open() { box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    function close() { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', (e) => { e.stopPropagation(); box.classList.contains('open') ? close() : open(); });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) close(); });   // clic fuera: cerrar
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });       // Esc: cerrar

    box.append(btn, list);
    document.body.appendChild(box);
  }

  // --- Arranque: descargar el diccionario y aplicarlo cuando el HTML esté listo ---
  const loaded = fetch('js/lang/' + lang + '.json?v=' + VERSION)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('lang'))))
    .then((d) => { dict = d; })
    .catch(() => { /* si falla se queda el inglés del HTML */ });
  const domReady = new Promise((res) => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res); else res();
  });
  const ready = Promise.all([loaded, domReady]).then(() => {
    apply();
    switcher();
    document.documentElement.classList.remove('i18n-wait');
  });
  setTimeout(() => document.documentElement.classList.remove('i18n-wait'), 1500);   // seguridad: mostrar igualmente

  window.I18N = { ready, t, lang };
})();
