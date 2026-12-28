// Píxeles de página por cada píxel de pista: cuanto menor, más corto el apartado.
const PACE = .65;

const media = (tag, properties) => {
  const frame = document.createElement('span');
  frame.className = 'ride-media';
  const element = Object.assign(document.createElement(tag), properties);
  frame.append(element);
  return { frame, element };
};

function photoSign(look, index, openItem) {
  const sign = document.createElement('div');
  sign.className = 'ride-sign';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ride-photo';
  button.setAttribute('aria-label', `Ampliar foto: ${look.title}`);
  const { frame, element } = media('img', { loading: 'lazy', decoding: 'async', src: look.src, alt: look.alt });
  element.style.objectPosition = look.position || 'center';
  button.append(frame);
  button.addEventListener('click', () => openItem(index, button));
  const caption = document.createElement('div');
  caption.className = 'ride-caption';
  caption.textContent = look.illustrative ? `${look.title} (foto ilustrativa)` : look.title;
  sign.append(button, caption);
  return sign;
}

function clipSign(clip, index, openItem) {
  const sign = document.createElement('div');
  sign.className = 'ride-sign ride-sign-video';
  // clips.js carga y reproduce el video cuando se ve en pantalla.
  const { frame, element } = media('video', { className: 'look-clip-video', poster: clip.poster, preload: 'none', muted: true, defaultMuted: true, loop: true, playsInline: true });
  element.dataset.src = clip.src;
  element.setAttribute('aria-label', `Vista previa sin sonido: ${clip.title}`);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ride-photo';
  button.setAttribute('aria-label', `Ver video completo: ${clip.title}`);
  button.append(frame);
  const caption = document.createElement('div');
  caption.className = 'ride-caption';
  const title = document.createElement('span');
  title.textContent = clip.title;
  // Repite la acción del cartel a la vista; con el teclado basta un solo paso.
  const full = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Ver completo', tabIndex: -1 });
  full.setAttribute('aria-hidden', 'true');
  [button, full].forEach((control) => control.addEventListener('click', () => openItem(index, button)));
  caption.append(title, full);
  sign.append(button, caption);
  return sign;
}

// La galería recorre el salón: al bajar la página, la pista avanza de lado junto al carrito.
export function initRide(items, openItem) {
  const section = document.querySelector('.ride');
  const view = section.querySelector('.ride-view');
  const track = section.querySelector('.ride-track');
  const signs = section.querySelector('.ride-signs');
  const floor = section.querySelector('.ride-floor');
  const car = section.querySelector('.ride-car');
  const wheels = [...section.querySelectorAll('.ride-wheel')];
  const kid = section.querySelector('.ride-kid');

  items.forEach((item, index) => signs.append((item.video ? clipSign : photoSign)(item, index, openItem)));

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pinned = false;
  let travel = 0;
  let headerHeight = 0;
  let position = 0;
  let frame = 0;
  let newLook = false;

  const target = () => Math.min(travel, Math.max(0, headerHeight - section.getBoundingClientRect().top) / PACE);

  function draw() {
    frame = 0;
    if (!pinned) return;
    const distance = target() - position;
    // Los saltos largos (enlaces del menú) no se animan.
    position += Math.abs(distance) > window.innerWidth * 2 || Math.abs(distance) < .4 ? distance : distance * .16;
    track.style.transform = `translate3d(${-position.toFixed(1)}px,0,0)`;
    const turn = position / (car.offsetWidth * 28 / 240) * 57.3;
    wheels.forEach((wheel) => { wheel.style.transform = `rotate(${turn.toFixed(1)}deg)`; });
    const tilt = Math.max(-3, Math.min(3, distance * -.012));
    car.style.transform = `translateY(${(Math.sin(position / 38) * 2).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
    const next = position > travel * .5;
    if (next !== newLook) {
      newLook = next;
      car.classList.toggle('has-new-look', newLook);
      kid.animate?.([{ transform: 'none' }, { transform: 'translateY(-16px) scale(1.06, 1.08)' }, { transform: 'scale(1.05, .93)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    }
    if (Math.abs(target() - position) > .4) request();
  }
  function request() { if (!frame && pinned) frame = requestAnimationFrame(draw); }

  function layout() {
    // Con movimiento reducido o en pantallas muy bajas, la tira se desliza de lado con el dedo.
    pinned = !reduced.matches && window.innerHeight >= 520;
    section.classList.toggle('is-pinned', pinned);
    view.tabIndex = pinned ? -1 : 0;
    if (pinned) {
      view.scrollLeft = 0;
      headerHeight = parseFloat(getComputedStyle(view).top) || 0;
      travel = Math.max(0, track.offsetWidth - view.clientWidth);
      section.style.height = `${Math.ceil(travel * PACE) + view.offsetHeight}px`;
    } else {
      section.style.height = '';
      track.style.transform = car.style.transform = '';
      car.classList.remove('has-new-look');
      newLook = false;
      position = 0;
    }
    // Números de colores, como el piso del salón.
    const count = Math.ceil(track.offsetWidth / 62);
    for (let i = floor.children.length; i < count; i += 1) {
      const digit = document.createElement('b');
      digit.textContent = (i * 7) % 10;
      digit.style.cssText = `left:${i * 62}px;top:${(i * 37) % 60 - 18}px;transform:rotate(${(i * 47) % 70 - 35}deg)`;
      floor.append(digit);
    }
    request();
  }

  layout();
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', layout);
  reduced.addEventListener('change', layout);
  if (typeof ResizeObserver === 'function') new ResizeObserver(layout).observe(track);

  // Con teclado, la página avanza hasta el cartel enfocado.
  track.addEventListener('focusin', (event) => {
    const stop = event.target.closest('.ride-sign, .ride-text');
    if (!pinned || !stop || !event.target.matches(':focus-visible')) return;
    const offset = Math.min(travel, Math.max(0, stop.offsetLeft - (view.clientWidth - stop.offsetWidth) / 2));
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - headerHeight + offset * PACE, behavior: 'auto' });
  });

  // Las fotos se piden al acercarse al apartado, para que ningún cartel llegue vacío.
  const loadAll = () => signs.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; });
  if (typeof IntersectionObserver === 'function') {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      loadAll();
    }, { rootMargin: '900px 0px' });
    near.observe(section);
  } else loadAll();
}
