// Reproduce las vistas previas de la galería solo mientras se ven en pantalla.
export function initClips() {
  const control = document.getElementById('clips-control');
  const videos = [...document.querySelectorAll('.look-clip-video')];
  if (!videos.length) { control.hidden = true; return; }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches || Boolean(navigator.connection?.saveData);
  const visible = new Set();
  const pending = new Set();

  function canPlay(video) {
    const otherVideoPlaying = [...document.querySelectorAll('video')]
      .some((other) => !videos.includes(other) && !other.paused && !other.ended);
    return !paused && visible.has(video) && document.visibilityState === 'visible'
      && !otherVideoPlaying && !document.querySelector('dialog[open]');
  }

  function sync(video) {
    if (!canPlay(video)) { video.pause(); return; }
    if (!video.paused || pending.has(video)) return;
    if (!video.hasAttribute('src') || video.error) video.src = video.dataset.src;
    pending.add(video);
    video.play().then(() => {
      pending.delete(video);
      if (!canPlay(video)) video.pause();
    }).catch((error) => {
      pending.delete(video);
      // Una petición interrumpida es normal al desplazarse rápido o abrir un menú.
      if (error.name === 'AbortError') {
        if (canPlay(video)) sync(video);
        return;
      }
      // El navegador bloqueó la reproducción automática: queda el botón para iniciarla.
      if (error.name === 'NotAllowedError') { paused = true; syncAll(); }
    });
  }

  function syncAll() {
    control.dataset.state = paused ? 'paused' : 'playing';
    control.querySelector('span:last-child').textContent = paused ? 'Reproducir videos' : 'Pausar videos';
    videos.forEach(sync);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= .35) visible.add(entry.target);
        else visible.delete(entry.target);
        sync(entry.target);
      });
    }, { threshold: [0, .35] });
    videos.forEach((video) => observer.observe(video));
  } else videos.forEach((video) => visible.add(video));

  control.addEventListener('click', () => { paused = !paused; syncAll(); });
  reducedMotion.addEventListener('change', (event) => { if (event.matches) { paused = true; syncAll(); } });
  document.addEventListener('visibilitychange', syncAll);
  // Se pausan mientras suena otro video o hay un menú o una foto abierta.
  ['play', 'pause', 'ended'].forEach((name) => document.addEventListener(name, (event) => {
    if (event.target instanceof HTMLVideoElement && !videos.includes(event.target)) syncAll();
  }, true));
  new MutationObserver(syncAll).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  syncAll();
}
