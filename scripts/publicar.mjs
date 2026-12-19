// Publicación automática del portafolio.
// Revisa las carpetas de fotos; si hay eventos o fotos nuevas (o se borraron), procesa las fotos,
// construye la web, la publica en Cloudflare Pages y guarda el índice en GitHub.
// Si no cambió nada, termina en segundos sin publicar.
//
// Uso:  npm run publicar          (lo corre también la tarea programada de Windows cada hora)
//       npm run publicar -- --siempre   (publica aunque no haya cambios en las fotos)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

process.chdir(path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..'));
const LOG = path.resolve('logs/publicar.log');
const LOCK = path.resolve('.publicar.lock');
const INDICE = path.resolve('src/data/albumes.json');
fs.mkdirSync(path.dirname(LOG), { recursive: true });

const log = (m) => {
  const linea = `[${new Date().toLocaleString('es-MX')}] ${m}`;
  console.log(linea);
  fs.appendFileSync(LOG, linea + '\n');
};
const run = (cmd) => {
  const out = execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
  fs.appendFileSync(LOG, out);
  return out;
};

// Evita dos publicaciones al mismo tiempo (un bloqueo de más de 3 horas se considera abandonado)
if (fs.existsSync(LOCK) && Date.now() - fs.statSync(LOCK).mtimeMs < 3 * 3600 * 1000) {
  log('Otra publicación sigue en curso; se omite esta revisión.');
  process.exit(0);
}
fs.writeFileSync(LOCK, String(process.pid));

try {
  const antes = fs.existsSync(INDICE) ? fs.readFileSync(INDICE, 'utf8') : '';
  const salida = run('node scripts/albumes.mjs');
  const resumen = salida.trim().split('\n').filter((l) => /NUEVO|－|…|✗|Listo/.test(l));
  const despues = fs.readFileSync(INDICE, 'utf8');

  if (antes === despues && !process.argv.includes('--siempre')) {
    log('Sin cambios en las fotos.');
  } else {
    resumen.forEach((l) => log(l.trim()));
    log('Construyendo la web…');
    run('npx astro build');
    log('Publicando en Cloudflare…');
    const dep = run('npx wrangler pages deploy dist --project-name au-studio --branch main --commit-dirty=true');
    log((dep.match(/Uploaded[^\n]*/) || ['Publicado'])[0]);

    // Guarda el índice en GitHub (solo ese archivo; no toca otros cambios que haya en el proyecto)
    try {
      const sinCambios = (() => { try { execSync('git diff --quiet HEAD -- src/data/albumes.json'); return true; } catch { return false; } })();
      if (sinCambios) throw Object.assign(new Error('el índice ya estaba guardado'), { yaGuardado: true });
      run('git add src/data/albumes.json');
      run('git commit -m "Actualizar álbumes del portafolio" -m "Publicación automática desde las carpetas de fotos." -- src/data/albumes.json');
      run('git push -q origin HEAD');
      log('Índice guardado en GitHub.');
    } catch (e) {
      if (e.yaGuardado) log('El índice en GitHub ya estaba al día.');
      else log('Aviso: no se pudo guardar el índice en GitHub (la web sí quedó publicada): ' + (e.stderr || e.message).toString().split('\n')[0]);
    }
    log('Listo: la web ya muestra los cambios en https://au-studio.pages.dev');
  }
} catch (e) {
  log('ERROR: ' + (e.stderr || e.message).toString().slice(0, 2000));
  process.exitCode = 1;
} finally {
  fs.rmSync(LOCK, { force: true });
}
