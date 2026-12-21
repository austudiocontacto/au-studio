// Invitación digital (demo): personaliza con el invitado del enlace, cuenta regresiva,
// confirmación de asistencia, pase con QR y parallax suave con GSAP + ScrollTrigger + Lenis.
import QRCode from 'qrcode';
import type { Invitado } from '../data/invitaciones';
import { cargar, guardar, alCambiar } from './invitados';
import { lenis, iniciarExperiencia, alCambiarCifra } from './experiencia';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Datos = { slug: string; nombres: string; encabezado: string; fechaTexto: string; fecha: string; invitados: Invitado[]; panel: string };
const D = JSON.parse($('#inv-data').textContent!) as Datos;
let lista = cargar(D.slug, D.invitados);

/* ---------- Invitado actual ---------- */
const params = new URLSearchParams(location.search);
const elegirPorDefecto = () => (lista.find((g) => g.estado === 'pendiente') ?? lista[0]).id;
let actualId = params.get('i') && lista.some((g) => g.id === params.get('i')) ? params.get('i')! : elegirPorDefecto();
const actual = () => lista.find((g) => g.id === actualId)!;

const selector = $<HTMLSelectElement>('[data-demo-guest]');
const llenarSelector = () => {
  // Se arma con nodos (no con HTML) para que un nombre escrito en el panel nunca se ejecute como código
  selector.replaceChildren(...lista.map((g) => new Option(g.nombre, g.id)));
  selector.value = actualId;
};
selector.addEventListener('change', () => {
  actualId = selector.value;
  const u = new URL(location.href); u.searchParams.set('i', actualId); history.replaceState(null, '', u);
  pintar();
});

/* ---------- Confirmación ---------- */
const form = $<HTMLFormElement>('[data-rsvp]');
const selPersonas = $<HTMLSelectElement>('[data-personas]');
const wrapPersonas = $('[data-personas-wrap]');
const status = $('[data-rsvp-status]');
const respuesta = $('[data-respuesta]');
const paseSec = $('[data-pase-sec]');
const plural = (n: number, uno: string, varios: string) => (n === 1 ? uno : varios);

function pintar() {
  const g = actual();
  $$('[data-g-nombre]').forEach((el) => (el.textContent = g.nombre));
  $('[data-g-pases]').textContent = String(g.pases);
  $('[data-g-pases-txt]').textContent = plural(g.pases, 'lugar reservado', 'lugares reservados');

  selPersonas.innerHTML = Array.from({ length: g.pases }, (_, k) => `<option value="${k + 1}">${k + 1} ${plural(k + 1, 'persona', 'personas')}</option>`).join('');
  selPersonas.value = String(g.confirmados || g.pases);
  (form.elements.namedItem('mensaje') as HTMLTextAreaElement).value = g.mensaje ?? '';
  status.textContent = '';

  const respondio = g.estado !== 'pendiente';
  form.hidden = respondio;
  respuesta.hidden = !respondio;
  if (respondio) {
    $('[data-respuesta-t]').textContent = g.estado === 'confirmado'
      ? `¡Gracias! Confirmaste ${g.confirmados} ${plural(g.confirmados, 'lugar', 'lugares')}. Te esperamos.`
      : 'Gracias por avisarnos. Te vamos a extrañar.';
  }
  const radio = form.querySelector<HTMLInputElement>(`input[name="asiste"][value="${g.estado === 'no' ? 'no' : 'si'}"]`);
  if (radio) radio.checked = true;
  wrapPersonas.hidden = g.estado === 'no';
  pintarPase();
}

form.addEventListener('change', () => {
  wrapPersonas.hidden = (form.elements.namedItem('asiste') as RadioNodeList).value === 'no';
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const asiste = (form.elements.namedItem('asiste') as RadioNodeList).value === 'si';
  const mensaje = (form.elements.namedItem('mensaje') as HTMLTextAreaElement).value.trim();
  lista = cargar(D.slug, D.invitados); // por si el panel cambió algo mientras tanto
  const g = actual();
  g.estado = asiste ? 'confirmado' : 'no';
  g.confirmados = asiste ? Number(selPersonas.value) : 0;
  g.fecha = new Date().toISOString();
  if (mensaje) g.mensaje = mensaje; else delete g.mensaje;
  guardar(D.slug, lista);
  pintar();
  const destino = asiste ? paseSec : respuesta;
  if (lenis) lenis.scrollTo(destino, { offset: -80 }); else destino.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});
