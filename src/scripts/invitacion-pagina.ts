// Página de la invitación digital: entrada de los celulares, pantalla que alterna apertura y portada,
// inclinación con el mouse y recorrido del invitado sincronizado con el scroll.
import { gsap, ScrollTrigger, reduceMotion, $, $$ } from './motion';

/* ---------- Portada: los celulares entran y se abren en abanico ---------- */
const stage = $('[data-stage]');
const phones = $$('[data-phone]');
if (stage && !reduceMotion) {
  gsap.from(phones, { y: 120, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.12, from: 'end' }, delay: 0.25 });

  // Inclinación suave con el mouse (solo en pantallas con puntero fino)
  if (matchMedia('(pointer: fine)').matches) {
    gsap.set(stage, { transformPerspective: 1200 });
    const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const hero = stage.closest('section')!;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
    });
    hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }
}

// La pantalla del celular central alterna entre la apertura y la portada, como si alguien la abriera
const ciclo = $('[data-ciclo]');
if (ciclo && !reduceMotion) {
  let activo = true;
  const tic = () => { if (activo) ciclo.classList.toggle('is-b'); };
  let t = window.setInterval(tic, 3200);
  // Se detiene cuando la portada no está a la vista
  ScrollTrigger.create({ trigger: ciclo, start: 'top bottom', end: 'bottom top', onToggle: (s) => (activo = s.isActive) });
  document.addEventListener('visibilitychange', () => {
    window.clearInterval(t);
    if (!document.hidden) t = window.setInterval(tic, 3200);
  });
}

/* ---------- Recorrido del invitado: la pantalla cambia con el paso que está al centro ---------- */
const pantallas = $$('[data-rec-phone] img');
const pasos = $$('[data-rec-paso]');
const activar = (i: number) => {
  pasos.forEach((p, k) => p.classList.toggle('is-on', k === i));
  pantallas.forEach((p, k) => p.classList.toggle('is-on', k === i));
};
pasos.forEach((paso, i) => {
  ScrollTrigger.create({
    trigger: paso, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => { if (s.isActive) activar(i); },
  });
});
