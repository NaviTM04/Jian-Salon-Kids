// Cabecera «Tijera»: marca el apartado visible, abre el panel «Más» y el menú del móvil.
export function initHeader() {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const nav = header.querySelector('.header-nav');
  const logo = header.querySelector('.header-logo');
  const more = header.querySelector('.header-more > button');
  const panel = document.getElementById('header-panel');
  const blades = [...header.querySelectorAll('.header-blade')];
  const toggle = header.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const desktop = window.matchMedia('(min-width: 1025px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !header.animate;

  function setPanel(open) {
    if (open === !panel.hidden) return;
    panel.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    if (open && !still()) panel.animate([{ transform: 'translateY(-14px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2, 1.3, .4, 1)' });
  }
  more.addEventListener('click', () => setPanel(panel.hidden));
  panel.addEventListener('click', (event) => { if (event.target.closest('a')) setPanel(false); });
  document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.header-more')) setPanel(false); });
  more.parentElement.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !more.parentElement.contains(event.relatedTarget)) setPanel(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden) return;
    setPanel(false);
    more.focus({ preventScroll: true });
  });

  // El diálogo nativo retiene el foco, se cierra con Escape y devuelve el foco al botón.
  function closeMenu() {
    if (menu.open) menu.close();
    root.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => {
    update();
    menu.showModal();
    root.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    menu.querySelector('.is-current')?.scrollIntoView({ block: 'nearest' });
  });
  menu.addEventListener('close', closeMenu);
  menu.addEventListener('click', (event) => { if (event.target.closest('a, .menu-close')) closeMenu(); });
  window.addEventListener('pagehide', closeMenu);

  // Cada lista marca el último de sus apartados que ya se alcanzó.
  const lists = [nav, menu.querySelector('.mobile-nav')].map((list) => [...list.querySelectorAll('a[href^="#"]')]
    .map((link) => ({ link, section: document.querySelector(link.hash) }))
    .filter(({ section }) => section));
  let current;

  function moveScissors() {
    let x;
    if (desktop.matches) {
      // Al inicio espera junto al logo, sin taparlo.
      const target = nav.querySelector('.header-link.is-current');
      const box = (target || logo).getBoundingClientRect();
      x = target ? box.left + box.width / 2 : box.right + 38;
    } else {
      // Sin apartados a la vista, la tijera indica cuánto se ha leído.
      const total = Math.max(1, root.scrollHeight - window.innerHeight);
      const start = logo.getBoundingClientRect().right + 24;
      x = start + (root.clientWidth - 24 - start) * Math.min(1, Math.max(0, window.scrollY / total));
    }
    header.style.setProperty('--cut', `${Math.round(x)}px`);
  }
  function update() {
    const line = window.innerHeight * .3;
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 4;
    const [active] = lists.map((items) => {
      let found;
      let top = -Infinity;
      items.forEach((item) => {
        const itemTop = item.section.getBoundingClientRect().top;
        if ((atEnd || itemTop <= line) && itemTop > top) { found = item.link; top = itemTop; }
      });
      items.forEach(({ link }) => {
        link.classList.toggle('is-current', link === found);
        if (link === found) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      return found;
    });
    const mark = active && panel.contains(active) ? more : active;
    more.classList.toggle('is-current', mark === more);
    if (mark !== current && current !== undefined && desktop.matches && !still()) {
      blades.forEach((blade, index) => blade.animate([{ transform: 'none' }, { transform: `rotate(${index ? 15 : -15}deg)` }], { duration: 140, iterations: 6, direction: 'alternate' }));
    }
    current = mark || null;
    moveScissors();
  }
  let waiting = false;
  function request() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; update(); });
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  desktop.addEventListener('change', () => { closeMenu(); setPanel(false); request(); });
  document.fonts?.ready.then(request);
  // Las imágenes que cargan tarde mueven los apartados sin que haya desplazamiento.
  if (typeof ResizeObserver === 'function') new ResizeObserver(request).observe(document.body);
  update();
}
