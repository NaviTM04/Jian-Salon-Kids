import { initSteppedVideo } from './stepped-video.js';

// «Paso a paso»: la línea verde avanza con el video. Los momentos están en index.html.
export function initPresentation() {
  const section = document.querySelector('.steps');
  if (!section) return;
  const list = section.querySelector('.steps-list');
  const times = initSteppedVideo({
    video: section.querySelector('video'),
    play: section.querySelector('.steps-play'),
    steps: [...list.querySelectorAll('button')],
    onStep(index, time) {
      const last = times.length - 1;
      const next = index >= 0 && index < last ? Math.max(0, (time - times[index]) / (times[index + 1] - times[index])) : 0;
      list.style.setProperty('--progress', Math.max(0, index + next) / last);
    },
  });
}
