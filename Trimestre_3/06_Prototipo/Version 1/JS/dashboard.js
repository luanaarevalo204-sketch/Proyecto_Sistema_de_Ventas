/* Páginas 3 y 4: inicio de administrador / empleado (comparten este script)
   Incluye: saludo, KPIs, gráfico, listas, Accesos Rápidos y «Última actualización» + «Actualizar». */
(function () {
  const role = document.body.dataset.role;           // 'admin' | 'emp'
  const username = readSession();
  const user = username && USERS[username];

  // Protección básica (solo demo; la seguridad real debe estar en el servidor)
  if (!user) { location.replace('index.html'); return; }
  if (user.key !== role) { location.replace(HOME[user.key]); return; }

  const money = (n) => '$ ' + Math.round(n).toLocaleString('es-CO');
  const esc = (s) => AC.esc(s);
  const VENTAS_PAGE = role === 'admin' ? 'ventas-admin.html' : 'ventas-empleado.html';

  /* ---------- Saludo (la barra de navegación la dibuja js/nav.js) ---------- */
  function renderHeader() {
    $('greet').textContent = greeting() + ', ' + user.nombre;
    $('today').textContent = fechaHoy();
  }

  /* ---------- Accesos Rápidos: las 3 tareas frecuentes ---------- */
  const ICON = {
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    dollar: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    right: '<path d="m9 18 6-6-6-6"/>'
  };
  const QUICK = [
    { cls: 'main', ic: 'cart',    t: 'Nueva venta',      s: 'Registrar una transacción',  href: VENTAS_PAGE + '#venta' },
    { cls: 'o',    ic: 'dollar',  t: 'Apertura de caja', s: 'Fondo inicial del turno',    href: VENTAS_PAGE + '#apertura' },
    { cls: 'b',    ic: 'receipt', t: 'Historial',        s: 'Consultar ventas realizadas', href: VENTAS_PAGE + '#historial' }
  ];
  function renderQuick() {
    const grid = $('qaGrid'); if (!grid) return;
    grid.innerHTML = QUICK.map((q) =>
      '<button type="button" class="qa-tile ' + q.cls + '" data-href="' + q.href + '">' +
        '<span class="qa-ic"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[q.ic] + '</svg></span>' +
        '<span><b>' + q.t + '</b><small>' + q.s + '</small></span>' +
        '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON.right + '</svg>' +
      '</button>'
    ).join('');
  }

  /* ---------- KPIs (a partir del registro de ventas de las pantallas de Ventas) ---------- */
  function mySales() {
    const all = AC.log.sales().filter((s) => s.est === 'Completada');
    return role === 'admin' ? all : all.filter((s) => s.user === username);
  }
  function renderKpis() {
    const list = mySales();
    const total = list.reduce((a, s) => a + s.total, 0);
    if (role === 'admin') {
      $('kpiIngresos').textContent = money(total);
      $('kpiIngresosSub').textContent = list.length + (list.length === 1 ? ' venta completada' : ' ventas completadas');
    } else {
      $('kpiMis').textContent = list.length;
      $('kpiCobrado').textContent = money(total);
    }
  }

  /* ---------- Gráfico de tendencia ---------- */
  function renderBars() {
    const bars = $('bars'); if (!bars) return;
    bars.innerHTML = '';
    const today = (new Date().getDay() + 6) % 7;   // lunes = 0
    const max = Math.max(...WEEK.map((w) => w[1]));
    WEEK.forEach((w, i) => {
      const bar = document.createElement('div');
      bar.className = 'bar' + (i === today ? ' today' : '');
      bar.innerHTML = '<span class="v"></span><div class="b"></div><span class="d"></span>';
      bar.querySelector('.v').textContent = w[1].toFixed(1) + 'M';
      bar.querySelector('.b').style.height = Math.round(w[1] / max * 130) + 'px';
      bar.querySelector('.d').textContent = w[0];
      bars.appendChild(bar);
    });
  }

  /* ---------- Top productos (solo admin) ---------- */
  function renderTop() {
    const list = $('topList'); if (!list) return;
    list.innerHTML = '';
    TOP.forEach((p, i) => {
      const item = document.createElement('div');
      item.className = 'top-item';
      item.innerHTML = '<div class="line"><span class="n"><em></em><span></span></span><b></b></div>' +
                       '<div class="track"><span></span></div>';
      item.querySelector('em').textContent = '#' + (i + 1);
      item.querySelector('.n > span').textContent = p[0];
      item.querySelector('b').textContent = p[1];
      const fill = item.querySelector('.track span');
      fill.style.width = Math.round(p[1] / TOP[0][1] * 100) + '%';
      fill.style.background = TOP_COLORS[i];
      list.appendChild(item);
    });
  }

  /* ---------- Ventas recientes (solo admin) ---------- */
  const EMPTY_RECENT =
    '<div class="empty"><svg class="i" data-icon="cart" viewBox="0 0 24 24"></svg><div>No hay ventas registradas aún.</div>' +
    '<button type="button" class="link-btn" data-href="' + VENTAS_PAGE + '#venta">Registrar primera venta →</button></div>';
  function renderRecent() {
    const box = $('recentSales'); if (!box) return;
    const rows = AC.log.sales().slice(0, 5);
    if (!rows.length) {
      box.innerHTML = EMPTY_RECENT;
      box.querySelectorAll('svg[data-icon]').forEach((svg) => { svg.innerHTML = ICONS[svg.dataset.icon] || ''; });
      return;
    }
    box.innerHTML = '<table class="recent-table"><thead><tr><th># Venta</th><th>Hora</th><th>Método</th><th class="num">Total</th></tr></thead><tbody>' +
      rows.map((s) =>
        '<tr><td>' + esc(s.id) + '</td><td>' + new Date(s.ts).toLocaleTimeString('es-CO', { timeStyle: 'short' }) + '</td>' +
        '<td>' + esc(s.m) + (s.est !== 'Completada' ? ' · <span class="st-off">' + esc(s.est) + '</span>' : '') + '</td>' +
        '<td class="num">' + money(s.total) + '</td></tr>'
      ).join('') + '</tbody></table>';
  }

  /* ---------- Render completo (carga inicial y botón «Actualizar») ---------- */
  function renderAll() {
    renderHeader();
    renderKpis();
    renderBars();
    renderTop();
    renderRecent();
  }
  const main = document.querySelector('main.page');

  renderHeader();
  renderQuick();
  const refresh = AC.mountRefresh($('homeRefresh'), () => new Promise((resolve) => {
    AC.withLoading(main, () => { renderAll(); resolve(); }, { delay: 450 });   // «Cargando...» mientras se refresca
  }));
  // Carga inicial con estado «Cargando...»
  AC.withLoading(main, renderAll, { delay: 300 });

  /* Botones de la página: accesos directos y módulos en construcción
     (los menús de la barra superior los maneja js/nav.js) */
  document.addEventListener('click', (e) => {
    const go = e.target.closest('[data-href]');
    if (go) { location.href = go.dataset.href; return; }
    const soon = e.target.closest('[data-soon]');
    if (soon) toast(soon.dataset.soon + ' — módulo en construcción');
  });
})();
