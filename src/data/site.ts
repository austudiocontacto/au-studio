// Datos editables del sitio. Fuente: Fases 1, 3 y 5 del rebranding AU Studio 2026.

export const contacto = {
  // WhatsApp principal con lada de país (52 + 10 dígitos), solo dígitos.
  whatsapp: '523321580746',
  whatsappVisible: '33 2158 0746',
  // Teléfono secundario
  telefono: '523327963109',
  telefonoVisible: '33 2796 3109',
  correo: '',
  instagram: '',
  ciudad: '',
};

export type Ruta = {
  id: string;
  necesidad: string;
  solucion: string;
  descripcion: string;
  incluye: string[];
  paquete: string;
  cta: string;
};

// Selector "¿Qué quieres lograr?" (Fase 3, 3.3 y Fase 5, Home)
export const rutas: Ruta[] = [
  {
    id: 'redes',
    necesidad: 'Mejorar mi presencia en redes',
    solucion: 'Presencia de Contenido',
    descripcion:
      'Contenido, reels, diseño y planeación para comunicar con mayor constancia y nivel visual.',
    incluye: ['Parrilla y guiones', 'Fotografía', 'Reels y videos cortos', 'Posts, stories y portadas'],
    paquete: 'Contenido Activo',
    cta: 'Quiero mejorar mis redes',
  },
  {
    id: 'foto-video',
    necesidad: 'Producir foto y video profesional',
    solucion: 'Producción Visual Profesional',
    descripcion:
      'Material visual pensado para presentar mejor tu negocio, producto, espacio o proyecto.',
    incluye: ['Banco de fotos', 'Video principal', 'Reels derivados', 'Dron cuando aplique'],
    paquete: 'Producción Visual Profesional',
    cta: 'Quiero producir foto y video',
  },
  {
    id: 'marca',
    necesidad: 'Crear o renovar mi marca',
    solucion: 'Marca con Dirección',
    descripcion:
      'Branding o rebranding para construir una identidad más clara, coherente y profesional.',
    incluye: ['Diagnóstico y ADN de marca', 'Logotipo e isotipo', 'Paleta y tipografía', 'Manual y aplicaciones'],
    paquete: 'Marca con Dirección',
    cta: 'Quiero construir mi marca',
  },
  {
    id: 'web',
    necesidad: 'Tener una página web o landing',
    solucion: 'Presencia Digital Profesional',
    descripcion:
      'Sitios y páginas que ayudan a explicar mejor tu oferta, generar confianza y facilitar el contacto.',
    incluye: ['Arquitectura del sitio', 'Diseño UI', 'Desarrollo responsive', 'WhatsApp y formulario'],
    paquete: 'Presencia Digital Profesional',
    cta: 'Quiero mi sitio web',
  },
  {
    id: 'inmobiliario',
    necesidad: 'Vender mejor un proyecto inmobiliario',
    solucion: 'Impulso Inmobiliario',
    descripcion:
      'Contenido, materiales y presencia digital para desarrollos, propiedades y proyectos arquitectónicos.',
    incluye: ['Video hero y reels', 'Fotos aéreas y terrestres', 'Brochure y presentación', 'Landing para asesores'],
    paquete: 'Impulso Inmobiliario',
    cta: 'Quiero impulsar mi proyecto inmobiliario',
  },
  {
    id: 'plataforma',
    necesidad: 'Crear una plataforma o herramienta digital',
    solucion: 'Solución Digital a la Medida',
    descripcion:
      'Soluciones interactivas para orientar clientes, capturar información y fortalecer procesos comerciales.',
    incluye: ['Mapa de experiencia', 'Diagnóstico o cotizador', 'Registro de prospectos', 'Integraciones básicas'],
    paquete: 'Sistema Comercial Interactivo',
    cta: 'Quiero una solución digital personalizada',
  },
  {
    id: 'presentar',
    necesidad: 'Presentar mejor mi negocio o servicios',
    solucion: 'Kit Comercial de Presentación',
    descripcion:
      'Brochures, dossiers, decks y materiales comerciales para explicar con mayor claridad.',
    incluye: ['PDF corporativo', 'Presentación editable', 'Fichas comerciales', 'Versión interactiva opcional'],
    paquete: 'Kit Comercial de Presentación',
    cta: 'Quiero presentar mejor mi negocio',
  },
  {
    id: 'evento',
    necesidad: 'Cubrir un evento',
    solucion: 'Cobertura con Presencia',
    descripcion: 'Fotografía, video y piezas útiles para documentar y difundir momentos clave.',
    incluye: ['Galería editada', 'Video highlight', 'Reels verticales', 'Dron si aplica'],
    paquete: 'Paquetes de cobertura',
    cta: 'Quiero cotizar cobertura de evento',
  },
  {
    id: 'no-se',
    necesidad: 'No sé exactamente qué necesito',
    solucion: 'Diagnóstico Creativo Inicial',
    descripcion:
      'Te ayudamos a ordenar el punto de partida y detectar la solución más adecuada.',
    incluye: ['Lectura de tu situación', 'Ruta sugerida', 'Brief inicial', 'Seguimiento'],
    paquete: 'Ruta por determinar',
    cta: 'Ayúdenme a definirlo',
  },
];

