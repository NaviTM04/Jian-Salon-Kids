// «Puertitas»: pone una puerta delante de cada respuesta. Solo hay una abierta a la vez.
const turn = (...degrees) => degrees.map((value) => ({ transform: `rotate(${value}deg)` }));
// Movimiento de cada dibujo, según su data-move.
const moves = {
  pop: { origin: 'center', duration: 480, frames: [{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'none' }] },
  sway: { origin: '50% 100%', duration: 900, frames: turn(0, -7, 6, -3, 0) },
  hour: { origin: '100% 100%', duration: 1300, frames: turn(-330, 0) },
  minute: { origin: '50% 100%', duration: 1300, frames: turn(-1080, 0) },
  drop: { origin: '50% 100%', duration: 700, frames: [{ transform: 'translateY(-34px)' }, { transform: 'scale(1.12, .86)', offset: .5 }, { transform: 'translateY(-9px)', offset: .72 }, { transform: 'none' }] },
};

export function initDoors() {
  const section = document.querySelector('.doors');
  if (!section) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !section.animate;
  let touched = false;

  const doors = [...section.querySelectorAll('.door')].map((door, index) => {
    const inside = door.querySelector('.door-inside');
    inside.id = `door-answer-${index + 1}`;
    const leaf = document.createElement('button');
    leaf.type = 'button';
    leaf.className = 'door-leaf';
    leaf.setAttribute('aria-controls', inside.id);
    leaf.setAttribute('aria-expanded', 'false');
    const question = document.createElement('span');
    question.textContent = door.querySelector('h3').textContent;
    leaf.append(question, door.querySelector('.door-art').cloneNode(true));
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'door-close';
    close.textContent = 'Cerrar';
    close.setAttribute('aria-label', `Cerrar: ${question.textContent}`);
    inside.append(close);
    door.prepend(leaf);
    return { door, inside, leaf, close };
  });

  function set(item, open) {
    if (open) doors.forEach((other) => { if (other !== item) set(other, false); });
    item.door.classList.toggle('is-open', open);
    item.leaf.setAttribute('aria-expanded', String(open));
    if (!open || still()) return;
    setTimeout(() => item.inside.querySelectorAll('[data-move]').forEach((part) => {
      const move = moves[part.dataset.move];
      if (!move) return;
      part.style.transformOrigin = move.origin;
      part.animate(move.frames, { duration: move.duration, easing: 'ease-out' });
    }), 250);
  }

  doors.forEach((item) => {
    item.leaf.addEventListener('click', () => {
      touched = true;
      set(item, !item.door.classList.contains('is-open'));
    });
    item.close.addEventListener('click', () => {
      set(item, false);
      item.leaf.focus({ preventScroll: true });
    });
  });
  section.classList.add('is-ready');

  if (still() || typeof IntersectionObserver !== 'function') return;
  // Al llegar se entreabren en fila y la primera se queda abierta.
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    if (touched) return;
    doors.forEach(({ leaf }, index) => leaf.animate(
      [{ transform: 'none' }, { transform: 'rotateY(-38deg)' }, { transform: 'none' }],
      { duration: 620, delay: index * 130, easing: 'ease-in-out' },
    ));
    setTimeout(() => { if (!touched) set(doors[0], true); }, 1150);
  }, { threshold: .5 });
  observer.observe(doors[0].door);
}
