// Datos editables del sitio. Fuente: Fases 1, 3 y 5 del rebranding AU Studio 2026.

export const contacto = {
  // WhatsApp principal con lada de país (52 + 10 dígitos), solo dígitos.
  whatsapp: '523321580746',
  whatsappVisible: '33 2158 0746',
  // Teléfono secundario
  telefono: '523327963109',
  telefonoVisible: '33 2796 3109',
  correo: 'austudio.contacto@gmail.com',
  instagram: 'https://www.instagram.com/austudio_gdl',
  instagramVisible: '@austudio_gdl',
  tiktok: 'https://www.tiktok.com/@studio6898',
  tiktokVisible: '@studio6898',
  facebook: 'https://www.facebook.com/share/1CnkNUULTu/',
  facebookVisible: 'AU Studio',
  ciudad: 'Zapopan, Jalisco',
  domicilio: 'Av. Jesús 1235, Col. Residencial Santa Margarita, C.P. 45138, Zapopan, Jalisco, México',
};

// Redes sociales, en el orden en que se muestran
export const redes = [
  { id: 'instagram', nombre: 'Instagram', url: contacto.instagram, visible: contacto.instagramVisible },
  { id: 'tiktok', nombre: 'TikTok', url: contacto.tiktok, visible: contacto.tiktokVisible },
  { id: 'facebook', nombre: 'Facebook', url: contacto.facebook, visible: contacto.facebookVisible },
] as const;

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
// Incluido en todos los paquetes de eventos
export const incluidoSiempre = [
  { icono: 'fotografo', texto: 'Fotógrafo' },
  { icono: 'videografo', texto: 'Videógrafo' },
  { icono: 'dron', texto: 'Dron' },
  { icono: 'caballete', texto: 'Caballete' },
  { icono: 'sesion', texto: 'Sesión previa' },
  { icono: 'entrega', texto: 'Entrega digital en 10 días hábiles' },
] as const;
export const entregaDias = 10;

