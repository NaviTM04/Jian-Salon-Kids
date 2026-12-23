// Intro «Corte»: sale cada vez que se carga la página.
(() => {
  const root = document.documentElement;
  const loader = document.getElementById('page-loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof loader.showModal !== 'function' || !loader.animate || reduced) {
    loader.remove();
    // Sin intro, la portada hace su propia entrada: la tijera recorta el papel (src/hero.js).
    if (!reduced && loader.animate) root.classList.add('hero-cut');
    return;
  }

  root.classList.add('is-loading');
  loader.showModal();
  const W = loader.clientWidth, H = loader.clientHeight;
  const count = Math.min(28, Math.max(9, Math.round(W / 52)));
  const width = W / count;
  const cutY = Math.round(H * .66);
  const size = Math.min(1.5, Math.max(.95, W / 800));
  const greens = ['#79c624', '#71ba20', '#81ce2c', '#75c022', '#7dca28'];
  const hair = document.getElementById('intro-hair');
  const upper = [], lower = [];
  function lock(i, top, height, clip) {
    const el = document.createElement('div');
    el.className = 'intro-lock';
    el.style.cssText = `left:${i * width - 1.5}px;width:${width + 3}px;top:${top}px;height:${height}px;--lock:${greens[(i * 3) % 5]};clip-path:polygon(${clip})`;
    hair.append(el);
    return el;
  }
  for (let i = 0; i < count; i++) {
    const y = cutY + ((i * 7) % 5 - 2) * 3;
    const slant = 10 + (i * 11) % 4 * 6;
    const [left, right] = i % 3 === 1 ? [0, slant] : [slant, 0];
    const tip = i % 3 === 1 ? 25 : 75;
    lower.push(lock(i, y - 32, (H - y) * 1.5 + 66, `0 ${28 - left}px,100% ${28 - right}px,100% 78%,${tip}% 100%,0 82%`));
    upper.push(lock(i, -40, y + 41, `0 0,100% 0,100% calc(100% - ${right}px),0 calc(100% - ${left}px)`));
  }

  const animations = [];
  const run = (el, frames, delay, duration, easing = 'linear') => {
    const animation = el.animate(frames, { delay, duration, easing, fill: 'both' });
    animations.push(animation);
    return animation;
  };
  const CUT = 720, CUT_TIME = 1050, LIFT = CUT + CUT_TIME + 60, END = LIFT + 830;
  const smooth = 'cubic-bezier(.7,0,.2,1)', fall = 'cubic-bezier(.55,0,.9,.45)';
  const brand = loader.querySelector('.intro-brand');
  const scissors = loader.querySelector('.intro-scissors');
  let started = false, closed = false, readyTimer;

  // Al quitar is-loading, la portada se prepara bajo el pelo antes de que caiga.
  const preparePage = () => root.classList.remove('is-loading');
  function finish() {
    if (closed) return;
    closed = true;
    clearTimeout(readyTimer);
    preparePage();
    if (loader.open) loader.close();
    loader.remove();
    window.removeEventListener('pagehide', finish);
    window.dispatchEvent(new Event('jian:intro-end'));
  }
  function start() {
    if (started || closed) return;
    started = true;
    clearTimeout(readyTimer);
    run(brand.children[0], [{ transform: 'scale(.8)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], 60, 480, 'cubic-bezier(.3,1.5,.5,1)');
    run(brand.children[1], [{ opacity: 0 }, { opacity: 1 }], 380, 300);

    document.getElementById('intro-scissors-size').setAttribute('transform', `scale(${size})`);
    const from = -110 * size, to = W + 110 * size;
    scissors.style.visibility = 'visible';
    run(scissors, [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], CUT, CUT_TIME);
    loader.querySelectorAll('.intro-blade').forEach((blade, i) => {
      const sign = i ? 1 : -1;
      run(blade, Array.from({ length: 12 }, (_, n) => ({ transform: `rotate(${sign * (n % 2 ? 2 : 19)}deg)` })), CUT, CUT_TIME);
    });
    lower.forEach((el, i) => {
      const at = CUT + CUT_TIME * ((i + .8) * width - 40 * size - from) / (to - from);
      run(el, [{ transform: 'none' }, { transform: `translateY(${H * .75}px) rotate(${((i * 5) % 7 - 3) * 5}deg)` }], at, 520, fall);
    });
    upper.forEach((el, i) => {
      run(el, [{ transform: 'none' }, { transform: `translateY(${-cutY - 60}px)` }], LIFT + Math.abs(i - (count - 1) / 2) / count * 520, 560, smooth);
    });
    run(brand, [{ transform: 'none' }, { transform: `translateY(${-cutY - 40}px)` }], LIFT, 540, smooth);
    run(hair, [{ opacity: 1 }, { opacity: 1 }], 0, CUT - 200).onfinish = preparePage;
    run(loader, [{ opacity: 1 }, { opacity: 1 }], 0, END).onfinish = finish;
  }
  // Un toque, un clic o una tecla adelantan la intro hasta que se levanta el flequillo.
  function skip(event) {
    event.preventDefault();
    if (!started) return finish();
    preparePage();
    animations.forEach((animation) => { if (animation.currentTime < LIFT) animation.currentTime = LIFT; });
  }
  loader.addEventListener('click', skip);
  loader.addEventListener('keydown', skip);
  loader.addEventListener('cancel', skip);
  loader.addEventListener('wheel', (event) => event.preventDefault(), { passive: false });
  window.addEventListener('pagehide', finish, { once: true });

  // Empieza con el logo y la página listos; como mucho espera 1,5 s.
  readyTimer = setTimeout(start, 1500);
  Promise.all([
    brand.children[0].decode().catch(() => {}),
    new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true })),
  ]).then(start);
})();
