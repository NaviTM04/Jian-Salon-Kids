// Anuncio de cumpleaños. Sale como mucho una vez por visita y descansa unos días si se cierra.
const DELAY_SECONDS = 25; // Tiempo con la página a la vista antes de aparecer.
const REST_DAYS = 3; // Días sin volver a salir tras cerrarlo o consultarlo.

const SEEN_KEY = 'jian-promo-seen';
const CLOSED_KEY = 'jian-promo-closed';
const DAY = 24 * 60 * 60 * 1000;

function canShow() {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
    const closed = Number(localStorage.getItem(CLOSED_KEY));
    return !closed || Date.now() - closed > REST_DAYS * DAY;
  } catch {
    return true; // Sin almacenamiento sale una vez por carga.
  }
}

export function initPromo() {
  const promo = document.getElementById('promo');
  const birthday = document.getElementById('cumpleanos');
  if (!promo || !birthday || !canShow()) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 760px)');
  // Reutiliza el dibujo del apartado.
  const drawing = birthday.querySelector('.pinata-drawing').cloneNode(true);
  drawing.removeAttribute('class');
  promo.prepend(drawing);

  const birthdayInView = () => {
    const box = birthday.getBoundingClientRect();
    return box.top < window.innerHeight && box.bottom > 0;
  };
  // Nunca sobre la intro, el menú, la foto ampliada ni el propio apartado.
  const blocked = () => document.visibilityState !== 'visible'
    || Boolean(document.querySelector('dialog[open]')) || birthdayInView();

  async function hide() {
    if (promo.hidden) return;
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('keydown', onKey);
    if (!reduced.matches && promo.animate) {
      await promo.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(40px) scale(.94)' }], { duration: 200, easing: 'ease-in' }).finished.catch(() => {});
    }
    promo.hidden = true;
  }
  function close() {
    try { localStorage.setItem(CLOSED_KEY, String(Date.now())); } catch { /* Se cierra igual. */ }
    hide();
  }
  // Al llegar al apartado ya no hace falta, pero no cuenta como cerrado.
  function onScroll() { if (birthdayInView()) hide(); }
  function onKey(event) { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) close(); }

  function show() {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* Sale igual. */ }
    promo.hidden = false;
    // En el móvil ocuparían el mismo sitio.
    const message = document.getElementById('whatsapp-message');
    if (narrow.matches && message) message.hidden = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    if (reduced.matches || !promo.animate) return;
    promo.animate([
      { transform: 'translateY(-110vh) rotate(-9deg)' },
      { transform: 'translateY(0) rotate(5deg)', offset: .55 },
      { transform: 'rotate(-3deg)', offset: .78 },
      { transform: 'none' },
    ], { duration: 1150, easing: 'ease-out' });
  }

  promo.querySelector('.promo-close').addEventListener('click', close);
  promo.querySelector('a').addEventListener('click', close);

  let seconds = 0;
  const clock = setInterval(() => {
    if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) return;
    seconds += 1;
    if (seconds < DELAY_SECONDS || blocked()) return;
    clearInterval(clock);
    show();
  }, 1000);
}
