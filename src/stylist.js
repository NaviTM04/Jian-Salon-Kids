// «Pregúntale»: cada pregunta enseña su respuesta en el globo. Los textos están en index.html.
export function initStylist() {
  const section = document.querySelector('.ask');
  if (!section) return;
  const bubble = section.querySelector('.ask-bubble');
  const photo = section.querySelector('.ask-photo');
  const answers = [...section.querySelectorAll('.ask-answer')];
  const buttons = [...section.querySelectorAll('.ask-questions button')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const pop = () => bubble.animate?.([
    { transform: 'scale(.6)', opacity: 0 },
    { transform: 'scale(1.03)', opacity: 1, offset: .65 },
    { transform: 'none' },
  ], { duration: 420, easing: 'ease-out', fill: 'backwards' });

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    answers.forEach((answer, position) => answer.classList.toggle('is-current', position === index));
    if (reduced.matches) return;
    pop();
    photo.animate?.([{ transform: 'none' }, { transform: 'rotate(-.7deg) translateY(-5px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  }));

  // Al llegar, el globo aparece un momento después de la foto.
  if (reduced.matches || !bubble.animate || typeof IntersectionObserver !== 'function') return;
  const entrance = pop();
  entrance.pause();
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    setTimeout(() => entrance.play(), 400);
  }, { threshold: .3 });
  observer.observe(section.querySelector('.ask-questions'));
}
