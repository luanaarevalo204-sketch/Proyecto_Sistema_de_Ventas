/* =====================================================================
   All Campo · BARRA DE NAVEGACIÓN ÚNICA
   Dibuja la MISMA barra (la de Inicio) en todas las páginas.

   Uso en cualquier página:
     <link rel="stylesheet" href="css/nav.css">
     <script src="js/config.js"></script>
     <script src="js/nav.js" defer></script>
     ...
     <div id="acNav" data-role="admin" data-active="ventas"></div>

   data-role   → "admin" | "emp"
   data-active → qué botón se resalta: inicio | ventas | productos | usuarios | reportes

   Para agregar o quitar opciones del menú, edita SOLO este archivo.
   ===================================================================== */
(function () {
  'use strict';

  /* =====================================================================
     PREFERENCIAS DE ACCESIBILIDAD (se aplican en CADA página al cargar)
     Guardadas en localStorage (clave allcampo_prefs), siempre con try/catch
     por si el navegador restringe el almacenamiento.
       fontSize : 100 | 112.5 | 125   → tamaño base de <html> (todo el texto usa rem)
       contrast : true | false        → <html data-contrast="high"> + body.high-contrast
     ===================================================================== */
  var PREFS_KEY = 'allcampo_prefs';
  var PREF_DEFAULTS = { fontSize: 100, contrast: false };
  var FONT_SIZES = [100, 112.5, 125];

  function readPrefs() {
    var p = { fontSize: PREF_DEFAULTS.fontSize, contrast: PREF_DEFAULTS.contrast };
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (FONT_SIZES.indexOf(Number(o.fontSize)) !== -1) p.fontSize = Number(o.fontSize);
        p.contrast = o.contrast === true;
      }
    } catch (e) { /* almacenamiento restringido: se usan los valores por defecto */ }
    return p;
  }
  function applyPrefs(p) {
    var root = document.documentElement;
    root.style.fontSize = p.fontSize + '%';
    root.setAttribute('data-fontsize', String(p.fontSize));
    if (p.contrast) root.setAttribute('data-contrast', 'high'); else root.removeAttribute('data-contrast');
    if (document.body) document.body.classList.toggle('high-contrast', !!p.contrast);
  }
  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); return true; }
    catch (e) { return false; }
  }
  var prefs = readPrefs();
  applyPrefs(prefs);
  if (!document.body) document.addEventListener('DOMContentLoaded', function () { applyPrefs(prefs); });

  /* API pública para ajustes.html */
  window.ACPrefs = {
    get: function () { return readPrefs(); },
    defaults: PREF_DEFAULTS,
    sizes: FONT_SIZES,
    set: function (patch) {
      var p = readPrefs();
      if (patch && patch.fontSize != null && FONT_SIZES.indexOf(Number(patch.fontSize)) !== -1) p.fontSize = Number(patch.fontSize);
      if (patch && patch.contrast != null) p.contrast = !!patch.contrast;
      applyPrefs(p);
      return savePrefs(p);            // false si el navegador no permitió guardar
    },
    reset: function () { applyPrefs(PREF_DEFAULTS); return savePrefs({ fontSize: PREF_DEFAULTS.fontSize, contrast: PREF_DEFAULTS.contrast }); }
  };

  var host = document.getElementById('acNav');
  if (!host) return;

  var SESSION_KEY = 'allcampo_user';

  /* ---------- Sesión ---------- */
  var uname = null;
  try { uname = sessionStorage.getItem(SESSION_KEY); } catch (_) {}
  var user = (typeof USERS !== 'undefined' && uname) ? USERS[uname] : null;
  var nombre = user ? user.nombre : '';
  var apellido = user ? user.apellido : '';

  /* data-role="admin" | "emp" | "auto" (auto = el rol del usuario en sesión; lo usan las páginas
     compartidas: productos.html, perfil.html y ajustes.html) */
  var roleAttr = host.getAttribute('data-role');
  var role = roleAttr === 'auto' ? (user && user.key === 'emp' ? 'emp' : 'admin') : (roleAttr === 'emp' ? 'emp' : 'admin');
  var active = host.getAttribute('data-active') || '';
  var isAdmin = role === 'admin';
  var ROLE_LABEL = isAdmin ? 'Administrador' : 'Empleado';
  var HOME_PAGE = isAdmin ? 'admin.html' : 'empleado.html';
  var V = isAdmin ? 'ventas-admin.html' : 'ventas-empleado.html';

  /* ---------- Iconos ---------- */
  var ICONS = {
    leaf:    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    dollar:  '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    cart:    '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    box:     '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    plus:    '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search:  '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    down:    '<path d="m6 9 6 6 6-6"/>',
    user:    '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users:   '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    out:     '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    shield:  '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    calc:    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h8"/>',
    chart:   '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    tag:     '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    ban:     '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    file:    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    calendar:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    tasks:   '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    truck:   '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    percent: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    menu:    '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    home:    '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    gear:    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    arrow:   '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    help:    '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'
  };
  function icon(name) {
    return '<svg class="acn-i" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- Opciones del menú (única fuente de verdad) ---------- */
  var VENTAS = [
    { i: 'dollar',  t: 'Apertura de Caja',     href: V + '#apertura' },
    { i: 'cart',    t: 'Nueva Venta',          href: V + '#venta' },
    { i: 'receipt', t: 'Historial de Ventas',  href: V + '#historial' },
    { i: 'refresh', t: 'Cambios de Producto',  href: V + '#cambios' },
    { i: 'ban',     t: 'Anulación de Venta',   href: V + '#anulacion' },
    { i: 'tag',     t: 'Promociones',          href: V + '#promociones' }
  ];
  if (isAdmin) VENTAS.push({ i: 'calc', t: 'Cierre de Caja', href: V + '#cierre' });

  var PRODUCTOS;
  if (isAdmin) {
    PRODUCTOS = [
      { i: 'box',     t: 'Gestión de Productos',    href: 'productos.html#gestion' },
      { i: 'percent', t: 'Márgenes por Categoría',  href: 'productos.html#margenes' },
      { i: 'out',     t: 'Retiros Administrativos', href: 'productos.html#retiros' },
      { i: 'refresh', t: 'Envases Retornables',     href: 'productos.html#envases' },
      { i: 'truck',   t: 'Gestión de Proveedores',  href: 'productos.html#proveedores' }
    ];
  } else {
    /* El empleado entra a productos.html en modo SOLO LECTURA (catálogo e inventario) */
    PRODUCTOS = [
      { i: 'box', t: 'Gestión de productos', href: 'productos.html#gestion' },
      { i: 'tag', t: 'Inventario',           href: 'productos.html#inventario' }
    ];
  }

  var USUARIOS = [
    { i: 'users',    t: 'Directorio de Usuarios', href: 'usuarios.html#directorio' },
    { i: 'file',     t: 'Contratos Laborales',    href: 'usuarios.html#contratos' },
    { i: 'calendar', t: 'Horarios y Turnos',      href: 'usuarios.html#horarios' },
    { i: 'tasks',    t: 'Lista de Tareas',        href: 'usuarios.html#tareas' },
    { i: 'dollar',   t: 'Pago de Turnos',         href: 'usuarios.html#pagos' }
  ];

  var REPORTES = [
    { i: 'receipt', t: 'Reportes de Ventas',        href: 'reportes.html#ventas' },
    { i: 'chart',   t: 'Dashboard de Rendimiento',  href: 'reportes.html#dashboard' },
    { i: 'shield',  t: 'Registro de Auditoría',     href: 'reportes.html#auditoria' }
  ];

  var ITEMS = [
    { k: 'inicio',    t: 'Inicio',    href: HOME_PAGE },
    { k: 'ventas',    t: 'Ventas',    menu: VENTAS },
    { k: 'productos', t: 'Productos', menu: PRODUCTOS }
  ];
  if (isAdmin) {
    ITEMS.push({ k: 'usuarios', t: 'Usuarios', menu: USUARIOS });
    ITEMS.push({ k: 'reportes', t: 'Reportes', menu: REPORTES });
  }

  /* ---------- HTML ---------- */
  function entry(e) {
    var attr = e.href ? 'data-acn-href="' + e.href + '"' : 'data-acn-soon="' + e.t + '"';
    return '<button type="button" ' + attr + '>' + icon(e.i) + e.t + '</button>';
  }

  var navHtml = ITEMS.map(function (it) {
    var cls = 'acn-btn' + (it.k === active ? ' active' : '');
    var cur = it.k === active ? ' aria-current="page"' : '';
    if (it.menu) {
      var id = 'acn-m-' + it.k;
      return '<div class="acn-item">' +
        '<button type="button" class="' + cls + '" data-acn-menu="' + id + '" aria-haspopup="true" aria-expanded="false">' + it.t + icon('down') + '</button>' +
        '<div class="acn-menu" id="' + id + '">' + it.menu.map(entry).join('') + '</div>' +
      '</div>';
    }
    var attr = it.href ? 'data-acn-href="' + it.href + '"' : 'data-acn-soon="' + it.t + '"';
    return '<div class="acn-item"><button type="button" class="' + cls + '" ' + attr + cur + '>' + it.t + '</button></div>';
  }).join('');

  var userMenuHtml =
    '<div class="acn-user-head"><b data-acn="fullname"></b><small data-acn="username"></small>' +
      '<span class="acn-pill ' + role + '">' + icon(isAdmin ? 'shield' : 'user') + ROLE_LABEL + '</span></div>' +
    '<hr>' +
    '<button type="button" data-acn-href="perfil.html">' + icon('user') + 'Mi Perfil</button>' +
    '<button type="button" data-acn-href="ajustes.html">' + icon('gear') + 'Ajustes</button>' +
    '<button type="button" data-acn-href="ayuda.html">' + icon('help') + 'Ayuda</button>' +
    (isAdmin ? '<button type="button" data-acn-href="usuarios.html#directorio">' + icon('users') + 'Gestión de Usuarios</button>' : '') +
    '<hr>' +
    '<button type="button" class="danger" data-acn-logout>' + icon('out') + 'Cerrar sesión</button>';

  var header = document.createElement('header');
  header.className = 'acn-bar';
  header.innerHTML =
    '<div class="acn-in">' +
      '<a class="acn-logo" href="' + HOME_PAGE + '" aria-label="All Campo, inicio"><span class="acn-sq">' + icon('leaf') + '</span>All Campo</a>' +
      '<nav class="acn-nav" aria-label="Navegación principal">' + navHtml + '</nav>' +
      '<div class="acn-right">' +
        '<button type="button" class="acn-icon-btn" aria-label="Buscar (atajo: /)" title="Buscar ( / )" data-acn-search aria-haspopup="dialog">' + icon('search') + '</button>' +
        '<div class="acn-item">' +
          '<button type="button" class="acn-user-btn" data-acn-menu="acn-m-user" aria-haspopup="true" aria-expanded="false" aria-label="Menú de usuario">' +
            '<span class="acn-avatar ' + role + '" data-acn="avatar"></span>' +
            '<span class="acn-meta"><b data-acn="name"></b><span>' + ROLE_LABEL + '</span></span>' + icon('down') +
          '</button>' +
          '<div class="acn-menu acn-user-menu" id="acn-m-user">' + userMenuHtml + '</div>' +
        '</div>' +
        '<button type="button" class="acn-icon-btn acn-burger" data-acn-burger aria-expanded="false" aria-label="Abrir menú">' + icon('menu') + '</button>' +
      '</div>' +
    '</div>';

  /* Datos del usuario (con textContent, nunca como HTML) */
  function setText(key, value) {
    var el = header.querySelector('[data-acn="' + key + '"]');
    if (el) el.textContent = value;
  }
  setText('avatar', (nombre.charAt(0) + apellido.charAt(0)).toUpperCase());
  setText('name', nombre || ROLE_LABEL);
  setText('fullname', (nombre + ' ' + apellido).trim() || ROLE_LABEL);
  setText('username', uname || '');

  host.replaceWith(header);   // la barra queda como hijo directo de <body> (así el "sticky" funciona)

  /* Tipografías de la barra (solo se agregan si la página no las trae) */
  if (!document.getElementById('acn-fonts')) {
    var f = document.createElement('link');
    f.id = 'acn-fonts';
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700&display=swap';
    document.head.appendChild(f);
  }

  /* ---------- Aviso "en construcción" ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'acn-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  /* ---------- Comportamiento ---------- */
  function closeMenus() {
    header.querySelectorAll('.acn-menu.open').forEach(function (m) { m.classList.remove('open'); });
    header.querySelectorAll('[data-acn-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function closeAll() {
    closeMenus();
    header.classList.remove('is-open');
    var burger = header.querySelector('[data-acn-burger]');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }

  header.addEventListener('click', function (e) {
    var trig = e.target.closest('[data-acn-menu]');
    if (trig) {
      var m = document.getElementById(trig.getAttribute('data-acn-menu'));
      var was = m.classList.contains('open');
      closeMenus();
      if (!was) { m.classList.add('open'); trig.setAttribute('aria-expanded', 'true'); }
      return;
    }

    var burger = e.target.closest('[data-acn-burger]');
    if (burger) {
      var open = header.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      closeMenus();
      return;
    }

    if (e.target.closest('[data-acn-search]')) { closeAll(); openSearch(); return; }

    var go = e.target.closest('[data-acn-href]');
    if (go) {
      var href = go.getAttribute('data-acn-href');
      closeAll();
      if (href === HOME_PAGE && active === 'inicio') return;   // ya estás en Inicio
      location.href = href;
      return;
    }

    var soon = e.target.closest('[data-acn-soon]');
    if (soon) {
      closeAll();
      toast(soon.getAttribute('data-acn-soon') + ' — módulo en construcción');
      return;
    }

    if (e.target.closest('[data-acn-logout]')) {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      location.href = 'index.html';
    }
  });


  /* =====================================================================
     BÚSQUEDA GLOBAL
     Reutiliza las MISMAS listas del menú (VENTAS, PRODUCTOS, USUARIOS, REPORTES, ITEMS),
     que ya están filtradas por el rol del usuario en sesión, más unas acciones rápidas.
     Navegable con clic o con ↑ ↓ Enter · Esc cierra.
     ===================================================================== */
  function debounce(fn, ms) {
    if (window.AC && AC.debounce) return AC.debounce(fn, ms);
    var h = null;
    return function () { var a = arguments, c = this; clearTimeout(h); h = setTimeout(function () { fn.apply(c, a); }, ms == null ? 300 : ms); };
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  var ACTIONS = [
    { i: 'cart',    t: 'Nueva venta',          href: V + '#venta',     k: 'vender cobrar pos caja registrar venta' },
    { i: 'dollar',  t: 'Apertura de caja',     href: V + '#apertura', k: 'abrir caja fondo inicial turno' },
    { i: 'receipt', t: 'Historial de ventas',  href: V + '#historial', k: 'ventas anteriores transacciones consultar' }
  ];
  if (isAdmin) {
    ACTIONS.push({ i: 'plus',  t: 'Registrar producto',  href: 'productos.html#gestion', k: 'agregar nuevo producto inventario' });
    ACTIONS.push({ i: 'chart', t: 'Reportes financieros', href: 'reportes.html#financiero', k: 'finanzas ingresos margen analisis' });
    ACTIONS.push({ i: 'calc',  t: 'Cierre de caja',       href: V + '#cierre', k: 'cuadre arqueo turno cerrar' });
  }
  ACTIONS.push({ i: 'user', t: 'Mi Perfil', href: 'perfil.html', k: 'cuenta datos sesion usuario' });
  ACTIONS.push({ i: 'gear', t: 'Ajustes',   href: 'ajustes.html', k: 'tamano letra contraste accesibilidad preferencias' });
  ACTIONS.push({ i: 'out',  t: 'Cerrar sesión', act: 'logout', k: 'salir logout' });

  var INDEX = [];
  (function buildIndex() {
    var byHref = {};
    function add(e, group) {
      var key = e.href || ('act:' + e.act);
      if (byHref[key]) { byHref[key].k += ' ' + norm(e.t) + ' ' + norm(group); return; }
      var rec = { i: e.i, t: e.t, g: group, href: e.href, act: e.act, k: norm(e.t + ' ' + group + ' ' + (e.k || '')) };
      byHref[key] = rec; INDEX.push(rec);
    }
    ACTIONS.forEach(function (a) { add(a, 'Acción rápida'); });
    ITEMS.forEach(function (it) {
      if (it.href) add({ i: it.k === 'inicio' ? 'home' : 'box', t: it.t, href: it.href }, 'Módulo');
      if (it.menu) it.menu.forEach(function (e) { if (e.href) add(e, it.t); });
    });
  })();

  var sEl = document.createElement('div');
  sEl.className = 'acu-search';
  sEl.id = 'acuSearch';
  sEl.hidden = true;
  sEl.innerHTML =
    '<div class="acu-search-box" role="dialog" aria-modal="true" aria-label="Búsqueda global">' +
      '<div class="acu-search-field">' + icon('search') +
        '<input type="search" id="acuSearchInput" placeholder="Buscar módulos, secciones o acciones…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="acuSearchList" aria-autocomplete="list">' +
        '<kbd>Esc</kbd>' +
      '</div>' +
      '<ul class="acu-search-list" id="acuSearchList" role="listbox" aria-label="Resultados"></ul>' +
      '<div class="acu-search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div>' +
    '</div>';
  document.body.appendChild(sEl);
  var sInput = sEl.querySelector('#acuSearchInput');
  var sList = sEl.querySelector('#acuSearchList');
  var sResults = [], sSel = 0, sLast = null;

  function renderResults() {
    var q = norm(sInput.value).trim();
    var terms = q ? q.split(/\s+/) : [];
    var res;
    if (!terms.length) {
      res = INDEX.slice(0, 9);
    } else {
      res = INDEX.map(function (r) {
        var score = 0, ok = true, title = norm(r.t);
        terms.forEach(function (w) {
          if (title.indexOf(w) === 0) score += 4;
          else if (title.indexOf(w) > -1) score += 3;
          else if (r.k.indexOf(w) > -1) score += 1;
          else ok = false;
        });
        return ok ? { r: r, s: score } : null;
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.r; }).slice(0, 12);
    }
    sResults = res; sSel = 0;
    if (!res.length) {
      sList.innerHTML = '<li class="acu-search-empty" role="presentation">Sin resultados para «' + q.replace(/[<>&"]/g, '') + '»</li>';
      sInput.removeAttribute('aria-activedescendant');
      return;
    }
    var lastG = '';
    sList.innerHTML = res.map(function (r, n) {
      var head = r.g !== lastG ? '<li class="acu-search-group" role="presentation">' + r.g + '</li>' : '';
      lastG = r.g;
      return head + '<li role="option" id="acuOpt' + n + '" data-n="' + n + '" aria-selected="' + (n === 0) + '" class="acu-search-item' + (n === 0 ? ' sel' : '') + '">' +
        icon(r.i || 'arrow') + '<span class="acu-search-t">' + r.t + '</span><span class="acu-search-g">' + r.g + '</span></li>';
    }).join('');
    sInput.setAttribute('aria-activedescendant', 'acuOpt0');
  }
  function selectResult(n) {
    if (!sResults.length) return;
    sSel = (n + sResults.length) % sResults.length;
    sList.querySelectorAll('.acu-search-item').forEach(function (li) {
      var on = Number(li.getAttribute('data-n')) === sSel;
      li.classList.toggle('sel', on); li.setAttribute('aria-selected', String(on));
      if (on) { li.scrollIntoView({ block: 'nearest' }); sInput.setAttribute('aria-activedescendant', li.id); }
    });
  }
  function isSearchOpen() { return !sEl.hidden; }
  function openSearch() {
    if (isSearchOpen()) { sInput.focus(); sInput.select(); return; }
    sLast = document.activeElement;
    sEl.hidden = false; sInput.value = ''; renderResults();
    setTimeout(function () { sInput.focus(); }, 0);
  }
  function closeSearch() {
    if (!isSearchOpen()) return;
    sEl.hidden = true;
    if (sLast && sLast.focus) { try { sLast.focus(); } catch (_) {} }
  }
  function runResult(r) {
    if (!r) return;
    closeSearch(); closeAll();
    if (r.act === 'logout') {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      location.href = 'index.html'; return;
    }
    if (r.href) location.href = r.href;
  }
  sInput.addEventListener('input', debounce(renderResults, 300));        // debounce ~300 ms
  sInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); selectResult(sSel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selectResult(sSel - 1); }
    else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); runResult(sResults[sSel]); }
  });
  sList.addEventListener('click', function (e) {
    var li = e.target.closest('.acu-search-item'); if (li) runResult(sResults[Number(li.getAttribute('data-n'))]);
  });
  sList.addEventListener('mousemove', function (e) {
    var li = e.target.closest('.acu-search-item');
    if (li && Number(li.getAttribute('data-n')) !== sSel) selectResult(Number(li.getAttribute('data-n')));
  });
  sEl.addEventListener('mousedown', function (e) { if (e.target === sEl) closeSearch(); });

  /* =====================================================================
     ATAJOS DE TECLADO GLOBALES  (no se disparan al escribir en input/textarea/select,
     salvo Ctrl + Enter)
       /            → abrir el buscador global
       Alt + N      → Nueva Venta (según el rol)
       Alt + H      → Inicio (según el rol)
       Ctrl + Enter → confirmar pago (solo en las pantallas de Ventas)
     ===================================================================== */
  var ON_VENTAS = /ventas-(admin|empleado)\.html$/.test(location.pathname);
  function isTyping(t) {
    if (!t || !t.tagName) return false;
    var tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable === true;
  }
  function modalOpen() { return !!document.querySelector('dialog[open], .modal-overlay.open'); }
  function goTo(href) {
    var cur = (location.pathname.split('/').pop() || '') + location.hash;
    if (cur === href) return;
    location.href = href;
  }
  function confirmPayment() {
    var dlg = document.getElementById('dPago');
    var ok = document.getElementById('okPago');
    var pay = document.getElementById('btnPago');
    var venta = document.getElementById('venta');
    if (dlg && dlg.open) {                                   // el modal de pago ya está abierto → confirmar
      if (ok && !ok.disabled) ok.click();
      else toast('Completa los datos del pago para confirmar');
      return;
    }
    if (venta && !venta.hidden) {                            // en Nueva Venta → abrir el pago
      if (pay && !pay.disabled) { pay.click(); toast('Revisa el pago y presiona Ctrl + Enter para confirmar'); }
      else toast('Agrega productos al carrito para cobrar');
      return;
    }
    toast('Ve a Nueva Venta (Alt + N) para cobrar');
  }

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented) return;

    /* Ctrl + Enter: funciona incluso escribiendo en un campo */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === 'Enter') {
      if (!ON_VENTAS || isSearchOpen()) return;
      e.preventDefault(); confirmPayment(); return;
    }

    if (isTyping(e.target)) return;                          // el resto de atajos: nunca mientras se escribe

    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (modalOpen() && !isSearchOpen()) return;
      e.preventDefault();                                    // evita que "/" se escriba en el campo recién enfocado
      openSearch(); return;
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (e.code === 'KeyN') { e.preventDefault(); closeSearch(); goTo(V + '#venta'); }
      else if (e.code === 'KeyH') { e.preventDefault(); closeSearch(); goTo(HOME_PAGE); }
    }
  });

  /* Resalta en los menús la opción de la página (y #sección) en la que estás */
  function markCurrent() {
    var cur = (location.pathname.split('/').pop() || '') + location.hash;
    header.querySelectorAll('.acn-menu [data-acn-href]').forEach(function (b) {
      b.classList.toggle('cur', b.getAttribute('data-acn-href') === cur);
    });
  }
  markCurrent();
  window.addEventListener('hashchange', markCurrent);

  document.addEventListener('click', function (e) { if (!header.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (isSearchOpen()) closeSearch(); closeAll(); }
  });

  /* =====================================================================
     RECORRIDO GUIADO (css/tour.css + js/tour.js)
     Se carga desde aquí para que aparezca en todas las páginas con barra,
     sin tocar cada HTML. Se muestra solo la primera vez que entra cada usuario;
     Ayuda → «Repetir recorrido» lo vuelve a lanzar.
     ===================================================================== */
  window.ACNavInfo = { uname: uname, nombre: nombre, role: role, isAdmin: isAdmin, header: header };
  if (!document.getElementById('actour-css')) {
    var tl = document.createElement('link');
    tl.id = 'actour-css'; tl.rel = 'stylesheet'; tl.href = 'css/tour.css';
    document.head.appendChild(tl);
  }
  if (!document.getElementById('actour-js')) {
    var ts = document.createElement('script');
    ts.id = 'actour-js'; ts.src = 'js/tour.js';
    document.head.appendChild(ts);
  }
})();
