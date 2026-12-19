// Panel de invitados (demo). Lee y escribe el mismo almacén que la invitación,
// así lo que un invitado confirma aparece aquí al instante (en el mismo navegador).
import QRCode from 'qrcode';
import type { Invitado } from '../data/invitaciones';
import { cargar, guardar, restablecer, alCambiar, nuevoId } from './invitados';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

type Datos = { slug: string; encabezado: string; nombres: string; fechaTexto: string; fecha: string; mesas: number; cupoMesa: number; invitados: Invitado[]; invitacionUrl: string; panelUrl: string };
const D = JSON.parse($('#panel-data').textContent!) as Datos;
let lista = cargar(D.slug, D.invitados);
const pref = D.invitados[0]?.id.charAt(0) ?? 'g';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (x: number) => x.toLocaleString('es-MX');
const plural = (k: number, uno: string, varios: string) => (k === 1 ? uno : varios);
const hace = (iso?: string) => {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};
const linkInvitado = (g: Invitado) => new URL(`${D.invitacionUrl}?i=${g.id}`, location.origin).href;
const linkLlegada = (g: Invitado) => new URL(`${D.panelUrl}?llegada=${g.id}`, location.origin).href;
const lugares = (g: Invitado) => (g.estado === 'confirmado' ? g.confirmados : g.estado === 'pendiente' ? g.pases : 0);
const etiqueta = (g: Invitado) =>
  g.llegada ? '<span class="estado estado--llego">Llegó</span>'
  : g.estado === 'confirmado' ? '<span class="estado estado--confirmado">Confirmado</span>'
  : g.estado === 'no' ? '<span class="estado estado--no">No asistirá</span>'
  : '<span class="estado estado--pendiente">Sin respuesta</span>';

const ICON = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1.2-3.6A7.9 7.9 0 1 1 8.6 18.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.2 9.3c.3 2.4 2.3 4.6 5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  del: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const persistir = () => { guardar(D.slug, lista); pintar(); };

/* ---------- Toast ---------- */
const toast = $('[data-toast]');
let tId = 0;
const avisar = (txt: string) => {
  toast.textContent = txt; toast.classList.add('is-on');
  clearTimeout(tId); tId = window.setTimeout(() => toast.classList.remove('is-on'), 3200);
};

