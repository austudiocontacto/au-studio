// Portafolio de eventos. Fotos en public/portafolio/<src>.webp (grande) y <src>-sm.webp (miniatura).
// Para agregar fotos: exporta la imagen a esa carpeta y añade una línea aquí.
export type Foto = { src: string; cat: 'Bodas' | 'XV años' | 'Bautizos'; w: number; h: number; alt: string };

export const categorias = ['Bodas', 'XV años', 'Bautizos'] as const;

export const fotos: Foto[] = [
  { src: 'xv-01', cat: 'XV años', w: 1200, h: 1800, alt: 'Quinceañera con vestido verde frente a una parroquia' },
  { src: 'bodas-01', cat: 'Bodas', w: 1200, h: 1800, alt: 'Novia con vestido de encaje sentada en un jardín' },
  { src: 'bautizos-01', cat: 'Bautizos', w: 1800, h: 1200, alt: 'Papás con su bebé en el jardín' },
  { src: 'xv-02', cat: 'XV años', w: 1350, h: 1800, alt: 'Quinceañera con vestido verde a caballo' },
  { src: 'bodas-02', cat: 'Bodas', w: 1200, h: 1800, alt: 'Pareja de novios junto a un estanque en el bosque' },
  { src: 'bautizos-02', cat: 'Bautizos', w: 1800, h: 1200, alt: 'Mamá abraza a su bebé con ternura' },
  { src: 'xv-03', cat: 'XV años', w: 1800, h: 1285, alt: 'Quinceañera con vestido rosa en un jardín' },
  { src: 'bodas-03', cat: 'Bodas', w: 1286, h: 1800, alt: 'Novios sonriendo durante la ceremonia, en blanco y negro' },
  { src: 'bautizos-03', cat: 'Bautizos', w: 1013, h: 1800, alt: 'Detalle de la mesa del bautizo con talavera' },
  { src: 'xv-04', cat: 'XV años', w: 1286, h: 1800, alt: 'Retrato emotivo de una quinceañera, en blanco y negro' },
  { src: 'bodas-04', cat: 'Bodas', w: 1200, h: 1800, alt: 'El novio abraza a la novia bajo los árboles' },
  { src: 'bautizos-04', cat: 'Bautizos', w: 1800, h: 1013, alt: 'Una familiar abraza al bebé con su gorrito de bautizo' },
  { src: 'xv-05', cat: 'XV años', w: 1800, h: 1286, alt: 'Quinceañera con vestido rojo sobre un caballo blanco' },
  { src: 'bodas-05', cat: 'Bodas', w: 1286, h: 1800, alt: 'La novia lanza el ramo en la fiesta, en blanco y negro' },
  { src: 'bautizos-05', cat: 'Bautizos', w: 1800, h: 1200, alt: 'Familia con el bebé vestido de bautizo en el jardín' },
  { src: 'xv-06', cat: 'XV años', w: 1200, h: 1800, alt: 'Quinceañera con vestido azul y ramo dentro del templo' },
  { src: 'bodas-06', cat: 'Bodas', w: 1286, h: 1800, alt: 'La novia sonríe desde el auto antes de la ceremonia' },
  { src: 'bautizos-06', cat: 'Bautizos', w: 1800, h: 1200, alt: 'Papás besan a su bebé el día de su bautizo' },
  { src: 'xv-07', cat: 'XV años', w: 1800, h: 1200, alt: 'Quinceañera sobre un muelle de madera en el jardín' },
  { src: 'bodas-07', cat: 'Bodas', w: 1286, h: 1800, alt: 'Perfil de la novia con tocado, en blanco y negro' },
  { src: 'bautizos-07', cat: 'Bautizos', w: 1800, h: 1200, alt: 'Papá sonriente cargando a su bebé' },
  { src: 'xv-08', cat: 'XV años', w: 1200, h: 1800, alt: 'Vestido azul de quinceañera visto desde abajo, entre los árboles' },
  { src: 'bodas-08', cat: 'Bodas', w: 1800, h: 1286, alt: 'Primer baile de los novios bajo una lluvia de confeti' },
  { src: 'bautizos-08', cat: 'Bautizos', w: 1200, h: 1800, alt: 'Familia frente al templo después del bautizo' },
  { src: 'xv-09', cat: 'XV años', w: 1800, h: 1200, alt: 'Baile de la quinceañera en la pista iluminada' },
  { src: 'bodas-09', cat: 'Bodas', w: 1286, h: 1800, alt: 'Ceremonia religiosa frente al altar' },
];
