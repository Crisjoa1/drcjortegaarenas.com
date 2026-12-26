/* Aviso de cookies: dice al entrar que el sitio usa cookies de Google, que así se obtienen datos personales
   y cómo desactivarlas (Reglamento de la LFPDPPP, art. 14, tercer párrafo). Solo informa: no cambia la medición.
   Dice "Google" y no solo "Analytics": a quien llega desde un anuncio, la etiqueta también le deja una de Google Ads.
   Lo cargan _tools/parciales/pie.html (todas las páginas generadas) y, sueltas, /formularios/ y /aviso-de-privacidad/.
   Sin JavaScript no aparece, pero tampoco corre Google Analytics. Al cerrarlo se recuerda solo en este navegador. */
(function () {
  'use strict';
  var CLAVE = 'aviso-cookies';
  try { if (localStorage.getItem(CLAVE)) return; } catch (e) { /* sin almacenamiento: se muestra */ }

  var T = {
    es: {
      nombre: 'Aviso de cookies',
      texto: 'Este sitio usa cookies de Google, que obtienen datos personales de su navegación para contar visitas y medir campañas. Puede desactivarlas en la configuración de su navegador.',
      mas: 'Más información', cerrar: 'Entendido'
    },
    en: {
      nombre: 'Cookie notice',
      texto: 'This site uses Google cookies, which collect personal data about your browsing to count visits and measure campaigns. You can turn them off in your browser settings.',
      mas: 'Learn more (in Spanish)', cerrar: 'Got it'
    },
    fr: {
      nombre: 'Avis sur les cookies',
      texto: 'Ce site utilise des cookies de Google, qui recueillent des données personnelles sur votre navigation pour compter les visites et mesurer les campagnes. Vous pouvez les désactiver dans les réglages de votre navigateur.',
      mas: 'En savoir plus (en espagnol)', cerrar: 'J’ai compris'
    }
  };

  // Pantalla muy angosta o letra agrandada: renglones más juntos y, mientras el aviso está abierto, sin la barra de WhatsApp debajo.
  function angosto(p) {
    return p + '.aviso-cookies{gap:2px 14px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));font-size:0.75rem;line-height:1.35}' +
      p + '.aviso-cookies a{padding:6px 0}' + p + '.aviso-cookies button{min-height:36px;padding:5px 12px}' +
      p + 'body:has(.aviso-cookies) .mobile-bar{display:none}' + p + 'body:has(.mobile-bar.visible) .aviso-cookies{bottom:0}';
  }

  var estilo = document.createElement('style');
  estilo.textContent =
    '.aviso-cookies{position:fixed;left:0;right:0;bottom:0;z-index:96;box-sizing:border-box;display:flex;align-items:center;gap:12px 24px;padding:12px 48px;background:#141414;border-top:1px solid rgba(255,255,255,0.18);color:#f2efe9;font-family:"DM Sans",sans-serif;font-size:0.8rem;font-weight:400;line-height:1.5;text-align:left}' +
    '.aviso-cookies p{flex:1;max-width:none;margin:0;color:inherit;font:inherit}' +
    '.aviso-cookies a{display:inline-block;padding:10px 0;color:inherit;text-decoration:underline;text-underline-offset:3px}' +
    '.aviso-cookies button{min-height:40px;padding:8px 18px;background:none;border:1px solid rgba(255,255,255,0.4);color:inherit;font:inherit;white-space:nowrap;cursor:pointer}' +
    '.aviso-cookies button:hover{background:#f2efe9;color:#0a0a0a}' +
    '.aviso-cookies a:focus-visible,.aviso-cookies button:focus-visible{outline:2px solid #f2efe9;outline-offset:3px}' +
    /* Computadora: deja libre la esquina del botón flotante de WhatsApp. */
    '@media(min-width:56.3125em){.aviso-cookies.con-wa{padding-right:210px}body:has(.aviso-cookies) .wa-float{bottom:10px}}' +
    /* Celular: se acomoda arriba de la barra fija de WhatsApp cuando esta aparece. */
    '@media(max-width:56.25em){.aviso-cookies{flex-wrap:wrap;justify-content:space-between;padding:12px 18px calc(12px + env(safe-area-inset-bottom));transition:bottom .25s ease}' +
    '.aviso-cookies p{flex:0 0 100%}' +
    'body:has(.mobile-bar.visible) .aviso-cookies{bottom:calc(52px + env(safe-area-inset-bottom));padding-bottom:12px}}' +
    '@media(max-width:19.9375em){' + angosto('') + '}' + angosto('.a319 ') +
    /* Celular acostado: junto con el menú y la barra de WhatsApp tapaba más de la mitad de la pantalla, calculadora incluida. */
    '@media(max-height:30em) and (max-width:78.75em) and (orientation:landscape){.aviso-cookies,.aviso-cookies.con-wa{flex-wrap:nowrap;gap:0 18px;padding:7px 18px calc(7px + env(safe-area-inset-bottom));font-size:0.75rem;line-height:1.4}' +
    '.aviso-cookies p{flex:1 1 0;min-width:0}.aviso-cookies a{flex:0 1 auto;max-width:8.5em;padding:4px 0}' +
    'body:has(.aviso-cookies) .mobile-bar{display:none}body:has(.mobile-bar.visible) .aviso-cookies{bottom:0}}' +
    '@media print{.aviso-cookies,.aviso-cookies-hueco{display:none}}';

  var caja = document.createElement('div');
  var parrafo = document.createElement('p');
  var mas = document.createElement('a');
  var cerrar = document.createElement('button');
  // Espacio al final de la página, del alto de la franja: así no tapa lo último (el aviso de COFEPRIS).
  var hueco = document.createElement('div');
  hueco.className = 'aviso-cookies-hueco';
  caja.className = 'aviso-cookies' + (document.querySelector('.wa-float') ? ' con-wa' : '');
  caja.setAttribute('role', 'region');
  mas.href = '/aviso-de-privacidad/';
  cerrar.type = 'button';

  var idioma = 'es';
  function escribir() {
    var l = (document.documentElement.lang || 'es').slice(0, 2);
    if (T[l]) idioma = l;  // si el navegador traduce la página (p. ej. al alemán) cambia «lang»: se queda el idioma que ya tenía
    var t = T[idioma];
    caja.setAttribute('aria-label', t.nombre);
    parrafo.textContent = t.texto;
    mas.textContent = t.mas;
    cerrar.textContent = t.cerrar;
  }

  cerrar.addEventListener('click', function () {
    caja.remove();
    hueco.remove();
    try { localStorage.setItem(CLAVE, '1'); } catch (e) { /* sin almacenamiento */ }
  });

  escribir();
  // En /formularios/ el idioma cambia sin recargar la página.
  new MutationObserver(escribir).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  caja.append(parrafo, mas, cerrar);
  if (location.pathname.indexOf(mas.pathname) === 0) mas.remove();  // Ya está leyendo ese aviso.
  document.head.appendChild(estilo);
  document.body.prepend(caja);  // Primero en la página: también es lo primero para teclado y lector de pantalla.
  document.body.append(hueco);
  function ajustar() { hueco.style.height = caja.offsetHeight + 'px'; }
  ajustar();
  // Si cambia el idioma o el tamaño de la ventana (en un navegador viejo, solo la ventana).
  if (window.ResizeObserver) new ResizeObserver(ajustar).observe(caja); else window.addEventListener('resize', ajustar);
})();
