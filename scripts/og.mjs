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

const guardar = (img, nombre, dir = out) => img.jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, nombre));

/* Todas las imágenes ponen lo importante en el cuadro central de 630 x 630: WhatsApp y otras apps
   muestran a veces solo ese recorte cuadrado, y otras la imagen completa de 1200 x 630. */
const CUADRO = 560; // ancho útil del texto, dentro del cuadro central

/* ---------- Fondo: una foto o varias lado a lado, oscurecidas para que el texto se lea ---------- */
async function fondo(fotos, tinte = NEGRO, fuerza = 0.42) {
  const w = Math.ceil(W / fotos.length);
  const piezas = await Promise.all(fotos.map((f) => sharp(f).resize(w, H, { fit: 'cover', position: 'attention' }).toBuffer()));
  const velo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="v" cx="50%" cy="50%" r="62%"><stop offset="0" stop-color="${tinte}" stop-opacity="${fuerza}"/><stop offset="1" stop-color="${tinte}" stop-opacity="${Math.min(1, fuerza + 0.3)}"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#v)"/></svg>`);
  return sharp({ create: { width: W, height: H, channels: 3, background: tinte } })
    .composite([...piezas.map((p, i) => ({ input: p, left: i * w, top: 0 })), { input: velo }]).png().toBuffer();
}

/* ---------- Composición centrada: logo, título, línea roja y datos ---------- */
async function ogCentro({ nombre, fotos, titulo, sub, extra, script, dir = out }) {
  const capas = [];
  if (!script) capas.push({ buf: await sharp(path.join(root, 'public/brand/imagotipo.png')).resize(230).png().toBuffer(), gap: 30 });
  if (script) capas.push({ buf: await texto(`<span foreground="${POLVO}" letter_spacing="5000">${esc(script.encabezado.toUpperCase())}</span>`, 'Segoe UI Semibold 20', CUADRO, undefined, 'center'), gap: 10 });
  capas.push({
    buf: script
      ? await texto(`<span foreground="${BLANCO}">${esc(titulo)}</span>`, `${script.familia} ${titulo.length > 12 ? 92 : 136}`, CUADRO, script.fuente, 'center')
      : await texto(`<span foreground="${BLANCO}" letter_spacing="800">${esc(titulo.toUpperCase())}</span>`, `Bebas Neue ${titulo.length > 18 ? 92 : 116}`, CUADRO, F.bebas, 'center'),
    gap: 22,
  });
  capas.push({ buf: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="3"><rect width="48" height="3" fill="${ROJO}"/></svg>`), gap: 22 });
  if (sub) capas.push({ buf: await texto(`<span foreground="${BLANCO}">${esc(sub)}</span>`, script ? 'Cormorant Garamond Medium 40' : 'Segoe UI Semibold 32', CUADRO, script ? F.corm : undefined, 'center'), gap: 10 });
  if (extra) capas.push({ buf: await texto(`<span foreground="${POLVO}">${esc(extra)}</span>`, 'Segoe UI Semibold 24', CUADRO, undefined, 'center'), gap: 0 });
  const medidas = await Promise.all(capas.map((c) => sharp(c.buf).metadata()));
  const total = medidas.reduce((s, m, i) => s + m.height + (i < capas.length - 1 ? capas[i].gap : 0), 0);
  let y = Math.round((H - total) / 2);
  const comp = [];
  capas.forEach((c, i) => {
    comp.push({ input: c.buf, left: Math.round((W - medidas[i].width) / 2), top: y });
    y += medidas[i].height + c.gap;
  });
  const alto = y - Math.round((H - total) / 2);
  const sombra = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${NEGRO}" stop-opacity="0.55"/><stop offset="1" stop-color="${NEGRO}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${W / 2}" cy="${H / 2}" rx="${CUADRO * 0.75}" ry="${Math.max(alto, 260) * 0.8}" fill="url(#s)"/></svg>`);
  await guardar(sharp(await fondo(fotos)).composite([{ input: sombra }, ...comp]), nombre, dir);
}

/* ---------- Generar ---------- */
const porSlug = Object.fromEntries(albumes.map((a) => [a.slug, a]));
await ogCentro({ nombre: 'og-image.jpg', dir: path.join(root, 'public'), fotos: [foto('xv-danna', 4)], titulo: 'Fotografía y video', sub: 'Bodas, XV años y bautizos', extra: 'Desde $9,200 MXN en Zapopan, Jalisco' });
for (const a of albumes) await ogCentro({ nombre: `album-${a.slug}.jpg`, fotos: [portada(a)], titulo: a.titulo, sub: `${n(a.fotos.length)} fotos del álbum completo`, extra: a.cat });
await ogCentro({ nombre: 'portafolio.jpg', fotos: [portada(porSlug['xv-michelle']), portada(porSlug['boda-david']), foto('bautizo-karla-y-many', 5)], titulo: 'Portafolio de eventos', sub: `${albumes.length} álbumes completos`, extra: `${n(total)} fotos de bodas, XV años y bautizos` });
await ogCentro({ nombre: 'invitacion-digital.jpg', fotos: [foto('boda-liliana-y-kevin', 73), foto('xv-danna', 25), foto('bautizo-karla-y-many', 121)], titulo: 'Invitación digital', sub: 'Con música, confirmación y pase con QR', extra: 'Prueba los demos funcionales' });
await ogCentro({ nombre: 'fotos-de-invitados.jpg', fotos: [foto('boda-carlos-y-kat', 12), foto('boda-liliana-y-kevin', 91)], titulo: 'QR de fotos para mesas', sub: 'Tus invitados suben sus fotos', extra: 'Complemento para tu evento' });
const inv = [
  { slug: 'boda', encabezado: 'Nuestra boda', nombres: 'Mariana & Andrés', fechaTexto: 'Sábado 24 de abril de 2027', album: 'boda-liliana-y-kevin', portada: 73, familia: 'Pinyon Script', fuente: F.pinyon },
  { slug: 'xv', encabezado: 'Mis XV años', nombres: 'Valentina', fechaTexto: 'Sábado 13 de marzo de 2027', album: 'xv-danna', portada: 25, familia: 'Great Vibes', fuente: F.vibes },
  { slug: 'bautizo', encabezado: 'Mi bautizo', nombres: 'Emiliano', fechaTexto: 'Sábado 20 de febrero de 2027', album: 'bautizo-karla-y-many', portada: 121, familia: 'Great Vibes', fuente: F.vibes },
];
for (const v of inv) await ogCentro({ nombre: `inv-${v.slug}.jpg`, fotos: [foto(v.album, v.portada)], titulo: v.nombres, sub: v.fechaTexto, extra: 'Invitación digital de muestra', script: v });
console.log('Imágenes para compartir listas en public/og/ y public/og-image.jpg');
