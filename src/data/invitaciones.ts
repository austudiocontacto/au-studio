// Invitaciones digitales de muestra (demos para la venta). Nombres, fechas e invitados son de ejemplo;
// las fotos son del portafolio de AU Studio.

export type EstadoInvitado = 'confirmado' | 'pendiente' | 'no';
export type Invitado = {
  id: string;
  nombre: string;
  pases: number;
  confirmados: number;
  estado: EstadoInvitado;
  mesa: number | null;
  mensaje?: string;
  fecha?: string; // ISO de la respuesta
  llegada?: string; // ISO del registro en la entrada
};
export type Lugar = { titulo: string; hora: string; lugar: string; direccion: string; mapa: string };
export type Invitacion = {
  slug: 'boda' | 'xv' | 'bautizo';
  tipo: string;
  encabezado: string;
  nombres: string;
  monograma: string;
  cita: string; // frase grande entre fotos
  musica: { archivo: string; titulo: string; autor: string };
  saludo: string; // cómo se nombra a quien festeja en los textos ("los novios")
  frase: string;
  familia: { titulo: string; nombres: string[] }[];
  fecha: string; // ISO con zona horaria
  fechaTexto: string;
  album: string;
  portada: number;
  galeria: number[];
  tema: { fondo: string; papel: string; tinta: string; tenue: string; acento: string; linea: string };
  lugares: Lugar[];
  itinerario: { hora: string; texto: string }[];
  vestimenta: { titulo: string; texto: string };
  regalos: { texto: string; opciones: { nombre: string; detalle: string }[] };
  mesas: number;
  cupoMesa: number;
  invitados: Invitado[];
};

const mapa = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// Invitados de ejemplo: [nombre, pases, estado, confirmados, mesa, días antes de hoy que respondió, mensaje]
type Semilla = [string, number, EstadoInvitado, number, number | null, number | null, string?];
const crear = (pref: string, filas: Semilla[]): Invitado[] =>
  filas.map(([nombre, pases, estado, confirmados, mesa, dias, mensaje], i) => ({
    id: `${pref}${String(i + 1).padStart(2, '0')}`,
    nombre, pases, estado, confirmados, mesa,
    ...(mensaje ? { mensaje } : {}),
    ...(dias !== null ? { fecha: `-${dias}` } : {}), // se convierte a fecha real al iniciar el demo
  }));

const invitadosBoda = crear('b', [
  ['Familia Ramírez Ortega', 4, 'confirmado', 4, 1, 12, '¡Qué emoción! Les deseamos lo mejor del mundo. Ahí estaremos para celebrar con ustedes.'],
  ['Familia González', 3, 'confirmado', 3, 1, 11],
  ['Sofía Hernández', 2, 'confirmado', 2, 2, 11, 'No me lo pierdo por nada. ¡Los quiero mucho!'],
  ['Familia Torres Medina', 5, 'confirmado', 4, 2, 10],
  ['Ricardo y Paola', 2, 'confirmado', 2, 3, 9, 'Gracias por invitarnos a un día tan especial.'],
  ['Familia Navarro', 4, 'pendiente', 0, null, null],
  ['Abuelita Carmen', 1, 'confirmado', 1, 1, 8, 'Mis niños, que Dios bendiga su matrimonio.'],
  ['Familia Castillo Ruiz', 4, 'no', 0, null, 8, 'Nos encontraremos fuera del país, pero los acompañamos con el corazón.'],
  ['Daniel Gallegos', 2, 'confirmado', 2, 3, 7],
  ['Familia Morales', 3, 'pendiente', 0, null, null],
  ['Valeria y Jorge', 2, 'confirmado', 2, 4, 6, '¡Lista la pista de baile!'],
  ['Familia Jiménez Luna', 5, 'confirmado', 5, 4, 5],
  ['Lucía Mendoza', 1, 'pendiente', 0, null, null],
  ['Familia Herrera', 4, 'confirmado', 3, null, 4],
  ['Tío Roberto y familia', 4, 'confirmado', 4, null, 3, 'Ahí estaremos puntuales. ¡Felicidades!'],
  ['Andrea Salazar', 2, 'pendiente', 0, null, null],
  ['Familia Vargas', 3, 'no', 0, null, 2],
  ['Compañeros de trabajo', 6, 'pendiente', 0, null, null],
  ['Familia Rojas Peña', 4, 'confirmado', 4, 5, 1],
  ['Mónica y Luis', 2, 'pendiente', 0, null, null],
]);