/* ---------- Pestañas ---------- */
const tabs = $$<HTMLButtonElement>('[data-tab]');
const irA = (id: string) => {
  tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
  $$('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== id));
  window.scrollTo({ top: 0 });
};
tabs.forEach((t) => t.addEventListener('click', () => irA(t.dataset.tab!)));

/* ---------- Resumen ---------- */
function pintarResumen() {
  const totalPases = lista.reduce((s, g) => s + g.pases, 0);
  const conf = lista.filter((g) => g.estado === 'confirmado');
  const personas = conf.reduce((s, g) => s + g.confirmados, 0);
  const pend = lista.filter((g) => g.estado === 'pendiente');
  const no = lista.filter((g) => g.estado === 'no');
  const llegadas = lista.filter((g) => g.llegada).reduce((s, g) => s + g.confirmados, 0);
  const kpi = (num: string, l: string, cls = '') => `<div class="kpi ${cls}"><span class="kpi-n">${num}</span><span class="kpi-l">${l}</span></div>`;
  $('[data-kpis]').innerHTML = [
    kpi(n(lista.length), 'Invitaciones enviadas'),
    kpi(n(totalPases), 'Pases en total'),
    kpi(n(personas), 'Personas confirmadas', 'kpi--ok'),
    kpi(n(pend.length), 'Sin respuesta', 'kpi--warn'),
    kpi(n(no.length), 'No asistirán'),
    kpi(n(llegadas), 'Ya llegaron'),
  ].join('');

  // Dona: pases confirmados / pendientes / no asistirán
  const pasesPend = pend.reduce((s, g) => s + g.pases, 0);
  const pasesNo = totalPases - personas - pasesPend;
  const pct = totalPases ? Math.round((personas / totalPases) * 100) : 0;
  const R = 52, C = 2 * Math.PI * R;
  let off = 0;
  const arco = (v: number, color: string) => {
    const len = totalPases ? (v / totalPases) * C : 0;
    const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${color}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
    off += len; return s;
  };
  $('[data-donut]').innerHTML = `
    <svg viewBox="0 0 140 140" role="img" aria-label="${pct}% de los pases confirmados">
      <circle r="${R}" cx="70" cy="70" fill="none" stroke="rgba(244,246,248,0.08)" stroke-width="16"/>
      ${arco(personas, '#bfddf0')}${arco(pasesPend, '#5b6168')}${arco(pasesNo, '#e6291f')}
      <text x="70" y="70" text-anchor="middle" dominant-baseline="central" fill="#f4f6f8" font-family="Bebas Neue" font-size="36">${pct}%</text>
    </svg>
    <p class="donut-leg"><span><i style="background:#bfddf0"></i>Confirmados ${personas}</span><span><i style="background:#5b6168"></i>Sin respuesta ${pasesPend}</span><span><i style="background:#e6291f"></i>No asistirán ${pasesNo}</span></p>`;

  // Tendencia: personas confirmadas acumuladas por día
  const dias = 14, hoy = new Date(); hoy.setHours(23, 59, 59, 999);
  const serie = Array.from({ length: dias }, (_, k) => {
    const corte = hoy.getTime() - (dias - 1 - k) * 864e5;
    return conf.filter((g) => g.fecha && new Date(g.fecha).getTime() <= corte).reduce((s, g) => s + g.confirmados, 0);
  });
  const W = 560, H = 190, P = 28, max = Math.max(totalPases, 1);
  const x = (k: number) => P + (k * (W - P * 2)) / (dias - 1);
  const y = (v: number) => H - P - (v / max) * (H - P * 2);
  const pts = serie.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const etiquetaDia = (k: number) => new Date(hoy.getTime() - (dias - 1 - k) * 864e5).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  $('[data-tendencia]').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${serie[dias - 1]} personas confirmadas al día de hoy, de ${totalPases} pases">
      <line x1="${P}" x2="${W - P}" y1="${y(max)}" y2="${y(max)}" stroke="rgba(244,246,248,0.12)" stroke-dasharray="4 5"/>
      <text x="${W - P}" y="${y(max) - 8}" text-anchor="end" fill="#8a939b" font-size="12" font-family="DM Sans Variable">${totalPases} pases</text>
      <line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" stroke="rgba(244,246,248,0.16)"/>
      <polygon points="${x(0)},${H - P} ${pts} ${x(dias - 1)},${H - P}" fill="rgba(191,221,240,0.10)"/>
      <polyline points="${pts}" fill="none" stroke="#bfddf0" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${x(dias - 1)}" cy="${y(serie[dias - 1])}" r="4.5" fill="#e6291f"/>
      <text x="${x(dias - 1) - 10}" y="${y(serie[dias - 1]) - 12}" text-anchor="end" fill="#f4f6f8" font-size="13" font-weight="600" font-family="DM Sans Variable">${serie[dias - 1]}</text>
      <text x="${P}" y="${H - 8}" fill="#8a939b" font-size="12" font-family="DM Sans Variable">${etiquetaDia(0)}</text>
      <text x="${W - P}" y="${H - 8}" text-anchor="end" fill="#8a939b" font-size="12" font-family="DM Sans Variable">Hoy</text>
    </svg>`;

  // Actividad reciente
  const recientes = lista.filter((g) => g.fecha || g.llegada)
    .map((g) => ({ g, t: g.llegada ?? g.fecha! }))
    .sort((a, b) => b.t.localeCompare(a.t)).slice(0, 6);
  $('[data-actividad]').innerHTML = recientes.length ? recientes.map(({ g, t }) => {
    const [color, txt] = g.llegada ? ['#9fdcb6', `llegó al evento (${g.confirmados} ${plural(g.confirmados, 'persona', 'personas')})`]
      : g.estado === 'confirmado' ? ['#bfddf0', `confirmó ${g.confirmados} ${plural(g.confirmados, 'lugar', 'lugares')}`]
      : ['#e6291f', 'no podrá asistir'];
    return `<li><span class="dot" style="background:${color}"></span><span><strong>${esc(g.nombre)}</strong> ${txt}</span><time datetime="${t}">${hace(t)}</time></li>`;
  }).join('') : '<li class="pn-muted">Aún no hay respuestas.</li>';

  // Pendientes por atender
  const sinMesa = conf.filter((g) => !g.mesa);
  const items: string[] = [];
  if (pend.length) items.push(`<li><span>${pend.length} ${plural(pend.length, 'invitación sin respuesta', 'invitaciones sin respuesta')}</span><button class="pn-btn pn-btn--ghost" type="button" data-ir="invitados" data-filtro="pendiente">Enviar recordatorio</button></li>`);
  if (sinMesa.length) items.push(`<li><span>${sinMesa.length} ${plural(sinMesa.length, 'confirmado sin mesa', 'confirmados sin mesa')}</span><button class="pn-btn pn-btn--ghost" type="button" data-ir="mesas">Asignar mesas</button></li>`);
  const nuevos = lista.filter((g) => g.mensaje).length;
  if (nuevos) items.push(`<li><span>${nuevos} ${plural(nuevos, 'mensaje de tus invitados', 'mensajes de tus invitados')}</span><button class="pn-btn pn-btn--ghost" type="button" data-ir="mensajes">Leer mensajes</button></li>`);
  $('[data-pendientes]').innerHTML = items.join('') || '<li class="pn-muted">Todo al día.</li>';
}
$('[data-pendientes]').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-ir]');
  if (!b) return;
  if (b.dataset.filtro) { filtro = b.dataset.filtro; marcarFiltro(); pintarTabla(); }
  irA(b.dataset.ir!);
});

/* ---------- Invitados ---------- */
let filtro = 'todos';
let busqueda = '';
const marcarFiltro = () => $$<HTMLButtonElement>('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === filtro)));
$$<HTMLButtonElement>('[data-f]').forEach((b) => b.addEventListener('click', () => { filtro = b.dataset.f!; marcarFiltro(); pintarTabla(); }));
$<HTMLInputElement>('[data-buscar]').addEventListener('input', (e) => { busqueda = (e.target as HTMLInputElement).value.trim().toLowerCase(); pintarTabla(); });

const opcionesMesa = (g: Invitado) =>
  `<option value="">Sin mesa</option>` + Array.from({ length: D.mesas }, (_, k) => `<option value="${k + 1}" ${g.mesa === k + 1 ? 'selected' : ''}>Mesa ${k + 1}</option>`).join('');

function pintarTabla() {
  const filas = lista.filter((g) => (filtro === 'todos' || g.estado === filtro) && (!busqueda || g.nombre.toLowerCase().includes(busqueda)));
  $('[data-vacio]').hidden = filas.length > 0;
  $('[data-tabla]').innerHTML = filas.map((g) => `
    <tr data-id="${g.id}">
      <td class="c-n"><span class="g-n">${esc(g.nombre)}</span>${g.fecha ? `<span class="g-sub">Respondió ${hace(g.fecha)}</span>` : ''}</td>
      <td class="c-p num">${g.estado === 'confirmado' ? `${g.confirmados} de ${g.pases}` : `${g.pases} ${plural(g.pases, 'pase', 'pases')}`}</td>
      <td class="c-e">${etiqueta(g)}</td>
      <td class="c-m"><select aria-label="Mesa de ${esc(g.nombre)}" data-mesa ${g.estado === 'no' ? 'disabled' : ''}>${opcionesMesa(g)}</select></td>
      <td class="c-acts"><div class="acts">
        <button class="ico" type="button" data-act="wa" aria-label="Enviar invitación a ${esc(g.nombre)} por WhatsApp" title="Enviar por WhatsApp">${ICON.wa}</button>
        <button class="ico" type="button" data-act="copiar" aria-label="Copiar enlace de ${esc(g.nombre)}" title="Copiar enlace">${ICON.link}</button>
        <button class="ico" type="button" data-act="pase" aria-label="Ver pase de ${esc(g.nombre)}" title="Ver pase">${ICON.qr}</button>
        <button class="ico" type="button" data-act="borrar" aria-label="Eliminar a ${esc(g.nombre)}" title="Eliminar">${ICON.del}</button>
      </div></td>
    </tr>`).join('');
}

const mensajeWa = (g: Invitado) => g.estado === 'pendiente' && g.fecha === undefined
  ? `Hola ${g.nombre}, con mucho cariño te invitamos a ${D.encabezado.toLowerCase()}: ${D.nombres}, el ${D.fechaTexto.toLowerCase()}. Tienes ${g.pases} ${plural(g.pases, 'lugar reservado', 'lugares reservados')}. Abre tu invitación y confírmanos aquí: ${linkInvitado(g)}`
  : `Hola ${g.nombre}, aquí está tu invitación a ${D.encabezado.toLowerCase()}: ${D.nombres}. ${linkInvitado(g)}`;

$('[data-tabla]').addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
  if (!b) return;
  const g = lista.find((x) => x.id === b.closest<HTMLElement>('tr')!.dataset.id)!;
  if (b.dataset.act === 'wa') window.open(`https://wa.me/?text=${encodeURIComponent(mensajeWa(g))}`, '_blank', 'noopener');
  if (b.dataset.act === 'copiar') {
    try { await navigator.clipboard.writeText(linkInvitado(g)); avisar(`Enlace de ${g.nombre} copiado.`); }
    catch { prompt('Copia el enlace:', linkInvitado(g)); }
  }
  if (b.dataset.act === 'pase') abrirPase(g);
  if (b.dataset.act === 'borrar' && confirm(`¿Eliminar a ${g.nombre} de la lista?`)) {
    lista = lista.filter((x) => x.id !== g.id); persistir(); avisar(`${g.nombre} se eliminó de la lista.`);
  }
});
$('[data-tabla]').addEventListener('change', (e) => {
  const s = (e.target as HTMLElement).closest<HTMLSelectElement>('[data-mesa]');
  if (!s) return;
  const g = lista.find((x) => x.id === s.closest<HTMLElement>('tr')!.dataset.id)!;
  asignar(g, s.value ? Number(s.value) : null);
});

