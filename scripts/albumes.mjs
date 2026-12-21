// Genera los álbumes de la web a partir de las carpetas de fotos editadas.
// Uso:  node scripts/albumes.mjs            (procesa solo lo nuevo o cambiado)
//       node scripts/albumes.mjs --force    (vuelve a procesar todo)
//
// Cómo se organiza la carpeta de origen (ruta en ALBUMES_ORIGEN):
//   0 - XV AÑOS/<evento>      → categoría XV años
//   1 - BAUTIZOS/<evento>     → Bautizos
//   2 - BODAS/<evento>        → Bodas
//   3 - FAMILIARES/<evento>   → Familiares
//   Cualquier otra carpeta NUNCA se publica.
//
// Cada carpeta de evento es un álbum. Los eventos nuevos se detectan solos: el título sale del
// nombre de la carpeta (p. ej. "2 - BODAS/BODA ANA Y LUIS" → "Boda de Ana y Luis"). Para darle a
// un álbum un título exacto, agrégalo a NOMBRES. Si borras una foto o una carpeta, desaparece de la web.
//
// Salida:
//   public/albumes/<slug>/<n>.webp y <n>-sm.webp   foto grande (1800 px) y miniatura (640 px)
//   src/data/albumes.json                          índice que usa la web
//   .albumes-cache.json                            qué archivo original corresponde a cada foto (local)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

// La ruta de las fotos se guarda fuera de git, en .albumes-origen (una línea con la ruta)
const ORIGEN = process.env.ALBUMES_ORIGEN
  || (fs.existsSync('.albumes-origen') ? fs.readFileSync('.albumes-origen', 'utf8').trim() : '');
if (!ORIGEN) { console.error('Falta la ruta de las fotos: escríbela en .albumes-origen o en ALBUMES_ORIGEN.'); process.exit(1); }
const SALIDA = path.resolve('public/albumes');
const INDICE = path.resolve('src/data/albumes.json');
const CACHE = path.resolve('.albumes-cache.json');
const FORCE = process.argv.includes('--force');
// Una carpeta con archivos modificados hace menos de esto se considera "copiándose" y se deja para después
const ESPERA_MS = (Number(process.env.ALBUMES_ESPERA_MIN) || 10) * 60 * 1000;

// Prefijo de la carpeta de categoría → categoría en la web (solo estas se publican)
const CATEGORIAS = [
  { prefijo: '0', cat: 'XV años' },
  { prefijo: '1', cat: 'Bautizos' },
  { prefijo: '2', cat: 'Bodas' },
  { prefijo: '3', cat: 'Familiares' },
];

// Títulos exactos (con acentos) para carpetas cuyo nombre no basta. carpeta del evento → datos
const NOMBRES = {
  '6X4 ABRIL MATE': { slug: 'xv-abril', titulo: 'XV Abril' },
  '6X4 RENATA MATE': { slug: 'xv-renata', titulo: 'XV Renata' },
  '6X4 YOALI': { slug: 'xv-yoali', titulo: 'XV Yoali' },
  '6x4 MICHELLE': { slug: 'xv-michelle', titulo: 'XV Michelle' },
  'DANNA EDITADAS': { slug: 'xv-danna', titulo: 'XV Danna' },
  'OSIRIS7X5 MATE ARENA': { slug: 'xv-osiris', titulo: 'XV Osiris' },
  '6X4 BAUTIZO KARLA Y MANY': { slug: 'bautizo-karla-y-many', titulo: 'Bautizo de Karla y Many' },
  'BAUTIZO ING ARTUR': { slug: 'bautizo-artur', titulo: 'Bautizo de Artur' },
  'BAUTIZO JULIETA': { slug: 'bautizo-julieta', titulo: 'Bautizo de Julieta' },
  'COMUNION SEBASTIAN': { slug: 'comunion-sebastian', titulo: 'Primera comunión de Sebastián' },
  '6X4 BODA DAVID': { slug: 'boda-david', titulo: 'Boda de David' },
  '6X4 CARLOS Y KAT MATE': { slug: 'boda-carlos-y-kat', titulo: 'Boda de Carlos y Kat' },
  'CINDY 5X 7 MATEE': { slug: 'boda-cindy', titulo: 'Boda de Cindy' },
  'ERIKA 4X7 MATE-20261112T203355Z-1-001': { slug: 'boda-erika', titulo: 'Boda de Erika' },
  'ISIS UNION DE ALMAS': { slug: 'boda-isis', titulo: 'Boda de Isis' },
  'LILIANA & KEVIN': { slug: 'boda-liliana-y-kevin', titulo: 'Boda de Liliana y Kevin' },
  'FAMILIA JENIFFER': { slug: 'familia-jeniffer', titulo: 'Familia Jeniffer' },
  'IMPRESION JESUS': { slug: 'familia-jesus', titulo: 'Sesión Jesús' },
};

