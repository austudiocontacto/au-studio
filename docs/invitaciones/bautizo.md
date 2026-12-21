# Invitación digital: Bautizo (demo "Emiliano")

Invitación de muestra de AU Studio para bautizos. Nombres, fechas e invitados son de ejemplo; las fotos son del portafolio de AU Studio (álbum del bautizo de Karla y Many).

- Ver: https://au-studio.pages.dev/invitacion-digital/demo/bautizo/
- Panel: https://au-studio.pages.dev/invitacion-digital/demo/bautizo/panel/
- `slug`: `bautizo`

## Estilo
**Tierna y luminosa, con acuarela azul.** Blancos suaves, azul cielo, nubes y una paloma.

| Uso | Color |
|---|---|
| Fondo | `#f3f5f6` |
| Papel (tarjetas) | `#fcfdfd` |
| Tinta (texto) | `#1f2d3a` |
| Texto secundario | `#5b6976` |
| Acento (azul) | `#3f6fa3` |
| Líneas | `rgba(31, 45, 58, 0.14)` |
| Cielo de la apertura | degradado de `#ffffff` a `#dce9f6` y `#bcd3ea` |

- Caligrafía: **Great Vibes** (nombre, frase del capítulo, "Momentos", monograma).
- Textos: Cormorant Garamond. Botones y formulario: DM Sans.
- Partículas: **burbujas** suaves al abrir.
- Efecto de **acuarela**: manchas azules hechas con un filtro SVG (`#acuarela`) detrás de la foto.

## Apertura: nubes que se apartan
- Cielo claro con 8 nubes blancas con sombra suave.
- Al centro, una tarjeta de vidrio con una **paloma** de línea que se dibuja, el monograma **E** en caligrafía, "Para *[nombre del invitado]*" y el botón azul "Abrir mi invitación".
- Al tocar: la paloma sale volando, la tarjeta se desvanece, las nubes se apartan hacia los lados y crecen, el cielo se desvanece y aparece la portada.

## Portada
- Foto con **forma orgánica** (óvalo irregular) sobre la mancha de acuarela azul; foto 121 del álbum.
- Dos **nubes** blancas en los bordes de la foto que flotan.
- "MI BAUTIZO", el nombre "Emiliano" en caligrafía azul y la fecha.
- En escritorio (900 px o más) va en dos columnas: foto a la izquierda y textos a la derecha.

## Contenido
- **Monograma:** E
- **Fecha:** sábado 20 de febrero de 2027, 12:00 p.m. (`2027-02-20T12:00:00-06:00`)
- **Frase:** "Con mucha alegría queremos compartir contigo el día en que Emiliano recibe el sacramento del bautismo."
- **Cita del capítulo:** "Un pequeño gran milagro que hoy celebramos con fe."
- **Ilustración de bienvenida:** paloma. Íconos de lugares: iglesia (ceremonia) y copa (comida).
- **Familia:**
  - Mis papás: Karen López y Miguel Martínez.
  - Mis padrinos: Fernanda Soto y Óscar Medina.
- **Lugares:**
  - Ceremonia, 12:00 p.m., Parroquia en Zapopan.
  - Comida, 2:30 p.m., Jardín familiar en Zapopan.
- **Programa:** 12:00 p.m. Ceremonia; 2:30 p.m. Comida; 4:00 p.m. Pastel y convivio.
- **Vestimenta:** Casual elegante. "Ropa cómoda para disfrutar el jardín."
- **Regalos:** Lluvia de sobres (buzón en la comida).
- **Fotos:** álbum `bautizo-karla-y-many`, portada 121, galería 5 (capítulo), 29, 9, 105, 117.
- **Música:** "Music Box Sleep Lullaby", de Tunetank (Pixabay), 1:51, archivo `public/musica/bautizo.mp3`.
- **Mesas:** 5 mesas de 8 lugares. 12 invitados de ejemplo (ids `t01` a `t12`).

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
