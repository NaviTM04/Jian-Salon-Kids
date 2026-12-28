// Añade las fotos a public/galeria/ y registra cada una aquí.
// Categorías disponibles: 'cortes', 'momentos' y 'salon'.
// Cambia illustrative a false SOLO cuando sea un trabajo real del salón,
// publicado con autorización de sus padres o tutores.
export const looks = [
  {
    src: '/galeria/salon-sillas-infantiles.webp',
    title: 'Un lugar para disfrutar su corte',
    alt: 'Interior de Jian con sillas infantiles en forma de autos, zona de espera y piso de números de colores',
    category: 'salon',
    position: 'center 72%',
    illustrative: false,
  },
  {
    src: '/galeria/salon-estaciones-de-corte.webp',
    title: 'Conoce nuestro salón',
    alt: 'Estaciones de corte con espejos verdes, sillones blancos y vitrina de productos en Jian',
    category: 'salon',
    position: 'center 65%',
    illustrative: false,
  },
  {
    src: '/galeria/local2.webp',
    title: 'Un espacio lleno de color',
    alt: 'Estaciones de corte y espejos verdes junto al área de piso con números de colores',
    category: 'salon',
    position: 'center 55%',
    illustrative: false,
  },
  {
    src: '/galeria/local3.webp',
    title: 'Todo listo para su visita',
    alt: 'Sillones y estaciones de trabajo de Jian con espejos de marcos verdes',
    category: 'salon',
    position: 'center 55%',
    illustrative: false,
  },
  {
    src: '/galeria/local4.webp',
    title: 'Aquí empieza su próximo look',
    alt: 'Vista amplia del salón con sillones, espejos y decoración infantil',
    category: 'salon',
    position: 'center 55%',
    illustrative: false,
  },
];

// Vistas previas ligeras, sin audio, de 10 segundos. Los originales se conservan.
export const lookClips = [
  {
    src: '/videos/previews/video1.mp4',
    fullSrc: '/videos/video1.mp4',
    poster: '/videos/previews/video1.webp',
    title: 'Cortes con cariño',
  },
  {
    src: '/videos/previews/video2.mp4',
    fullSrc: '/videos/video2.mp4',
    poster: '/videos/previews/video2.webp',
    title: 'Pequeños grandes estilos',
  },
  {
    src: '/videos/previews/video3.mp4',
    fullSrc: '/videos/video3.mp4',
    poster: '/videos/previews/video3.webp',
    title: 'A su ritmo',
  },
];
