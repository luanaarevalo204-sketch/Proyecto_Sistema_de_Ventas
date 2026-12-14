/* All Campo · Módulo Reportes
   (La barra superior y sus menús los maneja js/nav.js.)
   Incluye: vistas y pestañas, tablas paginadas (ventas y auditoría), búsqueda con debounce,
   estados «Cargando...», exportación CSV por Blob y «Última actualización» + «Actualizar». */
(function () {
  'use strict';

  var money = function (n) { return '$ ' + Math.round(n).toLocaleString('es-CO'); };
  var esc = function (s) { return AC.esc(s); };
  var stamp = function (d) { return new Date(d).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }); };
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* 1) Cambio de vista principal: ventas | dashboard | auditoria */
  function showView(target) {
    document.querySelectorAll('[data-ac-view]').forEach(function (v) {
      v.hidden = v.getAttribute('data-ac-view') !== target;
    });
    window.scrollTo(0, 0);
  }

  /* 2) Pestañas internas de Reportes de Ventas: ventas | compras | financiero */
  var tabs = document.querySelectorAll('[data-ac-tab]');
  function showTab(tab) {
    var target = tab.getAttribute('data-ac-tab');
    tabs.forEach(function (t) {
      var active = t === tab;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll('[data-ac-panel]').forEach(function (p) {
      p.hidden = p.getAttribute('data-ac-panel') !== target;
    });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { showTab(tab); });
  });

  /* 3) Chips de Registro de Auditoría: uno activo a la vez (y filtran la tabla) */
  var chips = document.querySelectorAll('.ac-chip');
  var auditType = 'Todos';
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      auditType = chip.getAttribute('data-type') || 'Todos';
      pgAudit.reset();
      loadAudit();
    });
  });

  /* 4) Abrir la vista/pestaña que pide la URL:
        reportes.html#ventas | #dashboard | #auditoria | #compras | #financiero
     Se ejecuta al cargar y cada vez que cambia el #, porque los menús de la
     barra apuntan a estas direcciones. */
  function route() {
    var h = location.hash.slice(1);
    if (!h) return;
    if (document.querySelector('[data-ac-view="' + h + '"]')) {
      showView(h);
      return;
    }
    var tab = document.querySelector('[data-ac-tab="' + h + '"]');
    if (tab) { showView('ventas'); showTab(tab); }
  }
  window.addEventListener('hashchange', route);
  route();

  /* ================================================================
     DATOS: ventas y auditoría registradas por las pantallas de Ventas (localStorage)
     ================================================================ */
  var salesAll = [], auditAll = [];

  var pgVentas = AC.paginator({ container: '#pager-rep-ventas', sizes: [10, 25, 50], size: 10, onChange: function () { loadVentas(); } });
  var pgAudit  = AC.paginator({ container: '#pager-rep-audit',  sizes: [10, 25, 50], size: 10, onChange: function () { loadAudit(); } });

  /* ---------- Gráficos de barras (Tendencia semanal + Dashboard) ---------- */
  var WEEK_PCT = [35, 45, 36, 52, 62, 80, 25];
  var WEEK_LBL = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  function renderBars() {
    var today = (new Date().getDay() + 6) % 7;
    $$('.ac-bars').forEach(function (ol) {
      ol.innerHTML = WEEK_PCT.map(function (h, i) {
        return '<li class="ac-bars__item' + (i === today ? ' ac-bars__item--today' : '') + '" style="--h:' + h + '%"><span class="ac-bars__label">' + WEEK_LBL[i] + '</span></li>';
      }).join('');
    });
  }

  /* ---------- Filtros de la pestaña Reportes de Ventas ---------- */
  function fillSelect(id, values) {
    var sel = document.getElementById(id); if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = '<option>Todos</option>' + values.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
    if (values.indexOf(cur) !== -1) sel.value = cur;
  }
  function fillFilters() {
    var vend = {}, prods = {};
    salesAll.forEach(function (s) {
      vend[s.cajero] = 1;
      (s.items || []).forEach(function (i) { prods[i.n] = 1; });
    });
    fillSelect('f-vend', Object.keys(vend).sort());
    fillSelect('f-prod', Object.keys(prods).sort());
  }
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function filteredSales() {
    var ini = $('#f-ini').value, fin = $('#f-fin').value, prod = $('#f-prod').value, vend = $('#f-vend').value;
    return salesAll.filter(function (s) {
      var k = dayKey(s.ts);
      if (ini && k < ini) return false;
      if (fin && k > fin) return false;
      if (vend && vend !== 'Todos' && s.cajero !== vend) return false;
      if (prod && prod !== 'Todos' && !(s.items || []).some(function (i) { return i.n === prod; })) return false;
      return true;
    });
  }

  /* ---------- KPIs ---------- */
  function renderMetrics() {
    var list = filteredSales();
    var ok = list.filter(function (s) { return s.est === 'Completada'; });
    var off = list.length - ok.length;
    var total = ok.reduce(function (a, s) { return a + s.total; }, 0);

    var mv = $$('#panel-ventas .ac-metric__value');
    if (mv.length >= 4) {
      mv[0].textContent = ok.length;
      mv[1].textContent = money(total);
      mv[2].textContent = off;
      mv[3].textContent = ok.length ? money(total / ok.length) : '—';
    }
    var byM = { Efectivo: 0, Tarjeta: 0, Transferencia: 0 };
    ok.forEach(function (s) { byM[s.m] = (byM[s.m] || 0) + s.total; });
    var fin = $$('#panel-financiero .ac-metric__value');
    var finSub = $$('#panel-financiero .ac-metric small');
    if (fin.length) { fin[0].textContent = money(total); if (finSub[0]) finSub[0].textContent = ok.length + ' ventas'; }
    var rows = $$('#panel-financiero .ac-pay__row');
    ['Efectivo', 'Tarjeta', 'Transferencia'].forEach(function (m, i) {
      if (!rows[i]) return;
      var pct = total ? Math.round(byM[m] / total * 100) : 0;
      rows[i].querySelector('b').textContent = money(byM[m]);
      rows[i].querySelector('small').textContent = pct + '%';
      rows[i].querySelector('.ac-track').style.setProperty('--w', pct + '%');
    });
    var tot = $('#panel-financiero .ac-pay__total b'); if (tot) tot.textContent = money(total);
    var dash = $$('[data-ac-view="dashboard"] .ac-metric__value')[0];
    var dashSub = $$('[data-ac-view="dashboard"] .ac-metric small')[0];
    if (dash) dash.textContent = money(total);
    if (dashSub) dashSub.textContent = '⌃ ' + ok.length + ' completadas';
  }

  /* ---------- Tabla de ventas (paginada) ---------- */
  function renderVentas() {
    var list = filteredSales();
    var rows = pgVentas.slice(list);
    $('#repVentasCount').textContent = list.length + (list.length === 1 ? ' registro' : ' registros');
    var body = $('#repVentasBody');
    if (!list.length) {
      body.innerHTML = '<div class="ac-empty"><span class="ac-empty__icon" aria-hidden="true"></span><p>No hay ventas con los filtros aplicados.</p></div>';
      pgVentas.render(0);
      return;
    }
    body.innerHTML = '<div class="ac-table-wrap"><table class="ac-table"><thead><tr><th># Venta</th><th>Fecha y hora</th><th>Cajero/a</th><th class="num">Artículos</th><th>Método</th><th>Estado</th><th class="num">Total</th></tr></thead><tbody>' +
      rows.map(function (s) {
        return '<tr><td><b>' + esc(s.id) + '</b></td><td>' + stamp(s.ts) + '</td><td>' + esc(s.cajero) + '</td>' +
          '<td class="num">' + (s.items || []).reduce(function (a, i) { return a + i.q; }, 0) + '</td>' +
          '<td><span class="ac-tag">' + esc(s.m) + (s.pl ? ' · ' + esc(s.pl) : '') + '</span></td>' +
          '<td><span class="ac-tag ' + (s.est === 'Completada' ? 'ac-tag--ok' : 'ac-tag--off') + '">' + esc(s.est) + '</span></td>' +
          '<td class="num">' + money(s.total) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    pgVentas.render(list.length);
  }
  function loadVentas() { AC.withLoading('#repVentasCard', renderVentas, { delay: 200 }); }

  /* ---------- Tabla de auditoría (paginada, con búsqueda en tiempo real) ---------- */
  function filteredAudit() {
    var q = AC.norm($('#audQ').value);
    return auditAll.filter(function (e) {
      if (auditType !== 'Todos' && AC.norm(e.type).indexOf(AC.norm(auditType)) === -1) return false;
      if (q && AC.norm(e.type + ' ' + e.user + ' ' + e.role + ' ' + e.desc).indexOf(q) === -1) return false;
      return true;
    });
  }
  function renderAudit() {
    var list = filteredAudit();
    var rows = pgAudit.slice(list);
    $('#audCount').textContent = list.length + (list.length === 1 ? ' entrada' : ' entradas');
    var adm = auditAll.filter(function (e) { return e.role === 'Administrador'; }).length;
    $('#audFootA').innerHTML = auditAll.length + ' entradas <i class="ac-dot ac-dot--purple"></i>' + adm + ' admin <i class="ac-dot"></i>' + (auditAll.length - adm) + ' empleado';
    var body = $('#repAuditBody');
    if (!list.length) {
      body.innerHTML = '<div class="ac-empty__body ac-empty"><div><span class="ac-empty__icon" aria-hidden="true"></span><p>' +
        (auditAll.length ? 'No hay registros con los filtros aplicados.' : 'No hay registros de auditoría aún.') + '</p></div></div>';
      pgAudit.render(0);
      return;
    }
    body.innerHTML = '<div class="ac-table-wrap"><table class="ac-table"><thead><tr><th>Fecha y hora</th><th>Tipo</th><th>Usuario</th><th>Rol</th><th>Detalle</th></tr></thead><tbody>' +
      rows.map(function (e) {
        return '<tr><td>' + stamp(e.ts) + '</td><td><span class="ac-tag">' + esc(e.type) + '</span></td><td>' + esc(e.user) + '</td>' +
          '<td><span class="ac-tag ' + (e.role === 'Administrador' ? 'ac-tag--admin' : 'ac-tag--ok') + '">' + esc(e.role) + '</span></td><td>' + esc(e.desc) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    pgAudit.render(list.length);
  }
  function loadAudit() { AC.withLoading('#repAuditCard', renderAudit, { delay: 200 }); }

  /* ---------- Carga/refresco general ---------- */
  function readData() {
    salesAll = AC.log.sales();
    auditAll = AC.log.audit();
  }
  function renderAll() {
    readData();
    fillFilters();
    renderBars();
    renderMetrics();
    renderVentas();
    renderAudit();
  }

  /* Filtros: «Buscar» aplica fechas/producto/vendedor (vuelve a la página 1) */
  $('.ac-filters').addEventListener('submit', function (e) {
    e.preventDefault();
    pgVentas.reset();
    renderMetrics();
    loadVentas();
  });
  /* Búsqueda en auditoría: debounce 300 ms */
  $('#audQ').addEventListener('input', AC.debounce(function () { pgAudit.reset(); loadAudit(); }, 300));

  /* Exportar CSV (descarga directa con Blob; no sale de la pantalla) */
  $('#btnCsvVentas').addEventListener('click', function () {
    var rows = [['# Venta', 'Fecha y hora', 'Cajero', 'Artículos', 'Método', 'Plataforma', 'Estado', 'Total']];
    filteredSales().forEach(function (s) {
      rows.push([s.id, stamp(s.ts), s.cajero, (s.items || []).reduce(function (a, i) { return a + i.q; }, 0), s.m, s.pl || '', s.est, s.total]);
    });
    AC.download('reporte-ventas.csv', AC.csv(rows), 'text/csv');
  });
  $('#btnCsvAudit').addEventListener('click', function () {
    var rows = [['Fecha y hora', 'Tipo', 'Usuario', 'Rol', 'Detalle']];
    filteredAudit().forEach(function (e) { rows.push([stamp(e.ts), e.type, e.user, e.role, e.desc]); });
    AC.download('auditoria.csv', AC.csv(rows), 'text/csv');
  });

  /* «Última actualización: HH:MM» + botón «Actualizar» */
  AC.mountRefresh('#repRefresh', function () {
    return new Promise(function (resolve) {
      AC.withLoading('#repMain', function () { renderAll(); resolve(); }, { delay: 450 });
    });
  });

  /* Carga inicial con «Cargando...» */
  AC.withLoading('#repMain', renderAll, { delay: 300 });
})();
