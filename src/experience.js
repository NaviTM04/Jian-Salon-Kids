// «Repisa»: el espejo se balancea, los juguetes caen en su repisa y cada uno tiene su gesto.
export function initExperience() {
  if (!Element.prototype.animate || typeof IntersectionObserver !== 'function') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  function onView(element, threshold, action) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    }, { threshold });
    observer.observe(element);
  }

  const mirror = document.querySelector('.experience-mirror');
  const swing = mirror.animate([
    { transform: 'rotate(-3.6deg)' },
    { transform: 'rotate(2.2deg)', offset: .32 },
    { transform: 'rotate(-1.2deg)', offset: .58 },
    { transform: 'rotate(.5deg)', offset: .8 },
    { transform: 'none' },
  ], { duration: 1900, easing: 'ease-in-out', fill: 'backwards' });
  swing.pause();
  onView(mirror, .25, () => swing.play());

  // Mismo orden que en index.html: caracol, osito y león.
  const gestures = [
    (toy) => toy.animate([{ transform: 'none' }, { transform: 'translateX(7%) scaleX(1.06)', offset: .3 }, { transform: 'translateX(9%)', offset: .55 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }),
    (toy) => toy.querySelector('.experience-heart').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 850 }),
    (toy) => toy.animate([{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], { duration: 850, easing: 'ease-in-out' }),
  ];
  document.querySelectorAll('.experience-shelves > li').forEach((item, index) => {
    const toy = item.querySelector('.experience-toy');
    const drop = toy.animate([
      { transform: 'translateY(-120%) rotate(-14deg)', opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: 'translateY(0) scale(1.12,.84)', opacity: 1, offset: .5, easing: 'ease-out' },
      { transform: 'translateY(-13%) scale(.95,1.06)', offset: .7, easing: 'ease-in' },
      { transform: 'translateY(0) scale(1.05,.94)', offset: .88 },
      { transform: 'none' },
    ], { duration: 780, delay: 250 + index * 190, fill: 'backwards' });
    drop.pause();
    onView(toy.parentElement, .4, () => drop.play());

    let gesture;
    item.addEventListener('pointerenter', () => {
      if (reduced.matches || drop.playState !== 'finished' || gesture?.playState === 'running') return;
      gesture = gestures[index](toy);
    });
  });
}
