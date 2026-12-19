// Portada: entrada de la portada y cotizador de eventos.
import { gsap, reduceMotion, $, $$ } from './motion';

/* Entrada: las fotos de la portada se revelan en capas, como copias saliendo del revelador */
if (!reduceMotion) {
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .fromTo('.hero-photo', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, stagger: 0.16 }, 0.15)
    .fromTo('.hero-photo img', { scale: 1.3 }, { scale: 1, duration: 2.2, stagger: 0.16 }, 0.15)
    .from('[data-hero-item]', { y: 24, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.6)
    .from('.hero-iso-mini', { scale: 0, rotate: -90, opacity: 0, duration: 1.4 }, 1);
}

/* ---------- Cotizador ---------- */
const form = $<HTMLFormElement>('[data-quote]');
if (form) {
  const mxn = (n: number) => '$' + n.toLocaleString('es-MX') + ' MXN';
  const sum = (k: string) => $(`[data-sum="${k}"]`)!;
  const status = $('[data-status]', form)!;
  const fechaLarga = (v: string) =>
    v ? new Date(v + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  const leer = () => {
    const d = new FormData(form);
    const paquete = String(d.get('paquete') || '');
    const precio = Number($<HTMLInputElement>('input[name="paquete"]:checked', form)?.dataset.precio || 0);
    return {
      evento: String(d.get('evento') || ''),
      fecha: String(d.get('fecha') || ''),
      lugar: String(d.get('lugar') || '').trim(),
      invitados: String(d.get('invitados') || '').trim(),
      nombre: String(d.get('nombre') || '').trim(),
      mensaje: String(d.get('mensaje') || '').trim(),
      paquete,
      precio,
    };
  };

  const actualizar = () => {
    const q = leer();
    sum('evento').textContent = q.evento;
    sum('fecha').textContent = fechaLarga(q.fecha) || 'Por definir';
    sum('paquete').textContent = q.paquete === 'ayuda' ? 'Recomendación' : q.paquete ? `Paquete ${q.paquete}` : 'Por elegir';
    sum('total').textContent = q.precio ? mxn(q.precio) : q.paquete === 'ayuda' ? 'A cotizar' : '—';
  };
  // Desde un álbum: ?evento=Boda deja elegido el tipo de evento
  const evento = new URLSearchParams(location.search).get('evento');
  if (evento) {
    const r = $<HTMLInputElement>(`input[name="evento"][value="${CSS.escape(evento)}"]`, form);
    if (r) r.checked = true;
  }

  form.addEventListener('input', actualizar);
  form.addEventListener('change', actualizar);
  actualizar();

  // Botones "Cotizar con este paquete" preseleccionan el paquete
  $$<HTMLElement>('[data-pack]').forEach((el) => {
    el.addEventListener('click', () => {
      const r = $<HTMLInputElement>(`input[name="paquete"][value="${el.dataset.pack}"]`, form);
      if (r) { r.checked = true; actualizar(); }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = leer();
    const nombre = $<HTMLInputElement>('input[name="nombre"]', form)!;
    nombre.setAttribute('aria-invalid', String(!q.nombre));
    if (!q.nombre) {
      status.textContent = 'Escribe tu nombre para enviar la cotización.';
      nombre.focus();
      return;
    }
    const paqueteTxt = q.paquete === 'ayuda' ? 'Quiero que me recomienden un paquete' : q.paquete ? `Paquete ${q.paquete} (${mxn(q.precio)})` : 'Aún no elijo paquete';
    const lineas = [
      'Hola AU Studio, quiero cotizar mi evento.',
      `Nombre: ${q.nombre}`,
      `Evento: ${q.evento}`,
      q.fecha ? `Fecha: ${fechaLarga(q.fecha)}` : 'Fecha: por definir',
      q.lugar ? `Lugar: ${q.lugar}` : '',
      q.invitados ? `Invitados aprox.: ${q.invitados}` : '',
      `Paquete: ${paqueteTxt}`,
      q.mensaje ? `Detalles: ${q.mensaje}` : '',
    ].filter(Boolean);
    const numero = (form.dataset.wa || '').replace(/\D/g, '');
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`, '_blank', 'noopener');
    status.textContent = 'Abrimos WhatsApp con tu cotización lista para enviar.';
  });
}
