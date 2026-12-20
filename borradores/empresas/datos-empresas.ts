// Página para marcas y negocios (/empresas/). Paquetes tomados de la Fase 3 del Documento Maestro;
// casos con material real de clientes que autorizaron mostrar su nombre y su trabajo.
import { rutas } from './site';

const m = (archivo: string) => `/empresas/${archivo}`;

// Soluciones para negocios: las rutas del Documento Maestro sin las de eventos sociales
export const soluciones = rutas.filter((r) => !['evento', 'no-se'].includes(r.id));

export type Medio =
  | { tipo: 'foto'; src: string; alt: string; ancho: number; alto: number; forma?: 'vertical' | 'horizontal' | 'cuadrada' }
  | { tipo: 'video'; src: string; poster: string; alt: string; forma: 'vertical' | 'horizontal' };

export type Caso = {
  id: string;
  cliente: string;
  proyecto: string;
  sector: string;
  resumen: string;
  hicimos: string[];
  solucion: string; // id de la ruta relacionada
  medios: Medio[];
};

export const casos: Caso[] = [
  {
    id: 'labna',
    cliente: 'Labná Residencial',
    proyecto: 'Contenido para redes de un desarrollo residencial',
    sector: 'Inmobiliario',
    resumen:
      'Piezas para redes y reels que cuentan el estilo de vida del desarrollo y muestran a los compradores cómo avanza la obra.',
    hicimos: ['Diseño de publicaciones', 'Reels de estilo de vida', 'Reels de avance de obra', 'Copy para redes'],
    solucion: 'inmobiliario',
    medios: [
      { tipo: 'video', src: m('labna-estilo.mp4'), poster: m('labna-estilo-poster.webp'), alt: 'Reel de estilo de vida de Labná Residencial', forma: 'vertical' },
      { tipo: 'foto', src: m('labna-1.webp'), alt: 'Publicación de Labná: espacios amplios para tu estilo de vida', ancho: 1000, alto: 1250 },
      { tipo: 'foto', src: m('labna-3.webp'), alt: 'Publicación de Labná: espacios que conectan vidas', ancho: 1000, alto: 1250 },
      { tipo: 'video', src: m('labna-obra.mp4'), poster: m('labna-obra-poster.webp'), alt: 'Reel de avance de obra de Labná Residencial', forma: 'vertical' },
      { tipo: 'foto', src: m('labna-4.webp'), alt: 'Publicación de Labná: vive en Providencia', ancho: 1000, alto: 1250 },
      { tipo: 'foto', src: m('labna-2.webp'), alt: 'Publicación de Labná con la sala a doble altura', ancho: 1000, alto: 1250 },
    ],
  },
  {
    id: 'arq-carlos',
    cliente: 'Arq. Carlos',
    proyecto: 'Video y dron de la propiedad en Calle Alberta 1438',
    sector: 'Arquitectura',
    resumen:
      'Recorrido en video con tomas aéreas para presentar la propiedad, en versión horizontal para web y vertical para redes.',
    hicimos: ['Grabación de la propiedad', 'Tomas con dron', 'Edición horizontal y vertical'],
    solucion: 'foto-video',
    medios: [
      { tipo: 'video', src: m('carlos-horizontal.mp4'), poster: m('carlos-horizontal-poster.webp'), alt: 'Video horizontal de la propiedad en Calle Alberta 1438', forma: 'horizontal' },
      { tipo: 'video', src: m('carlos-vertical.mp4'), poster: m('carlos-vertical-poster.webp'), alt: 'Video vertical de la propiedad en Calle Alberta 1438', forma: 'vertical' },
    ],
  },
  {
    id: 'casa-paulsen',
    cliente: 'Casa Paulsen',
    proyecto: 'Brochure comercial de un proyecto residencial',
    sector: 'Inmobiliario',
    resumen:
      'Un brochure para asesores y compradores, con plantas ilustradas de cada departamento e imágenes que muestran cómo se vive el proyecto.',
    hicimos: ['Brochure y presentación', 'Plantas isométricas', 'Imágenes de ambientación', 'Dirección visual'],
    solucion: 'presentar',
    medios: [
      { tipo: 'foto', src: m('paulsen-portada.webp'), alt: 'Portada del brochure de Casa Paulsen con la ciudad al atardecer', ancho: 1666, alto: 944, forma: 'horizontal' },
      { tipo: 'foto', src: m('paulsen-planta-1.webp'), alt: 'Planta isométrica de un departamento de Casa Paulsen', ancho: 1200, alto: 670, forma: 'horizontal' },
      { tipo: 'foto', src: m('paulsen-patio.webp'), alt: 'Patio con alberca de Casa Paulsen al atardecer', ancho: 1182, alto: 1331 },
      { tipo: 'foto', src: m('paulsen-vestibulo.webp'), alt: 'Vestíbulo de Casa Paulsen', ancho: 1200, alto: 900 },
      { tipo: 'foto', src: m('paulsen-planta-2.webp'), alt: 'Planta isométrica de otro departamento de Casa Paulsen', ancho: 1200, alto: 670, forma: 'horizontal' },
    ],
  },
  {
    id: 'selarom',
    cliente: 'Selarom',
    proyecto: 'Carteles de paquetes 2027',
    sector: 'Coreografía para XV años',
    resumen:
      'Una línea de carteles para presentar cada paquete con su precio, lo que incluye y la promoción de anticipo, lista para redes y WhatsApp.',
    hicimos: ['Diseño de carteles', 'Jerarquía de precios y beneficios', 'Versiones para redes'],
    solucion: 'redes',
    medios: [
      { tipo: 'foto', src: m('selarom-basico.webp'), alt: 'Cartel del paquete básico de Selarom', ancho: 1000, alto: 1500 },
      { tipo: 'foto', src: m('selarom-premium.webp'), alt: 'Cartel del paquete Premium de Selarom', ancho: 1000, alto: 1500 },
      { tipo: 'foto', src: m('selarom-diamante.webp'), alt: 'Cartel del paquete Diamante de Selarom', ancho: 1000, alto: 1500 },
    ],
  },
];

export const plazos = ['Lo antes posible', 'En un mes', 'En 2 o 3 meses', 'Solo estoy explorando'];

export const preguntasEmpresa = [
  { q: '¿Tienen precios fijos?', a: 'No. Cada paquete es una ruta base y la inversión depende del alcance, los tiempos y los entregables. Te mandamos una propuesta clara antes de empezar.' },
  { q: '¿Puedo contratar solo una parte?', a: 'Sí. Los paquetes orientan, no limitan. Si necesitas algo puntual, como un video o un brochure, armamos una propuesta solo para eso.' },
  { q: '¿Trabajan contenido cada mes?', a: 'Sí. Con Contenido Activo planeamos, producimos y diseñamos tu contenido de forma mensual para que tu marca no improvise.' },
  { q: '¿Se puede hacer por etapas?', a: 'Sí. Podemos empezar por lo más urgente y dejar lista la siguiente fase de tu marca o proyecto.' },
];
