import { initTransformations } from './transformations.js';
import { initGallery } from './gallery.js';
import { initSocialLinks } from './social-links.js';
import { initHeader } from './header.js';
import { initHero } from './hero.js';
import { initExperience } from './experience.js';
import { initStylist } from './stylist.js';
import { initPresentation } from './presentation.js';
import { initTour } from './tour.js';
import { initMoments } from './moments.js';
import { initClips } from './clips.js';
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
initGallery();
initTransformations();

document.querySelectorAll('[data-whatsapp]').forEach((link) => {
  const message = link.dataset.whatsappMessage || (link.dataset.service
    ? `¡Hola, Jian Salon Kids! Quisiera información para reservar ${link.dataset.service} para mi peque. ¿Qué horarios tienen disponibles?`
    : '¡Hola, Jian Salon Kids! Me gustaría reservar una cita para mi peque. ¿Qué horarios tienen disponibles?');
  link.href = getWhatsAppUrl(message);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});

initHeader();
initHero();
initExperience();
initStylist();
initPresentation();
initTour();
initMoments();
initBear();
initPinata();
initDoors();
initStore();
initSocialLinks();
initClips();
initShop();
initReviews();
initScrollAnimations();
initWhatsAppWidget();
initPromo();

document.getElementById('year').textContent = new Date().getFullYear();
