// Visor de fotos: abre cualquier [data-lb-item] (con data-full) de un [data-lb-group].
// Flechas, teclado, deslizar con el dedo, destello tipo flash al abrir y precarga de la foto siguiente.
import { gsap, lenis, reduceMotion, $, $$ } from './motion';

const lb = $<HTMLDialogElement>('[data-lightbox]');
if (lb) {
  const img = $<HTMLImageElement>('[data-lb-img]', lb)!;
  const flash = $('.lb-flash', lb)!;
  const cat = $('[data-lb-cat]', lb)!;
  const count = $('[data-lb-count]', lb)!;
  let list: HTMLElement[] = [];
  let idx = 0;
  let opener: HTMLElement | null = null;
  const cache = new Map<string, HTMLImageElement>();

  const precargar = (i: number) => {
    const el = list[(i + list.length) % list.length];
    const src = el?.dataset.full;
    if (src && !cache.has(src)) { const im = new Image(); im.decoding = 'async'; im.src = src; cache.set(src, im); }
  };

  const mostrar = (i: number, dir = 0) => {
    idx = (i + list.length) % list.length;
    const el = list[idx];
    const src = el.dataset.full!;
    const cambiar = () => {
      img.src = src;
      img.alt = el.dataset.alt || el.querySelector('img')?.alt || '';
      cat.textContent = el.dataset.cat || '';
      count.textContent = `${idx + 1} / ${list.length}`;
      if (!reduceMotion) gsap.fromTo(img, { opacity: 0, x: dir * 40, scale: 0.985 }, { opacity: 1, x: 0, scale: 1, duration: 0.55, ease: 'expo.out' });
    };
    if (!reduceMotion && dir) gsap.to(img, { opacity: 0, x: -dir * 40, duration: 0.2, ease: 'power2.in', onComplete: cambiar });
    else cambiar();
    precargar(idx + 1); precargar(idx - 1);
  };

  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest?.('[data-lb-item]') as HTMLElement | null;
    if (!el) return;
    e.preventDefault();
    const group = el.closest('[data-lb-group]') ?? document;
    list = $$('[data-lb-item]', group).filter((x) => !x.closest('[hidden]'));
    opener = el;
    lb.showModal();
    lenis?.stop();
    mostrar(list.indexOf(el));
    if (!reduceMotion) gsap.fromTo(flash, { opacity: 0.55 }, { opacity: 0, duration: 0.6, ease: 'power2.out' });
  });

  $('[data-lb-prev]', lb)!.addEventListener('click', () => mostrar(idx - 1, -1));
  $('[data-lb-next]', lb)!.addEventListener('click', () => mostrar(idx + 1, 1));
  $('[data-lb-close]', lb)!.addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb || (e.target as Element).classList.contains('lb-stage')) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(idx - 1, -1);
    if (e.key === 'ArrowRight') mostrar(idx + 1, 1);
  });
  lb.addEventListener('close', () => { lenis?.start(); opener?.focus({ preventScroll: true }); });

  let x0: number | null = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    x0 = null;
  });
}