const invitadosXV = crear('x', [
  ['Familia Méndez', 4, 'confirmado', 4, 1, 10, '¡Valentina, vas a estar hermosa! Te queremos.'],
  ['Madrina Rocío y familia', 3, 'confirmado', 3, 1, 10],
  ['Ximena Robles', 1, 'confirmado', 1, 2, 9, '¡Amiga, ya quiero que sea el día!'],
  ['Familia Aguilar', 4, 'pendiente', 0, null, null],
  ['Camila y Renata', 2, 'confirmado', 2, 2, 8],
  ['Familia Ochoa Silva', 5, 'confirmado', 5, 3, 7, 'Felicidades a nuestra princesa.'],
  ['Padrino Javier', 2, 'confirmado', 2, 1, 7],
  ['Familia Duarte', 3, 'no', 0, null, 6, 'Una disculpa, tenemos un compromiso fuera. ¡Muchas felicidades!'],
  ['Grupo de la escuela', 8, 'pendiente', 0, null, null],
  ['Familia Cervantes', 4, 'confirmado', 4, 3, 5],
  ['Tía Lupita', 2, 'confirmado', 2, null, 4, '¡Que la disfrutes muchísimo, mi niña!'],
  ['Familia Pineda', 4, 'pendiente', 0, null, null],
  ['Emilio Fuentes', 1, 'confirmado', 1, 2, 3],
  ['Familia Ruelas', 3, 'confirmado', 3, null, 2],
  ['Maestra de baile', 1, 'pendiente', 0, null, null],
  ['Familia Bravo', 4, 'confirmado', 3, 4, 1],
]);

const invitadosBautizo = crear('t', [
  ['Padrinos Fernanda y Óscar', 2, 'confirmado', 2, 1, 9, 'Será un honor acompañar a Emiliano en su bautizo.'],
  ['Abuelos Martínez', 2, 'confirmado', 2, 1, 9],
  ['Abuelos López', 2, 'confirmado', 2, 1, 8, 'Nuestro nieto consentido. ¡Ahí estaremos!'],
  ['Familia Martínez Soto', 4, 'confirmado', 4, 2, 7],
  ['Familia Reyes', 3, 'pendiente', 0, null, null],
  ['Tía Claudia y familia', 4, 'confirmado', 3, 2, 6],
  ['Familia Guzmán', 4, 'no', 0, null, 5, 'Les mandamos un abrazo enorme, ese día no podremos acompañarlos.'],
  ['Mariana Cruz', 2, 'confirmado', 2, 3, 4],
  ['Familia Ibarra', 3, 'pendiente', 0, null, null],
  ['Familia Domínguez', 4, 'confirmado', 4, 3, 3, 'Felicidades por este paso tan bonito.'],
  ['Compadres Lalo y Vero', 2, 'pendiente', 0, null, null],
  ['Familia Sandoval', 3, 'confirmado', 3, null, 1],
]);

