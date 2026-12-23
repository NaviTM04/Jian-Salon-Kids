// «Piñata»: se balancea con cada golpe y al tercero se rompe y descubre el vale.
const HITS = 3;
const colors = ['#e4483a', '#f0b83f', '#faf9f6', '#79c624', '#a9d56c'];
const bounce = 'cubic-bezier(.2, 1.5, .4, 1)';

function throwPaper(section, target, amount) {
  const area = section.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const x = box.left - area.left + box.width / 2;
  const y = box.top - area.top + box.height / 2;
  for (let index = 0; index < amount; index++) {
    const paper = document.createElement('i');
    paper.className = 'pinata-paper';
    paper.setAttribute('aria-hidden', 'true');
    paper.style.background = colors[index % colors.length];
    section.append(paper);
    const angle = Math.random() * Math.PI * 2;
    const force = 90 + Math.random() * 190;
    const spin = Math.random() * 900;
    const farX = x + Math.cos(angle) * force;
    paper.animate([
      { transform: `translate(${x}px, ${y}px)` },
      { transform: `translate(${farX}px, ${y + Math.sin(angle) * force - 90}px) rotate(${spin / 2}deg)`, offset: .35, easing: 'ease-in' },
      { transform: `translate(${farX + Math.cos(angle) * force * .25}px, ${y + 420}px) rotate(${spin}deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.1, .7, .4, 1)' }).onfinish = () => paper.remove();
  }
}

export function initPinata() {
  const section = document.querySelector('.pinata');
  if (!section) return;
  const drawing = section.querySelector('.pinata-drawing');
  const hanging = section.querySelector('.pinata-hanging');
  const halves = [...section.querySelectorAll('.pinata-half')];
  const ticket = section.querySelector('.pinata-ticket');
  const button = section.querySelector('.pinata-hit');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !hanging.animate;
  let hits = 0;
  let busy = false;

  const swing = (degrees, duration) => hanging.animate(
    [0, degrees, -degrees * .7, degrees * .4, -degrees * .2, 0].map((turn) => ({ transform: `rotate(${turn}deg)` })),
    { duration, easing: 'ease-in-out' },
  );
  const drop = () => hanging.animate(
    [{ transform: 'translateY(-440px)' }, { transform: 'translateY(12px)', offset: .7 }, { transform: 'none' }],
    { duration: 750, easing: 'ease-out' },
  );

  async function hit() {
    if (busy) return;
    if (hits === HITS) {
      hits = 0;
      section.classList.remove('is-broken');
      button.textContent = 'Pegarle a la piñata';
      if (!still()) drop();
      return;
    }
    hits += 1;
    const broken = hits === HITS;
    if (broken) button.textContent = 'Colgar otra piñata';
    if (still()) {
      section.classList.toggle('is-broken', broken);
      return;
    }
    throwPaper(section, drawing, broken ? 80 : 14);
    if (!broken) {
      swing(hits % 2 ? 17 : -20, 1300);
      return;
    }
    busy = true;
    section.classList.add('is-broken');
    ticket.animate([{ transform: 'scale(.4) rotate(-14deg)' }, { transform: 'none' }], { duration: 700, easing: bounce });
    await Promise.all(halves.map((half, index) => half.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${index ? 170 : -170}px, 330px) rotate(${index ? 95 : -95}deg)`, opacity: 0 },
    ], { duration: 900, easing: 'cubic-bezier(.4, 0, .9, .6)' }).finished.catch(() => {})));
    busy = false;
  }

  button.hidden = false;
  button.addEventListener('click', hit);
  hanging.addEventListener('click', hit);

  if (still() || typeof IntersectionObserver !== 'function') return;
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    if (hits) return;
    drop().onfinish = () => { if (!hits) swing(11, 2400); };
  }, { threshold: .4 });
  observer.observe(drawing);
}