// Tres pilares, ligados al tagline (Fase 3, 3.1)
export const pilares = [
  {
    verbo: 'Se ven',
    pilar: 'Contenido',
    frase: 'Para mostrar con calidad y comunicar con intención.',
    servicios: ['Producción audiovisual', 'Fotografía profesional', 'Dron y contenido aéreo', 'Edición y postproducción', 'Contenido para redes', 'Cobertura de eventos'],
  },
  {
    verbo: 'Se sienten',
    pilar: 'Identidad',
    frase: 'Para distinguirte, ordenar tu comunicación y elevar tu valor percibido.',
    servicios: ['Branding', 'Rebranding', 'Diseño gráfico aplicado', 'Presentaciones y material comercial', 'Campañas visuales'],
  },
  {
    verbo: 'Funcionan',
    pilar: 'Experiencia Digital',
    frase: 'Para presentar, orientar, captar y hacer más funcional tu presencia.',
    servicios: ['Diseño y desarrollo web', 'Landing pages', 'Catálogos y portafolios interactivos', 'Plataformas comerciales', 'Sistemas y automatización'],
  },
];

// Paquetes de cobertura Fotografía + Video (precios MXN, actualizados +$1,400)
export const coberturas = [
  {
    nombre: 'Esencial',
    precio: 9200,
    resumen: 'Cobertura práctica y elegante para eventos sociales.',
    items: ['4 horas de cobertura', '1 fotógrafo', '1 videógrafo', '40 fotos editadas digitales', 'Video highlight', '1 reel vertical', 'Entrega digital'],
  },
  {
    nombre: 'Intermedio',
    precio: 14200,
    resumen: 'Cobertura equilibrada y completa para eventos importantes.',
    items: ['7 horas de cobertura', '1 fotógrafo', '1 videógrafo', '80 fotos editadas digitales', '80 impresas 7x5', 'Video highlight 3–5 min', '1 reel vertical', 'Entrega digital'],
  },
  {
    nombre: 'Premium',
    precio: 20200,
    resumen: 'La cobertura más completa para conservar cada momento.',
    items: ['10 horas de cobertura', '1 fotógrafo', '1 videógrafo', '120 fotos editadas digitales', '120 impresas 7x5', 'Video highlight 4–6 min', '2 reels verticales', 'Entrega digital'],
  },
];

// Proceso de trabajo (Fase 5, Home)
export const proceso = [
  { paso: 'Escuchamos', texto: 'Entendemos tu necesidad, contexto y objetivo.' },
  { paso: 'Diagnosticamos', texto: 'Detectamos qué solución o paquete puede convenirte.' },
  { paso: 'Proponemos', texto: 'Definimos alcance, entregables, enfoque y tiempos.' },
  { paso: 'Creamos', texto: 'Diseñamos, producimos o desarrollamos con intención.' },
  { paso: 'Entregamos', texto: 'Organizamos materiales y entregables listos para usarse.' },
  { paso: 'Evolucionamos', texto: 'Acompañamos continuidad, mejoras o expansión cuando aplica.' },
];