export const invitaciones: Invitacion[] = [
  {
    slug: 'boda',
    tipo: 'Boda',
    encabezado: 'Nuestra boda',
    nombres: 'Mariana & Andrés',
    monograma: 'M&A',
    cita: 'El amor no se mira, se siente.',
    musica: { archivo: 'boda.mp3', titulo: 'Wedding Piano', autor: 'PaulYudin' },
    saludo: 'los novios',
    frase: 'Hay momentos que se viven una vez y se recuerdan para siempre. Queremos que el nuestro tenga tu sonrisa.',
    familia: [
      { titulo: 'Con la bendición de nuestros padres', nombres: ['Laura Ortiz y Jorge Salas', 'Patricia Ríos y Manuel Prieto'] },
      { titulo: 'Nuestros padrinos', nombres: ['Elena y Rodrigo Cárdenas'] },
    ],
    fecha: '2027-04-24T17:00:00-06:00',
    fechaTexto: 'Sábado 24 de abril de 2027',
    album: 'boda-liliana-y-kevin',
    portada: 73,
    galeria: [76, 70, 25, 79, 85],
    tema: { fondo: '#f2efe9', papel: '#fbfaf7', tinta: '#1f2723', tenue: '#5f6a63', acento: '#6f7f63', linea: 'rgba(31, 39, 35, 0.14)' },
    lugares: [
      { titulo: 'Ceremonia religiosa', hora: '5:00 p.m.', lugar: 'Templo Expiatorio', direccion: 'Calle Manuel López Cotilla 935, Guadalajara', mapa: mapa('Templo Expiatorio Guadalajara') },
      { titulo: 'Recepción', hora: '7:30 p.m.', lugar: 'Jardín de eventos en Zapopan', direccion: 'Zapopan, Jalisco', mapa: mapa('Jardín de eventos Zapopan Jalisco') },
    ],
    itinerario: [
      { hora: '5:00 p.m.', texto: 'Ceremonia religiosa' },
      { hora: '7:30 p.m.', texto: 'Recepción y cóctel' },
      { hora: '8:30 p.m.', texto: 'Entrada de los novios y primer baile' },
      { hora: '9:00 p.m.', texto: 'Cena' },
      { hora: '10:00 p.m.', texto: '¡A la pista!' },
    ],
    vestimenta: { titulo: 'Formal', texto: 'Les pedimos evitar el color blanco, reservado para la novia.' },
    regalos: {
      texto: 'Tu presencia es nuestro mejor regalo. Si deseas tener un detalle con nosotros, aquí tienes algunas opciones.',
      opciones: [
        { nombre: 'Mesa de regalos', detalle: 'Liverpool, evento 51234567' },
        { nombre: 'Lluvia de sobres', detalle: 'Habrá un buzón el día de la boda' },
      ],
    },
    mesas: 8,
    cupoMesa: 10,
    invitados: invitadosBoda,
  },
  {
    slug: 'xv',
    tipo: 'XV años',
    encabezado: 'Mis XV años',
    nombres: 'Valentina',
    monograma: 'V',
    cita: 'Quince años, mil sueños y una noche para recordar.',
    musica: { archivo: 'xv.mp3', titulo: 'Victorian Love Waltz', autor: 'LunarBoomMusic' },
    saludo: 'la quinceañera',
    frase: 'Hoy cierro una etapa llena de sueños y abro otra con ilusión. Me encantaría que estuvieras conmigo en esta noche tan especial.',
    familia: [
      { titulo: 'Mis papás', nombres: ['Gabriela Núñez y Héctor Ramos'] },
      { titulo: 'Mis padrinos', nombres: ['Rocío Ramos y Javier Delgado'] },
    ],
    fecha: '2027-03-13T18:00:00-06:00',
    fechaTexto: 'Sábado 13 de marzo de 2027',
    album: 'xv-danna',
    portada: 25,
    galeria: [5, 29, 57, 49, 121],
    tema: { fondo: '#ecf2f7', papel: '#f8fbfd', tinta: '#1d2a38', tenue: '#5a6b7c', acento: '#5d93bd', linea: 'rgba(29, 42, 56, 0.14)' },
    lugares: [
      { titulo: 'Misa de acción de gracias', hora: '6:00 p.m.', lugar: 'Basílica de Zapopan', direccion: 'Calle Eva Briseño 152, Zapopan', mapa: mapa('Basílica de Zapopan') },
      { titulo: 'Fiesta', hora: '8:30 p.m.', lugar: 'Salón de eventos en Zapopan', direccion: 'Zapopan, Jalisco', mapa: mapa('Salón de eventos Zapopan Jalisco') },
    ],
    itinerario: [
      { hora: '6:00 p.m.', texto: 'Misa de acción de gracias' },
      { hora: '8:30 p.m.', texto: 'Recepción' },
      { hora: '9:15 p.m.', texto: 'Vals y entrada de la quinceañera' },
      { hora: '10:00 p.m.', texto: 'Cena' },
      { hora: '11:00 p.m.', texto: 'Baile sorpresa y fiesta' },
    ],
    vestimenta: { titulo: 'Formal', texto: 'El azul cielo está reservado para la quinceañera.' },
    regalos: {
      texto: 'Lo más importante es que me acompañes. Si quieres tener un detalle conmigo, estas son algunas ideas.',
      opciones: [
        { nombre: 'Lluvia de sobres', detalle: 'Habrá un buzón en la fiesta' },
        { nombre: 'Mesa de regalos', detalle: 'Liverpool, evento 51239876' },
      ],
    },
    mesas: 6,
    cupoMesa: 10,
    invitados: invitadosXV,
  },
  {
    slug: 'bautizo',
    tipo: 'Bautizo',
    encabezado: 'Mi bautizo',
    nombres: 'Emiliano',
    monograma: 'E',
    cita: 'Un pequeño gran milagro que hoy celebramos con fe.',
    musica: { archivo: 'bautizo.mp3', titulo: 'Music Box Sleep Lullaby', autor: 'Tunetank' },
    saludo: 'la familia',
    frase: 'Con mucha alegría queremos compartir contigo el día en que Emiliano recibe el sacramento del bautismo.',
    familia: [
      { titulo: 'Mis papás', nombres: ['Karen López y Miguel Martínez'] },
      { titulo: 'Mis padrinos', nombres: ['Fernanda Soto y Óscar Medina'] },
    ],
    fecha: '2027-02-20T12:00:00-06:00',
    fechaTexto: 'Sábado 20 de febrero de 2027',
    album: 'bautizo-karla-y-many',
    portada: 121,
    galeria: [5, 29, 9, 105, 117],
    tema: { fondo: '#f3f5f6', papel: '#fcfdfd', tinta: '#1f2d3a', tenue: '#5b6976', acento: '#3f6fa3', linea: 'rgba(31, 45, 58, 0.14)' },
    lugares: [
      { titulo: 'Ceremonia', hora: '12:00 p.m.', lugar: 'Parroquia en Zapopan', direccion: 'Zapopan, Jalisco', mapa: mapa('Parroquia Zapopan Jalisco') },
      { titulo: 'Comida', hora: '2:30 p.m.', lugar: 'Jardín familiar', direccion: 'Zapopan, Jalisco', mapa: mapa('Jardín de eventos Zapopan Jalisco') },
    ],
    itinerario: [
      { hora: '12:00 p.m.', texto: 'Ceremonia' },
      { hora: '2:30 p.m.', texto: 'Comida' },
      { hora: '4:00 p.m.', texto: 'Pastel y convivio' },
    ],
    vestimenta: { titulo: 'Casual elegante', texto: 'Ropa cómoda para disfrutar el jardín.' },
    regalos: {
      texto: 'Tu compañía es lo más importante. Si deseas tener un detalle con Emiliano, aquí tienes una opción.',
      opciones: [{ nombre: 'Lluvia de sobres', detalle: 'Habrá un buzón en la comida' }],
    },
    mesas: 5,
    cupoMesa: 8,
    invitados: invitadosBautizo,
  },
];

export const invitacionDe = (slug: string) => invitaciones.find((i) => i.slug === slug)!;
