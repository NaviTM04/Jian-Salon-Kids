// Portada «Recorte». La onda coincide con las formas #hero-cut-wide y #hero-cut-narrow de index.html.
const WAVES = Math.PI * 3.2;
const REST = .8;

export function initHero() {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const scene = hero.querySelector('.hero-scene');
  const scissors = hero.querySelector('.hero-scissors');
  const [upper, lower] = scissors.querySelectorAll('.hero-blade');
  const body = scissors.firstElementChild;
  const paper = hero.querySelector('.hero-paper');
  const guide = hero.querySelector('.hero-guide');
  const edge = hero.querySelector('.hero-edge:not(.hero-guide)');
  const narrow = window.matchMedia('(max-width: 860px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let position = -.2;
  let target = REST;
  let frame = 0;
  let ready = false;

  function point(t) {
    const wave = Math.sin(t * WAVES);
    return narrow.matches
      ? [t * scene.clientWidth, (.045 + .025 * wave) * scene.clientHeight]
      : [(.05 + .036 * wave) * scene.clientWidth, t * scene.clientHeight];
  }
  function place(t, opening) {
    const [x, y] = point(t);
    const [nextX, nextY] = point(t + .01);
    const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
    body.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${narrow.matches ? .62 : .95})`);
    upper.setAttribute('transform', `rotate(${-opening})`);
    lower.setAttribute('transform', `rotate(${opening})`);
    scissors.style.visibility = 'visible';
  }

  function follow() {
    const distance = target - position;
    position += distance * .09;
    place(position, 5 + 14 * Math.abs(Math.cos(position * 22)));
    frame = Math.abs(distance) > .001 ? requestAnimationFrame(follow) : 0;
  }
  function rideTo(t) {
    target = t;
    if (reduced.matches) { position = t; place(t, 12); return; }
    if (!frame) frame = requestAnimationFrame(follow);
  }
  function settle() {
    ready = true;
    rideTo(REST);
  }

  function cutPaper() {
    const start = performance.now() + 150;
    function step(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 1100));
      const eased = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      const t = -.15 + 1.35 * eased;
      place(t, 3 + 16 * Math.abs(Math.cos(p * Math.PI * 5)));
      const left = Math.min(100, Math.max(0, 100 - t * 100));
      edge.style.clipPath = narrow.matches ? `inset(-20px ${left}% -20px 0)` : `inset(0 -20px ${left}% -20px)`;
      if (p < 1) { requestAnimationFrame(step); return; }

      guide.style.display = 'none';
      paper.style.transformOrigin = narrow.matches ? '0 100%' : '50% 0';
      const fall = narrow.matches ? 'translateY(115%) rotate(7deg)' : 'translate(50%, 115%) rotate(16deg)';
      paper.animate([{ transform: 'none' }, { transform: fall }], { duration: 760, easing: 'cubic-bezier(.5,0,.85,.5)', fill: 'forwards' })
        .onfinish = () => {
          root.classList.remove('hero-cut');
          edge.style.removeProperty('clip-path');
        };
      position = 1.2;
      setTimeout(settle, 420);
    }
    requestAnimationFrame(step);
  }

  if (reduced.matches) {
    root.classList.remove('hero-cut');
    position = REST;
    settle();
  } else if (root.classList.contains('hero-cut')) cutPaper();
  // Tras la intro la foto ya está a la vista: la tijera solo baja por el borde.
  else if (document.getElementById('page-loader')) window.addEventListener('jian:intro-end', settle, { once: true });
  else settle();

  hero.addEventListener('pointermove', (event) => {
    if (!ready || event.pointerType !== 'mouse') return;
    const box = scene.getBoundingClientRect();
    const t = narrow.matches ? (event.clientX - box.left) / box.width : (event.clientY - box.top) / box.height;
    rideTo(Math.min(.92, Math.max(.06, t)));
  });
  new ResizeObserver(() => { if (ready && !frame) place(position, 12); }).observe(scene);
}
