# Jian Salon Kids

Landing page responsive para una peluquería infantil, creada con HTML, CSS y JavaScript sobre Vite.

## Orden de la landing

1. Portada «Recorte»: propuesta del salón, reserva por WhatsApp, dirección y horario.
2. Franja verde, experiencia infantil y servicios.
3. Antes y después.
4. Presentación del estilista y video «Así es un corte en Jian».
5. Galería de fotos y vistas previas de cortes en video.
6. Recorrido por el salón y momentos felices.
7. Cómo compartir una experiencia.
8. Cumpleaños.
9. Productos, juguetes, aretes y consejos.
10. Preguntas frecuentes.
11. Dirección, horario, mapa y reserva, con la fachada y la calle como pie de página.

Primero se conoce el salón, después lo que vende y al final se resuelven dudas y se reserva. Los menús y el pie siguen el mismo orden. Cada foto se usa en un solo apartado. Los títulos comparten tamaño (`--title`, en `src/style.css`) y todos los botones de reserva dicen «Reservar cita».

## Animaciones al desplazarse

Textos, fotos y tarjetas aparecen suavemente cuando entran en pantalla. Las tarjetas tienen una breve secuencia por columna. En móvil el movimiento es más corto y dura 500 ms; en escritorio, 620 ms. La portada se prepara bajo la intro, justo antes de que empiece el corte.

- Código: `src/scroll-animations.js`; estilos: `src/scroll-animations.css`.
- Usa un solo `IntersectionObserver`, sin librerías adicionales ni eventos continuos de scroll. No modifica el desplazamiento nativo del teléfono ni el tamaño del contenido.
- Cada elemento se anima una vez. Los productos que aparecen al cambiar de filtro también se registran.
- No modifica los giros decorativos, la portada ni los controles de video.
- Con movimiento reducido, sin soporte del navegador o al imprimir, el contenido se mantiene visible. Al enfocar un control con teclado se muestra inmediatamente.

## Mensaje del botón de WhatsApp

«Pelito»: un segundo después de terminar la bienvenida, al botón le crece pelo negro de punta, pasa la tijera y queda con el corte corto; entonces aparece «¡Hola! ¿Agendamos el próximo look de tu peque?». El corte se repite al pasar el cursor o al llegar con el teclado. Funciona también en móvil, respeta el área segura del dispositivo y no abre WhatsApp automáticamente.

El mensaje y el botón abren el mismo número de reservas. El mensaje sale solo en la portada y se va al bajar la página o a los nueve segundos (`MESSAGE_SECONDS`); el botón se queda. La cruz también lo cierra. El cierre se recuerda durante la sesión de esa pestaña con `sessionStorage` (sin datos personales). El mensaje se oculta mientras haya un modal abierto y no tiene animación con movimiento reducido (se ve directamente el corte corto).

Texto y dibujo: `index.html`; comportamiento: `src/whatsapp-widget.js`; diseño: `src/whatsapp-widget.css`.

## Desarrollo

```sh
npm install
npm run dev
```

## Publicación

```sh
npm run build
```

Publica la carpeta `dist/` en cualquier hosting estático (por ejemplo, Netlify, Vercel o GitHub Pages, configurando la base de Vite si corresponde).

## Imágenes WebP

Las 21 imágenes se convirtieron a **`.webp`**, incluidas las fotos, el logo y las portadas de videos. Su peso conjunto pasó de **5.831.491 a 2.118.744 bytes**, aproximadamente **64 % menos**. Las fotos conservan su proporción y tienen hasta 1600 px por lado; el logo conserva la transparencia y usa compresión sin pérdida a 720 px de ancho.

Los JPG/PNG originales están respaldados en `originales/imagenes/`, manteniendo su estructura de carpetas. Cada respaldo se verificó por SHA-256. Esa carpeta queda fuera de `public`, de la compilación y de Git, para no subir copias pesadas. El `logo.png` que estaba en la raíz también se conserva sin modificar.

Solo se mantiene un **favicon PNG de 64 × 64 px** por compatibilidad. Los videos siguen en MP4; sus imágenes de portada ahora son WebP.

Para convertir nuevas imágenes JPG/PNG colocadas en `public`, con FFmpeg instalado:

```sh
npm run optimize:images -- --ffmpeg "C:\ruta\a\ffmpeg.exe"
```