$<HTMLFormElement>('[data-add]').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target as HTMLFormElement;
  const nombre = (f.elements.namedItem('nombre') as HTMLInputElement).value.trim();
  const pases = Math.min(12, Math.max(1, Number((f.elements.namedItem('pases') as HTMLInputElement).value) || 1));
  if (!nombre) return;
  lista.push({ id: nuevoId(lista, pref), nombre, pases, confirmados: 0, estado: 'pendiente', mesa: null });
  f.reset(); persistir(); avisar(`${nombre} se agregó con ${pases} ${plural(pases, 'pase', 'pases')}.`);
});

$('[data-csv]').addEventListener('click', () => {
  const est = { confirmado: 'Confirmado', pendiente: 'Sin respuesta', no: 'No asistirá' };
  const filas = [['Invitado', 'Pases', 'Confirmados', 'Estado', 'Mesa', 'Llegó', 'Mensaje', 'Enlace']]
    .concat(lista.map((g) => [g.nombre, String(g.pases), String(g.confirmados), est[g.estado], g.mesa ? String(g.mesa) : '', g.llegada ? 'Sí' : '', g.mensaje ?? '', linkInvitado(g)]));
  const csv = '\ufeff' + filas.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `invitados-${D.slug}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

/* ---------- Mensajes ---------- */
function pintarMensajes() {
  const ms = lista.filter((g) => g.mensaje).sort((a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));
  $('[data-mensajes]').innerHTML = ms.length ? ms.map((g) => `
    <li><div class="m-h"><span>${esc(g.nombre)}</span><time datetime="${g.fecha ?? ''}">${hace(g.fecha)}</time></div>
    <blockquote>${esc(g.mensaje!)}</blockquote></li>`).join('') : '<li class="pn-muted">Aún no hay mensajes.</li>';
}

/* ---------- Mesas ---------- */
let seleccion: string | null = null;
const ocupados = (mesa: number, sin?: string) => lista.filter((g) => g.mesa === mesa && g.id !== sin).reduce((s, g) => s + lugares(g), 0);

function asignar(g: Invitado, mesa: number | null) {
  if (mesa !== null && ocupados(mesa, g.id) + lugares(g) > D.cupoMesa) {
    avisar(`La mesa ${mesa} no tiene lugar para ${lugares(g)} ${plural(lugares(g), 'persona', 'personas')} más.`);
    pintar(); return;
  }
  g.mesa = mesa; seleccion = null; persistir();
  avisar(mesa ? `${g.nombre} quedó en la mesa ${mesa}.` : `${g.nombre} quedó sin mesa.`);
}

function silueta(ocup: number) {
  // Mesa redonda vista desde arriba: cada silla se llena según los lugares ocupados
  const sillas = Array.from({ length: D.cupoMesa }, (_, k) => {
    const a = (k / D.cupoMesa) * Math.PI * 2 - Math.PI / 2;
    const cx = 60 + Math.cos(a) * 46, cy = 60 + Math.sin(a) * 46;
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7" fill="${k < ocup ? '#bfddf0' : 'none'}" stroke="${k < ocup ? '#bfddf0' : 'rgba(244,246,248,0.28)'}" stroke-width="1.5"/>`;
  }).join('');
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="30" fill="rgba(244,246,248,0.05)" stroke="rgba(244,246,248,0.3)" stroke-width="1.5"/>${sillas}</svg>`;
}

function pintarMesas() {
  const sin = lista.filter((g) => g.estado === 'confirmado' && !g.mesa);
  $('[data-sin-mesa]').innerHTML = sin.length
    ? sin.map((g) => `<li><button type="button" data-sel="${g.id}" aria-pressed="${seleccion === g.id}">${esc(g.nombre)} (${g.confirmados})</button></li>`).join('')
    : '<li class="pn-muted">Todos los confirmados ya tienen mesa.</li>';
  $('[data-sin-mesa-help]').hidden = !sin.length;
  $('[data-mapa]').innerHTML = Array.from({ length: D.mesas }, (_, k) => {
    const m = k + 1, gs = lista.filter((g) => g.mesa === m), oc = ocupados(m);
    return `<div class="mesa ${seleccion ? 'is-target' : ''}" role="button" tabindex="0" data-m="${m}" aria-label="Mesa ${m}, ${oc} de ${D.cupoMesa} lugares ocupados">
      ${silueta(oc)}
      <span class="mesa-t">Mesa ${m}</span><span class="mesa-c">${oc} de ${D.cupoMesa} lugares</span>
      ${gs.length ? `<ul>${gs.map((g) => `<li><span>${esc(g.nombre)} (${lugares(g)})</span><button class="quitar" type="button" data-quitar="${g.id}" aria-label="Quitar a ${esc(g.nombre)} de la mesa ${m}">×</button></li>`).join('')}</ul>` : ''}
    </div>`;
  }).join('');
}
$('[data-sin-mesa]').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-sel]');
  if (!b) return;
  seleccion = seleccion === b.dataset.sel ? null : b.dataset.sel!;
  pintarMesas();
  if (seleccion) avisar('Ahora toca la mesa donde quieres sentarlo.');
});
const alTocarMesa = (e: Event) => {
  const t = e.target as HTMLElement;
  const q = t.closest<HTMLButtonElement>('[data-quitar]');
  if (q) { asignar(lista.find((g) => g.id === q.dataset.quitar)!, null); return; }
  const m = t.closest<HTMLElement>('[data-m]');
  if (!m || !seleccion) return;
  asignar(lista.find((g) => g.id === seleccion)!, Number(m.dataset.m));
};
$('[data-mapa]').addEventListener('click', alTocarMesa);
$('[data-mapa]').addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); alTocarMesa(e); } });

/* ---------- Pase y llegadas ---------- */
const modal = $<HTMLDialogElement>('[data-modal]');
async function abrirPase(g: Invitado, recienLlegado = false) {
  const qr = await QRCode.toString(linkLlegada(g), { type: 'svg', margin: 0, color: { dark: '#0b0b0d', light: '#ffffff' } });
  const puede = g.estado === 'confirmado';
  $('[data-modal-body]').innerHTML = `
    <div class="pase-m">
      ${recienLlegado ? '<span class="estado estado--llego">Llegada registrada</span>' : etiqueta(g)}
      <h2 id="modal-t">${esc(g.nombre)}</h2>
      <p class="pn-muted">${puede ? `${g.confirmados} ${plural(g.confirmados, 'lugar', 'lugares')}` : `${g.pases} ${plural(g.pases, 'pase', 'pases')}`}, ${g.mesa ? `mesa ${g.mesa}` : 'sin mesa'}</p>
      <div class="qr">${qr}</div>
      <p class="pn-muted">${g.id.toUpperCase()}-${g.confirmados}. Al escanearlo en la entrada se registra la llegada.</p>
      <div class="acts-m">
        ${puede && !g.llegada ? `<button class="pn-btn pn-btn--red" type="button" data-llegada="${g.id}">Registrar llegada</button>` : ''}
        <a class="pn-btn pn-btn--ghost" href="${D.invitacionUrl}?i=${g.id}">Abrir su invitación</a>
      </div>
    </div>`;
  if (!modal.open) modal.showModal();
}
$('[data-modal-body]').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-llegada]');
  if (!b) return;
  const g = lista.find((x) => x.id === b.dataset.llegada)!;
  g.llegada = new Date().toISOString(); persistir(); abrirPase(g, true);
  avisar(`Bienvenidos: ${g.nombre}.`);
});

/* ---------- Restablecer ---------- */
$('[data-reset]').addEventListener('click', () => {
  if (!confirm('¿Volver a los invitados de ejemplo? Se borran los cambios que hiciste en este demo.')) return;
  lista = restablecer(D.slug, D.invitados); seleccion = null; pintar(); avisar('Demo restablecido.');
});

/* ---------- Pintar todo ---------- */
function pintar() {
  $('[data-count="invitados"]').textContent = String(lista.length);
  $('[data-count="mensajes"]').textContent = String(lista.filter((g) => g.mensaje).length);
  pintarResumen(); pintarTabla(); pintarMensajes(); pintarMesas();
}
pintar();
alCambiar(D.slug, () => { lista = cargar(D.slug, D.invitados); pintar(); avisar('Llegó una respuesta nueva.'); });

// Al escanear el QR de un pase se abre el panel con ?llegada=ID
const llegada = new URLSearchParams(location.search).get('llegada');
if (llegada) {
  const g = lista.find((x) => x.id === llegada);
  history.replaceState(null, '', location.pathname);
  if (g && g.estado === 'confirmado') {
    if (!g.llegada) { g.llegada = new Date().toISOString(); persistir(); }
    abrirPase(g, true);
  } else if (g) abrirPase(g);
}
