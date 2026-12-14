/* All Campo · Productos — generado a partir de UsuariosYproductos_index.html */
/* [NUEVO] FUENTE ÚNICA DE DATOS: el catálogo vive en AC.inv (js/store.js, localStorage).
   Ventas, Inventario, Retiros y Cambios leen y escriben el MISMO inventario, así que
   un producto registrado ya no desaparece al cambiar de módulo o recargar la página. */
let productos = AC.inv.all();
const recargarProductos = () => { productos = AC.inv.all(); };
    let currentProdCat = 'Todos';

    /* Rol activo (lo deja js/guard.js en <html data-ac-role>). El EMPLEADO ve el catálogo en SOLO LECTURA:
       sin botones de crear/editar/eliminar y sin poder ejecutar esas acciones desde la consola. */
    const CAN_EDIT = (document.documentElement.getAttribute('data-ac-role') || 'admin') === 'admin';
    let currentInvStatus = 'Todos';
    const pgProductos  = AC.paginator({ container: '#pager-productos',  sizes: [10, 25, 50], size: 10, onChange: () => refreshProductos(false) });
    const pgInventario = AC.paginator({ container: '#pager-inventario', sizes: [10, 25, 50], size: 10, onChange: () => refreshInventario(false) });

    /* [NUEVO] Márgenes persistentes (se guardan al cambiarlos) */
    let margenes = AC.inv.margins();

    /* [NUEVO] Retiros persistentes: son movimientos de tipo 'retiro' del almacén común */
    const leerRetiros = () => AC.inv.movs().filter(m => m.type === 'retiro');

    let envases = [
      { name: 'Cerveza Poker Retornable 330ml', brand: 'Poker', type: 'Botella retornable 330ml', ent: 60, ret: 38 },
      { name: 'Cerveza Águila Retornable 330ml', brand: 'Águila', type: 'Botella retornable 330ml', ent: 48, ret: 31 }
    ];

    /* [NUEVO] Proveedores persistentes */
    let proveedores = AC.inv.providers();


