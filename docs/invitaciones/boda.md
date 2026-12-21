# Invitación digital: Boda (demo "Mariana & Andrés")

Invitación de muestra de AU Studio para bodas. Nombres, fechas e invitados son de ejemplo; las fotos son del portafolio de AU Studio (álbum de la boda de Liliana y Kevin).

- Ver: https://au-studio.pages.dev/invitacion-digital/demo/boda/
- Panel: https://au-studio.pages.dev/invitacion-digital/demo/boda/panel/
- `slug`: `boda`

## Estilo
**Editorial y elegante, con flores de línea.** Papel cálido, tinta verde muy oscura y caligrafía fina.

| Uso | Color |
|---|---|
| Fondo | `#f2efe9` |
| Papel (tarjetas) | `#fbfaf7` |
| Tinta (texto) | `#1f2723` |
| Texto secundario | `#5f6a63` |
| Acento (verde salvia) | `#6f7f63` |
| Líneas | `rgba(31, 39, 35, 0.14)` |

- Caligrafía: **Pinyon Script** (nombres, frase del capítulo, "Momentos", monograma).
- Textos: Cormorant Garamond. Botones y formulario: DM Sans.
- Partículas: **pétalos** que caen al abrir.

## Apertura: sobre con sello de lacre
- Fondo de papel con textura. Arriba dice "Para *[nombre del invitado]*".
- Sobre color crema (`#e8e0d2`, `#efe8dc`, `#e6ddcd`) con un **sello de lacre rojo vino** (`#9b3b3b` a `#571a1a`) con el monograma **M&A** en caligrafía color `#f3d9c4`.
- Texto abajo: "Toca el sello para abrir".
- Al tocar: el sello se parte en dos mitades, la solapa gira hacia atrás (rotación 3D), la carta sube con "Nuestra boda / Mariana & Andrés", caen pétalos, la carta crece y se desvanece y aparece la portada.

## Portada
- Foto en **forma de arco** (arriba redondeada) con sombra suave; foto 73 del álbum.
- Dos **ramas de hojas** de línea a los lados que se dibujan solas.
- "NUESTRA BODA" en versalitas espaciadas, los nombres **apilados**: "Mariana", un "&" pequeño y "Andrés", y la fecha en Cormorant.
- En escritorio (900 px o más) va en dos columnas: foto a la izquierda y textos a la derecha.

## Contenido
- **Monograma:** M&A
- **Fecha:** sábado 24 de abril de 2027, 5:00 p.m. (`2027-04-24T17:00:00-06:00`)
- **Frase:** "Hay momentos que se viven una vez y se recuerdan para siempre. Queremos que el nuestro tenga tu sonrisa."
- **Cita del capítulo:** "El amor no se mira, se siente."
- **Ilustración de bienvenida:** ramillete. Íconos de lugares: anillos (ceremonia) y copa (recepción).
- **Familia:**
  - Con la bendición de nuestros padres: Laura Ortiz y Jorge Salas; Patricia Ríos y Manuel Prieto.
  - Nuestros padrinos: Elena y Rodrigo Cárdenas.
- **Lugares:**
  - Ceremonia religiosa, 5:00 p.m., Templo Expiatorio, Calle Manuel López Cotilla 935, Guadalajara.
  - Recepción, 7:30 p.m., Jardín de eventos en Zapopan.
- **Programa:** 5:00 p.m. Ceremonia religiosa; 7:30 p.m. Recepción y cóctel; 8:30 p.m. Entrada de los novios y primer baile; 9:00 p.m. Cena; 10:00 p.m. ¡A la pista!
- **Vestimenta:** Formal. "Les pedimos evitar el color blanco, reservado para la novia."
- **Regalos:** Mesa de regalos (Liverpool, evento 51234567) y lluvia de sobres (buzón el día de la boda).
- **Fotos:** álbum `boda-liliana-y-kevin`, portada 73, galería 76 (capítulo), 70, 25, 79, 85.
- **Música:** "Wedding Piano", de PaulYudin (Pixabay), 2:10, archivo `public/musica/boda.mp3`.
- **Mesas:** 8 mesas de 10 lugares. 20 invitados de ejemplo (ids `b01` a `b20`).

---

## Cómo está construida (común a las tres invitaciones)

### Proyecto
- Sitio Astro (repositorio au-studio), publicado en Cloudflare Pages (proyecto `au-studio`): https://au-studio.pages.dev
- Movimiento: GSAP 3 (ScrollTrigger, SplitText) y Lenis para el scroll suave. Todo respeta `prefers-reduced-motion`; con ese ajuste no hay parallax ni partículas.
- Regla de la casa: toda web lleva parallax con GSAP + ScrollTrigger (`scrub`), animando solo `transform` y `opacity`.
- Tipografías (paquetes @fontsource): Cormorant Garamond 400, 500 y 500 cursiva (textos), Pinyon Script (caligrafía de la boda), Great Vibes (caligrafía de XV y bautizo) y DM Sans (formularios y botones).