El script genera WebP, comprueba que se puedan decodificar y después mueve los originales a `originales/imagenes/`. Guarda un informe de tamaños y respaldos. No sobrescribe archivos WebP existentes: usa un nombre nuevo para una foto nueva. Actualiza después las rutas de las imágenes en `index.html` o los archivos de datos y ejecuta `npm run build`. Para publicar, sube solo `dist/`, no la carpeta de originales.

## Personalización

- Contenido y enlace a Google Maps: `index.html`.
- Colores, diseño y versión móvil: `src/style.css`.
- Franja verde de mensajes: `src/joy-strip.css`. Los tres mensajes se acomodan en columnas y el texto se ajusta sin recortarse en celulares.
- Cabecera «Tijera» y menú móvil: `src/header.css` y `src/header.js`. La tijera recorta la línea inferior hasta el apartado visible; en móvil indica cuánto se ha leído. «Más» abre un panel con los apartados que no caben en la barra; entre los dos enlazan casi todos los apartados, y el menú móvil usa los mismos nombres. El menú móvil es un diálogo a pantalla completa que se cierra con «Cerrar» o Escape. Para añadir un apartado, pon su enlace en `.header-nav` o `.header-panel` y en `.mobile-nav`.
- Experiencia «Repisa»: `src/experience.css` y `src/experience.js`. La foto va en un espejo con el mismo marco verde que la del estilista y los dos videos (10 px, esquinas de 32 px) y cada valor es un juguete SVG en su repisa. Caen al llegar al apartado y se mueven al pasar el cursor; con movimiento reducido quedan quietos.
- Antes y después «Giro»: `src/transformations.css` y `src/transformations.js`; fotos en `public/antes-despues/`. Las tres fotos van en una silla que gira con botones o arrastrando. El encuadre de cada una está ajustado en `.turn-face:nth-child(n) img`: si cambias una foto, revisa ahí su tamaño y posición. Con movimiento reducido cambia sin girar.
- Portada «Recorte»: `src/hero.css` y `src/hero.js`. Si no hay intro, una tijera recorta el papel que cubre la foto; tras la intro solo baja por el borde. Con ratón, sigue al cursor. Sin JavaScript o con movimiento reducido, la foto se ve directamente.
- Intro «Corte»: `src/loader.css` y `public/intro.js`. Una tijera corta un flequillo verde en línea recta: la abertura avanza con las hojas, la parte cortada cae entera y el flequillo sube con el logo. Dura unos 2,5 s. Se muestra cada vez que se carga o recarga la página. Un toque, un clic o una tecla la adelantan. Espera al logo y a la página 1,5 s como máximo. Con movimiento reducido o sin JavaScript no aparece.
- Número de WhatsApp: `src/whatsapp.js`. Mensajes de reservas: `src/main.js`; mensajes de consulta de productos: `src/shop.js` e `index.html`.
- Logo de la cabecera y pie de página: `public/logo.webp`. Icono de la pestaña: `public/favicon.png`.
- Foto principal del salón: `public/galeria/jian_salon.webp`.
- Fotos reales de cortes, familias y local: `public/galeria/`, registradas en `src/gallery-data.js`.

Colores principales: `#79c624` y `#bbb4ac`.

## Conoce al estilista

El perfil `#estilista` aparece después de «La experiencia» y del antes y después. Utiliza la foto proporcionada, optimizada como `public/galeria/maestro.webp`, tiene acceso al video y un mensaje específico de WhatsApp para conversar sobre la visita.

«Pregúntale» responde cuatro preguntas en un globo junto a la foto. Preguntas y respuestas: `index.html`, en el mismo orden; diseño: `src/stylist.css`; comportamiento: `src/stylist.js`. La biografía presenta a Edgar Alata, con experiencia laboral en Safari Kids y más de 15 años realizando cortes, según la información proporcionada por el negocio. Incluye mensajes de atención cercana y paciente.

## Opiniones de familias

La sección `#opiniones` está entre los momentos felices y el cumpleaños. Mientras no haya testimonios, el título invita a contar la experiencia; al publicar los primeros, conviene volver a «Opiniones de familias» aquí y en los menús. «Caritas» pregunta cómo salió el peque: la carita elegida se añade al mensaje de WhatsApp y se copia en grande al lado. No muestra una nota media, número de reseñas, estrellas, autores ni comentarios inventados.

