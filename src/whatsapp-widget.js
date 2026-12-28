// El mensaje sale una vez por visita y se va solo: al bajar la página o pasado este tiempo.
const DISMISSED_KEY = 'jian-whatsapp-message-dismissed';
const MESSAGE_SECONDS = 9;
const SCROLL_LIMIT = 160;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// La tijera entra por la izquierda, corta los mechones en orden y deja el corte corto.
function createHaircut(widget, still) {
  const scissors = widget.querySelector('.whatsapp-scissors');
  const halves = [...scissors.querySelectorAll('[data-half]')];
  const locks = [...widget.querySelectorAll('.whatsapp-lock')];
  const START = -4;
  const END = 66;
  const CUT_MS = 1300;
  let busy = false;

  return async function haircut() {
    if (busy || still() || !scissors.animate) return;
    busy = true;
    widget.classList.add('is-long');
    const grown = locks.map((lock, index) => lock.animate([
      { transform: 'scaleY(0)', opacity: 1 },
      { transform: 'scaleY(1.16)', opacity: 1, offset: .7 },
      { transform: 'none', opacity: 1 },
    ], { duration: 620, delay: (index * 5 % 6) * 60, easing: 'ease-out', fill: 'both' }));
    await wait(1250);

    const at = (x, y = 0) => `translate(${x}px, ${y}px)`;
    const snips = halves.map((half) => half.animate(
      [{ transform: 'none' }, { transform: `rotate(${half.dataset.half}deg)` }],
      { duration: 125, iterations: Infinity, direction: 'alternate' },
    ));
    scissors.animate([{ transform: at(-62), opacity: 0 }, { transform: at(START), opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    await wait(450);
    scissors.animate([{ transform: at(START), opacity: 1 }, { transform: at(END), opacity: 1 }], { duration: CUT_MS, fill: 'forwards' });
    const falls = locks.map((lock, index) => {
      // La punta va 24 unidades por delante del eje de la tijera.
      const delay = Math.max(0, (Number(lock.dataset.x) - 24 - START) / (END - START)) * CUT_MS;
      const side = index % 2 ? 1 : -1;
      return lock.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${side * 7}px, -13px) rotate(${side * 24}deg)`, opacity: 1, offset: .3, easing: 'ease-in' },
        { transform: `translate(${side * 24 - 14}px, 62px) rotate(${side * 130}deg)`, opacity: 0 },
      ], { duration: 780, delay, easing: 'ease-out', fill: 'forwards' });
    });
    await wait(CUT_MS);
    scissors.animate([{ transform: at(END), opacity: 1 }, { transform: at(END + 6, -26), opacity: 0 }], { duration: 320, fill: 'forwards' });
    await wait(560);
    widget.classList.remove('is-long');
    // Sin animaciones pendientes, el dibujo vuelve a su estado normal: pelo corto.
    [...grown, ...falls, ...snips, ...scissors.getAnimations()].forEach((animation) => animation.cancel());
    busy = false;
  };
}

export function initWhatsAppWidget() {
  const widget = document.querySelector('.whatsapp-widget');
  const message = document.getElementById('whatsapp-message');
  const button = widget.querySelector('.floating-whatsapp');
  const close = widget.querySelector('.whatsapp-message-close');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const haircut = createHaircut(widget, () => preference.matches);
  let dismissed = false;
  let started = false;
  let timer;
  let leaving;
  try { dismissed = sessionStorage.getItem(DISMISSED_KEY) === '1'; } catch { /* Storage may be disabled. */ }

  async function start() {
    timer = undefined;
    started = true;
    await haircut();
    // Si ya están leyendo la página, no se interrumpe.
    if (dismissed || window.scrollY > SCROLL_LIMIT) return;
    message.hidden = false;
    button.setAttribute('aria-describedby', 'whatsapp-message-text');
    window.addEventListener('scroll', onScroll, { passive: true });
    leaveSoon();
  }

  function dismiss() {
    clearTimeout(leaving);
    window.removeEventListener('scroll', onScroll);
    dismissed = true;
    message.hidden = true;
    button.removeAttribute('aria-describedby');
    try { sessionStorage.setItem(DISMISSED_KEY, '1'); } catch { /* Se cierra igual. */ }
  }
  function onScroll() { if (window.scrollY > SCROLL_LIMIT) dismiss(); }
  // No se va mientras lo señalan o tiene el foco del teclado.
  function leaveSoon() {
    leaving = setTimeout(() => {
      if (message.matches(':hover, :focus-within')) leaveSoon();
      else dismiss();
    }, MESSAGE_SECONDS * 1000);
  }

  function update() {
    const covered = Boolean(document.querySelector('dialog[open]'));
    widget.classList.toggle('is-covered', covered);
    if (covered || document.visibilityState !== 'visible') {
      clearTimeout(timer);
      timer = undefined;
      return;
    }
    // Primero terminan la bienvenida y las animaciones de la portada.
    if (!started && !timer) timer = setTimeout(start, 1000);
  }

  button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse' && started) haircut(); });
  button.addEventListener('focus', () => { if (started && button.matches(':focus-visible')) haircut(); });
  close.addEventListener('click', () => {
    const restoreFocus = message.contains(document.activeElement);
    dismiss();
    if (restoreFocus) button.focus({ preventScroll: true });
  });
  new MutationObserver(update).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'], childList: true });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  window.addEventListener('pagehide', () => { clearTimeout(timer); timer = undefined; });
  update();
}