### Archivos
| Archivo | Qué hace |
|---|---|
| `src/data/invitaciones.ts` | Todos los datos de las tres invitaciones: nombres, fecha, lugares, programa, colores, música, fotos, mesas e invitados de ejemplo |
| `src/pages/invitacion-digital/demo/[tipo]/index.astro` | Plantilla de la invitación (una sola para los tres tipos; cambia según `slug`) |
| `src/components/invitacion/Apertura.astro` | Pantalla de apertura propia de cada evento |
| `src/components/invitacion/Ornamento.astro` | Ilustraciones de línea en SVG que se dibujan solas (rama, ramillete, separador, estrella, arco, nube, paloma, anillos, copa, iglesia, corona) |
| `src/scripts/experiencia.ts` | Apertura animada, música, partículas, parallax, galería en abanico, línea de tiempo y cuenta regresiva |
| `src/scripts/invitacion.ts` | Invitado personalizado (`?i=ID`), confirmación, pase con QR, guardar pase como imagen |
| `src/scripts/invitados.ts` | Guarda y lee los invitados en el navegador (`localStorage`, clave `aus-invitados-<slug>`) |
| `src/pages/invitacion-digital/demo/[tipo]/panel.astro` y `src/scripts/panel.ts` | Panel de invitados: resumen, lista, mensajes, mesas, pases y registro de llegada |
| `public/musica/<slug>.mp3` | Música (comprimida a 96 kbps) |
| `public/og/inv-<slug>.jpg` | Imagen al compartir por WhatsApp (se genera con `npm run og`, script `scripts/og.mjs`) |
| `public/invitacion/<slug>-*.webp` | Capturas que usa la página de venta `/invitacion-digital/` |

### Direcciones
- Invitación: `/invitacion-digital/demo/<slug>/`
- Invitación personal de un invitado: `/invitacion-digital/demo/<slug>/?i=<id>` (muestra su nombre y sus pases)
- Panel: `/invitacion-digital/demo/<slug>/panel/`
- Registro de llegada: el QR del pase abre `/panel/?llegada=<id>`

### Orden de la invitación
1. Apertura animada (propia de cada evento) y arranque de la música con subida de volumen; botón para pausar.
2. Portada: foto, encabezado, nombres en caligrafía y fecha; las ilustraciones se dibujan al entrar.
3. Bienvenida: saludo con el nombre del invitado, frase y lugares reservados.
4. Cuenta regresiva (cifras que ruedan) y botón "Agregar a mi calendario" (Google Calendar).
5. Familia: papás y padrinos.
6. Capítulo: foto a todo lo ancho que se acerca con el scroll y la frase grande en caligrafía.
7. Dónde: ceremonia y recepción, con hora, dirección y botón al mapa.
8. Galería "Momentos": fotos tipo polaroid que se reparten en abanico mientras bajas (sección fija).
9. Programa: línea de tiempo que crece con el scroll.
10. Código de vestimenta y regalos.
11. Confirmación: asiste sí o no, número de personas, mensaje.
12. Pase con QR (aparece al confirmar) y opción de guardarlo como imagen.
13. Cierre: monograma, "Te esperamos para celebrar juntos.", crédito de la música y enlace a AU Studio.

### Importante para una invitación real (no demo)
El demo guarda las respuestas solo en el navegador de quien lo prueba, para que funcione sin servidor. Para un cliente real, las confirmaciones tienen que guardarse en un servidor (por ejemplo Cloudflare D1 o KV con una función de Pages) para que lleguen al panel de los festejados desde cualquier celular. Lo demás (diseño, apertura, música, pase) se reutiliza igual.

### Para hacer una nueva a partir de esta
1. Copia el objeto de este evento en `src/data/invitaciones.ts` con un `slug` nuevo y cambia los datos.
2. Fotos: van en `public/albumes/<album>/NNN.webp`; `portada` es la foto de la portada y `galeria` lleva cinco: la primera es la foto del capítulo y las otras cuatro van en "Momentos".
3. Música: archivo en `public/musica/`. Usa música con licencia libre (Pixabay) y conserva el crédito del cierre.
4. Si es un tipo nuevo, agrega su apertura en `Apertura.astro`, su animación en `abrir()` de `experiencia.ts` y su estilo de portada en la plantilla.
5. `npm run og` (imagen para compartir), `npm run build` y publicar con `npx wrangler pages deploy dist --project-name au-studio --branch main`.
