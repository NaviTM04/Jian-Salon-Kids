import { initSteppedVideo } from './stepped-video.js';

// «Rayuela»: cada casilla es una parada del recorrido y las zapatillas saltan con el video.
// Las paradas están en index.html.
export function initTour() {
  const section = document.querySelector('.hop');
  if (!section) return;
  const board = section.querySelector('.hop-board');
  const squares = [...board.querySelectorAll('.hop-square')];
  const shoes = board.querySelector('.hop-shoes');
  const video = section.querySelector('video');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  function spot(index) {
    const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = squares[index];
    // La última casilla es redonda: en horizontal, las zapatillas van arriba y al centro.
    if (index === squares.length - 1 && height > 150) return [x + width / 2 - 8, y + 30];
    return [x + width - 24, y + 26];
  }
  const at = ([x, y], extra = '') => `translate(${x}px, ${y}px) ${extra}`;
  const place = () => { shoes.style.transform = at(spot(current)); };

  function hop(index) {
    const from = spot(current);
    const to = spot(index);
    current = index;
    place();
    if (reduced.matches || !shoes.animate) return undefined;
    return shoes.animate([
      { transform: at(from), easing: 'cubic-bezier(.2, .6, .5, 1)' },
      { transform: at([(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 46], 'scale(1.25)'), easing: 'cubic-bezier(.5, 0, .8, .4)' },
      { transform: at(to) },
    ], { duration: 360 });
  }

  let touring = false;
  initSteppedVideo({
    video,
    play: section.querySelector('.hop-play'),
    steps: squares,
    onStep(index) {
      touring = true;
      const target = Math.max(0, index);
      if (target !== current) hop(target);
    },
  });

  place();
  if (typeof ResizeObserver === 'function') new ResizeObserver(place).observe(board);
  else window.addEventListener('resize', place);

  // Al llegar, se dibuja la rayuela y las zapatillas la recorren una vez.
  if (reduced.matches || !board.animate || typeof IntersectionObserver !== 'function') return;
  const drawing = squares.map((square, index) => square.animate(
    [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }],
    { duration: 320, delay: 150 + index * 110, easing: 'cubic-bezier(.2, 1.25, .4, 1)', fill: 'backwards' },
  ));
  drawing.forEach((animation) => animation.pause());
  const pause = (time) => new Promise((resolve) => { setTimeout(resolve, time); });
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    drawing.forEach((animation) => animation.play());
    await pause(900);
    for (let index = 1; index < squares.length; index += 1) {
      if (touring || !video.paused) return;
      hop(index);
      await pause(430);
    }
  }, { threshold: .4 });
  observer.observe(board);
}
