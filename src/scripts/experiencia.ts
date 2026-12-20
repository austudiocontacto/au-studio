// Experiencia de la invitación: apertura propia de cada evento (sobre, telón, nubes), música,
// partículas, ilustraciones que se dibujan y transiciones con GSAP + ScrollTrigger + Lenis.
// Con prefers-reduced-motion se conserva la apertura, pero sin movimiento ni parallax.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = $('.inv')!;
const tipo = raiz.dataset.tipo as 'boda' | 'xv' | 'bautizo';
const html = document.documentElement;

html.classList.add('ap-abierta');
if (!reduce) html.classList.add('inv-motion');

/* ---------- Scroll suave ---------- */
export let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* ---------- Cifras de la cuenta regresiva que ruedan al cambiar ---------- */
export function alCambiarCifra(el: HTMLElement, valor: string) {
  if (el.textContent === valor) return;
  if (reduce || !el.textContent || el.textContent === '0') { el.textContent = valor; return; }
  gsap.timeline()
    .to(el, { yPercent: -60, opacity: 0, duration: 0.22, ease: 'power2.in' })
    .add(() => { el.textContent = valor; })
    .fromTo(el, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
}

/* ---------- Música ---------- */
const audio = $<HTMLAudioElement>('[data-audio]')!;
const btnMusica = $<HTMLButtonElement>('[data-musica]')!;
let musicaRota = false;
let quiereMusica = false;
audio.addEventListener('error', () => { musicaRota = true; btnMusica.hidden = true; });
const marcarMusica = (on: boolean) => {
  btnMusica.setAttribute('aria-pressed', String(on));
  btnMusica.setAttribute('aria-label', on ? 'Pausar música' : 'Reproducir música');
};
async function sonar() {
  if (musicaRota) return;
  quiereMusica = true;
  audio.volume = 0;
  try {
    await audio.play();
    marcarMusica(true);
    gsap.to(audio, { volume: 0.7, duration: 2.5, ease: 'none' });
  } catch { marcarMusica(false); }
}
function callar() {
  quiereMusica = false;
  gsap.to(audio, { volume: 0, duration: 0.6, onComplete: () => audio.pause() });
  marcarMusica(false);
}
btnMusica.addEventListener('click', () => (audio.paused || !quiereMusica ? sonar() : callar()));
// Al salir de la página la música se detiene; al volver con "Atrás" continúa si estaba sonando
addEventListener('pagehide', () => audio.pause());
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  if (!$('[data-apertura]')) { html.classList.remove('ap-abierta'); lenis?.start(); }
  if (quiereMusica && !musicaRota) audio.play().catch(() => {});
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.pause();
  else if (quiereMusica && !musicaRota) audio.play().catch(() => {});
});

