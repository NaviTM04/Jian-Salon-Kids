// «Osita»: mira al ratón, mueve los aretes y representa el consejo elegido.
const wait = (time) => new Promise((resolve) => { setTimeout(resolve, time); });
const turns = (...degrees) => degrees.map((degree) => ({ transform: `rotate(${degree}deg)` }));

export function initBear() {
  const section = document.querySelector('.bear');
  if (!section) return;
  const drawing = section.querySelector('.bear-drawing');
  const head = section.querySelector('.bear-head');
  const eyes = section.querySelector('.bear-eyes');
  const talk = section.querySelector('.bear-talk');
  const props = [...section.querySelectorAll('.bear-prop')];
  const earrings = [...section.querySelectorAll('.bear-earring')];
  const sparks = [...section.querySelectorAll('.bear-spark')];
  const tips = [...section.querySelectorAll('.bear-tips button')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !head.animate;
  let touched = false;

  function shine() {
    if (still()) return;
    earrings.forEach((earring) => earring.animate(turns(0, 16, -12, 7, -3, 0), { duration: 1100, easing: 'ease-in-out' }));
    sparks.forEach((spark, index) => spark.animate([
      { transform: 'scale(0)' },
      { transform: 'scale(1.3) rotate(45deg)', offset: .5 },
      { transform: 'none' },
    ], { duration: 700, delay: index * 130, easing: 'ease-in-out', fill: 'backwards' }));
  }

  function show(index) {
    tips.forEach((tip, position) => tip.setAttribute('aria-pressed', String(position === index)));
    drawing.dataset.tip = index;
    if (still()) return;
    props[index].animate(
      [{ transform: index ? 'translateY(70px) scale(.6)' : 'scale(0)' }, { transform: 'none' }],
      { duration: 480, easing: 'cubic-bezier(.2, 1.5, .4, 1)' },
    );
    head.animate(index === 1 ? turns(0, 5, -3, 0) : turns(0, -5, 3, 0), { duration: 650, easing: 'ease-in-out' });
    if (index === 0) {
      talk.animate([{ transform: 'none' }, { transform: 'scaleY(.25)' }, { transform: 'none' }], { duration: 230, iterations: 4 });
    }
    shine();
  }

  tips.forEach((tip, index) => tip.addEventListener('click', () => { touched = true; show(index); }));
  section.querySelector('#aretes-bebe a').addEventListener('pointerenter', shine);
  section.addEventListener('pointermove', (event) => {
    if (reduced.matches) return;
    const box = eyes.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const distance = Math.hypot(x, y) || 1;
    const reach = Math.min(8, distance / 25) / distance;
    eyes.style.transform = `translate(${x * reach}px, ${y * reach}px)`;
  });

  if (still() || typeof IntersectionObserver !== 'function') {
    show(0);
    return;
  }
  // Al llegar representa los tres consejos una vez, salvo que ya hayan elegido uno.
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    shine();
    await wait(900);
    for (const index of [0, 1, 2]) {
      if (touched) return;
      show(index);
      await wait(1900);
    }
  }, { threshold: .5 });
  observer.observe(drawing);
}