- Datos y enlaces: `src/reviews-data.js`.
- Caritas: `index.html` (dibujo y frase en `data-mood`). Comportamiento y tarjetas: `src/reviews.js`; diseño: `src/reviews.css`.
- Para mostrar testimonios dentro de la landing, añade reseñas reales a `familyReviews`, con autor autorizado, texto original y fuente. Solo se publican entradas con `approved: true`.
- `rating` es opcional: si no consta en el original, déjalo en `null`. No se calcula ni se simula una valoración de Google.
- El enlace a Google solo aparece al rellenar `profileUrl` («Ver ficha y opiniones») o `writeReviewUrl` («Escribir reseña en Google»). El botón principal siempre abre WhatsApp, sin publicar nada automáticamente.
- No se sincroniza automáticamente con Google ni se reciben opiniones mediante un formulario local. No hay compras, incentivos ni selección basada en si la experiencia fue positiva.

## Productos y juguetes

Hay dos catálogos con el mismo diseño: `#productos` (cabello, 6 artículos) y `#juguetes` (26 artículos). Cada artículo se consulta por WhatsApp. No incluyen carrito, pagos en línea ni promesas de delivery o recojo sin confirmar.

Las fotos tienen fondo blanco y se funden con el color de la tarjeta mediante `mix-blend-mode`, en `src/shop.css`.

Para añadir artículos:

1. Coloca las fotos en `public/productos/`.
2. Registra los productos en `src/products-data.js` y los juguetes en `src/toys-data.js`, con la misma estructura que los actuales.
3. Usa `category: 'cuidado'` o `category: 'juguetes'`. Los precios numéricos se muestran en soles; `price: null` muestra «Consultar precio».
4. Solo indica una edad recomendada si figura en el fabricante. `available: null` no afirma disponibilidad; `false` muestra «Agotado» y permite consultar por reposición.
5. Compila y vuelve a publicar la web.

Se muestran ocho artículos al inicio y un botón para ver más. La foto se amplía en la misma página y «Consultar por WhatsApp» lleva el nombre del producto en el mensaje, sin enviar nada automáticamente. Diseño: `src/shop.css`; lógica: `src/shop.js`.