/* ---------- Título y slug a partir del nombre de la carpeta ---------- */
const MINUSCULAS = new Set(['y', 'e', 'de', 'del', 'la', 'las', 'los', 'el']);
const capitalizar = (t) =>
  t.toLowerCase().split(/\s+/).filter(Boolean)
    .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
const limpiar = (nombre) =>
  nombre
    .replace(/-\d{8}T\d{6}Z.*$/i, '') // sufijo de descarga de Google Drive
    .replace(/\b\d+\s*x\s*\d+\b/gi, ' ') // medidas de impresión: 6X4, 5X 7…
    .replace(/\b(mate+|arena|brillante|editadas?|impresion(es)?|fotos?|final(es)?|web)\b/gi, ' ')
    .replace(/&/g, ' y ')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function tituloAuto(nombre, cat) {
  let n = limpiar(nombre);
  const quitar = (re) => { const m = n.match(re); if (m) n = n.slice(m[0].length).trim(); return !!m; };
  if (cat === 'XV años') { quitar(/^(xv|quince)( años| anos)?\b/i); return `XV ${capitalizar(n)}`; }
  if (cat === 'Bodas') { quitar(/^boda( de)?\b/i); return `Boda de ${capitalizar(n)}`; }
  if (cat === 'Bautizos') {
    if (quitar(/^(primera )?comunion( de)?\b/i)) return `Primera comunión de ${capitalizar(n)}`;
    quitar(/^bautizo( de)?\b/i);
    return `Bautizo de ${capitalizar(n)}`;
  }
  if (quitar(/^familia\b/i)) return `Familia ${capitalizar(n)}`;
  quitar(/^sesion\b/i);
  return `Sesión ${capitalizar(n)}`;
}
const slugify = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- Utilidades ---------- */
const esImagen = (f) => /\.(jpe?g|png|tiff?|webp)$/i.test(f);
const listar = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listar(path.join(d, e.name)) : esImagen(e.name) ? [path.join(d, e.name)] : [],
  );
const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
const pad = (n) => String(n).padStart(3, '0');

sharp.cache(false);
sharp.concurrency(1);

async function convertir(src, destBase) {
  const base = sharp(src, { limitInputPixels: false, failOn: 'none' }).rotate();
  const g = await base.clone().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 }).toFile(destBase + '.webp');
  await base.clone().resize(640, 640, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 72, effort: 4 }).toFile(destBase + '-sm.webp');
  const { dominant } = await sharp(destBase + '-sm.webp').stats();
  return { w: g.width, h: g.height, c: hex(dominant) };
}

async function pool(tareas, n) {
  const res = new Array(tareas.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < tareas.length) { const k = i++; res[k] = await tareas[k](); }
  }));
  return res;
}

/* ---------- Descubrir álbumes ---------- */
const anterior = fs.existsSync(INDICE) ? JSON.parse(fs.readFileSync(INDICE, 'utf8')) : [];
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const ahora = Date.now();

const carpetasCat = fs.readdirSync(ORIGEN, { withFileTypes: true }).filter((e) => e.isDirectory());
const descubiertos = [];
for (const { prefijo, cat } of CATEGORIAS) {
  const cc = carpetasCat.find((e) => e.name.trim().startsWith(prefijo + ' '));
  if (!cc) continue;
  const eventos = fs.readdirSync(path.join(ORIGEN, cc.name), { withFileTypes: true }).filter((e) => e.isDirectory());
  for (const ev of eventos) {
    const dir = path.join(ORIGEN, cc.name, ev.name);
    const archivos = listar(dir).sort((x, y) => x.localeCompare(y, 'es', { numeric: true }));
    if (!archivos.length) continue;
    const stats = archivos.map((f) => fs.statSync(f));
    // Al copiar en Windows el archivo conserva su fecha de modificación; la de creación es la de la copia
    const masReciente = Math.max(...stats.map((s) => Math.max(s.mtimeMs, s.birthtimeMs)));
    const fijo = NOMBRES[ev.name];
    const titulo = fijo?.titulo ?? tituloAuto(ev.name, cat);
    descubiertos.push({
      carpeta: ev.name, dir, cat, titulo, fijo: !!fijo,
      slug: fijo?.slug ?? slugify(titulo),
      archivos, stats,
      copiando: ahora - masReciente < ESPERA_MS,
      creado: fs.statSync(dir).birthtimeMs,
    });
  }
}

