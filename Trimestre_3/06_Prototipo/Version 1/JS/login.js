/* Página 1: inicio de sesión */

// Si ya hay sesión abierta, entra directo a su inicio
const prev = readSession();
if (prev && USERS[prev]) location.replace(HOME[USERS[prev].key]);

/* Mostrar / ocultar contraseña */
const eyeOpen = '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
const eyeOff  = '<path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>';
$('eyeBtn').addEventListener('click', () => {
  const pass = $('pass');
  const show = pass.type === 'password';
  pass.type = show ? 'text' : 'password';
  $('eyeIcon').innerHTML = show ? eyeOff : eyeOpen;
  $('eyeBtn').setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
});

/* Alertas */
function showLoginAlert(type, msg) {
  const box = $('loginAlert');
  const icon = type === 'ok'
    ? '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>'
    : '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>';
  box.className = 'alert ' + type;
  box.innerHTML = icon + '<span>' + msg + '</span>';
}

/* Envío del formulario */
$('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const u = $('user').value.trim();
  const p = $('pass').value;

  if (!u || !p) return showLoginAlert('err', 'Ingresa tu usuario y tu contraseña.');

  const found = USERS[u];
  if (!found || found.pass !== p) return showLoginAlert('err', 'Usuario o contraseña incorrectos.');

  showLoginAlert('ok', 'Bienvenido, ' + found.rol + '. Ingresando al sistema...');
  saveSession(u);
  try { sessionStorage.setItem('allcampo_login_at', String(Date.now())); } catch (_) {}   // para el resumen de sesión en Mi Perfil
  setTimeout(() => { location.href = HOME[found.key]; }, 700);
});
