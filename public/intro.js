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
  const strands = Array.from({ length: count }, (_, i) => `<i class="intro-lock" style="left:${i * width - 1}px;width:${width + 2}px;--lock:${greens[(i * 3) % 5]}"></i>`).join('');
  function add(parent, className, top, height, html = '') {
    const el = document.createElement('div');
    el.className = className;
    el.style.cssText = `top:${top}px;width:${W}px;height:${height}px`; // Ancho fijo: la barra de desplazamiento aparece a mitad de la intro.
    el.innerHTML = html;
    parent.append(el);
    return el;
  }
  // El corte es una línea recta. Debajo hay dos ventanas que se tocan en la tijera:
  // a la izquierda, el pelo ya cortado, que cede; a la derecha, el que falta por cortar.
  const slope = Math.min(.16, H * .13 / W);
  const lowerHeight = H - cutY + W * slope + 40;
  // Papel liso tras la abertura: sin él asoman trozos de la portada y el corte parece torcido.
  const paper = add(hair, 'intro-sheet intro-paper', cutY - 1, W * slope + 3);
  const upper = add(hair, 'intro-sheet', 0, cutY, strands);
  const lower = add(hair, 'intro-sheet', cutY, lowerHeight);
  const uncut = add(lower, 'intro-window', -2, lowerHeight + 2); // Monta 2 px sobre el flequillo para que no se vea la unión.
  const cut = add(lower, 'intro-window', 0, lowerHeight);
  const uncutHair = add(uncut, 'intro-sheet', 0, lowerHeight + 2, strands);
  const cutHair = add(cut, 'intro-sheet', 0, lowerHeight, strands);
  cut.style.transform = `translateX(${-W}px)`;

  const animations = [];
  const run = (el, frames, delay, duration, easing = 'linear') => {
    const animation = el.animate(frames, { delay, duration, easing, fill: 'both' });
    animations.push(animation);
    return animation;
  };
  const CUT = 720, CUT_TIME = 1050, LIFT = CUT + CUT_TIME + 40, END = LIFT + 640;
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
    // La línea se abre justo donde se cruzan las hojas; todo avanza a la vez y solo con transform.
    const speed = CUT_TIME / (to - from);
    const opens = CUT + (-8 * size - from) * speed, lasts = W * speed;
    const skew = `skewY(${-Math.atan(slope)}rad)`;
    run(uncut, [{ transform: 'translateX(0px)' }, { transform: `translateX(${W}px)` }], opens, lasts);
    run(uncutHair, [{ transform: 'translateX(0px)' }, { transform: `translateX(${-W}px)` }], opens, lasts);
    run(cut, [{ transform: `translateX(${-W}px)` }, { transform: 'translateX(0px)' }], opens, lasts);
    run(cutHair, [{ transform: `translate(${W}px, 0px) ${skew}` }, { transform: `translate(0px, ${W * slope}px) ${skew}` }], opens, lasts);
    // Ya suelta, la parte cortada cae entera y el flequillo recto sube con el logo.
    run(paper, [{ opacity: 1 }, { opacity: 0 }], opens + lasts, 260);
    run(lower, [{ transform: 'none' }, { transform: `translateY(${H - cutY + 20}px)` }], opens + lasts, 420, fall);
    run(upper, [{ transform: 'none' }, { transform: `translateY(${-cutY - 40}px)` }], LIFT + 60, 540, smooth);
    run(brand, [{ transform: 'none' }, { transform: `translateY(${-cutY - 40}px)` }], LIFT + 60, 540, smooth);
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