// Orden: dentro de cada categoría, los eventos nuevos primero (más reciente arriba), luego el orden que ya tenía
const ordenPrevio = new Map(anterior.map((a, i) => [a.slug, i]));
const ordenCat = new Map(CATEGORIAS.map((c, i) => [c.cat, i]));
descubiertos.sort((a, b) => {
  if (a.cat !== b.cat) return ordenCat.get(a.cat) - ordenCat.get(b.cat);
  const pa = ordenPrevio.has(a.slug), pb = ordenPrevio.has(b.slug);
  if (pa !== pb) return pa ? 1 : -1;
  if (!pa) return b.creado - a.creado;
  return ordenPrevio.get(a.slug) - ordenPrevio.get(b.slug);
});
// Slugs únicos
const usados = new Set();
for (const a of descubiertos) {
  let s = a.slug, k = 2;
  while (usados.has(s)) s = `${a.slug}-${k++}`;
  a.slug = s; usados.add(s);
}

/* ---------- Procesar ---------- */
const indice = [];
const workers = Math.max(2, Math.min(6, os.cpus().length - 2));
const t0 = Date.now();
let convertidas = 0, quitadas = 0;

for (const a of descubiertos) {
  const previa = anterior.find((x) => x.slug === a.slug);
  if (a.copiando) {
    // Se está copiando: si ya estaba publicado se deja igual; si es nuevo se espera a la siguiente revisión
    if (previa) indice.push(previa);
    console.log(`… ${a.titulo}: se está copiando, se revisa después`);
    continue;
  }
  const destDir = path.join(SALIDA, a.slug);
  fs.mkdirSync(destDir, { recursive: true });

  // Mapa archivo original → número de foto. Si no hay caché pero ya había fotos, se reconstruye
  // con el orden alfabético (así se generaron la primera vez).
  let mapa = cache[a.slug]?.fotos;
  if (!mapa) {
    mapa = {};
    if (previa) a.archivos.forEach((f, k) => {
      if (fs.existsSync(path.join(destDir, pad(k + 1) + '.webp'))) {
        const p = previa.fotos.find((x) => x.n === k + 1);
        if (p) mapa[path.relative(a.dir, f)] = { n: k + 1, t: a.stats[k].mtimeMs, s: a.stats[k].size, w: p.w, h: p.h, c: p.c };
      }
    });
  }
  let siguiente = Math.max(0, ...Object.values(mapa).map((m) => m.n)) + 1;
  const nuevoMapa = {};

  const tareas = a.archivos.map((f, k) => async () => {
    const rel = path.relative(a.dir, f);
    const st = a.stats[k];
    const m = mapa[rel];
    const destBase = (n) => path.join(destDir, pad(n));
    if (m && !FORCE && m.t === st.mtimeMs && m.s === st.size && fs.existsSync(destBase(m.n) + '-sm.webp')) {
      nuevoMapa[rel] = m;
      return { n: m.n, w: m.w, h: m.h, c: m.c };
    }
    const n = m?.n ?? siguiente++;
    try {
      const r = await convertir(f, destBase(n));
      convertidas++;
      nuevoMapa[rel] = { n, t: st.mtimeMs, s: st.size, ...r };
      return { n, ...r };
    } catch (e) {
      console.error(`  ✗ ${f}: ${e.message}`);
      return null;
    }
  });
  const fotos = (await pool(tareas, workers)).filter(Boolean);

  // Borrar las fotos cuyo original ya no existe
  const vigentes = new Set(fotos.map((f) => pad(f.n)));
  for (const file of fs.readdirSync(destDir)) {
    const id = file.replace(/(-sm)?\.webp$/, '');
    if (!vigentes.has(id)) { fs.rmSync(path.join(destDir, file)); if (!file.includes('-sm')) quitadas++; }
  }
  if (!fotos.length) continue;

  cache[a.slug] = { carpeta: a.carpeta, fotos: nuevoMapa };
  // Portada: la que ya estaba elegida (si sigue existiendo), o la primera vertical después del primer 15 %
  const portada = fotos.some((f) => f.n === previa?.portada)
    ? previa.portada
    : (fotos.slice(Math.floor(fotos.length * 0.15)).find((f) => f.h > f.w) ?? fotos[0]).n;
  indice.push({ slug: a.slug, titulo: a.titulo, cat: a.cat, portada, fotos });
  console.log(`${previa ? '✓' : '＋ NUEVO'} ${a.titulo}: ${fotos.length} fotos`);
}

// Quitar de la web los álbumes cuya carpeta ya no existe
const vivos = new Set(indice.map((a) => a.slug));
for (const a of anterior) {
  if (!vivos.has(a.slug)) {
    fs.rmSync(path.join(SALIDA, a.slug), { recursive: true, force: true });
    delete cache[a.slug];
    console.log(`－ ${a.titulo}: la carpeta ya no existe, se quita de la web`);
  }
}

fs.writeFileSync(INDICE, JSON.stringify(indice));
fs.writeFileSync(CACHE, JSON.stringify(cache));
console.log(`Listo: ${indice.reduce((n, a) => n + a.fotos.length, 0)} fotos en ${indice.length} álbumes. ` +
  `${convertidas} convertidas, ${quitadas} quitadas, ${Math.round((Date.now() - t0) / 1000)} s`);
