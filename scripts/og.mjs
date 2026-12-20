// Genera las imágenes para compartir (WhatsApp, Facebook, etc.) de cada página en public/og/.
// Uso: npm run og   (vuelve a correrlo si cambian los álbumes o las invitaciones)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/og');
const cache = path.join(root, 'node_modules/.cache/og-fonts');
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(cache, { recursive: true });
const W = 1200, H = 630;
const NEGRO = '#0b0b0d', BLANCO = '#f4f6f8', POLVO = '#bfddf0', ROJO = '#e6291f', GRIS = '#b4bec6';

/* ---------- Fuentes: los .woff de fontsource se convierten a .ttf para el motor de texto ---------- */
function woffATtf(src, dst) {
  if (fs.existsSync(dst)) return dst;
  const b = fs.readFileSync(src);
  const flavor = b.readUInt32BE(4), n = b.readUInt16BE(12);
  const tablas = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const t = { tag: b.subarray(o, o + 4), off: b.readUInt32BE(o + 4), comp: b.readUInt32BE(o + 8), orig: b.readUInt32BE(o + 12), sum: b.readUInt32BE(o + 16) };
    const raw = b.subarray(t.off, t.off + t.comp);
    t.data = t.comp < t.orig ? zlib.inflateSync(raw) : raw;
    tablas.push(t);
  }
  let es = 0; while ((1 << (es + 1)) <= n) es++;
  const sr = (1 << es) * 16;
  const head = Buffer.alloc(12 + n * 16);
  head.writeUInt32BE(flavor, 0); head.writeUInt16BE(n, 4); head.writeUInt16BE(sr, 6); head.writeUInt16BE(es, 8); head.writeUInt16BE(n * 16 - sr, 10);
  let off = head.length; const cuerpos = [];
  tablas.forEach((t, i) => {
    const r = 12 + i * 16;
    t.tag.copy(head, r); head.writeUInt32BE(t.sum, r + 4); head.writeUInt32BE(off, r + 8); head.writeUInt32BE(t.orig, r + 12);
    const pad = (4 - (t.orig % 4)) % 4;
    cuerpos.push(t.data, Buffer.alloc(pad)); off += t.orig + pad;
  });
  fs.writeFileSync(dst, Buffer.concat([head, ...cuerpos]));
  return dst;
}
const fuente = (pkg, archivo) => woffATtf(path.join(root, 'node_modules/@fontsource', pkg, 'files', archivo), path.join(cache, archivo.replace('.woff', '.ttf')));
const F = {
  bebas: fuente('bebas-neue', 'bebas-neue-latin-400-normal.woff'),
  pinyon: fuente('pinyon-script', 'pinyon-script-latin-400-normal.woff'),
  vibes: fuente('great-vibes', 'great-vibes-latin-400-normal.woff'),
  corm: fuente('cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff'),
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const texto = (markup, font, width, fontfile, align = 'left') =>
  sharp({ text: { text: markup, font, fontfile, rgba: true, width, dpi: 72, align } }).png().toBuffer();
const alto = async (buf) => (await sharp(buf).metadata()).height;

/* ---------- Datos ---------- */
const albumes = JSON.parse(fs.readFileSync(path.join(root, 'src/data/albumes.json'), 'utf8'));
const foto = (slug, n) => path.join(root, 'public/albumes', slug, `${String(n).padStart(3, '0')}.webp`);
const portada = (a) => foto(a.slug, a.portada);
const logo = await sharp(path.join(root, 'public/brand/imagotipo.png')).resize(250).png().toBuffer();
const total = albumes.reduce((s, a) => s + a.fotos.length, 0);
const n = (x) => x.toLocaleString('es-MX');

const guardar = (img, nombre) => img.jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, nombre));
const degradado = (dir = 'abajo', fuerza = 0.85) => Buffer.from(
  dir === 'abajo'
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="${NEGRO}" stop-opacity="0"/><stop offset="1" stop-color="${NEGRO}" stop-opacity="${fuerza}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${NEGRO}" stop-opacity="${fuerza}"/><stop offset="0.62" stop-color="${NEGRO}" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);

