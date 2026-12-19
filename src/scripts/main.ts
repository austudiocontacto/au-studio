import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Scroll suave (Lenis) sincronizado con ScrollTrigger */
let lenis: Lenis | null = null;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Anclas: desplazamiento suave con compensación del header */
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const target = id.length > 1 ? document.querySelector<HTMLElement>(id) : null;
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: id === '#inicio' ? 0 : -72 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
});

/* Header con fondo al hacer scroll */
const header = document.querySelector<HTMLElement>('[data-header]');
ScrollTrigger.create({
  start: 40,
  onToggle: (self) => header?.toggleAttribute('data-scrolled', self.isActive),
});

/* Momento de entrada: las curvas del Núcleo Vivo aparecen y el punto enciende */
if (!reduceMotion) {
  const sweep = document.querySelector('.iso-sweep');
  const dot = document.querySelector('.hero-iso .iso-dot');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  if (sweep) tl.fromTo(sweep, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 2.2, ease: 'power2.inOut' }, 0.15);
  if (dot) tl.fromTo(dot, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power2.out' }, 1.35);
  tl.from('[data-hero-title]', { y: 28, opacity: 0, duration: 1.3 }, 0.25)
    .from('[data-hero-item]', { y: 18, opacity: 0, duration: 1, stagger: 0.12 }, 0.6)
    .from('.hero-caption', { opacity: 0, duration: 1.2 }, 1.9);

  /* Líneas que recorren los pilares al hacer scroll */
  gsap.utils.toArray<HTMLElement>('.pillar-rule').forEach((rule) => {
    gsap.fromTo(rule, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: rule, start: 'top 90%', end: 'top 45%', scrub: 0.6 },
    });
  });

  /* PARALLAX — capas a distinta velocidad (solo transform/opacity, con scrub) */
  const hero = document.querySelector('.hero');
  if (hero) {
    const heroScroll = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    // El isotipo baja más lento que el texto: se queda "atrás" en profundidad
    gsap.to('[data-hero-layer]', { yPercent: 28, ease: 'none', scrollTrigger: heroScroll });
    gsap.to('[data-hero-copy]', { yPercent: -12, opacity: 0.25, ease: 'none', scrollTrigger: heroScroll });
  }

  // Verbos grandes de los pilares: se desplazan más rápido que su contenido
  gsap.utils.toArray<HTMLElement>('.pillar-verb').forEach((verb) => {
    gsap.fromTo(verb, { yPercent: 22 }, {
      yPercent: -22, ease: 'none',
      scrollTrigger: { trigger: verb.closest('.pillar'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Capas genéricas: data-speed = desplazamiento en yPercent a lo largo de su sección
  gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((layer) => {
    const speed = Number(layer.dataset.speed) || 0;
    gsap.fromTo(layer, { yPercent: -speed }, {
      yPercent: speed, rotate: speed * 0.6, ease: 'none',
      scrollTrigger: { trigger: layer.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Encabezados de sección: leve desfase respecto al resto
  gsap.utils.toArray<HTMLElement>('.section-head, .pillars-intro').forEach((head) => {
    gsap.fromTo(head, { y: 40 }, {
      y: -20, ease: 'none',
      scrollTrigger: { trigger: head, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Isotipo del diagnóstico
  const diagIso = document.querySelector('.diag-iso');
  if (diagIso) gsap.fromTo(diagIso, { yPercent: 40 }, {
    yPercent: -40, ease: 'none',
    scrollTrigger: { trigger: '#diagnostico', start: 'top bottom', end: 'bottom top', scrub: true },
  });
}

/* Selector de necesidades */
const needs = document.querySelectorAll<HTMLButtonElement>('[data-need]');
const routes = document.querySelectorAll<HTMLElement>('[data-route]');
function showRoute(id: string) {
  needs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.need === id)));
  routes.forEach((r) => {
    const on = r.dataset.route === id;
    if (on && r.hidden) {
      r.hidden = false;
      if (!reduceMotion) gsap.fromTo(r, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    } else if (!on) r.hidden = true;
  });
}
needs.forEach((b) => b.addEventListener('click', () => showRoute(b.dataset.need!)));

/* Botones que preseleccionan una ruta en el diagnóstico */
const form = document.querySelector<HTMLFormElement>('[data-diag]');
const select = form?.querySelector<HTMLSelectElement>('select[name="ruta"]');
const msg = form?.querySelector<HTMLTextAreaElement>('textarea[name="mensaje"]');
document.querySelectorAll<HTMLElement>('[data-pick]').forEach((el) => {
  el.addEventListener('click', () => {
    if (select) select.value = el.dataset.pick!;
    if (msg && el.dataset.pack && !msg.value) msg.value = `Me interesa el Paquete ${el.dataset.pack} de fotografía + video.`;
  });
});

/* Diagnóstico: valida y abre WhatsApp con el brief */
if (form) {
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = form.querySelector<HTMLInputElement>('input[name="nombre"]')!;
    const vacio = !String(data.get('nombre') || '').trim();
    nombre.setAttribute('aria-invalid', String(vacio));
    if (vacio) {
      status.textContent = 'Escribe tu nombre para enviar el diagnóstico.';
      nombre.focus();
      return;
    }
    const ruta = select?.selectedOptions[0]?.textContent ?? '';
    const lineas = [
      'Hola AU Studio, quiero iniciar un diagnóstico de proyecto.',
      `Nombre: ${data.get('nombre')}`,
      data.get('proyecto') ? `Empresa o proyecto: ${data.get('proyecto')}` : '',
      `Quiero lograr: ${ruta}`,
      data.get('fecha') ? `Fecha tentativa: ${data.get('fecha')}` : '',
      data.get('mensaje') ? `Detalles: ${data.get('mensaje')}` : '',
    ].filter(Boolean);
    const numero = (form.dataset.wa || '').replace(/\D/g, '');
    if (!numero) {
      status.textContent = 'El número de WhatsApp aún no está configurado en el sitio.';
      return;
    }
    window.open(`https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`, '_blank', 'noopener');
    status.textContent = 'Abrimos WhatsApp con tu mensaje listo para enviar.';
  });
}
