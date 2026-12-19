// Álbumes completos de eventos. El índice lo genera scripts/albumes.mjs a partir de las carpetas de fotos.
import data from './albumes.json';

export type FotoAlbum = { n: number; w: number; h: number; c: string };
export type Album = { slug: string; titulo: string; cat: string; portada: number; fotos: FotoAlbum[] };

export const albumes = data as Album[];
export const categoriasAlbum = ['Bodas', 'XV años', 'Bautizos', 'Familiares'];

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const pad = (n: number) => String(n).padStart(3, '0');

export const fotoUrl = (slug: string, n: number, size: 'sm' | 'lg' = 'lg') =>
  `${base}/albumes/${slug}/${pad(n)}${size === 'sm' ? '-sm' : ''}.webp`;

export const portadaDe = (a: Album) => a.fotos.find((f) => f.n === a.portada) ?? a.fotos[0];

export const albumUrl = (slug: string) => `${base}/portafolio/${slug}/`;

export const totalFotos = albumes.reduce((n, a) => n + a.fotos.length, 0);
