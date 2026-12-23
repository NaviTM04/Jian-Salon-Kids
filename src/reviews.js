import { familyReviews, reviewSettings } from './reviews-data.js';
import { getWhatsAppUrl } from './whatsapp.js';

export function getApprovedReviews(reviews) {
  return reviews.filter((review) => review && review.approved === true
    && typeof review.author === 'string' && review.author.trim()
    && typeof review.text === 'string' && review.text.trim());
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

const GREETING = '¡Hola, Jian Salón Kids! Quiero compartir mi experiencia. ';
const wait = (time) => new Promise((resolve) => { setTimeout(resolve, time); });

function initFaces(section) {
  const write = section.querySelector('[data-review-write]');
  const big = section.querySelector('.mood-big');
  const buttons = [...section.querySelectorAll('[data-mood]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let chosen = null;
  let touched = false;

  const show = (button) => {
    big.replaceChildren(button.querySelector('svg').cloneNode(true));
    if (reduced.matches || !big.animate) return;
    big.animate([
      { transform: 'scale(.72) rotate(-14deg)' },
      { transform: 'scale(1.09) rotate(5deg)', offset: .6 },
      { transform: 'none' },
    ], { duration: 430, easing: 'ease-out' });
  };

  write.href = getWhatsAppUrl(GREETING);
  buttons.forEach((button) => button.addEventListener('click', () => {
    touched = true;
    // Tocar la carita elegida la quita del mensaje.
    chosen = chosen === button ? null : button;
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === chosen)));
    write.href = getWhatsAppUrl(GREETING + (chosen ? `${chosen.dataset.mood} ` : ''));
    show(chosen || buttons[0]);
  }));

  if (reduced.matches || !big.animate || typeof IntersectionObserver !== 'function') return;
  const bounce = 'cubic-bezier(.2, 1.4, .4, 1)';
  const entrance = buttons.map((button, index) => button.querySelector('svg').animate(
    [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'none' }],
    { duration: 460, delay: 150 + index * 110, easing: bounce, fill: 'backwards' },
  ));
  entrance.push(big.animate(
    [{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'none' }],
    { duration: 600, delay: 700, easing: bounce, fill: 'backwards' },
  ));
  entrance.forEach((animation) => animation.pause());
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    entrance.forEach((animation) => animation.play());
    await wait(1200);
    // La carita grande enseña cada gesto una vez, salvo que ya hayan elegido.
    for (const button of [...buttons.slice(1), buttons[0]]) {
      await wait(900);
      if (touched) return;
      show(button);
    }
  }, { threshold: .4 });
  observer.observe(section.querySelector('.mood-faces'));
}

export function initReviews(items = familyReviews) {
  const section = document.querySelector('.mood');
  if (!section) return;
  initFaces(section);

  // El segundo enlace lleva a Google: a escribir la reseña, a la ficha o, si no hay, a la ubicación.
  const profile = section.querySelector('[data-review-profile]');
  const writeUrl = safeUrl(reviewSettings.writeReviewUrl);
  const profileUrl = safeUrl(reviewSettings.profileUrl);
  const locationUrl = safeUrl(reviewSettings.locationUrl);
  if (writeUrl || profileUrl || locationUrl) profile.href = writeUrl || profileUrl || locationUrl;
  if (writeUrl) profile.textContent = 'Escribir reseña en Google';
  else if (profileUrl) profile.textContent = 'Ver ficha y opiniones';

  const approved = getApprovedReviews(items);
  const published = document.getElementById('reviews-published');
  published.hidden = approved.length === 0;
  if (!approved.length) return;
  const grid = document.getElementById('reviews-grid');
  const more = document.getElementById('reviews-more');
  let limit = 3;

  function render() {
    grid.replaceChildren();
    approved.slice(0, limit).forEach((review) => {
      const card = document.createElement('figure');
      card.className = 'family-review-card';
      if (Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) {
        const rating = document.createElement('div');
        rating.className = 'family-review-rating';
        rating.setAttribute('role', 'img');
        rating.setAttribute('aria-label', `${review.rating} de 5 estrellas`);
        for (let i = 1; i <= 5; i++) {
          const star = document.createElement('span');
          star.textContent = i <= review.rating ? '★' : '☆';
          star.setAttribute('aria-hidden', 'true');
          rating.append(star);
        }
        card.append(rating);
      }
      const quote = document.createElement('blockquote');
      const sourceUrl = safeUrl(review.sourceUrl);
      if (sourceUrl) quote.cite = sourceUrl;
      quote.textContent = review.text;
      const caption = document.createElement('figcaption');
      const initial = document.createElement('span');
      initial.className = 'family-review-initial';
      initial.textContent = review.author.trim().slice(0, 1).toLocaleUpperCase('es');
      initial.setAttribute('aria-hidden', 'true');
      const identity = document.createElement('span');
      const author = document.createElement('strong');
      author.textContent = review.author;
      const source = document.createElement('small');
      source.textContent = review.source || 'Testimonio compartido';
      identity.append(author, source);
      caption.append(initial, identity);
      card.append(quote, caption);
      if (sourceUrl) {
        const original = document.createElement('a');
        original.className = 'family-review-original';
        original.href = sourceUrl;
        original.target = '_blank';
        original.rel = 'noopener noreferrer';
        original.textContent = 'Ver opinión original ↗';
        original.setAttribute('aria-label', `Ver opinión original de ${review.author}`);
        card.append(original);
      }
      grid.append(card);
    });
    more.hidden = limit >= approved.length;
  }
  more.addEventListener('click', () => {
    limit += 3;
    render();
    if (more.hidden) grid.lastElementChild?.querySelector('a')?.focus({ preventScroll: true });
  });
  render();
}
