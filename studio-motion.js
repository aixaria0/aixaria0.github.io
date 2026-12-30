/* Visibility-bound choreography. Without JavaScript or consent to motion, everything stays static. */
const root = document.documentElement;
const media = matchMedia('(prefers-reduced-motion: reduce)');
const connection = navigator.connection;
const canMove = () => !media.matches && !document.hidden &&
  !connection?.saveData && root.dataset.motion === 'running';

if ('IntersectionObserver' in window) {
  const continuous = [...document.querySelectorAll('.astral-hero, .studio-visual')];
  const visible = new Set();
  const active = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
      entry.target.classList.toggle('motion-active', canMove() && visible.has(entry.target));
    }
  }, {threshold: .04});
  continuous.forEach(element => active.observe(element));

  const reveal = document.querySelectorAll(
    '.hero-core > :is(.hero-kicker,h1,.studio-byline,.hero-manifesto,.hero-description,.hero-domains,.hero-actions),' +
    '.studio-heading,.studio-feature-body,.studio-family>a,.section-heading,.metrics-heading,.project:not(.featured),' +
    '.source-note,.research-entry,.instrument,.capability-grid>*,.activity-intro,.atlas-subhead,.about-intro,.identity-heading,.identity-art'
  );
  const entering = new Set();
  const finish = element => {
    element.classList.remove('motion-entering');
    element.style.removeProperty('--entry-delay');
    entering.delete(element);
  };
  const entryObserver = new IntersectionObserver(entries => {
    let count = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entryObserver.unobserve(entry.target);
      if (!canMove()) continue;
      entry.target.style.setProperty('--entry-delay', Math.min(count++, 4) * 55 + 'ms');
      entry.target.classList.add('motion-entering');
      entering.add(entry.target);
    }
  }, {threshold: .08});
  for (const element of reveal) {
    element.addEventListener('animationend', event => {
      if (event.target === element && event.animationName === 'eclipse-arrive') finish(element);
    });
    element.addEventListener('animationcancel', event => {
      if (event.target === element && event.animationName === 'eclipse-arrive') finish(element);
    });
    // Focus/keyboard navigation always sees the final position, even during an entry transition.
    element.addEventListener('focusin', () => finish(element));
    entryObserver.observe(element);
  }
  const sync = () => {
    continuous.forEach(element => element.classList.toggle('motion-active', canMove() && visible.has(element)));
    if (!canMove()) entering.forEach(finish);
  };
  document.addEventListener('sunaria:motion', sync);
  document.addEventListener('visibilitychange', sync);
  media.addEventListener?.('change', sync);
  connection?.addEventListener?.('change', sync);
  sync();
}
