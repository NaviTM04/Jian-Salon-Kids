// «Vitrina»: coloca el destello sobre el arete de la foto y lo repite mientras se ve.
const EARRING = { x: .33, y: .566 }; // Lugar del arete en la foto, de 0 a 1. Cámbialo si cambia la foto.
const EVERY = 4200;

export function initEarrings() {
  const section = document.querySelector('.earrings');
  if (!section) return;
  const photo = section.querySelector('.earrings-photo');
  const image = photo.querySelector('img');
  const glint = photo.querySelector('.earrings-glint');
  const star = glint.querySelector('path');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!star.animate || typeof IntersectionObserver !== 'function') return;

  // La foto cubre su espacio (object-fit: cover), alineada a la izquierda y centrada en vertical.
  function place() {
    const [naturalWidth, naturalHeight] = [Number(image.getAttribute('width')), Number(image.getAttribute('height'))];
    const scale = Math.max(photo.clientWidth / naturalWidth, photo.clientHeight / naturalHeight);
    glint.style.left = `${EARRING.x * naturalWidth * scale}px`;
    glint.style.top = `${EARRING.y * naturalHeight * scale + (photo.clientHeight - naturalHeight * scale) / 2}px`;
  }
  place();
  if (typeof ResizeObserver === 'function') new ResizeObserver(place).observe(photo);
  else window.addEventListener('resize', place);

  function shine() {
    if (reduced.matches || document.visibilityState !== 'visible') return;
    star.animate([
      { transform: 'scale(0)' },
      { transform: 'scale(1) rotate(45deg)', offset: .45 },
      { transform: 'scale(0) rotate(90deg)' },
    ], { duration: 1100, easing: 'ease-in-out' });
  }
  section.querySelector('.button').addEventListener('pointerenter', shine);

  let timer;
  let arrived = false;
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (!entry.isIntersecting) return;
    timer = setInterval(shine, EVERY);
    if (arrived) return;
    arrived = true;
    if (!reduced.matches) image.animate([{ transform: 'scale(1.09)' }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    setTimeout(shine, 900);
  }, { threshold: .35 }).observe(photo);
}
