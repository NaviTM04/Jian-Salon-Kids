import { looks } from './gallery-data.js';
import { initRide } from './ride.js';

const categories = { cortes: 'Cortes', momentos: 'Momentos felices', salon: 'Nuestro salón' };

export function initGallery() {
  const dialog = document.getElementById('look-dialog');
  const image = document.getElementById('look-image');
  const previous = document.getElementById('look-previous');
  const next = document.getElementById('look-next');
  let currentIndex = 0;
  let opener;
  let scrollOverflow = '';

  function showPhoto(index) {
    currentIndex = (index + looks.length) % looks.length;
    const look = looks[currentIndex];
    image.src = look.src;
    image.alt = look.alt;
    document.getElementById('look-title').textContent = look.title;
    document.getElementById('look-description').textContent = look.illustrative
      ? 'Foto ilustrativa de inspiración · No es un trabajo del salón.'
      : categories[look.category];
    document.getElementById('look-position').textContent = `${currentIndex + 1} / ${looks.length}`;
    previous.hidden = next.hidden = looks.length < 2;
  }

  function openPhoto(index, button) {
    opener = button;
    showPhoto(index);
    scrollOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
  }

  document.getElementById('look-close').addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => showPhoto(currentIndex - 1));
  next.addEventListener('click', () => showPhoto(currentIndex + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = scrollOverflow;
    image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });

  initRide(openPhoto);
}