/* ---------- Álbum: foto de portada a todo lo ancho con el nombre del evento ---------- */
async function ogAlbum(a) {
  const base = await sharp(portada(a)).resize(W, H, { fit: 'cover', position: 'attention' }).toBuffer();
  const titulo = await texto(`<span foreground="${BLANCO}" letter_spacing="1200">${esc(a.titulo.toUpperCase())}</span>`, 'Bebas Neue 96', 1000, F.bebas);
  const sub = await texto(`<span foreground="${POLVO}">${esc(a.cat)}</span><span foreground="${GRIS}">   ${n(a.fotos.length)} fotos del álbum completo</span>`, 'Segoe UI Semibold 26', 1000);
  const th = await alto(titulo);
  await guardar(sharp(base).composite([
    { input: degradado('abajo', 0.9) },
    { input: logo, left: 64, top: 56 },
    { input: titulo, left: 70, top: H - 96 - th },
    { input: sub, left: 72, top: H - 82 },
  ]), `album-${a.slug}.jpg`);
}

/* ---------- Mosaico: varias fotos lado a lado ---------- */
async function mosaico(fotos, ancho = W) {
  const w = Math.ceil(ancho / fotos.length);
  const piezas = await Promise.all(fotos.map((f) => sharp(f).resize(w, H, { fit: 'cover', position: 'attention' }).toBuffer()));
  return sharp({ create: { width: ancho, height: H, channels: 3, background: NEGRO } })
    .composite(piezas.map((p, i) => ({ input: p, left: i * w, top: 0 }))).png().toBuffer();
}

