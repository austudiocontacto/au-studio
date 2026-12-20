// Movimiento compartido por todas las páginas: scroll suave, transición tipo obturador,
// revelado "push up" de fotos, títulos línea por línea y parallax. Todo respeta prefers-reduced-motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));
export { gsap, ScrollTrigger };

/* ---------- Scroll suave ---------- */
export let lenis: Lenis | null = null;
if (!reduceMotion) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Anclas dentro de la misma página */
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: id === '#inicio' ? 0 : -88 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
});

/* Al llegar desde otra página con #ancla, baja suavemente hasta ella */
if (location.hash.length > 1) {
  const t = $(location.hash);
  if (t) requestAnimationFrame(() => (lenis ? lenis.scrollTo(t, { offset: -88, immediate: true }) : t.scrollIntoView()));
}

/* Encabezado glass al hacer scroll */
const header = $('[data-header]');
ScrollTrigger.create({ start: 40, onToggle: (self) => header?.toggleAttribute('data-scrolled', self.isActive) });

/* ---------- Transición tipo obturador entre páginas ---------- */
const shutter = $('[data-shutter]');
const dot = shutter ? $('.shutter-dot', shutter) : null;
const KEY = 'au-shutter';

function abrirObturador() {
  if (!shutter) return;
  const cerrado = document.documentElement.hasAttribute('data-shutter-closed');
  sessionStorage.removeItem(KEY);
  if (!cerrado || reduceMotion) { document.documentElement.removeAttribute('data-shutter-closed'); return; }
  gsap.timeline({ onComplete: () => document.documentElement.removeAttribute('data-shutter-closed') })
    .set(shutter, { clipPath: 'circle(150% at 50% 50%)' })
    .fromTo(dot, { scale: 1 }, { scale: 0, duration: 0.35, ease: 'power2.in' }, 0.05)
    .to(shutter, { clipPath: 'circle(0% at 50% 50%)', duration: 0.9, ease: 'expo.inOut' }, 0.1);
}
abrirObturador();
window.addEventListener('pageshow', (e) => {
  if (!(e as PageTransitionEvent).persisted) return;
  // Al volver con "Atrás" el navegador restaura la página tal como quedó al salir:
  // con el obturador cerrado y el scroll suave detenido. Se abre y se reactiva el scroll.
  sessionStorage.removeItem(KEY);
  document.documentElement.removeAttribute('data-shutter-closed');
  if (shutter) gsap.set(shutter, { clipPath: 'circle(0% at 50% 50%)' });
  lenis?.start();
  ScrollTrigger.refresh();
});

document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.('a') as HTMLAnchorElement | null;
  if (!a || !shutter || reduceMotion) return;
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === '_blank' || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.hash) return; // ancla en la misma página
  e.preventDefault();
  shutter.style.setProperty('--sx', `${e.clientX}px`);
  shutter.style.setProperty('--sy', `${e.clientY}px`);
  lenis?.stop();
  gsap.timeline({ onComplete: () => { sessionStorage.setItem(KEY, '1'); location.href = url.href; } })
    .fromTo(shutter, { clipPath: `circle(0% at ${e.clientX}px ${e.clientY}px)` },
      { clipPath: `circle(150% at ${e.clientX}px ${e.clientY}px)`, duration: 0.75, ease: 'expo.inOut' })
    .fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.45);
});

if (!reduceMotion) {
  /* ---------- Títulos: suben línea por línea desde una máscara ---------- */
  document.fonts.ready.then(() => {
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: (self) => {
          // La máscara recorta lo que sobresale de la línea: se le da aire arriba para que no corte
          // los acentos de las mayúsculas (TÚ, FOTOGRAFÍA) y abajo para la Q y la J.
          self.masks.forEach((m) => { (m as HTMLElement).style.padding = '0.16em 0 0.06em'; (m as HTMLElement).style.margin = '-0.16em 0 -0.06em'; });
          return gsap.from(self.lines, {
            yPercent: 115, duration: 1.15, stagger: 0.09, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            // Al terminar se devuelve el texto original, sin máscaras
            onComplete: () => self.revert(),
          });
        },
      });
    });
  });

  /* ---------- Fotos: revelado "push up" (sube la máscara y la imagen se asienta) ---------- */
  // El estado inicial (oculto) lo pone el CSS con html.motion, así no hay parpadeo.
  // Solo se anima la máscara del marco; la foto de adentro la mueve únicamente el parallax.
  ScrollTrigger.batch('.reveal', {
    start: 'top 96%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', stagger: 0.06,
      onComplete() { batch.forEach((b) => b.classList.add('is-in')); } }),
  });

  /* Elementos que suben con desvanecido */
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%', once: true,
    onEnter: (batch) => gsap.from(batch, { y: 48, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }),
  });

  /* ---------- Parallax: capas a distinta velocidad (solo transform, con scrub) ---------- */
  // data-depth: yPercent que recorre el elemento mientras su sección sale de pantalla (portada)
  $$('[data-depth]').forEach((el) => {
    const sec = el.closest('section') ?? el.parentElement!;
    gsap.to(el, { yPercent: Number(el.dataset.depth) || 0, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
  });
  // data-speed: capa que cruza toda su sección (fondos, isotipo fantasma)
  $$('[data-speed]').forEach((el) => {
    const s = Number(el.dataset.speed) || 0;
    gsap.fromTo(el, { yPercent: -s }, { yPercent: s, rotate: s * 0.6, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // data-drift: la foto se desplaza dentro de su marco, como una cámara que acompaña el scroll
  $$('[data-drift] img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- Fotos que aparecen al cargar ---------- */
$$<HTMLImageElement>('img.fade-img').forEach((img) => {
  const listo = () => img.classList.add('is-loaded');
  if (img.complete && img.naturalWidth) listo();
  else { img.addEventListener('load', listo, { once: true }); img.addEventListener('error', listo, { once: true }); }
});

/* ---------- Filtros por categoría (portafolio) ---------- */
$$('[data-filter-group]').forEach((group) => {
  const target = $(group.dataset.filterGroup!);
  if (!target) return;
  const botones = $$<HTMLButtonElement>('[data-filter]', group);
  const items = $$('[data-cat]', target);
  botones.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter!;
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const visibles = items.filter((it) => f === 'todos' || it.dataset.cat === f);
    items.forEach((it) => (it.hidden = !visibles.includes(it)));
    if (!reduceMotion) {
      gsap.fromTo(visibles, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.04, ease: 'expo.out', clearProps: 'transform,opacity' });
    }
    ScrollTrigger.refresh();
  }));
});
