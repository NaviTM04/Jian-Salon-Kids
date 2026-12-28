import { openViewer } from './viewer.js';

// Un video con paradas: cada botón (data-time, en segundos) lo lleva a su momento
// y `onStep(index, time)` avisa por cuál va. Lo usan la presentación y el recorrido.
export function initSteppedVideo({ video, play, steps, onStep }) {
  const times = steps.map((step) => Number(step.dataset.time));

  // «Agrandar» usa el visor de la página: la pantalla completa del navegador no funciona en todas partes.
  const enlarge = document.createElement('button');
  enlarge.type = 'button';
  enlarge.className = 'video-enlarge';
  enlarge.textContent = 'Agrandar';
  enlarge.setAttribute('aria-label', `Agrandar video: ${video.getAttribute('aria-label')}`);
  enlarge.addEventListener('click', () => {
    video.pause();
    const item = { video: video.currentSrc || video.querySelector('source').src, poster: video.poster, title: video.getAttribute('aria-label'), time: video.currentTime };
    openViewer([item], 0, enlarge, (time) => {
      if (!time) return;
      video.controls = true;
      play.hidden = true;
      if (video.readyState) video.currentTime = time;
      else {
        video.addEventListener('loadedmetadata', () => { video.currentTime = time; }, { once: true });
        video.preload = 'metadata';
        video.load();
      }
    });
  });
  video.controlsList?.add('nofullscreen');
  video.after(enlarge);

  // Sin JavaScript quedan los controles del navegador; con él, primero se ve el botón.
  video.controls = false;
  play.hidden = false;

  function mark(time) {
    const index = times.findLastIndex((start) => time >= start - .3);
    steps.forEach((step, position) => {
      step.classList.toggle('is-done', position < index);
      if (position === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    onStep?.(index, time);
  }

  function start(time) {
    if (time !== undefined) {
      const seek = () => { video.currentTime = time; };
      if (video.readyState) seek();
      else video.addEventListener('loadedmetadata', seek, { once: true });
      mark(time);
    }
    video.controls = true;
    play.hidden = true;
    video.play().catch(() => {});
  }

  play.addEventListener('click', () => { start(); video.focus({ preventScroll: true }); });
  steps.forEach((step, index) => step.addEventListener('click', () => {
    start(times[index]);
    // En el móvil las paradas quedan lejos del video: lleva la página hasta él.
    const box = video.getBoundingClientRect();
    if (box.top < 0 || box.bottom > window.innerHeight) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      video.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    }
  }));
  video.addEventListener('timeupdate', () => { if (!video.seeking && video.currentTime) mark(video.currentTime); });

  // Nunca suenan dos videos a la vez.
  document.addEventListener('play', (event) => {
    if (event.target !== video && !event.target.muted) video.pause();
  }, true);

  return times;
}