export const coberturas = [
  {
    nombre: 'Esencial',
    precio: 9200,
    resumen: 'Cobertura práctica y elegante para eventos sociales.',
    claves: [
      { icono: 'horas', texto: '4 horas de cobertura' },
      { icono: 'fotos', texto: '40 fotos editadas' },
      { icono: 'video', texto: 'Video highlight' },
      { icono: 'reel', texto: '1 reel vertical' },
    ],
    items: ['4 horas de cobertura', '1 fotógrafo', '1 videógrafo', '40 fotos editadas digitales', 'Video highlight', '1 reel vertical', 'Dron', 'Caballete', 'Sesión previa', 'Entrega digital'],
  },
  {
    nombre: 'Intermedio',
    precio: 14200,
    resumen: 'Cobertura equilibrada y completa para eventos importantes.',
    claves: [
      { icono: 'horas', texto: '7 horas de cobertura' },
      { icono: 'fotos', texto: '80 fotos editadas' },
      { icono: 'impresas', texto: '80 fotos impresas 7x5' },
      { icono: 'video', texto: 'Video highlight de 3 a 5 min' },
      { icono: 'reel', texto: '1 reel vertical' },
    ],
    items: ['7 horas de cobertura', '1 fotógrafo', '1 videógrafo', '80 fotos editadas digitales', '80 impresas 7x5', 'Video highlight 3–5 min', '1 reel vertical', 'Dron', 'Caballete', 'Sesión previa', 'Entrega digital'],
  },
  {
    nombre: 'Premium',
    precio: 20200,
    resumen: 'La cobertura más completa para conservar cada momento.',
    claves: [
      { icono: 'horas', texto: '10 horas de cobertura' },
      { icono: 'fotos', texto: '120 fotos editadas' },
      { icono: 'impresas', texto: '120 fotos impresas 7x5' },
      { icono: 'video', texto: 'Video highlight de 4 a 6 min' },
      { icono: 'reel', texto: '2 reels verticales' },
    ],
    items: ['10 horas de cobertura', '1 fotógrafo', '1 videógrafo', '120 fotos editadas digitales', '120 impresas 7x5', 'Video highlight 4–6 min', '2 reels verticales', 'Dron', 'Caballete', 'Sesión previa', 'Entrega digital'],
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

// Preguntas frecuentes (FAQ base oficial, Fase 4 y 5 del Documento Maestro)
export const faq = [
  { q: '¿En cuánto tiempo entregan las fotos y el video?', a: 'Entregamos tu material en 10 días hábiles después del evento: fotos editadas, video highlight y reels, listos para compartir.' },
  { q: '¿Cómo se paga?', a: 'En tres partes: 40% de anticipo para apartar la fecha, 40% el día del evento y 20% a la entrega final.' },
  { q: '¿Cubren eventos fuera de Guadalajara?', a: 'Sí. Dentro de la Zona Metropolitana de Guadalajara no hay costo extra; fuera de ella, los viáticos se cotizan aparte según el lugar.' },
  { q: '¿Qué incluyen todos los paquetes?', a: 'Todos los paquetes de fotografía y video incluyen dron, caballete y sesión previa, además de fotógrafo y videógrafo durante la cobertura.' },
  { q: '¿Los paquetes tienen precios fijos?', a: 'No necesariamente. Cada paquete funciona como ruta base; la inversión depende del alcance, la complejidad, los tiempos y los entregables. Los paquetes de fotografía y video para eventos sí tienen precio publicado.' },
  { q: '¿Puedo contratar solo una parte?', a: 'Sí. Los paquetes orientan, no limitan. Si tu necesidad es puntual, estructuramos una propuesta específica.' },
  { q: '¿Puedo combinar paquetes?', a: 'Sí. Muchas soluciones funcionan mejor integrando más de una ruta, cuando el proyecto lo requiere.' },
  { q: '¿Cómo sé qué paquete me conviene?', a: 'Usa el cotizador: cuéntanos el tipo de evento, la fecha y lo que imaginas, y te recomendamos el paquete que mejor se ajusta. Si no estás seguro, elige “Ayúdenme a elegir”.' },
  { q: '¿Se pueden desarrollar por etapas?', a: 'Sí. Podemos priorizar una fase inicial y preparar la evolución posterior de tu marca o proyecto.' },
  { q: '¿Qué pasa si no encuentro exactamente lo que necesito?', a: 'Escríbenos por WhatsApp con los detalles de tu evento y armamos una propuesta a tu medida.' },
];

// Complementos para eventos: cada uno tiene su página en /<slug>/ y se puede sumar en el cotizador
export const complementos = [
  {
    slug: 'invitacion-digital',
    icono: 'invitacion',
    nombre: 'Invitación digital',
    resumen: 'Invitación personalizada para cada invitado, con confirmación en un clic, pase con QR y un panel para controlar asistencia, mensajes y mesas.',
  },
  {
    slug: 'fotos-de-invitados',
    icono: 'qr',
    nombre: 'QR de fotos para mesas',
    resumen: 'Códigos QR impresos para cada mesa: tus invitados suben las fotos que toman durante el evento y tú las recibes todas en un solo lugar.',
  },
] as const;

// Eventos sociales: tipos para el cotizador y proceso de trabajo
export const tiposEvento = ['Boda', 'XV años', 'Bautizo', 'Primera comunión', 'Otro evento'];

export const procesoEventos = [
  { paso: 'Nos cuentas tu evento', icono: 'conversacion', texto: 'Tipo de evento, fecha, lugar y lo que imaginas.' },
  { paso: 'Te enviamos la propuesta', icono: 'propuesta', texto: 'Paquete recomendado, alcance y detalles por WhatsApp.' },
  { paso: 'Confirmamos fecha', icono: 'fecha', texto: 'Revisamos horarios, momentos clave y locaciones.' },
  { paso: 'Cubrimos tu evento', icono: 'fotografo', texto: 'Fotógrafo y videógrafo presentes en cada momento importante.' },
  { paso: 'Entregamos', icono: 'entrega', texto: 'En 10 días hábiles: fotos editadas, video highlight y reels listos para compartir.' },
];
