// Almacén del demo de invitaciones: los invitados se guardan en este navegador (localStorage),
// compartidos entre la invitación y el panel. Así el demo funciona completo sin servidor.
import type { Invitado } from '../data/invitaciones';

const clave = (slug: string) => `aus-invitados-${slug}`;
const DIA = 86_400_000;

// Las semillas traen la fecha de respuesta como "-N" (días antes de hoy): se convierte a fecha real
const hidratar = (lista: Invitado[]): Invitado[] => {
  const hoy = Date.now();
  return lista.map((g, i) => {
    if (!g.fecha?.startsWith('-')) return { ...g };
    const d = new Date(hoy - Number(g.fecha.slice(1)) * DIA - i * 37 * 60_000);
    return { ...g, fecha: d.toISOString() };
  });
};

export function cargar(slug: string, semilla: Invitado[]): Invitado[] {
  try {
    const raw = localStorage.getItem(clave(slug));
    if (raw) return JSON.parse(raw) as Invitado[];
  } catch { /* datos dañados: se vuelve a la semilla */ }
  const nuevos = hidratar(semilla);
  guardar(slug, nuevos);
  return nuevos;
}

export function guardar(slug: string, lista: Invitado[]) {
  try { localStorage.setItem(clave(slug), JSON.stringify(lista)); } catch { /* modo privado sin almacenamiento */ }
}

export function restablecer(slug: string, semilla: Invitado[]): Invitado[] {
  const nuevos = hidratar(semilla);
  guardar(slug, nuevos);
  return nuevos;
}

// Avisa cuando otra pestaña (la invitación o el panel) cambia los datos
export function alCambiar(slug: string, fn: () => void) {
  window.addEventListener('storage', (e) => { if (e.key === clave(slug)) fn(); });
}

export const nuevoId = (lista: Invitado[], pref: string) => {
  let n = lista.length + 1;
  while (lista.some((g) => g.id === `${pref}${String(n).padStart(2, '0')}`)) n++;
  return `${pref}${String(n).padStart(2, '0')}`;
};
