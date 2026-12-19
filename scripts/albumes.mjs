// Genera los álbumes de la web a partir de las carpetas de fotos editadas.
// Uso:  node scripts/albumes.mjs            (procesa solo lo que falta)
//       node scripts/albumes.mjs --force    (vuelve a procesar todo)
//
// Salida:
//   public/albumes/<slug>/<nnn>.webp      foto grande (1800 px lado largo)
//   public/albumes/<slug>/<nnn>-sm.webp   miniatura (640 px)
//   src/data/albumes.json                 índice con medidas y color de cada foto
//
// Para agregar un evento: añade una línea a ALBUMES con su carpeta y vuelve a correr el script.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

const ORIGEN = 'F:/IMPRESIONES 6X4';
const SALIDA = path.resolve('public/albumes');
const INDICE = path.resolve('src/data/albumes.json');
const FORCE = process.argv.includes('--force');

// carpeta (relativa a ORIGEN) → datos públicos del álbum
const ALBUMES = [
  { dir: '0 - XV AÑOS/6X4 ABRIL MATE', slug: 'xv-abril', titulo: 'XV Abril', cat: 'XV años' },
  { dir: '0 - XV AÑOS/6X4 RENATA MATE', slug: 'xv-renata', titulo: 'XV Renata', cat: 'XV años' },
  { dir: '0 - XV AÑOS/6X4 YOALI', slug: 'xv-yoali', titulo: 'XV Yoali', cat: 'XV años' },
  { dir: '0 - XV AÑOS/6x4 MICHELLE', slug: 'xv-michelle', titulo: 'XV Michelle', cat: 'XV años' },
  { dir: '0 - XV AÑOS/DANNA EDITADAS', slug: 'xv-danna', titulo: 'XV Danna', cat: 'XV años' },
  { dir: '0 - XV AÑOS/OSIRIS7X5 MATE ARENA', slug: 'xv-osiris', titulo: 'XV Osiris', cat: 'XV años' },
  { dir: '1 - BAUTIZOS/6X4 BAUTIZO KARLA Y MANY', slug: 'bautizo-karla-y-many', titulo: 'Bautizo de Karla y Many', cat: 'Bautizos' },
  { dir: '1 - BAUTIZOS/BAUTIZO ING ARTUR', slug: 'bautizo-artur', titulo: 'Bautizo de Artur', cat: 'Bautizos' },
  { dir: '1 - BAUTIZOS/BAUTIZO JULIETA', slug: 'bautizo-julieta', titulo: 'Bautizo de Julieta', cat: 'Bautizos' },
  { dir: '1 - BAUTIZOS/COMUNION SEBASTIAN', slug: 'comunion-sebastian', titulo: 'Primera comunión de Sebastián', cat: 'Bautizos' },
  { dir: '2 - BODAS/6X4 BODA DAVID', slug: 'boda-david', titulo: 'Boda de David', cat: 'Bodas' },
  { dir: '2 - BODAS/6X4 CARLOS Y KAT MATE', slug: 'boda-carlos-y-kat', titulo: 'Boda de Carlos y Kat', cat: 'Bodas' },
  { dir: '2 - BODAS/CINDY 5X 7 MATEE', slug: 'boda-cindy', titulo: 'Boda de Cindy', cat: 'Bodas' },
  { dir: '2 - BODAS/ERIKA 4X7 MATE-20261112T203355Z-1-001', slug: 'boda-erika', titulo: 'Boda de Erika', cat: 'Bodas' },
  { dir: '2 - BODAS/ISIS UNION DE ALMAS', slug: 'boda-isis', titulo: 'Boda de Isis', cat: 'Bodas' },
  { dir: '2 - BODAS/LILIANA & KEVIN', slug: 'boda-liliana-y-kevin', titulo: 'Boda de Liliana y Kevin', cat: 'Bodas' },
  { dir: '3 - FAMILIARES/FAMILIA JENIFFER', slug: 'familia-jeniffer', titulo: 'Familia Jeniffer', cat: 'Familiares' },
  { dir: '3 - FAMILIARES/IMPRESION JESUS', slug: 'familia-jesus', titulo: 'Sesión Jesús', cat: 'Familiares' },
];

const esImagen = (f) => /\.(jpe?g|png|tiff?)$/i.test(f);
const listar = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listar(path.join(d, e.name)) : esImagen(e.name) ? [path.join(d, e.name)] : [],
  );
const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

sharp.cache(false);
sharp.concurrency(1);

async function procesar(src, destBase) {
  const grande = destBase + '.webp';
  const chica = destBase + '-sm.webp';
  if (!FORCE && fs.existsSync(grande) && fs.existsSync(chica)) {
    const g = await sharp(grande).metadata();
    const { dominant } = await sharp(chica).stats();
    return { w: g.width, h: g.height, c: hex(dominant) };
  }
  const base = sharp(src, { limitInputPixels: false, failOn: 'none' }).rotate();
  const g = await base.clone().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 }).toFile(grande);
  await base.clone().resize(640, 640, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 72, effort: 4 }).toFile(chica);
  const { dominant } = await sharp(chica).stats();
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

const anterior = fs.existsSync(INDICE) ? JSON.parse(fs.readFileSync(INDICE, 'utf8')) : [];
const indice = [];
const workers = Math.max(2, Math.min(6, os.cpus().length - 2));
const t0 = Date.now();
let hechas = 0;
const total = ALBUMES.reduce((n, a) => n + listar(path.join(ORIGEN, a.dir)).length, 0);

for (const a of ALBUMES) {
  const archivos = listar(path.join(ORIGEN, a.dir)).sort((x, y) => x.localeCompare(y, 'es', { numeric: true }));
  const dir = path.join(SALIDA, a.slug);
  fs.mkdirSync(dir, { recursive: true });
  const fotos = await pool(archivos.map((src, k) => async () => {
    try {
      const r = await procesar(src, path.join(dir, String(k + 1).padStart(3, '0')));
      return r;
    } catch (e) {
      console.error(`  ✗ ${src}: ${e.message}`);
      return null;
    } finally {
      hechas++;
      if (hechas % 25 === 0) console.log(`  ${hechas}/${total} fotos · ${Math.round((Date.now() - t0) / 1000)} s`);
    }
  }), workers);

  const lista = fotos.map((f, k) => f && { n: k + 1, ...f }).filter(Boolean);
  const previa = anterior.find((x) => x.slug === a.slug);
  // Portada: la que ya estaba elegida, o la primera foto vertical después del primer 15 %
  const portada = previa?.portada ?? (lista.slice(Math.floor(lista.length * 0.15)).find((f) => f.h > f.w) ?? lista[0]).n;
  indice.push({ slug: a.slug, titulo: a.titulo, cat: a.cat, portada, fotos: lista });
  console.log(`✓ ${a.titulo}: ${lista.length} fotos`);
}

fs.writeFileSync(INDICE, JSON.stringify(indice));
console.log(`Listo: ${indice.reduce((n, a) => n + a.fotos.length, 0)} fotos en ${indice.length} álbumes · ${Math.round((Date.now() - t0) / 1000)} s`);