/* ========================================================= */
    /* LÓGICA DE PRODUCTOS                                       */
    /* ========================================================= */
    function renderCategoryChips() {
      const cats = [
        { name: 'Todos', icon: '' },
        { name: 'Bebidas', icon: '' },
        { name: 'Frutas', icon: '' },
        { name: 'Verduras', icon: '' },
        { name: 'Lácteos', icon: '' },
        { name: 'Granos', icon: '' },
        { name: 'Aceites', icon: '' },
        { name: 'Panadería', icon: '' },
        { name: 'Snacks', icon: '' },
        { name: 'Aseo', icon: '' },
        { name: 'Carnes', icon: '' },
        { name: 'Dulces', icon: '' }
      ];
      document.getElementById('prod-category-bar').innerHTML = cats.map(c => `
        <button class="pill-btn ${currentProdCat === c.name ? 'active' : ''}" onclick="setProdCat('${c.name}')">
          ${c.icon ? `<span>${c.icon}</span>` : ''} ${c.name}
        </button>
      `).join('');
    }

    function setProdCat(cat) {
      currentProdCat = cat;
      renderCategoryChips();
      refreshProductos(true);
    }

    /* ===== [NUEVO] Utilidades de formulario: errores por campo ===== */
    const fmtFecha = (ts) => { const d = new Date(ts); return d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false }); };
    function setErr(id, msg) {
      const e = document.getElementById('err-' + id), i = document.getElementById(id);
      if (e) e.textContent = msg || '';
      if (i) i.classList.toggle('has-err', !!msg);
      return !msg;
    }
    function limpiarErrores(ids) { ids.forEach(id => setErr(id, '')); }
    const nombreUsuarioActivo = () => { const u = AC.auth.current(); return u ? (u.nombre + ' ' + u.apellido).trim() : ''; };
    const rolUsuarioActivo = () => { const u = AC.auth.current(); return u ? u.rol : ''; };
    function auditar(tipo, desc) { AC.log.pushAudit({ ts: Date.now(), type: tipo, user: nombreUsuarioActivo(), role: rolUsuarioActivo(), desc }); }

    /* ===== [NUEVO] IMÁGENES DEL PRODUCTO =====
       - Archivo del computador (JPG/PNG/WEBP, máx. 5 MB): se redimensiona a ≤400 px y se guarda comprimido (JPEG)
         dentro del producto, así ocupa poco y respeta el límite de localStorage (~5 MB en total).
       - URL: se valida que cargue como imagen y se guarda el enlace.
       - Sin imagen: se usa el icono (emoji) predeterminado de la categoría. */
    const IMG_MAX_BYTES = 5 * 1024 * 1024;
    const IMG_TIPOS = ['image/jpeg', 'image/png', 'image/webp'];
    const ICONO_POR_CAT = { Frutas: '', Bebidas: '', Verduras: '', Lácteos: '', Granos: '', Aceites: '', Panadería: '', Snacks: '', Aseo: '', Carnes: '', Dulces: '' };
    let _imgPendiente = '';     // '' = sin imagen (se muestra el icono predeterminado)
    let _modalModo = null;      // { tipo:'editar', id } cuando se abre para editar; null = crear

    function pintarVistaPrevia() {
      const tag = document.getElementById('prod-img-tag'), emo = document.getElementById('prod-img-emoji');
      if (!tag) return;
      if (_imgPendiente) { tag.src = _imgPendiente; tag.hidden = false; emo.hidden = true; }
      else { tag.removeAttribute('src'); tag.hidden = true; emo.hidden = false; emo.textContent = ICONO_POR_CAT[document.getElementById('prod-cat').value] || ''; }
    }
    function quitarImagen() { _imgPendiente = ''; document.getElementById('prod-img-url').value = ''; setErr('prod-img', ''); pintarVistaPrevia(); }
    function procesarArchivoImagen(file) {
      setErr('prod-img', '');
      if (!file) return;
      if (IMG_TIPOS.indexOf(file.type) === -1) { setErr('prod-img', 'Formato no permitido. Usa JPG, PNG o WEBP.'); return; }
      if (file.size > IMG_MAX_BYTES) { setErr('prod-img', 'La imagen supera 5 MB (' + (file.size / 1048576).toFixed(1) + ' MB).'); return; }
      const fr = new FileReader();
      fr.onerror = () => setErr('prod-img', 'No se pudo leer el archivo.');
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => setErr('prod-img', 'El archivo no es una imagen válida.');
        im.onload = () => {
          const k = Math.min(1, 400 / Math.max(im.width, im.height));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          _imgPendiente = c.toDataURL('image/jpeg', 0.82);
          document.getElementById('prod-img-url').value = '';
          pintarVistaPrevia();
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    }
    function usarImagenUrl() {
      const u = document.getElementById('prod-img-url').value.trim();
      setErr('prod-img', '');
      if (!u) { setErr('prod-img', 'Escribe la URL de la imagen.'); return; }
      if (!/^https?:\/\/\S+$/i.test(u)) { setErr('prod-img', 'La URL debe comenzar con http:// o https://'); return; }
      const im = new Image();
      im.onload = () => { _imgPendiente = u; pintarVistaPrevia(); };
      im.onerror = () => setErr('prod-img', 'No se pudo cargar una imagen desde esa URL.');
      im.src = u;
    }
    /* Miniatura reutilizable (si la imagen falla se muestra el icono) */
    function miniatura(p) {
      return p.img ? `<img class="prod-thumb-img" src="${AC.esc(p.img)}" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${p.icon}'))">` : p.icon;
    }

    /* ===== [NUEVO] Precio sugerido dentro del formulario de producto ===== */
    function actualizarSugeridoForm() {
      const box = document.getElementById('prod-sugerido'); if (!box) return;
      const raw = document.getElementById('prod-costo').value.trim();
      const cat = document.getElementById('prod-cat').value;
      pintarVistaPrevia();
      if (raw === '') { box.textContent = 'Ingresa el precio de compra para ver el precio sugerido.'; return; }
      const costo = Number(raw);
      if (!isFinite(costo) || costo < 0) { box.textContent = 'El precio de compra debe ser un número válido (≥ 0).'; return; }
      const mName = AC.inv.margenDeCategoria(cat);
      const m = AC.inv.margins().filter(x => x.name === mName)[0];
      if (!m) { box.textContent = 'No hay margen configurado para esta categoría.'; return; }
      const sug = AC.inv.suggested(costo, m.pct);
      box.innerHTML = 'Precio sugerido: <strong>$ ' + sug.toLocaleString('es-CO') + '</strong> <small>(compra $ ' + costo.toLocaleString('es-CO') + ' + margen ' + m.pct + '% de ' + AC.esc(m.name) + ')</small> ' +
        '<button type="button" class="btn-secondary" style="height:28px;padding:0 10px;margin-left:6px;" onclick="aplicarSugerido(' + sug + ')">Usar</button>';
    }
    function aplicarSugerido(v) { document.getElementById('prod-precio').value = v; setErr('prod-precio', ''); }

    /* Abre el mismo modal para CREAR (null) o EDITAR (id). Se llena en window.onModalOpen. */
    function editarProducto(id) {
      if (!CAN_EDIT) return;
      if (!AC.inv.get(id)) { showToast('El producto ya no existe'); return; }
      _modalModo = { tipo: 'editar', id };
      openModal('modal-nuevo-producto');
    }

    const CAMPOS_PROD = ['prod-nombre', 'prod-costo', 'prod-precio', 'prod-cant', 'prod-sku', 'prod-img'];
    /* Valida el formulario. Devuelve los datos limpios o null si hay errores (y los muestra junto a cada campo). */
    function validarProducto(exceptId) {
      limpiarErrores(CAMPOS_PROD);
      const nombre = document.getElementById('prod-nombre').value.trim().replace(/\s+/g, ' ');
      const cat = document.getElementById('prod-cat').value;
      const unit = document.getElementById('prod-und').value;
      const rawCosto = document.getElementById('prod-costo').value.trim();
      const rawPrecio = document.getElementById('prod-precio').value.trim();
      const rawCant = document.getElementById('prod-cant').value.trim();
      const sku = document.getElementById('prod-sku').value.trim();
      let ok = true;
      if (!nombre) ok = setErr('prod-nombre', 'El nombre es obligatorio.') && ok;
      else if (nombre.length < 2) ok = setErr('prod-nombre', 'Escribe al menos 2 caracteres.') && ok;
      else if (AC.inv.nameTaken(nombre, exceptId)) ok = setErr('prod-nombre', 'Ya existe un producto con ese nombre.') && ok;

      let costo = null;
      if (rawCosto !== '') {
        costo = Number(rawCosto);
        if (!isFinite(costo) || costo < 0) { ok = setErr('prod-costo', 'Precio de compra inválido (número ≥ 0).') && ok; costo = null; }
      }
      const precio = Number(rawPrecio);
      if (rawPrecio === '') ok = setErr('prod-precio', 'El precio de venta es obligatorio.') && ok;
      else if (!isFinite(precio) || precio <= 0) ok = setErr('prod-precio', 'El precio debe ser un número mayor que 0.') && ok;

      const cant = Number(rawCant);
      if (rawCant === '') ok = setErr('prod-cant', 'La cantidad es obligatoria.') && ok;
      else if (!isFinite(cant) || cant < 0) ok = setErr('prod-cant', 'La cantidad no puede ser negativa.') && ok;
      else if (unit !== 'kg' && !Number.isInteger(cant)) ok = setErr('prod-cant', 'Para unidades y bolsas la cantidad debe ser un número entero.') && ok;

      if (!sku) ok = setErr('prod-sku', 'El código de barras es obligatorio.') && ok;
      else if (!/^\d{6,14}$/.test(sku)) ok = setErr('prod-sku', 'Solo números, entre 6 y 14 dígitos.') && ok;
      else if (AC.inv.codeTaken(sku, exceptId)) ok = setErr('prod-sku', 'Ese código de barras ya está registrado en otro producto.') && ok;

      if (!ok) { const f = document.querySelector('#modal-nuevo-producto .has-err'); if (f) f.focus(); return null; }
      return { name: nombre, cat, unit, cost: costo, price: precio, qty: cant, sku, desc: document.getElementById('prod-desc').value.trim(), img: _imgPendiente };
    }

    let _guardandoProd = false;   // evita doble clic
    function guardarProducto() {
      if (!CAN_EDIT || _guardandoProd) return;                       // solo lectura para el empleado
      const idEdit = document.getElementById('prod-id').value;
      const d = validarProducto(idEdit || null);
      if (!d) return;
      _guardandoProd = true;
      try {
        let r;
        if (idEdit) {
          const antes = AC.inv.get(idEdit);
          r = AC.inv.update(idEdit, d);
          if (r.ok && antes && antes.qty !== d.qty) {
            AC.inv.logMov({ type: 'ajuste', prodId: antes.id, prod: d.name, cant: d.qty - antes.qty, unit: d.unit, motivo: 'Edición de producto', user: nombreUsuarioActivo() });
            auditar('Ajuste Existencias', 'Edición de «' + d.name + '»: existencias de ' + antes.qty + ' a ' + d.qty);
          }
        } else {
          d.icon = ICONO_POR_CAT[d.cat] || '';
          r = AC.inv.add(d);
        }
        /* Solo se anuncia éxito si de verdad quedó guardado */
        if (!r.ok) { setErr('prod-img', r.error); showToast(r.error); return; }
        recargarProductos();
        closeModal('modal-nuevo-producto');
        pgProductos.reset(); pgInventario.reset();
        renderProductos(); renderInventario(); renderMargenes(); renderRetiros();
        showToast(idEdit ? 'Producto actualizado' : 'Producto registrado y guardado en el inventario');
      } finally { _guardandoProd = false; }
    }

    /* Filtra el catálogo según categoría + texto de búsqueda */
    function filtrarProductos(q, cat, status) {
      q = AC.norm(q);
      let list = productos;
      if (cat && cat !== 'Todos') list = list.filter(p => p.cat === cat);
      if (status && status !== 'Todos') list = list.filter(p => p.status === status);
      if (q) list = list.filter(p => AC.norm(p.name).includes(q) || p.sku.includes(q) || AC.norm(p.cat).includes(q));
      return list;
    }

    function statusBadge(p) {
      if (p.status === 'Sin Existencias') return `<span class="badge text-bg-danger">Sin Existencias</span>`;
      if (p.status === 'Cantidad Crítica') return `<span class="badge text-bg-warning">Cantidad Crítica</span>`;
      return `<span class="badge text-bg-success">Activo</span>`;
    }

    /* Dibuja SOLO la página actual de la tabla de productos */
    function renderProductos() {
      const q = document.getElementById('search-productos').value;
      const list = filtrarProductos(q, currentProdCat);
      const rows = pgProductos.slice(list);

      document.getElementById('prod-subtitle').textContent = 'Existencias en tiempo real · ' + productos.length + ' productos' + (CAN_EDIT ? '' : ' · solo lectura');

      const editSvg = `<svg class="lucide lucide-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
      const recycleSvg = `<svg class="lucide" style="width:12px; height:12px; display:inline; vertical-align:middle;" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>`;

      /* El empleado no ve la columna de acciones (editar/eliminar) */
      const accionesTh = document.querySelector('#card-productos thead th:last-child');
      if (accionesTh) accionesTh.hidden = !CAN_EDIT;

      document.getElementById('tbody-productos').innerHTML = rows.length ? rows.map(p => `
          <tr>
            <td><div class="prod-thumb">${miniatura(p)}</div></td>
            <td><strong>${AC.esc(p.name)}</strong>${p.sub ? `<br><small style="color:var(--primary-green);">${recycleSvg} ${AC.esc(p.sub)}</small>` : ''}</td>
            <td>${AC.esc(p.cat)}</td>
            <td style="color:var(--text-gray); font-family:monospace;">${AC.esc(p.sku)}</td>
            <td><strong>$ ${p.price.toLocaleString('es-CO')}</strong></td>
            <td><strong>${p.qty}</strong></td>
            <td style="color:var(--text-gray);">${p.unit}</td>
            <td>${statusBadge(p)}</td>
            ${CAN_EDIT ? `<td><div class="action-icons"><button title="Editar" aria-label="Editar ${AC.esc(p.name)}" onclick="editarProducto(${p.id})">${editSvg}</button></div></td>` : ''}
          </tr>
        `).join('') : `<tr><td colspan="${CAN_EDIT ? 9 : 8}"><div class="empty-state"><p>No se encontraron productos</p></div></td></tr>`;

      pgProductos.render(list.length);
    }

    /* Con estado «Cargando...»; resetPage=true cuando cambia el filtro/búsqueda */
    function refreshProductos(resetPage) {
      if (resetPage) pgProductos.reset();
      AC.withLoading('#card-productos', renderProductos, { delay: 200 });
    }
    /* Búsqueda en tiempo real con debounce de 300 ms */
    const onSearchProductos = AC.debounce(() => refreshProductos(true), 300);

    /* ---------- INVENTARIO (solo lectura, mismo catálogo) ---------- */
    function renderInventario() {
      const qEl = document.getElementById('search-inventario'); if (!qEl) return;
      const list = filtrarProductos(qEl.value, 'Todos', currentInvStatus);
      const rows = pgInventario.slice(list);

      document.getElementById('inv-kpi-units').textContent = productos.reduce((a, p) => a + p.qty, 0).toLocaleString('es-CO');
      document.getElementById('inv-kpi-low').textContent = productos.filter(p => p.status === 'Cantidad Crítica').length;
      document.getElementById('inv-kpi-out').textContent = productos.filter(p => p.status === 'Sin Existencias').length;
      document.getElementById('inv-subtitle').textContent = 'Consulta de existencias · ' + productos.length + ' productos · solo lectura';

      document.getElementById('tbody-inventario').innerHTML = rows.length ? rows.map(p => `
          <tr>
            <td><strong><span class="inv-thumb">${miniatura(p)}</span> ${AC.esc(p.name)}</strong></td>
            <td>${AC.esc(p.cat)}</td>
            <td style="color:var(--text-gray); font-family:monospace;">${AC.esc(p.sku)}</td>
            <td><strong>${p.qty}</strong></td>
            <td style="color:var(--text-gray);">${p.unit}</td>
            <td>${statusBadge(p)}</td>
          </tr>`).join('') : `<tr><td colspan="6"><div class="empty-state"><p>No se encontraron productos</p></div></td></tr>`;

      pgInventario.render(list.length);
    }
    function refreshInventario(resetPage) {
      if (resetPage) pgInventario.reset();
      AC.withLoading('#card-inventario', renderInventario, { delay: 200 });
    }
    const onSearchInventario = AC.debounce(() => refreshInventario(true), 300);
    function setInvStatus(status, btn) {
      currentInvStatus = status;
      document.querySelectorAll('#inv-status-filters .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      refreshInventario(true);
    }

    /* MÁRGENES — [NUEVO] porcentajes validados y guardados; la cuenta de productos sale del inventario real;
       los campos se sincronizan SIN redibujar (antes se redibujaba en cada tecla y se perdía el foco). */
    function renderMargenes() {
      document.getElementById('margins-list').innerHTML = margenes.map((m, idx) => {
        const n = productos.filter(p => AC.inv.margenDeCategoria(p.cat) === m.name).length;
        return `
        <div class="margin-row">
          <div class="margin-label">${AC.esc(m.name)} <span>${n} producto${n === 1 ? '' : 's'}</span></div>
          <input type="range" class="margin-slider" id="mrg-r-${idx}" min="0" max="100" step="1" value="${m.pct}" aria-label="Margen de ${AC.esc(m.name)}" oninput="updateMargen(${idx}, this.value, this)">
          <div class="margin-input-wrap">
            <input type="number" id="mrg-n-${idx}" value="${m.pct}" min="0" max="100" step="any" aria-label="Porcentaje de ${AC.esc(m.name)}" oninput="updateMargen(${idx}, this.value, this)">
            <span>%</span>
          </div>
        </div>`;
      }).join('');

      const sel = document.getElementById('calc-cat');
      const prev = sel.value;
      sel.innerHTML = margenes.map((m, idx) => `<option value="${idx}">${AC.esc(m.name)}</option>`).join('');
      if (prev !== '' && margenes[Number(prev)]) sel.value = prev;
      pintarReferenciaMargenes();
      calcularPrecioSugerido();
    }
    function pintarReferenciaMargenes() {
      document.getElementById('calc-ref-list').innerHTML = margenes.slice(0, 5).map(m =>
        `<div style="display:flex; justify-content:space-between;"><span>${AC.esc(m.name)}</span><strong>${m.pct}%</strong></div>`
      ).join('');
    }

    function updateMargen(idx, val, src) {
      if (!CAN_EDIT) return;   // solo lectura para el empleado
      const num = document.getElementById('mrg-n-' + idx), rng = document.getElementById('mrg-r-' + idx);
      const raw = String(val).trim(), n = Number(raw);
      if (raw === '' || !isFinite(n) || n < 0 || n > 100) {          // porcentaje inválido: no se aplica
        num.classList.add('has-err'); num.title = 'Ingresa un porcentaje entre 0 y 100';
        return;
      }
      num.classList.remove('has-err'); num.title = '';
      margenes[idx].pct = n;
      if (src !== num) num.value = n;
      if (src !== rng) rng.value = n;
      if (!AC.inv.saveMargins(margenes)) showToast('No se pudo guardar el margen en el navegador');
      pintarReferenciaMargenes();
      calcularPrecioSugerido();            // el precio sugerido se recalcula al cambiar el porcentaje
      if (document.getElementById('modal-nuevo-producto').classList.contains('open')) actualizarSugeridoForm();
    }

    /* Fórmula del proyecto: precio sugerido = compra × (1 + margen/100). Con costo vacío se muestra «—», no 0. */
    function calcularPrecioSugerido() {
      const out = document.getElementById('calc-resultado');
      const raw = document.getElementById('calc-costo').value.trim();
      const m = margenes[Number(document.getElementById('calc-cat').value || 0)];
      if (raw === '') { setErr('calc-costo', ''); out.textContent = '$ —'; return; }
      const costo = Number(raw);
      if (!isFinite(costo) || costo < 0 || !m) { setErr('calc-costo', 'Ingresa un costo válido (número ≥ 0).'); out.textContent = '$ —'; return; }
      setErr('calc-costo', '');
      out.textContent = '$ ' + AC.inv.suggested(costo, m.pct).toLocaleString('es-CO');
    }

    /* RETIROS — [NUEVO] producto elegido de una lista desplegable (sin escribir el nombre),
       descuenta existencias y queda registrado en el historial, la auditoría y los reportes. */
    function llenarSelectRetiro() {
      const sel = document.getElementById('ret-prod');
      sel.innerHTML = '<option value="">— Selecciona un producto —</option>' +
        productos.slice().sort((a, b) => a.name.localeCompare(b.name, 'es')).map(p =>
          `<option value="${p.id}"${p.qty <= 0 ? ' disabled' : ''}>${AC.esc(p.name)} (${p.qty} ${AC.esc(p.unit)})</option>`).join('');
      actualizarStockRetiro();
    }
    function actualizarStockRetiro() {
      const p = AC.inv.get(document.getElementById('ret-prod').value);
      document.getElementById('ret-stock').textContent = p ? 'Disponible: ' + p.qty + ' ' + p.unit : '';
    }
    function guardarRetiro() {
      if (!CAN_EDIT) return;   // solo lectura para el empleado
      limpiarErrores(['ret-prod', 'ret-cant']);
      const p = AC.inv.get(document.getElementById('ret-prod').value);
      const cant = Number(document.getElementById('ret-cant').value);
      let ok = true;
      if (!p) ok = setErr('ret-prod', 'Selecciona un producto de la lista.') && ok;
      if (!isFinite(cant) || cant <= 0) ok = setErr('ret-cant', 'La cantidad debe ser mayor que 0.') && ok;
      else if (p && p.unit !== 'kg' && !Number.isInteger(cant)) ok = setErr('ret-cant', 'Debe ser un número entero.') && ok;
      else if (p && cant > p.qty) ok = setErr('ret-cant', 'Solo hay ' + p.qty + ' ' + p.unit + ' disponibles.') && ok;
      if (!ok) return;
      const motivo = document.getElementById('ret-motivo').value;
      const r = AC.inv.adjust([{ id: p.id, delta: -cant }]);          // descuenta existencias
      if (!r.ok) { setErr('ret-cant', r.error); return; }
      AC.inv.logMov({ type: 'retiro', prodId: p.id, prod: p.name, cat: p.cat, cant, unit: p.unit, motivo, user: nombreUsuarioActivo() });
      auditar('Ajuste Existencias', 'Retiro administrativo: ' + cant + ' ' + p.unit + ' de ' + p.name + ' (' + motivo + ')');
      recargarProductos();
      closeModal('modal-registrar-retiro');
      renderRetiros(); renderProductos(); renderInventario();
      showToast('Retiro administrativo registrado');
    }

    function renderRetiros() {
      const retiros = leerRetiros();
      const semana = Date.now() - 7 * 24 * 3600 * 1000;
      document.getElementById('kpi-ret-total').textContent = retiros.length;
      document.getElementById('kpi-ret-sem').textContent = retiros.filter(r => r.ts >= semana).length;
      document.getElementById('kpi-ret-cat').textContent = new Set(retiros.map(r => r.cat).filter(Boolean)).size;

      const box = document.getElementById('retiros-container');
      if (retiros.length === 0) {
        box.innerHTML = `<div class="empty-state"><svg class="lucide lucide-xl" style="color:var(--red-accent);" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg><p>No hay retiros registrados</p></div>`;
        return;
      }
      box.innerHTML = `<table><thead><tr><th>Producto</th><th>Cantidad</th><th>Motivo</th><th>Fecha</th></tr></thead><tbody>` +
        retiros.map(r => `<tr><td><strong>${AC.esc(r.prod)}</strong></td><td>${r.cant}${r.unit ? ' ' + AC.esc(r.unit) : ''}</td><td>${AC.esc(r.motivo)}</td><td>${fmtFecha(r.ts)}</td></tr>`).join('') + `</tbody></table>`;
    }

    /* ENVASES RETORNABLES */
    function procesarEnvase(tipo) {
      if (!CAN_EDIT) return;   // solo lectura para el empleado
      const idx = Number(document.getElementById(tipo === 'entrega' ? 'ent-env-idx' : 'dev-env-idx').value);
      const cant = Number(document.getElementById(tipo === 'entrega' ? 'ent-env-cant' : 'dev-env-cant').value || 0);
      if (tipo === 'entrega') envases[idx].ent += cant;
      else envases[idx].ret += cant;

      closeModal(tipo === 'entrega' ? 'modal-entrega-envase' : 'modal-devolucion-envase');
      renderEnvases();
      showToast(tipo === 'entrega' ? 'Entrega registrada' : 'Devolución registrada');
    }

    function renderEnvases() {
      const totEnt = envases.reduce((a, b) => a + b.ent, 0);
      const totRet = envases.reduce((a, b) => a + b.ret, 0);
      document.getElementById('env-total-ent').textContent = totEnt;
      document.getElementById('env-total-ret').textContent = totRet;
      document.getElementById('env-total-circ').textContent = totEnt - totRet;

      document.getElementById('tbody-envases').innerHTML = envases.map(e => {
        const circ = e.ent - e.ret;
        const pct = Math.round((e.ret / e.ent) * 100);
        return `<tr>
          <td><strong>${e.name}</strong></td>
          <td>${e.brand}</td>
          <td style="color:var(--text-gray);">${e.type}</td>
          <td><strong>${e.ent}</strong></td>
          <td style="color:var(--blue-accent); font-weight:600;">${e.ret}</td>
          <td style="color:var(--orange-accent); font-weight:600;">${circ}</td>
          <td><span class="status-active">${pct}%</span></td>
        </tr>`;
      }).join('');
    }

    /* PROVEEDORES */
    function switchProvTab(tab, btn) {
      btn.parentElement.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const wrap = document.getElementById('prov-tab-content');

      if (tab === 'directorio') {
        document.getElementById('prov-title').textContent = 'Directorio de Proveedores';
        document.getElementById('prov-subtitle').textContent = 'Gestión de proveedores y datos de contacto';
        renderProveedores();
      } else if (tab === 'pedidos') {
        document.getElementById('prov-title').textContent = 'Pedidos a Proveedores';
        document.getElementById('prov-subtitle').textContent = 'Registro de órdenes y seguimiento de entregas';
        wrap.innerHTML = `<div class="card-box"><table><thead><tr><th>ID Pedido</th><th>Proveedor</th><th>Productos Solicitados</th><th>Fecha de Pedido</th><th>Estado</th></tr></thead><tbody>
          <tr><td><strong>OC-2026-001</strong></td><td>Agrocomercial del Llano</td><td>Arroz Diana 5kg, Aceite Gourmet</td><td>2026-08-01</td><td><span class="status-active">Entregado</span></td></tr>
          <tr><td><strong>OC-2026-002</strong></td><td>Lácteos del Norte S.A.S</td><td>Leche Entera 1L, Queso Campesino</td><td>2026-08-04</td><td><span class="badge text-bg-warning">En Tránsito</span></td></tr>
        </tbody></table></div>`;
      } else if (tab === 'compras') {
        document.getElementById('prov-title').textContent = 'Compras y Pagos';
        document.getElementById('prov-subtitle').textContent = 'Gestión financiera de órdenes de compra y pagos a proveedores';
        wrap.innerHTML = `
          <div class="kpi-grid">
            <div class="kpi-card"><div class="kpi-info"><span>TOTAL ÓRDENES</span><strong>6</strong></div></div>
            <div class="kpi-card"><div class="kpi-info"><span>EN TRÁNSITO</span><strong class="blue-text">3</strong></div></div>
            <div class="kpi-card"><div class="kpi-info"><span>ENTREGADAS</span><strong class="green-text">3</strong></div></div>
            <div class="kpi-card"><div class="kpi-info"><span>POR PAGAR</span><strong class="red-text">$ 7.850.000</strong></div></div>
          </div>
          <div class="card-box"><table><thead><tr><th>ID Pedido</th><th>Proveedor</th><th>Fecha</th><th>Monto Total</th><th>Saldo Pendiente</th><th>Estado Pago</th></tr></thead><tbody>
            <tr><td><strong>OC-2026-001</strong></td><td>Agrocomercial del Llano</td><td>2026-08-01</td><td>$ 2.450.000</td><td>$ 0</td><td><span class="status-active">Pagado</span></td></tr>
            <tr><td><strong>OC-2026-002</strong></td><td>Lácteos del Norte S.A.S</td><td>2026-08-04</td><td>$ 3.220.000</td><td>$ 3.220.000</td><td><span class="badge text-bg-warning">Pendiente</span></td></tr>
          </tbody></table></div>`;
      } else if (tab === 'devoluciones') {
        document.getElementById('prov-title').textContent = 'Devoluciones a Proveedores';
        document.getElementById('prov-subtitle').textContent = 'Registro de productos devueltos a proveedores';
        wrap.innerHTML = `<div class="card-box"><div class="empty-state"><svg class="lucide lucide-xl" style="color:var(--blue-accent);" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg><p>No hay devoluciones registradas</p></div></div>`;
      }
    }

    function toggleProvStatus(idx) {
      if (!CAN_EDIT) return;   // solo lectura para el empleado
      proveedores[idx].active = !proveedores[idx].active;
      if (!AC.inv.saveProviders(proveedores)) showToast('No se pudo guardar el cambio');
      renderProveedores();
    }

    /* [NUEVO] Editar proveedor: abre el mismo modal con los datos actuales */
    let _provEditId = null;
    function editarProveedor(idx) {
      if (!CAN_EDIT || !proveedores[idx]) return;
      _provEditId = proveedores[idx].id;
      openModal('modal-nuevo-proveedor');
    }
    const CAMPOS_PROV = ['prov-nombre', 'prov-nit', 'prov-tel', 'prov-email'];
    function guardarProveedor() {
      if (!CAN_EDIT) return;   // solo lectura para el empleado
      limpiarErrores(CAMPOS_PROV);
      const val = id => document.getElementById(id).value.trim();
      const name = val('prov-nombre').replace(/\s+/g, ' '), nit = val('prov-nit'), tel = val('prov-tel'), email = val('prov-email');
      const idEdit = document.getElementById('prov-id').value;
      const otros = proveedores.filter(x => String(x.id) !== String(idEdit));
      const digitos = (t) => t.replace(/\D/g, '');
      let ok = true;
      if (!name) ok = setErr('prov-nombre', 'El nombre o razón social es obligatorio.') && ok;
      else if (name.length < 3) ok = setErr('prov-nombre', 'Escribe al menos 3 caracteres.') && ok;
      else if (otros.some(x => AC.norm(x.name) === AC.norm(name))) ok = setErr('prov-nombre', 'Ya existe un proveedor con ese nombre.') && ok;
      if (!nit) ok = setErr('prov-nit', 'El NIT / RUT es obligatorio.') && ok;
      else if (!/^[0-9][0-9.\-]*[0-9]$/.test(nit) || digitos(nit).length < 6 || digitos(nit).length > 12) ok = setErr('prov-nit', 'NIT inválido (solo números, puntos y guion; 6–12 dígitos).') && ok;
      else if (otros.some(x => digitos(x.nit) === digitos(nit))) ok = setErr('prov-nit', 'Ese NIT ya pertenece a otro proveedor.') && ok;
      if (!tel) ok = setErr('prov-tel', 'El teléfono es obligatorio.') && ok;
      else if (!/^[\d\s+()\-]+$/.test(tel) || digitos(tel).length < 7 || digitos(tel).length > 15) ok = setErr('prov-tel', 'Teléfono inválido (7 a 15 dígitos).') && ok;
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) ok = setErr('prov-email', 'Correo electrónico inválido.') && ok;
      if (!ok) { const f = document.querySelector('#modal-nuevo-proveedor .has-err'); if (f) f.focus(); return; }

      const datos = { name, nit, tel, email, cat: val('prov-cat'), contact: val('prov-contacto'), dir: val('prov-dir') };
      const copia = proveedores.map(x => Object.assign({}, x));
      if (idEdit) {
        const x = copia.filter(y => String(y.id) === String(idEdit))[0];
        if (!x) { showToast('El proveedor ya no existe'); return; }
        Object.assign(x, datos);
      } else {
        copia.push(Object.assign({ id: Date.now(), active: true }, datos));
      }
      if (!AC.inv.saveProviders(copia)) { showToast('No se pudo guardar: almacenamiento del navegador lleno o bloqueado'); return; }
      proveedores = copia;
      closeModal('modal-nuevo-proveedor');
      renderProveedores();
      showToast(idEdit ? 'Proveedor actualizado' : 'Proveedor registrado');
    }

    function renderProveedores() {
      const editSvg = `<svg class="lucide lucide-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
      document.getElementById('prov-tab-content').innerHTML = `
        <div class="card-box">
          <table>
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>NIT / RUT</th>
                <th>Teléfono</th>
                <th>Correo electrónico</th>
                <th>Dirección</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${proveedores.map((p, idx) => `
                <tr>
                  <td><div class="user-cell"><div class="mini-avatar" style="background:#DCFCE7; color:#227C53;">${AC.esc((p.name || '??').substring(0, 2).toUpperCase())}</div><div><strong>${AC.esc(p.name)}</strong><br><small style="color:var(--text-gray);">${AC.esc(p.contact || '—')}</small></div></div></td>
                  <td style="color:var(--text-gray);">${AC.esc(p.nit)}</td>
                  <td>${AC.esc(p.tel)}</td>
                  <td style="color:var(--text-gray);">${AC.esc(p.email || '—')}</td>
                  <td style="color:var(--text-gray);">${AC.esc(p.dir || '—')}</td>
                  <td>
                    <label class="switch">
                      <input type="checkbox" ${p.active ? 'checked' : ''} onchange="toggleProvStatus(${idx})">
                      <span class="slider"></span>
                    </label>
                    <span class="badge ${p.active ? 'text-bg-success' : 'text-bg-secondary'}">${p.active ? 'Activo' : 'Inactivo'}</span>
                  </td>
                  <td><div class="action-icons">${CAN_EDIT ? `<button title="Editar proveedor" aria-label="Editar ${AC.esc(p.name)}" onclick="editarProveedor(${idx})">${editSvg}</button>` : ''}</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }


/* [NUEVO] Al abrir cada modal se llena según corresponda (crear / editar). gestion-common.js la invoca antes de mostrarlo. */
window.onModalOpen = function (id) {
  if (id === 'modal-nuevo-producto') {
    const edit = _modalModo && _modalModo.tipo === 'editar' ? AC.inv.get(_modalModo.id) : null;
    _modalModo = null;
    limpiarErrores(CAMPOS_PROD);
    const set = (k, v) => { document.getElementById(k).value = v == null ? '' : v; };
    document.getElementById('prod-modal-title').textContent = edit ? 'Editar Producto' : 'Nuevo Producto';
    document.getElementById('prod-guardar-btn').textContent = edit ? 'Guardar cambios' : 'Guardar Producto';
    set('prod-id', edit ? edit.id : '');
    set('prod-nombre', edit ? edit.name : '');
    set('prod-cat', edit ? edit.cat : 'Frutas');
    set('prod-und', edit ? edit.unit : 'und');
    set('prod-costo', edit && edit.cost != null ? edit.cost : '');
    set('prod-precio', edit ? edit.price : '');
    set('prod-cant', edit ? edit.qty : '');
    set('prod-sku', edit ? edit.sku : '');
    set('prod-desc', edit ? edit.desc : '');
    _imgPendiente = edit ? (edit.img || '') : '';
    set('prod-img-url', edit && /^https?:/i.test(edit.img || '') ? edit.img : '');
    document.getElementById('prod-img-file').value = '';
    actualizarSugeridoForm();
  }
  if (id === 'modal-registrar-retiro') {
    limpiarErrores(['ret-prod', 'ret-cant']);
    document.getElementById('ret-cant').value = 1;
    llenarSelectRetiro();
  }
  if (id === 'modal-nuevo-proveedor') {
    const x = _provEditId != null ? proveedores.filter(y => y.id === _provEditId)[0] : null;
    _provEditId = null;
    limpiarErrores(CAMPOS_PROV);
    const set = (k, v) => { document.getElementById(k).value = v == null ? '' : v; };
    document.getElementById('prov-modal-title').textContent = x ? 'Editar Proveedor' : 'Registrar Proveedor';
    document.getElementById('prov-modal-sub').textContent = x ? 'Modifica los datos del proveedor' : 'Completa los datos del nuevo proveedor';
    document.getElementById('prov-guardar-btn').textContent = x ? 'Guardar cambios' : 'Guardar proveedor';
    set('prov-id', x ? x.id : '');
    set('prov-nombre', x ? x.name : ''); set('prov-nit', x ? x.nit : ''); set('prov-cat', x && x.cat ? x.cat : 'Frutas y Verduras');
    set('prov-tel', x ? x.tel : ''); set('prov-email', x ? x.email : ''); set('prov-contacto', x ? x.contact : ''); set('prov-dir', x ? x.dir : '');
  }
};

/* [NUEVO] Selector de imagen: clic, arrastrar y soltar */
(function () {
  const f = document.getElementById('prod-img-file'), z = document.getElementById('prod-drop');
  if (f) f.addEventListener('change', () => { procesarArchivoImagen(f.files[0]); });
  if (z) {
    ['dragenter', 'dragover'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.remove('drag'); }));
    z.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files.length) procesarArchivoImagen(e.dataTransfer.files[0]); });
  }
})();

