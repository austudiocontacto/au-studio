// Página de empresas: videos que se reproducen al verse, botón de sonido y formulario a WhatsApp.
import { reduceMotion, $, $$ } from './motion';

/* ---------- Videos: en silencio y en bucle mientras están en pantalla ---------- */
const videos = $$<HTMLVideoElement>('video[data-autoplay]');
if (reduceMotion) {
  // Sin reproducción automática: el visitante decide cuándo verlos
  videos.forEach((v) => { v.controls = true; v.preload = 'metadata'; });
  $$('[data-sonido]').forEach((b) => (b.hidden = true));
} else {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      const v = target as HTMLVideoElement;
      if (isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); }
      else v.pause();
    });
  }, { rootMargin: '120px 0px', threshold: 0.25 });
  videos.forEach((v) => io.observe(v));
}

$$<HTMLButtonElement>('[data-sonido]').forEach((btn) => {
  const video = btn.parentElement?.querySelector('video');
  if (!video) return;
  btn.addEventListener('click', () => {
    const activar = video.muted;
    // Solo un video con sonido a la vez
    if (activar) $$<HTMLVideoElement>('video').forEach((v) => { if (v !== video) v.muted = true; });
    $$('[data-sonido]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    video.muted = !activar;
    btn.setAttribute('aria-pressed', String(activar));
    if (activar) { video.currentTime = 0; video.play().catch(() => {}); }
  });
});

/* ---------- Formulario ---------- */
const form = $<HTMLFormElement>('[data-form-empresa]');
const necesidad = $<HTMLSelectElement>('#em-necesidad');

// "Quiero algo así" / "Cotizar esto" dejan elegida la necesidad en el formulario
$$<HTMLAnchorElement>('[data-elegir]').forEach((a) => {
  a.addEventListener('click', () => {
    if (necesidad) { necesidad.value = a.dataset.elegir || ''; necesidad.removeAttribute('aria-invalid'); }
  });
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const datos = new FormData(form);
  const nombre = String(datos.get('nombre') || '').trim();
  const error = $('[data-error]', form)!;
  const campoNombre = $<HTMLInputElement>('#em-nombre', form)!;
  const faltan: string[] = [];
  campoNombre.toggleAttribute('aria-invalid', !nombre);
  necesidad?.toggleAttribute('aria-invalid', !necesidad.value);
  if (!nombre) faltan.push('tu nombre');
  if (!necesidad?.value) faltan.push('qué necesitas');
  if (faltan.length) {
    error.textContent = `Falta ${faltan.join(' y ')} para armar tu mensaje.`;
    error.hidden = false;
    (!nombre ? campoNombre : necesidad)?.focus();
    return;
  }
  error.hidden = true;
  const negocio = String(datos.get('negocio') || '').trim();
  const mensaje = String(datos.get('mensaje') || '').trim();
  const lineas = [
    `Hola AU Studio, soy ${nombre}${negocio ? ` de ${negocio}` : ''}.`,
    `Necesito: ${necesidad!.selectedOptions[0].text}.`,
    `Para cuándo: ${datos.get('plazo')}.`,
    mensaje && `Más detalles: ${mensaje}`,
  ].filter(Boolean);
  const url = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lineas.join('\n'))}`;
  window.open(url, '_blank', 'noopener');
});