/* ---------- Partículas ---------- */
type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; vida: number; rot: number; vr: number };
function particulas(canvas: HTMLCanvasElement, modo: 'brillos' | 'petalos' | 'burbujas', opciones: { rafaga?: boolean; cantidad?: number } = {}) {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, vivo = true, visible = true;
  const ajustar = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajustar(); addEventListener('resize', ajustar);
  const nueva = (inicio = false): P => {
    const raf = opciones.rafaga;
    if (modo === 'petalos') return { x: Math.random() * W, y: raf ? -20 - Math.random() * H * 0.6 : Math.random() * H, vx: (Math.random() - 0.5) * 0.8, vy: 2.2 + Math.random() * 2.2, r: 5 + Math.random() * 6, a: 0.9, va: 0, vida: 1, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.06 };
    if (modo === 'burbujas') return { x: Math.random() * W, y: raf ? H + Math.random() * H * 0.5 : H * Math.random(), vx: (Math.random() - 0.5) * 0.3, vy: -(0.6 + Math.random() * 1.2), r: 3 + Math.random() * 9, a: 0.7, va: 0, vida: 1, rot: 0, vr: 0 };
    // brillos
    return raf
      ? { x: W / 2, y: H / 2, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, r: 1 + Math.random() * 2.6, a: 1, va: -0.012 - Math.random() * 0.01, vida: 1, rot: 0, vr: 0 }
      : { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: -0.15 - Math.random() * 0.25, r: 0.8 + Math.random() * 2, a: inicio ? Math.random() : 0, va: 0.01 + Math.random() * 0.02, vida: 1, rot: 0, vr: 0 };
  };
  const total = opciones.cantidad ?? (modo === 'brillos' ? 70 : 40);
  let ps = Array.from({ length: total }, () => nueva(true));
  const estrella = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + r * 2.4); ctx.quadraticCurveTo(x, y, x - r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - r * 2.4);
    ctx.fill();
  };
  const paso = () => {
    if (!vivo) return;
    if (visible) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (modo === 'brillos') {
          if (opciones.rafaga) { p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.05; p.a += p.va; }
          else { p.a += p.va; if (p.a > 1 || p.a < 0) p.va *= -1; }
          ctx.fillStyle = `rgba(255,255,255,${Math.max(0, Math.min(1, p.a))})`;
          ctx.shadowColor = 'rgba(180,215,255,0.9)'; ctx.shadowBlur = 8;
          p.r > 2.2 ? estrella(p.x, p.y, p.r * 0.6) : (ctx.beginPath(), ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2), ctx.fill());
          if (!opciones.rafaga && (p.y < -10)) ps[i] = { ...nueva(), y: H + 10 };
        } else if (modo === 'petalos') {
          p.vx += Math.sin(p.y / 60) * 0.02;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = i % 3 ? 'rgba(240, 214, 208, 0.9)' : 'rgba(255, 250, 244, 0.95)';
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          if (!opciones.rafaga && p.y > H + 20) ps[i] = { ...nueva(), y: -20 };
        } else {
          p.vx += Math.sin(p.y / 50) * 0.01;
          ctx.strokeStyle = `rgba(255,255,255,${p.a})`; ctx.fillStyle = `rgba(255,255,255,${p.a * 0.25})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (!opciones.rafaga && p.y < -20) ps[i] = { ...nueva(), y: H + 20 };
        }
      });
      ctx.shadowBlur = 0;
      if (opciones.rafaga) {
        ps = ps.filter((p) => p.a > 0 && p.y < H + 40 && p.y > -H);
        if (!ps.length) { vivo = false; canvas.remove(); return; }
      }
    }
    requestAnimationFrame(paso);
  };
  if (!opciones.rafaga) new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  requestAnimationFrame(paso);
}

function rafaga() {
  if (reduce) return;
  const c = document.createElement('canvas');
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '85', pointerEvents: 'none' });
  document.body.appendChild(c);
  // La ráfaga se desvanece sola a los pocos segundos
  gsap.to(c, { opacity: 0, delay: 3.2, duration: 1.2, onComplete: () => c.remove() });
  particulas(c, tipo === 'xv' ? 'brillos' : tipo === 'boda' ? 'petalos' : 'burbujas', { rafaga: true, cantidad: tipo === 'xv' ? 140 : 60 });
}

/* ---------- Dibujar ilustraciones ---------- */
const dibujar = (svg: Element, dur = 1.8) =>
  gsap.to($$('path, circle[pathLength]', svg), { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut', stagger: 0.035 });

/* ---------- Apertura ---------- */
const ap = $('[data-apertura]')!;
function abrir() {
  const btn = $<HTMLButtonElement>('[data-abrir]', ap);
  if (btn) btn.disabled = true;
  sonar(); // el toque del invitado permite iniciar el audio
  const fin = () => {
    ap.remove();
    html.classList.remove('ap-abierta');
    btnMusica.hidden = musicaRota;
    lenis?.start();
    entradaPortada();
    ScrollTrigger.refresh();
  };
  if (reduce) { gsap.to(ap, { opacity: 0, duration: 0.4, onComplete: fin }); return; }

  const tl = gsap.timeline({ onComplete: fin });
  if (tipo === 'boda') {
    const solapa = $('.sobre-solapa', ap)!, carta = $('.sobre-carta', ap)!;
    tl.to('.sello-m', { opacity: 0, duration: 0.2 })
      .to('.sello-mitad--a', { xPercent: -40, rotate: -25, opacity: 0, duration: 0.6, ease: 'power2.out' }, '<')
      .to('.sello-mitad--b', { xPercent: 40, rotate: 25, opacity: 0, duration: 0.6, ease: 'power2.out' }, '<')
      .set(carta, { visibility: 'visible' })
      .to(solapa, { rotateX: 180, duration: 0.8, ease: 'power2.inOut' }, '-=0.2')
      .set(solapa, { zIndex: 0 }, '-=0.4')
      .to(carta, { yPercent: -48, duration: 0.9, ease: 'power3.out' }, '-=0.1')
      .add(rafaga, '-=0.5')
      .to('.ap-para, .ap-hint', { opacity: 0, duration: 0.3 }, '<')
      .to(carta, { scale: 1.6, opacity: 0, duration: 0.8, ease: 'power2.in' }, '+=0.35')
      .to('.sobre-fondo, .sobre-bolsa, .sobre-solapa', { y: 120, opacity: 0, duration: 0.6, ease: 'power2.in' }, '<')
      .to(ap, { opacity: 0, duration: 0.6 }, '-=0.3');
  } else if (tipo === 'xv') {
    tl.to('[data-centro]', { scale: 0.9, opacity: 0, duration: 0.5, ease: 'power2.in' })
      .add(rafaga, '-=0.1')
      .to('[data-telon="i"]', { xPercent: -100, skewY: 3, duration: 1.5, ease: 'power3.inOut' }, '-=0.1')
      .to('[data-telon="d"]', { xPercent: 100, skewY: -3, duration: 1.5, ease: 'power3.inOut' }, '<')
      .to(ap, { backgroundColor: 'rgba(14,22,48,0)', duration: 1.2, ease: 'power2.inOut' }, '<');
  } else {
    tl.to('[data-centro] .cielo-paloma', { y: -80, x: 60, rotate: -12, opacity: 0, duration: 0.9, ease: 'power2.in' })
      .to('[data-centro]', { opacity: 0, scale: 0.94, duration: 0.5 }, '-=0.5')
      .add(rafaga, '<');
    $$('[data-nube]', ap).forEach((n, k) => {
      const lado = Number(n.dataset.nube);
      tl.to(n, { xPercent: lado * (90 + k * 8), yPercent: (k % 3 - 1) * 20, scale: 1.25, duration: 1.6, ease: 'power2.inOut' }, k === 0 ? '-=0.2' : '<0.05');
    });
    tl.to('.cielo', { opacity: 0, duration: 1 }, '-=1.1');
  }
}
$('[data-abrir]', ap)?.addEventListener('click', abrir);
ap.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(); });

// Brillos de fondo detrás del telón (XV)
const brillosAp = $<HTMLCanvasElement>('[data-ap-brillos]', ap);
if (brillosAp && !reduce) particulas(brillosAp, 'brillos', { cantidad: 50 });

// Pequeña presentación de la apertura: el sobre / centro aparece con suavidad
if (!reduce) gsap.from($$('.sobre, [data-centro], .ap-para', ap), { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.2 });
// Las ilustraciones de la apertura (corona, paloma) se dibujan al cargar
$$('.orn', ap).forEach((svg) => gsap.delayedCall(0.5, () => dibujar(svg, 1.8)));

/* ---------- Entrada de la portada (después de abrir) ---------- */
function entradaPortada() {
  if (reduce) return;
  gsap.from('[data-hero-in]', { y: 40, opacity: 0, filter: 'blur(6px)', duration: 1.4, ease: 'expo.out', stagger: 0.14 });
  gsap.from('.hero-foto', { clipPath: 'inset(12% 8% 12% 8% round 24px)', duration: 1.6, ease: 'expo.out' });
  $$('.hero .orn').forEach((svg) => dibujar(svg, 2.4));
}

/* ---------- Movimiento al hacer scroll ---------- */
export function iniciarExperiencia() {
  const canvasHero = $<HTMLCanvasElement>('[data-particulas]');
  if (canvasHero && !reduce) particulas(canvasHero, 'brillos');
  if (reduce) return;

  // Parallax de la portada: la foto baja más lento que el texto
  gsap.to('[data-parallax]', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-copy', { yPercent: -25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('[data-speed]').forEach((el) => gsap.to(el, { yPercent: Number(el.dataset.speed), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));
  // Nubes que flotan
  $$('.hero-nube').forEach((n, k) => gsap.to(n, { x: k ? -18 : 18, y: k ? 8 : -8, duration: 4 + k, ease: 'sine.inOut', repeat: -1, yoyo: true }));

  // Ilustraciones fuera de la portada: se dibujan al entrar
  $$('main .orn, .lugar .orn').forEach((svg) => ScrollTrigger.create({ trigger: svg, start: 'top 85%', once: true, onEnter: () => dibujar(svg) }));

  // Textos que suben
  ScrollTrigger.batch('[data-up]', {
    start: 'top 88%', once: true,
    onEnter: (b) => gsap.from(b, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 }),
  });
  // Frases que aparecen línea por línea
  document.fonts.ready.then(() => {
    $$('[data-lines]').forEach((el) => SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (self) => {
        self.masks.forEach((m) => { (m as HTMLElement).style.padding = '0.12em 0'; (m as HTMLElement).style.margin = '-0.12em 0'; });
        return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      },
    }));
  });

  // Capítulo: la foto se acerca y el texto llega
  gsap.fromTo('[data-capitulo]', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.capitulo', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Galería en abanico: la escena se fija y las fotos salen una por una
  const fotos = $$('[data-foto]');
  if (fotos.length) {
    gsap.set(fotos, { zIndex: (i) => fotos.length - i });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-galeria]', start: 'top top', end: `+=${fotos.length * 55}%`, pin: '.galeria-escena', scrub: 0.6 } });
    tl.from(fotos, { y: '60vh', rotate: (i) => (i % 2 ? 18 : -18), opacity: 0, stagger: 0.15, duration: 0.6, ease: 'power2.out' });
    fotos.slice(0, -1).forEach((f, i) => {
      tl.to(f, { x: (i % 2 ? 1 : -1) * innerWidth * 0.9, y: -innerHeight * 0.15, rotate: i % 2 ? 24 : -24, duration: 1, ease: 'power1.in' }, `+=${i ? 0.1 : 0.4}`);
    });
    tl.to(fotos[fotos.length - 1], { scale: 1.08, rotate: 0, duration: 0.6 });
  }

  // Programa: la línea crece y cada punto se enciende
  gsap.fromTo('[data-linea]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-programa]', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  $$('[data-paso]').forEach((li) => {
    gsap.from(li, { x: 24, opacity: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 80%', once: true } });
    gsap.fromTo($('.programa-dot', li), { scale: 0.4 }, { scale: 1, backgroundColor: getComputedStyle(raiz).getPropertyValue('--i-acento'), duration: 0.5, ease: 'back.out(3)', scrollTrigger: { trigger: li, start: 'top 72%', once: true } });
  });
}