$('[data-cambiar]').addEventListener('click', () => {
  form.hidden = false;
  respuesta.hidden = true;
  paseSec.hidden = true;
  form.querySelector<HTMLInputElement>('input[name="asiste"]:checked')?.focus();
});

/* ---------- Pase con QR ---------- */
// El QR abre el panel y registra la llegada del invitado (así se prueba con cualquier celular)
const urlLlegada = (g: Invitado) => new URL(`${D.panel}?llegada=${g.id}`, location.origin).href;
const codigo = (g: Invitado) => `${g.id.toUpperCase()}-${g.confirmados}`;

async function pintarPase() {
  const g = actual();
  paseSec.hidden = g.estado !== 'confirmado';
  if (paseSec.hidden) return;
  const tinta = getComputedStyle($('.inv')).getPropertyValue('--i-tinta').trim() || '#111111';
  $('[data-pase-qr]').innerHTML = await QRCode.toString(urlLlegada(g), { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: tinta, light: '#0000' } });
  $('[data-pase-g]').textContent = g.nombre;
  $('[data-pase-n]').textContent = String(g.confirmados);
  $('[data-pase-mesa]').textContent = g.mesa ? String(g.mesa) : 'Por asignar';
  $('[data-pase-code]').textContent = codigo(g);
}

// Guardar el pase como imagen PNG (se dibuja en un canvas)
$('[data-pase-dl]').addEventListener('click', async () => {
  const g = actual();
  const css = getComputedStyle($('.inv'));
  const c = (v: string) => css.getPropertyValue(v).trim();
  const W = 900, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!;
  await document.fonts.ready;
  x.fillStyle = c('--i-fondo'); x.fillRect(0, 0, W, H);
  x.fillStyle = c('--i-papel'); x.beginPath(); x.roundRect(60, 60, W - 120, H - 120, 40); x.fill();
  x.textAlign = 'center'; x.fillStyle = c('--i-tenue');
  x.font = '500 30px "DM Sans Variable", sans-serif'; x.fillText(D.encabezado.toUpperCase(), W / 2, 180);
  x.fillStyle = c('--i-tinta'); x.font = 'italic 500 84px "Cormorant Garamond", serif'; x.fillText(D.nombres, W / 2, 290);
  x.fillStyle = c('--i-tenue'); x.font = '400 32px "DM Sans Variable", sans-serif'; x.fillText(D.fechaTexto, W / 2, 350);
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, urlLlegada(g), { width: 460, margin: 0, color: { dark: c('--i-tinta'), light: '#00000000' } });
  x.drawImage(qr, (W - 460) / 2, 420);
  x.fillStyle = c('--i-tinta'); x.font = '600 42px "DM Sans Variable", sans-serif'; x.fillText(g.nombre, W / 2, 960);
  x.font = '500 italic 56px "Cormorant Garamond", serif';
  x.fillText(`${g.confirmados} ${plural(g.confirmados, 'lugar', 'lugares')}`, W / 2, 1040);
  x.font = '500 34px "DM Sans Variable", sans-serif'; x.fillText(g.mesa ? `Mesa ${g.mesa}` : 'Mesa por asignar', W / 2, 1100);
  x.fillStyle = c('--i-tenue'); x.font = '500 28px "DM Sans Variable", sans-serif'; x.fillText(codigo(g), W / 2, 1165);
  x.fillText('Muestra este código en la entrada', W / 2, 1210);
  const a = document.createElement('a');
  a.download = `pase-${D.slug}-${g.id}.png`;
  a.href = cv.toDataURL('image/png');
  a.click();
});

/* ---------- Cuenta regresiva ---------- */
const meta = new Date(D.fecha).getTime();
const celdas = Object.fromEntries($$('[data-c]').map((el) => [el.dataset.c!, el]));
const tic = () => {
  const r = Math.max(0, meta - Date.now());
  alCambiarCifra(celdas.d, String(Math.floor(r / 864e5)));
  alCambiarCifra(celdas.h, String(Math.floor(r / 36e5) % 24));
  alCambiarCifra(celdas.m, String(Math.floor(r / 6e4) % 60));
  alCambiarCifra(celdas.s, String(Math.floor(r / 1e3) % 60));
};
tic(); setInterval(tic, 1000);

/* ---------- Inicio ---------- */
llenarSelector();
pintar();
iniciarExperiencia();
// Si el panel cambia algo (por ejemplo, asigna mesa), la invitación se actualiza sola
alCambiar(D.slug, () => { lista = cargar(D.slug, D.invitados); llenarSelector(); pintar(); });
