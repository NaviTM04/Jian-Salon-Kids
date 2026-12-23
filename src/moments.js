// «Al instante»: la cámara imprime las fotos una a una y luego saca la que se le pida.
const wait = (time) => new Promise((resolve) => { setTimeout(resolve, time); });

export function initMoments() {
  const section = document.querySelector('.snap');
  if (!section) return;
  const camera = section.querySelector('.snap-camera');
  const light = section.querySelector('.snap-light');
  const status = section.querySelector('.snap-status');
  const again = section.querySelector('.snap-again');
  const shutter = section.querySelector('.snap-shutter');
  const photos = [...section.querySelectorAll('.snap-photo')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // order[0] está al centro, order[1] a la izquierda y order[2] a la derecha.
  let order = [...photos].sort((a, b) => a.dataset.place - b.dataset.place);
  let busy = false;

  const place = () => order.forEach((photo, index) => { photo.dataset.place = index; });

  async function print(photo) {
    photo.classList.remove('is-waiting');
    if (reduced.matches || !photo.animate) return;
    const image = photo.querySelector('img');
    light.animate([{ opacity: .55 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    camera.animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(-1deg)' }, { transform: 'none' }], { duration: 260 });
    photo.classList.add('is-printing');
    image.animate([
      { filter: 'brightness(1.9) contrast(.25) saturate(0)' },
      { filter: 'brightness(1.5) contrast(.5) saturate(.35)', offset: .45 },
      { filter: 'none' },
    ], { duration: 2100, easing: 'ease-in' });
    const slide = photo.animate([
      { transform: 'translate(0, -62%) scale(.96)' },
      { transform: 'translate(0, -30%) scale(.97)', offset: .45 },
      { transform: 'translate(0, -30%) scale(.97)', offset: .55 },
      { transform: getComputedStyle(photo).transform },
    ], { duration: 1050, easing: 'ease-in-out' });
    await slide.finished.catch(() => {});
    photo.classList.remove('is-printing');
  }

  async function take(photo) {
    if (busy || photo === order[0]) return;
    busy = true;
    // La del centro pasa al hueco que deja la nueva.
    const from = order.indexOf(photo);
    order[from] = order[0];
    order[0] = photo;
    place();
    status.textContent = photo.querySelector('figcaption').textContent;
    await print(photo);
    busy = false;
  }

  // Alterna los lados para que salgan las tres antes de repetir.
  let side = 2;
  const next = () => { if (busy) return; side = side === 1 ? 2 : 1; take(order[side]); };
  again.hidden = false;
  again.addEventListener('click', next);
  shutter.addEventListener('click', next);
  photos.forEach((photo) => photo.addEventListener('click', () => take(photo)));

  if (reduced.matches || !camera.animate || typeof IntersectionObserver !== 'function') return;
  busy = true;
  photos.forEach((photo) => photo.classList.add('is-waiting'));
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    const [first, second, third] = photos;
    for (const step of [[first, second, third], [second, first, third], [third, second, first]]) {
      order = step;
      place();
      // Si una foto tarda en cargar, no detiene la cámara más de un momento.
      await Promise.race([step[0].querySelector('img').decode().catch(() => {}), wait(1500)]);
      await print(step[0]);
      await wait(260);
    }
    busy = false;
  }, { threshold: .4 });
  observer.observe(section.querySelector('.snap-scene'));
}
