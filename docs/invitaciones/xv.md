# Invitación digital: XV años (demo "Valentina")

Invitación de muestra de AU Studio para XV años. Nombres, fechas e invitados son de ejemplo; las fotos son del portafolio de AU Studio (álbum de los XV de Danna).

- Ver: https://au-studio.pages.dev/invitacion-digital/demo/xv/
- Panel: https://au-studio.pages.dev/invitacion-digital/demo/xv/panel/
- `slug`: `xv`

## Estilo
**Romántica, con brillos y caligrafía.** Azul cielo y azul noche, destellos que flotan y letras con resplandor.

| Uso | Color |
|---|---|
| Fondo | `#ecf2f7` |
| Papel (tarjetas) | `#f8fbfd` |
| Tinta (texto) | `#1d2a38` |
| Texto secundario | `#5a6b7c` |
| Acento (azul) | `#5d93bd` |
| Líneas | `rgba(29, 42, 56, 0.14)` |
| Apertura (azul noche) | `#0e1630` |

- Caligrafía: **Great Vibes** (nombre, frase del capítulo, "Momentos", monograma).
- Textos: Cormorant Garamond. Botones y formulario: DM Sans.
- Partículas: **brillos** que flotan en la portada y una lluvia de destellos al abrir.

## Apertura: telón con brillos
- Fondo azul noche con brillos en movimiento.
- Dos **telones de terciopelo azul** (pliegues de `#1b2b5a`, `#2c4384`, `#22366c`, `#15224a`) con un fleco claro abajo.
- Al centro: una **corona** de línea que se dibuja, el monograma **V** grande en caligrafía con resplandor, "Para *[nombre del invitado]*" y el botón blanco "Abrir el telón".
- Al tocar: el centro se desvanece, caen destellos y los telones se abren hacia los lados con una ligera inclinación, mientras el fondo se aclara y aparece la portada.

## Portada
- Foto **a pantalla completa** (foto 25 del álbum) con un degradado para leer el texto.
- Un **arco de luz** de línea delgada sobre la foto, con una estrella arriba, que se dibuja al entrar.
- Brillos flotando sobre la foto.
- "MIS XV AÑOS", el nombre "Valentina" grande en caligrafía con resplandor y la fecha.

## Contenido
- **Monograma:** V
- **Fecha:** sábado 13 de marzo de 2027, 6:00 p.m. (`2027-03-13T18:00:00-06:00`)
- **Frase:** "Hoy cierro una etapa llena de sueños y abro otra con ilusión. Me encantaría que estuvieras conmigo en esta noche tan especial."
- **Cita del capítulo:** "Quince años, mil sueños y una noche para recordar."
- **Ilustración de bienvenida:** corona. Íconos de lugares: iglesia (misa) y copa (fiesta).
- **Familia:**
  - Mis papás: Gabriela Núñez y Héctor Ramos.
  - Mis padrinos: Rocío Ramos y Javier Delgado.
- **Lugares:**
  - Misa de acción de gracias, 6:00 p.m., Basílica de Zapopan, Calle Eva Briseño 152, Zapopan.
  - Fiesta, 8:30 p.m., Salón de eventos en Zapopan.
- **Programa:** 6:00 p.m. Misa de acción de gracias; 8:30 p.m. Recepción; 9:15 p.m. Vals y entrada de la quinceañera; 10:00 p.m. Cena; 11:00 p.m. Baile sorpresa y fiesta.
- **Vestimenta:** Formal. "El azul cielo está reservado para la quinceañera."
- **Regalos:** Lluvia de sobres (buzón en la fiesta) y mesa de regalos (Liverpool, evento 51239876).
- **Fotos:** álbum `xv-danna`, portada 25, galería 5 (capítulo), 29, 57, 49, 121.
- **Música:** "Victorian Love Waltz", de LunarBoomMusic (Pixabay), 3:13, archivo `public/musica/xv.mp3`.
- **Mesas:** 6 mesas de 10 lugares. 16 invitados de ejemplo (ids `x01` a `x16`).

---

## Cómo está construida (común a las tres invitaciones)

### Proyecto
- Sitio Astro en `F:\WEBS\portafolio`, publicado en Cloudflare Pages (proyecto `au-studio`): https://au-studio.pages.dev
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