/* [NUEVO] Si otra pestaña/módulo cambia el inventario, esta vista se actualiza */
window.addEventListener('storage', (e) => {
  if (e.key === 'allcampo_inv_products' || e.key === 'allcampo_inv_movements') {
    recargarProductos(); renderProductos(); renderInventario(); renderMargenes(); renderRetiros();
  }
});

/* INICIALIZAR VISTAS */
renderCategoryChips();
AC.withLoading('#card-productos',  renderProductos,  { delay: 350 });   // carga inicial con «Cargando...»
AC.withLoading('#card-inventario', renderInventario, { delay: 350 });
renderMargenes();
renderRetiros();
renderEnvases();
renderProveedores();

/* #compras → vista Proveedores con la pestaña «Compras y Pagos»; #proveedores → pestaña «Directorio» */
function syncProvTabFromHash() {
  if (!CAN_EDIT) return;
  const h = location.hash;
  if (h !== '#compras' && h !== '#proveedores') return;
  const want = h === '#compras' ? 'compras' : 'directorio';
  const btn = Array.from(document.querySelectorAll('#view-proveedores .sub-tab-btn'))
    .find(b => (b.getAttribute('onclick') || '').indexOf("'" + want + "'") !== -1);
  if (btn && !btn.classList.contains('active')) switchProvTab(want, btn);
}
window.addEventListener('hashchange', syncProvTabFromHash);
syncProvTabFromHash();

