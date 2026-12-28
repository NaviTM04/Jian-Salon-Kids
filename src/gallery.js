import { looks, lookClips } from './gallery-data.js';
import { initRide } from './ride.js';
import { openViewer } from './viewer.js';

const categories = { cortes: 'Cortes', momentos: 'Momentos felices', salon: 'Nuestro salón' };

// Un video después de la primera foto y luego cada dos fotos.
function galleryItems() {
  const clips = lookClips.map((clip) => ({ ...clip, video: clip.fullSrc }));
  const items = [];
  looks.forEach((look, index) => {
    items.push({ ...look, note: look.illustrative ? 'Foto ilustrativa de inspiración. No es un trabajo del salón.' : categories[look.category] });
    if (index % 2 === 0 && clips.length) items.push(clips.shift());
  });
  return [...items, ...clips];
}

export function initGallery() {
  const items = galleryItems();
  initRide(items, (index, button) => openViewer(items, index, button));
}
