// «Giro»: tres fotos en un prisma. Cada cara ocupa 120 grados y siempre se detiene en una.
export function initTransformations() {
  const section = document.querySelector('.turn');
  if (!section) return;
  const chair = section.querySelector('.turn-chair');
  const prism = section.querySelector('.turn-prism');
  const faces = [...section.querySelectorAll('.turn-face')];
  const buttons = [...section.querySelectorAll('.turn-views button')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let angle = 0;
  let goal = 0;
  let speed = 0;
  let frame = 0;
  let drag = null;
  let touched = false;
  let current = -1;

  function draw() {
    prism.style.setProperty('--angle', `${angle.toFixed(2)}deg`);
    faces.forEach((face, index) => {
      const offset = Math.abs((((angle + index * 120 + 180) % 360) + 360) % 360 - 180);
      face.style.setProperty('--shade', Math.min(.6, offset / 130).toFixed(2));
    });
    const front = ((Math.round(-angle / 120) % 3) + 3) % 3;
    if (front === current) return;
    current = front;
    section.dataset.view = front === 0 ? 'before' : 'after';
    faces.forEach((face, index) => face.setAttribute('aria-hidden', String(index !== front)));
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === front)));
  }

  function step() {
    frame = 0;
    if (drag) return;
    speed = (speed + (goal - angle) * .018) * .87;
    angle += speed;
    if (reduced.matches || (Math.abs(speed) < .02 && Math.abs(goal - angle) < .05)) {
      angle = goal;
      speed = 0;
    } else frame = requestAnimationFrame(step);
    draw();
  }

  function turnTo(value) {
    goal = value;
    if (!frame) frame = requestAnimationFrame(step);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    touched = true;
    // Gira por el camino más corto.
    const difference = (((-index * 120 - goal) % 360) + 540) % 360 - 180;
    turnTo(goal + difference);
  }));

  chair.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    touched = true;
    drag = { id: event.pointerId, x: event.clientX, last: event.clientX, angle };
    speed = 0;
    chair.setPointerCapture(event.pointerId);
    chair.classList.add('is-dragging');
  });
  chair.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    speed = (event.clientX - drag.last) * .3;
    drag.last = event.clientX;
    angle = drag.angle + (event.clientX - drag.x) * .32;
    draw();
  });
  const release = (event) => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    chair.classList.remove('is-dragging');
    // El impulso ayuda a pasar a la foto siguiente, pero nunca se salta una.
    const push = Math.max(-50, Math.min(50, speed * 9));
    speed = Math.max(-6, Math.min(6, speed));
    turnTo(Math.round((angle + push) / 120) * 120);
  };
  chair.addEventListener('pointerup', release);
  chair.addEventListener('pointercancel', release);

  draw();
  if (reduced.matches || typeof IntersectionObserver !== 'function') return;

  // Al llegar se ve el antes un momento; luego la silla da una vuelta y se detiene en el después.
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    const images = faces.map((face) => face.querySelector('img'));
    images.forEach((image) => { image.loading = 'eager'; });
    await Promise.all([
      new Promise((resolve) => { setTimeout(resolve, 900); }),
      ...images.map((image) => image.decode().catch(() => {})),
    ]);
    if (!touched) turnTo(-480);
  }, { threshold: .6 });
  observer.observe(chair);
}
