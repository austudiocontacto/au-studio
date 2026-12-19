// Portada: entrada de la portada y cotizador de eventos.
import { gsap, reduceMotion, $, $$ } from './motion';

/* ---------- Hero: presentación de fotos de álbumes reales ---------- */
const hero = $('[data-hero]');
if (hero) {
  const DUR = 6.5; // segundos por foto
  const slides = $$<HTMLImageElement>('[data-slide]', hero);
  const bars = $$<HTMLButtonElement>('[data-bar]', hero);
  const link = $<HTMLAnchorElement>('[data-hero-link]', hero)!;
  const name = $('[data-hero-name]', hero)!;
  const pauseBtn = $<HTMLButtonElement>('[data-hero-pause]', hero)!;
  let idx = 0;
  let progreso: gsap.core.Tween | null = null;
  let zoom: gsap.core.Tween | null = null;
  let pausadoPorUsuario = reduceMotion;
  let visible = true;

  // Las demás fotos se cargan cuando la primera ya está en pantalla
  const cargar = (img: HTMLImageElement) => {
    if (img.dataset.srcset && !img.srcset) { img.srcset = img.dataset.srcset; img.src = img.dataset.src!; }
  };
  const cargarResto = () => slides.forEach(cargar);
  if (slides[0].complete) setTimeout(cargarResto, 600);
  else slides[0].addEventListener('load', () => setTimeout(cargarResto, 600), { once: true });

  const barra = (i: number) => bars[i].querySelector('span') as HTMLElement;

  const ir = (i: number) => {
    const prev = idx;
    idx = (i + slides.length) % slides.length;
    cargar(slides[idx]);
    slides.forEach((s, k) => s.classList.toggle('is-active', k === idx));
    bars.forEach((b, k) => {
      b.toggleAttribute('aria-current', k === idx);
      if (k === idx) b.setAttribute('aria-current', 'true');
      gsap.set(barra(k), { '--p': k < idx ? 1 : 0 });
    });
    link.href = bars[idx].dataset.url!;
    name.textContent = bars[idx].dataset.name!;
    if (!reduceMotion && prev !== idx) gsap.fromTo(name, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'expo.out' });
    reproducir();
  };

  const reproducir = () => {
    progreso?.kill(); zoom?.kill();
    if (reduceMotion) { gsap.set(barra(idx), { '--p': 1 }); return; }
    zoom = gsap.fromTo(slides[idx], { scale: 1.08 }, { scale: 1, duration: DUR + 1.5, ease: 'none' });
    progreso = gsap.fromTo(barra(idx), { '--p': 0 }, { '--p': 1, duration: DUR, ease: 'none', onComplete: () => ir(idx + 1) });
    actualizarPausa();
  };

  const actualizarPausa = () => {
    const parar = pausadoPorUsuario || !visible;
    progreso?.paused(parar); zoom?.paused(parar);
  };

  pauseBtn.addEventListener('click', () => {
    pausadoPorUsuario = !pausadoPorUsuario;
    pauseBtn.setAttribute('aria-pressed', String(pausadoPorUsuario));
    pauseBtn.setAttribute('aria-label', pausadoPorUsuario ? 'Reanudar presentación' : 'Pausar presentación');
    actualizarPausa();
  });
  if (reduceMotion) { pauseBtn.hidden = true; }
  bars.forEach((b, k) => b.addEventListener('click', () => ir(k)));

  // Sin animar cuando la portada no se ve (ahorra batería)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; actualizarPausa(); }).observe(hero);

  reproducir();

  if (!reduceMotion) {
    gsap.from('[data-hero-item]', { y: 24, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', delay: 0.5 });
  }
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
      extras: d.getAll('extra').map(String),
    };
  };

  const actualizar = () => {
    const q = leer();
    sum('evento').textContent = q.evento;
    sum('fecha').textContent = fechaLarga(q.fecha) || 'Por definir';
    sum('paquete').textContent = q.paquete === 'ayuda' ? 'Recomendación' : q.paquete ? `Paquete ${q.paquete}` : 'Por elegir';
    sum('total').textContent = q.precio ? mxn(q.precio) : q.paquete === 'ayuda' ? 'A cotizar' : '—';
    sum('extras').textContent = q.extras.join(', ');
    $('[data-sum-extras-row]')!.hidden = !q.extras.length;
  };
  // Desde un álbum: ?evento=Boda deja elegido el tipo de evento
  const evento = new URLSearchParams(location.search).get('evento');
  if (evento) {
    const r = $<HTMLInputElement>(`input[name="evento"][value="${CSS.escape(evento)}"]`, form);
    if (r) r.checked = true;
  }

  // Desde la página de un complemento: ?extra=Invitación digital deja marcada la casilla
  new URLSearchParams(location.search).getAll('extra').forEach((x) => {
    const c = $<HTMLInputElement>(`input[name="extra"][value="${CSS.escape(x)}"]`, form);
    if (c) c.checked = true;
  });
  // Botones "Agregar a mi cotización" de los complementos
  $$<HTMLElement>('[data-extra]').forEach((el) => el.addEventListener('click', () => {
    const c = $<HTMLInputElement>(`input[name="extra"][value="${CSS.escape(el.dataset.extra!)}"]`, form);
    if (c) { c.checked = true; actualizar(); }
  }));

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
      q.extras.length ? `Complementos: ${q.extras.join(', ')}` : '',
      q.mensaje ? `Detalles: ${q.mensaje}` : '',
    ].filter(Boolean);
    const numero = (form.dataset.wa || '').replace(/\D/g, '');
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`, '_blank', 'noopener');
    status.textContent = 'Abrimos WhatsApp con tu cotización lista para enviar.';
  });
}

/* ---------- Paquetes en celular: selector que desliza hasta cada paquete ---------- */
const scroller = $('[data-pack-scroller]');
const sw = $('[data-pack-switch]');
if (scroller && sw) {
  const cards = $$('.pack', scroller);
  const botones = $$<HTMLButtonElement>('[data-pack-go]', sw);
  const marcar = (i: number) => botones.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  botones.forEach((b, i) => b.addEventListener('click', () => {
    scroller.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    marcar(i);
  }));
  // Al deslizar con el dedo, el selector sigue al paquete que quedó a la vista
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) marcar(cards.indexOf(e.target as HTMLElement)); });
  }, { root: scroller, threshold: 0.6 });
  cards.forEach((c) => io.observe(c));
}
