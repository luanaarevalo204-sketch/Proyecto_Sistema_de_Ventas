/* Página 2: recuperar contraseña */
$('backTop').addEventListener('click', () => { location.href = 'index.html'; });
$('backBtn').addEventListener('click', () => { location.href = 'index.html'; });

$('recoverForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('rUser');
  if (!input.value.trim()) { input.focus(); return; }

  // TODO: aquí envías la solicitud a tu backend
  $('recoverAlert').classList.remove('hidden');
  input.disabled = true;
  $('sendBtn').classList.add('hidden');
  $('backBtn').classList.remove('hidden');
  $('recoverNote').classList.add('hidden');
});
