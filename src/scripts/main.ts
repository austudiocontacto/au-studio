import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));

/* Scroll suave (Lenis) sincronizado con ScrollTrigger */
let lenis: Lenis | null = null;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Anclas: desplazamiento suave con compensación del header */
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: id === '#inicio' ? 0 : -72 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
});

/* Header con fondo al hacer scroll */
const header = $('[data-header]');
ScrollTrigger.create({ start: 40, onToggle: (self) => header?.toggleAttribute('data-scrolled', self.isActive) });

if (!reduceMotion) {
  /* Entrada: las fotos de la portada aparecen en capas y luego el texto */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-photo', { opacity: 0, y: 40, scale: 0.96, duration: 1.4, stagger: 0.18 }, 0.1)
    .from('[data-hero-title]', { y: 28, opacity: 0, duration: 1.3 }, 0.25)
    .from('[data-hero-item]', { y: 18, opacity: 0, duration: 1, stagger: 0.12 }, 0.55);

  /* PARALLAX — capas a distinta velocidad (solo transform/opacity, con scrub) */
  const hero = $('.hero');
  if (hero) {
    const heroScroll = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    // Cada foto de la portada se mueve a su propia velocidad
    $$('.hero-photo').forEach((photo) => {
      gsap.to(photo, { yPercent: Number(photo.dataset.depth) || 0, ease: 'none', scrollTrigger: heroScroll });
    });
    gsap.to('[data-hero-copy]', { yPercent: -10, opacity: 0.3, ease: 'none', scrollTrigger: heroScroll });
  }

  // Capas genéricas: data-speed = desplazamiento en yPercent a lo largo de su sección
  $$('[data-speed]').forEach((layer) => {
    const speed = Number(layer.dataset.speed) || 0;
    gsap.fromTo(layer, { yPercent: -speed }, {
      yPercent: speed, rotate: speed * 0.6, ease: 'none',
      scrollTrigger: { trigger: layer.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Galería: las columnas se desfasan levemente al hacer scroll
  const gallery = $('[data-gallery]');
  if (gallery) {
    gsap.fromTo(gallery, { y: 60 }, {
      y: -30, ease: 'none',
      scrollTrigger: { trigger: gallery, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }

  // Encabezados de sección y verbos grandes
  $$('.section-head, .more-head').forEach((head) => {
    gsap.fromTo(head, { y: 40 }, {
      y: -20, ease: 'none',
      scrollTrigger: { trigger: head, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  $$('.more-verb').forEach((verb, i) => {
    gsap.fromTo(verb, { yPercent: 30 + i * 15 }, {
      yPercent: -20, ease: 'none',
      scrollTrigger: { trigger: verb.closest('.more'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* ---------- Portafolio: filtros ---------- */
const filters = $$<HTMLButtonElement>('[data-filter]');
const items = $$('.gallery-item');
filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter!;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const show = items.filter((it) => f === 'todos' || it.dataset.cat === f);
    items.forEach((it) => (it.hidden = !show.includes(it)));
    if (!reduceMotion) gsap.fromTo(show, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.03, ease: 'power2.out' });
    ScrollTrigger.refresh();
  });
});

/* ---------- Portafolio: visor ---------- */
const lb = $<HTMLDialogElement>('[data-lightbox]');
if (lb) {
  const lbImg = $<HTMLImageElement>('[data-lb-img]', lb)!;
  const lbAlt = $('[data-lb-alt]', lb)!;
  const lbCat = $('[data-lb-cat]', lb)!;
  const lbCount = $('[data-lb-count]', lb)!;
  let list: HTMLButtonElement[] = [];
  let idx = 0;
  let opener: HTMLElement | null = null;

  const show = (i: number) => {
    idx = (i + list.length) % list.length;
    const b = list[idx];
    lbImg.src = b.dataset.full!;
    lbImg.alt = b.dataset.alt!;
    lbAlt.textContent = b.dataset.alt!;
    lbCat.textContent = b.dataset.cat!;
    lbCount.textContent = `${idx + 1} / ${list.length}`;
    if (!reduceMotion) gsap.fromTo(lbImg, { opacity: 0, scale: 0.985 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' });
  };

  $$<HTMLButtonElement>('.gallery-btn').forEach((b) => {
    b.addEventListener('click', () => {
      list = $$<HTMLButtonElement>('.gallery-item:not([hidden]) .gallery-btn');
      opener = b;
      show(list.indexOf(b));
      lb.showModal();
      lenis?.stop();
    });
  });
  $('[data-lb-prev]', lb)!.addEventListener('click', () => show(idx - 1));
  $('[data-lb-next]', lb)!.addEventListener('click', () => show(idx + 1));
  $('[data-lb-close]', lb)!.addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  lb.addEventListener('close', () => { lenis?.start(); opener?.focus(); });

  // Deslizar con el dedo en el celular
  let x0: number | null = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    x0 = null;
  });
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
