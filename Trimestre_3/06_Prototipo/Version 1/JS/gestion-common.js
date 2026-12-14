/* All Campo · Gestión (Usuarios y Productos): utilidades comunes
   - Cambia de vista según el #hash de la dirección (la barra única enlaza a  usuarios.html#contratos, etc.)
   - Modales y aviso emergente
   Requiere en la página: <body data-default-view="..."> y secciones  <section id="view-NOMBRE" class="view-section"> */

function obtenerFechaHoraActual() {
  const now = new Date();
  const fecha = now.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  return fecha + ' ' + hora;
}
function obtenerFechaISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/* ----- Vistas por hash ----- */
(function () {
  const def = document.body.getAttribute('data-default-view');
  /* Si la página declara data-emp-views, el EMPLEADO solo puede abrir esas vistas (modo solo lectura);
     cualquier otro #hash lo devuelve a la vista por defecto. El Administrador ve todas. */
  const isEmp = document.documentElement.getAttribute('data-ac-role') === 'emp';
  const empViews = (document.body.getAttribute('data-emp-views') || '').split(',').map(function (v) { return v.trim(); }).filter(Boolean);
  /* data-view-alias="compras:proveedores" → el #compras abre la vista «proveedores» (la pestaña interna la elige cada página) */
  const aliases = {};
  (document.body.getAttribute('data-view-alias') || '').split(',').forEach(function (p) { const a = p.split(':'); if (a[0] && a[1]) aliases[a[0].trim()] = a[1].trim(); });
  function allowed(name) { return !isEmp || !empViews.length || empViews.indexOf(name) !== -1; }
  function show() {
    let name = (location.hash || '').replace('#', '');
    if (aliases[name]) name = aliases[name];
    if (name && !allowed(name)) {
      name = def;
      try { history.replaceState(null, '', '#' + def); } catch (_) { location.hash = def; }
    }
    let el = document.getElementById('view-' + name);
    if (!el) el = document.getElementById('view-' + def);
    document.querySelectorAll('.view-section').forEach(function (v) { v.classList.toggle('active', v === el); });
  }
  window.addEventListener('hashchange', show);
  if (!location.hash) {
    try { history.replaceState(null, '', '#' + def); } catch (_) { location.hash = def; }
    window.dispatchEvent(new Event('hashchange'));   // para que la barra resalte la opción actual
  }
  show();
})();

/* ----- Modales ----- */
function openModal(id) {
  if (typeof window.onModalOpen === 'function') window.onModalOpen(id);
  /* BOOTSTRAP: Modal. La clase "open" se conserva para el resto del sistema */
  const el = document.getElementById(id);
  el.classList.add('open');
  bootstrap.Modal.getOrCreateInstance(el).show();
}
function closeModal(id) { bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).hide(); }
document.addEventListener('hidden.bs.modal', function (e) { e.target.classList.remove('open'); });

/* ----- Aviso emergente ----- */
let _toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  /* BOOTSTRAP: alerta única; el color depende del mensaje */
  const tipo = /error|no se |no puede|inválid|incorrect/i.test(msg) ? 'danger'
    : /complet|obligatori|selecciona|ingresa|revisa|ya existe|supera|insuficiente|debe/i.test(msg) ? 'warning' : 'success';
  t.className = 'ac-alert alert alert-' + tipo;
  t.hidden = false;
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(function () { t.hidden = true; }, 2800);
}
