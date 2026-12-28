// «Fachada»: baja el toldo, se enciende de noche y un peque saluda al tocar la puerta.
import { hourLabel, hours, limaTime, openStatus } from './hours.js';

const NIGHT_STARTS = 18;
const NIGHT_ENDS = 6;
const swing = (...degrees) => degrees.map((value) => ({ transform: `rotate(${value}deg)` }));

// Luces, estado y cartel de la puerta según la hora de Lima.
function showTime(section) {
  let now;
  try { now = limaTime(); } catch { return; }
  section.classList.toggle('is-night', now.hour >= NIGHT_STARTS || now.hour < NIGHT_ENDS);
  const status = document.getElementById('store-status');
  const { open, text } = openStatus(now);
  status.textContent = text;
  status.classList.toggle('is-open-now', open);
  status.hidden = false;
  section.querySelector('.store-closes').textContent = `a ${hourLabel(hours[now.day].close)}`;
}

function onceVisible(element, threshold, action) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    action();
  }, { threshold });
  observer.observe(element);
}

function paused(element, frames, options) {
  const animation = element.animate(frames, { fill: 'backwards', ...options });
  animation.pause();
  return animation;
}

export function initStore() {
  const section = document.querySelector('.store');
  if (!section) return;
  const art = section.querySelector('.store-art');
  const kid = section.querySelector('.store-kid');
  const button = section.querySelector('.store-knock');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !section.animate;
  const label = button.textContent;
  let timer;

  showTime(section);
  setInterval(() => showTime(section), 60_000);

  function close() {
    clearTimeout(timer);
    art.classList.remove('is-open');
    button.textContent = label;
  }
  function knock() {
    if (art.classList.contains('is-open')) { close(); return; }
    art.classList.add('is-open');
    button.textContent = '¡Hola, peque!';
    timer = setTimeout(close, 4500);
    if (still()) return;
    kid.animate([{ transform: 'translateY(60px)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
    kid.querySelector('.store-hand').animate(swing(0, 16, -10, 16, -10, 0), { duration: 1300, delay: 350 });
  }
  button.hidden = false;
  button.addEventListener('click', knock);
  section.querySelector('.store-door').addEventListener('click', knock);

  if (still() || typeof IntersectionObserver !== 'function') return;
  const awning = paused(section.querySelector('.store-awning'), [{ transform: 'scaleY(.09)' }, { transform: 'scaleY(1.1)', offset: .7 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
  onceVisible(art, .35, () => {
    awning.play();
    section.querySelector('.store-sign').animate(swing(0, 16, -12, 8, -4, 0), { duration: 1900, delay: 500, easing: 'ease-in-out' });
  });

  const street = document.querySelector('.street');
  const car = street?.querySelector('.street-car');
  if (!car) return;
  const drive = { duration: 2600, easing: 'cubic-bezier(.2, .7, .3, 1)' };
  const ride = [
    paused(car, [{ transform: 'translateX(calc(-62vw - 170px))' }, { transform: 'none' }], drive),
    ...[...car.querySelectorAll('.street-wheel')].map((wheel) => paused(wheel, swing(-1400, 0), drive)),
  ];
  onceVisible(street.querySelector('.street-line'), .5, () => ride.forEach((animation) => animation.play()));
}
