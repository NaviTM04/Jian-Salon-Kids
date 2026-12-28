import { initTransformations } from './transformations.js';
import { initGallery } from './gallery.js';
import { initViewer } from './viewer.js';
import { initSocialLinks } from './social-links.js';
import { initHeader } from './header.js';
import { initHero } from './hero.js';
import { initExperience } from './experience.js';
import { initStylist } from './stylist.js';
import { initPresentation } from './presentation.js';
import { initTour } from './tour.js';
import { initMoments } from './moments.js';
import { initClips } from './clips.js';
import { initEarrings } from './earrings.js';
import { initBear } from './bear.js';
import { initPinata } from './pinata.js';
import { initPromo } from './promo.js';
import { initDoors } from './doors.js';
import { initStore } from './store.js';
import { initShop } from './shop.js';
import { initReviews } from './reviews.js';
import { initScrollAnimations } from './scroll-animations.js';
import { initWhatsAppWidget } from './whatsapp-widget.js';
import { getWhatsAppUrl } from './whatsapp.js';
import { createIcons, ArrowUpRight, ArrowDown, ArrowRight, MessageCircle, X, Plus, ChevronLeft, ChevronRight } from 'lucide';

const icons = { ArrowUpRight, ArrowDown, ArrowRight, MessageCircle, X, Plus, ChevronLeft, ChevronRight };
createIcons({ icons, attrs: { 'stroke-width': 1.7 } });
document.querySelectorAll('[data-whatsapp]').forEach((link) => {
  const message = link.dataset.whatsappMessage || (link.dataset.service
    ? `¡Hola, Jian Salón Kids! Quisiera información para reservar ${link.dataset.service} para mi peque. ¿Qué horarios tienen disponibles?`
    : '¡Hola, Jian Salón Kids! Me gustaría reservar una cita para mi peque. ¿Qué horarios tienen disponibles?');
  link.href = getWhatsAppUrl(message);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});

// Cada apartado arranca por separado: si uno falla, los demás y las reservas siguen funcionando.
[
  initViewer, initGallery, initTransformations, initHeader, initHero, initExperience,
  initStylist, initPresentation, initTour, initMoments, initEarrings, initBear,
  initPinata, initDoors, initStore, initSocialLinks, initClips,
  initShop, initReviews, initScrollAnimations, initWhatsAppWidget, initPromo,
].forEach((init) => {
  try { init(); } catch (error) { console.error(`No se pudo iniciar ${init.name}`, error); }
});

document.getElementById('year').textContent = new Date().getFullYear();