Las fotografías de stock anteriores se conservan como archivos, pero ya no se muestran en la web. Fuentes originales: [corte](https://www.pexels.com/photo/a-barber-holding-a-hair-clipper-trimming-a-boy-s-hair-7697401/), [experiencia](https://www.pexels.com/photo/boy-at-the-barbershop-7697359/) y [trenzas](https://www.pexels.com/photo/girls-with-braided-hair-19202072/).

## Servicios, horario y ubicación

- Servicios: `#servicios`, en `index.html`; diseño en `src/services.css`. Cada fila lleva su propio mensaje de WhatsApp. No hay precios hasta que el salón los confirme.
- Horario: lunes a sábado de 9 a. m. a 10 p. m. y domingos de 9 a. m. a 5 p. m. El aviso «Abierto ahora» y el cartel de la puerta salen de `src/hours.js`, en hora de Lima; no conoce los feriados. Si cambia, corrige también los textos de `index.html`.
- Dirección: **Av. Los Quechuas 1338, Salamanca, Lima**. El mapa de «Visítanos» es el de Google, incrustado; `vercel.json` solo permite marcos de `www.google.com`.
- Al compartir la web se muestra `public/compartir.jpg` (logo, 1200 × 630). Su dirección en `index.html` es absoluta: cámbiala si la web cambia de dominio.

## Aretes y consejos

- **Aretes «Vitrina»** (`#aretes`): la foto `public/galeria/aretes-bebe.webp` se funde con el fondo y un destello pasa por el arete. Si cambias la foto, ajusta su tamaño en `index.html` y el lugar del arete (`EARRING`) en `src/earrings.js`. Diseño: `src/earrings.css`. La foto ilustra el apartado: no presenta un modelo a la venta.
- **Consejos «Osita»** (`#consejos`): al elegir un consejo, lo representa: habla, saca su patito o muestra un corazón. Textos y dibujo: `index.html` (los tres consejos corresponden, en orden, a `data-prop` 0, 1 y 2); diseño: `src/bear.css`; comportamiento: `src/bear.js`. Sus aretes son decorativos y no representan un modelo a la venta.

## Cumpleaños y anuncio

La piñata de `#cumpleanos` se rompe al tercer golpe y descubre el vale del 25 %; el descuento también está escrito en el texto. Diseño: `src/pinata.css`; comportamiento: `src/pinata.js`.

El anuncio (`#promo` en `index.html`, `src/promo.css` y `src/promo.js`) aparece en una esquina tras 25 segundos con la página a la vista, como mucho una vez por visita. Espera si están abiertos la intro, el menú o una foto, o si se ve el apartado de cumpleaños. Al cerrarlo o consultarlo, descansa 3 días. Los tiempos se cambian en `DELAY_SECONDS` y `REST_DAYS`. Para retirarlo, elimina `initPromo()` de `src/main.js`.

Si cambia el descuento, actualiza el apartado, el vale del dibujo, el anuncio y los dos mensajes de WhatsApp en `index.html`.

## Preguntas frecuentes

Cada pregunta de `#preguntas-frecuentes` es un bloque `.door` en `index.html`, con su dibujo, su `<h3>` y su respuesta. `src/doors.js` le pone la puerta delante y deja abierta solo una a la vez; sin JavaScript se leen todas las respuestas. Diseño: `src/doors.css`.

Para añadir una, copia un bloque `.door` y cambia los textos y `--door` (color de la puerta). `data-move` indica qué parte del dibujo se mueve al abrir: `pop`, `sway`, `hour`, `minute` o `drop`. Mantén las respuestas breves, porque las puertas tienen altura fija.

## Visítanos y pie de página

La fachada de `#visitanos` es un dibujo SVG en `index.html`; el pie (`.street`) es la calle de delante. Diseño: `src/store.css`; comportamiento: `src/store.js`.

- De 18:00 a 6:00, hora de Lima, se ve de noche con las luces encendidas (`NIGHT_STARTS` y `NIGHT_ENDS`). Se revisa cada minuto.
- Si cambia el horario, sigue lo indicado en «Servicios, horario y ubicación».
- Los enlaces de Facebook y TikTok salen de `src/social-links.js`, como los de la cabecera.

## Añadir fotos a la Galería de Looks

1. Coloca tus imágenes WebP en `public/galeria/`. Usa nombres sin espacios ni tildes, como `corte-infantil.webp`.
2. Abre `src/gallery-data.js` y añade una entrada al arreglo `looks` por cada foto:

```js
{
  src: '/galeria/corte-infantil.webp',
  title: 'Un look con mucha onda',
  alt: 'Descripción del corte que aparece en la fotografía',
  category: 'cortes', // 'cortes', 'momentos' o 'salon'
  position: 'center', // Opcional: ajusta el encuadre de la miniatura.
  illustrative: false,
},
```

La galería «Paseo» muestra todas las fotos y videos como carteles junto a una pista. Al bajar la página, un peque avanza en su carrito y a mitad de camino estrena corte. Cada foto o video se abre sobre la página (`src/viewer.js`) y se recorre con botones o con las flechas del teclado; Escape lo cierra.

- Los carteles siguen el orden de `looks`; se intercala un video después de la primera foto y luego cada dos.
- Código: `src/ride.js`; diseño: `src/ride.css`; visor de fotos: `src/gallery.js`.
- `PACE`, en `src/ride.js`, decide cuánto hay que bajar la página para recorrerla.
- Cada foto o video nuevo alarga el recorrido. Conviene elegir las mejores en lugar de añadirlas todas.
- Con movimiento reducido, o en pantallas muy bajas (móvil en horizontal), la página no se fija: los carteles se deslizan de lado.

## Presentación paso a paso

La sección `#presentacion` muestra `public/videos/presentacion-jian.mp4` con la portada `public/galeria/presentacion-portada.webp`. La lista de al lado avanza con el video y cada momento lo lleva a su segundo. Para cambiar un momento, edita su texto y `data-time` (en segundos, de menor a mayor) en `index.html`. Diseño: `src/presentation.css`; comportamiento: `src/presentation.js` y `src/stepped-video.js`, que comparte con el recorrido.

## Momentos felices

En `#momentos-felices`, «Al instante» dibuja una cámara que imprime tres fotos. La del saludo es un fotograma de `presentacion-jian.mp4`. El botón rojo, «Tomar otra foto» o tocar una de los lados la trae al centro. Fotos y textos: `index.html`; el diseño es para tres fotos. Estilos: `src/moments.css`; comportamiento: `src/moments.js`.

## Añadir videos

El recorrido `public/videos/video_principal.mp4` se muestra en **«Conoce el salón antes de tu primera visita»** (`#videos`), en formato vertical 9:16, con la portada `public/galeria/recorrido-portada.webp`, un fotograma del propio video. Al lado, «Rayuela» dibuja sus seis paradas: al tocar una casilla el video va a ese segundo, y unas zapatillas saltan de casilla en casilla mientras avanza.

Para cambiar una parada, edita su texto y `data-time` (en segundos, de menor a mayor) en `index.html`. El dibujo está pensado para seis casillas; si cambias la cantidad, ajusta también `src/tour.css`. Comportamiento: `src/tour.js` y `src/stepped-video.js`.

### Looks en movimiento

Los videos `video1.mp4` a `video3.mp4` se presentan dentro de la galería como vistas previas automáticas, sin audio y en bucle. Se utilizan versiones derivadas de **10 segundos a 360 px**, en `public/videos/previews/`, para no descargar los originales de gran tamaño. Los originales se conservan y cada cartel incluye **Ver completo** (abre el original con sonido en el visor de la página).

`video4.mp4` (66 MB) se retiró del proyecto y del repositorio por su peso. El archivo permanece respaldado en `originales/videos/video4.mp4`, fuera de `public/` y de Git. Para volver a publicarlo, recomprímelo a un tamaño razonable antes de subirlo.

- Configuración: arreglo `lookClips` en `src/gallery-data.js`.
- Comportamiento: `src/clips.js`; diseño: `src/ride.css`.
- Solo se cargan y reproducen al entrar en pantalla. Se pausan al salir, al ocultar la pestaña, al abrir un modal o al reproducir el recorrido principal.
- Un botón pausa o reproduce todos. Las preferencias de movimiento reducido y ahorro de datos desactivan el inicio automático hasta que el visitante lo solicite.
- Si el navegador bloquea la reproducción automática, queda disponible el botón de reproducción.

Para regenerar las vistas previas y las portadas, con FFmpeg instalado:

```powershell
.\scripts\prepare-clips.ps1 -Ffmpeg 'C:\ruta\a\ffmpeg.exe'
```

El script sobrescribe únicamente los derivados de la carpeta `previews`, nunca los videos originales.

Los videos con sonido tienen controles nativos, pantalla completa y nunca se reproducen solos. Solo suena uno a la vez y usan `preload="none"` para no descargarse al abrir la landing. Para reemplazar uno, coloca el MP4 en `public/videos/`, su portada en `public/galeria/` y cambia `src` y `poster` en `index.html`.

**Importante:** esta versión no incluye un panel de subida. El contenido se gestiona desde estas carpetas y el archivo de configuración; después hay que volver a compilar/publicar. Usa fotos WebP de hasta 1600 px y videos MP4 H.264/AAC. Para videos largos o numerosos conviene usar un servicio de video externo antes de publicarlos.

Publica imágenes y videos de menores únicamente con autorización expresa de sus padres o tutores. No incluyas nombres completos, edades u otros datos personales en títulos o nombres de archivos.

## Seguridad

- **Cabeceras:** `vercel.json` impide mostrar la web dentro de otra página y solo permite código propio y el mapa de Google. Si añades otro servicio externo (analítica, video incrustado), hay que autorizar su dominio en `Content-Security-Policy`; si no, el navegador lo bloquea.
- **Sin código dentro de `index.html`:** la política bloquea los `<script>` escritos en la página y los atributos como `onclick`. La introducción está en `public/intro.js`.
- **Servidor local:** `npm run dev` solo atiende a tu computadora. Para probar en un teléfono de la misma red usa `npm run dev:movil`, solo en una red de confianza, y ciérralo al terminar.
- **Reservas:** los enlaces de WhatsApp llevan el número escrito en `index.html` para funcionar sin JavaScript. Si cambia, actualiza también `src/whatsapp.js`.
- **Fotos:** borrar una foto no la quita del historial de Git.
