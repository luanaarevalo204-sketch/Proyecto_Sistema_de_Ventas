/* Logo: muestra img/logo.png si carga; si no, deja el recuadro punteado (clase "empty") */
document.querySelectorAll('[data-logo]').forEach((slot) => {
  const img = slot.querySelector('img');
  const showPlaceholder = () => slot.classList.add('empty');
  const showImage = () => slot.classList.remove('empty');
  img.addEventListener('error', showPlaceholder);
  img.addEventListener('load', showImage);
  if (img.complete) { if (img.naturalWidth > 0) showImage(); else showPlaceholder(); }
});