/* ---------- Composición con texto a la izquierda y fotos a la derecha ---------- */
async function ogPanel({ nombre, fotos, titulo, detalle, etiqueta }) {
  const PX = 560;
  const fondo = await mosaico(fotos, W - PX + 60);
  const fade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W - PX + 60}" height="${H}"><defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="${NEGRO}"/><stop offset="0.2" stop-color="${NEGRO}" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`);
  const der = await sharp(fondo).composite([{ input: fade }]).toBuffer();
  const t = await texto(`<span foreground="${BLANCO}" letter_spacing="600">${esc(titulo)}</span>`, `Bebas Neue ${titulo.length > 28 ? 66 : 76}`, 430, F.bebas);
  const d = await texto(`<span foreground="${GRIS}">${esc(detalle)}</span>`, 'Segoe UI 24', 440);
  const e = await texto(`<span foreground="${POLVO}">${esc(etiqueta)}</span>`, 'Segoe UI Semibold 24', 440);
  const [th, dh] = await Promise.all([alto(t), alto(d)]);
  const top = 190;
  await guardar(sharp({ create: { width: W, height: H, channels: 3, background: NEGRO } }).composite([
    { input: der, left: PX - 60, top: 0 },
    { input: logo, left: 64, top: 64 },
    { input: t, left: 72, top },
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="3"><rect width="48" height="3" fill="${ROJO}"/></svg>`), left: 72, top: top + th + 24 },
    { input: d, left: 72, top: top + th + 50 },
    { input: e, left: 72, top: Math.max(H - 84, top + th + 50 + dh + 16) },
  ]), nombre);
}

/* ---------- Invitación: como la portada de la invitación, con nombres en caligrafía ---------- */
const temas = {
  boda: { fondo: '#f2efe9', tinta: '#1f2723', tenue: '#5f6a63', acento: '#6f7f63', script: F.pinyon, familia: 'Pinyon Script' },
  xv: { fondo: '#0e1630', tinta: '#ffffff', tenue: '#c6d3e6', acento: '#bfddf0', script: F.vibes, familia: 'Great Vibes' },
  bautizo: { fondo: '#e3eef8', tinta: '#1f2d3a', tenue: '#5b6976', acento: '#3f6fa3', script: F.vibes, familia: 'Great Vibes' },
};
async function ogInvitacion({ slug, encabezado, nombres, fechaTexto, album, portada: p }) {
  const t = temas[slug];
  const FW = 470;
  const ft = await sharp(foto(album, p)).resize(FW, H - 80, { fit: 'cover', position: 'attention' }).toBuffer();
  const radio = slug === 'boda' ? `<rect width="${FW}" height="${H - 80}" rx="${FW / 2}" ry="${FW / 2}"/><rect y="${FW / 2}" width="${FW}" height="${H - 80 - FW / 2}" rx="10"/>` : `<rect width="${FW}" height="${H - 80}" rx="24"/>`;
  const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${H - 80}">${radio}</svg>`);
  const recorte = await sharp(ft).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  const k = await texto(`<span foreground="${t.tenue}" letter_spacing="6000">${esc(encabezado.toUpperCase())}</span>`, 'Segoe UI 20', 560, undefined, 'center');
  const nom = await texto(`<span foreground="${t.tinta}">${esc(nombres)}</span>`, `${t.familia} ${nombres.length > 12 ? 74 : 124}`, 640, t.script, 'center');
  const fe = await texto(`<span foreground="${t.tinta}">${esc(fechaTexto)}</span>`, 'Cormorant Garamond Medium 34', 560, F.corm, 'center');
  const cta = await texto(`<span foreground="${t.acento}">Invitación digital con confirmación de asistencia</span>`, 'Segoe UI Semibold 20', 600, undefined, 'center');
  const [kh, nh, fh] = await Promise.all([alto(k), alto(nom), alto(fe)]);
  const colX = 40 + FW + 30, colW = W - colX - 30;
  const bloque = kh + 18 + nh + 26 + fh;
  let y = Math.round((H - bloque) / 2) - 20;
  const centrar = async (buf) => colX + Math.round((colW - (await sharp(buf).metadata()).width) / 2);
  await guardar(sharp({ create: { width: W, height: H, channels: 3, background: t.fondo } }).composite([
    { input: recorte, left: 40, top: 40 },
    { input: k, left: await centrar(k), top: y },
    { input: nom, left: await centrar(nom), top: (y += kh + 18) },
    { input: fe, left: await centrar(fe), top: (y += nh + 26) },
    { input: cta, left: await centrar(cta), top: H - 80 },
  ]), `inv-${slug}.jpg`);
}

/* ---------- Generar ---------- */
const porSlug = Object.fromEntries(albumes.map((a) => [a.slug, a]));
for (const a of albumes) await ogAlbum(a);
await ogPanel({ nombre: 'portafolio.jpg', fotos: [portada(porSlug['xv-michelle']), portada(porSlug['boda-david']), foto('bautizo-karla-y-many', 5)], titulo: 'Portafolio de eventos', detalle: `${albumes.length} álbumes completos de bodas, XV años, bautizos y sesiones familiares.`, etiqueta: `${n(total)} fotos de eventos reales` });
await ogPanel({ nombre: 'invitacion-digital.jpg', fotos: [foto('boda-liliana-y-kevin', 73), foto('xv-danna', 25), foto('bautizo-karla-y-many', 121)], titulo: 'Invitación digital con control de invitados', detalle: 'Música, confirmación en un clic, pase con QR, mesas y estadísticas.', etiqueta: 'Prueba los demos funcionales' });
await ogPanel({ nombre: 'fotos-de-invitados.jpg', fotos: [foto('boda-carlos-y-kat', 12), foto('boda-liliana-y-kevin', 91)], titulo: 'QR de fotos para mesas', detalle: 'Tus invitados suben las fotos que toman y tú las recibes en un solo lugar.', etiqueta: 'Complemento para tu evento' });
await ogInvitacion({ slug: 'boda', encabezado: 'Nuestra boda', nombres: 'Mariana & Andrés', fechaTexto: 'Sábado 24 de abril de 2027', album: 'boda-liliana-y-kevin', portada: 73 });
await ogInvitacion({ slug: 'xv', encabezado: 'Mis XV años', nombres: 'Valentina', fechaTexto: 'Sábado 13 de marzo de 2027', album: 'xv-danna', portada: 25 });
await ogInvitacion({ slug: 'bautizo', encabezado: 'Mi bautizo', nombres: 'Emiliano', fechaTexto: 'Sábado 20 de febrero de 2027', album: 'bautizo-karla-y-many', portada: 121 });
console.log('Imágenes para compartir listas en public/og/');
