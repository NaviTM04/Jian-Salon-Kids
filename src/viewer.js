// Visor de fotos y videos: se abre sobre la página, sin salir de ella.
let elements;
let items = [];
let current = 0;
let opener;
let scrollOverflow = '';
let whenClosed;

function stopVideo() {
  const { video } = elements;
  video.pause();
  if (!video.hasAttribute('src')) return;
  video.removeAttribute('src');
  video.load();
}

function show(index) {
  const { image, video, title, note, position, contact, previous, next } = elements;
  current = (index + items.length) % items.length;
  const item = items[current];
  stopVideo();
  image.hidden = Boolean(item.video);
  video.hidden = !item.video;
  if (item.video) {
    image.removeAttribute('src');
    video.poster = item.poster || '';
    video.setAttribute('aria-label', item.title);
    video.src = item.video;
    if (item.time) video.addEventListener('loadedmetadata', () => { video.currentTime = item.time; }, { once: true });
    video.play().catch(() => { /* Quedan los controles para iniciarlo. */ });
  } else {
    image.src = item.src;
    image.alt = item.alt || item.title;
  }
  title.textContent = item.title;
  note.textContent = item.note || '';
  note.hidden = !item.note;
  position.textContent = items.length > 1 ? `${current + 1} de ${items.length}` : '';
  previous.hidden = next.hidden = items.length < 2;
  contact.hidden = !item.contact;
  if (item.contact) contact.href = item.contact;
}

// `onClose` recibe el segundo en que quedó el video, para seguir desde ahí.
export function openViewer(list, index, button, onClose) {
  if (!elements) return;
  items = list;
  opener = button;
  whenClosed = onClose;
  // Los productos van sobre blanco, como en sus fotos.
  elements.dialog.classList.toggle('is-product', Boolean(list[index].contact));
  scrollOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  elements.dialog.showModal();
  show(index);
}

export function initViewer() {
  const get = (id) => document.getElementById(`look-${id}`);
  const names = ['dialog', 'image', 'video', 'title', 'position', 'contact', 'previous', 'next', 'close'];
  elements = Object.fromEntries(names.map((name) => [name, get(name)]));
  elements.note = get('description');
  const { dialog, video, previous, next, close } = elements;

  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (event) => {
    // Con el video enfocado, las flechas lo adelantan o retroceden.
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.target === video || items.length < 2) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = scrollOverflow;
    const { currentTime, ended } = video;
    stopVideo();
    whenClosed?.(ended ? 0 : currentTime);
    whenClosed = undefined;
    elements.image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
}
