/* Reference-inspired choreography: title leads, content follows, cards flow. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const title = document.querySelector('.story-title');
  const marquee = document.querySelector('.marquee');
  const toggle = document.querySelector('.motion-toggle');
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion-ready');
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      reveal.unobserve(entry.target);
    }
  }, {threshold: .12});
  [title, ...document.querySelectorAll('[data-reveal]')].forEach(el => reveal.observe(el));
  let visible = false;
  let paused = false;
  const sync = () => {
    marquee.classList.toggle('running', visible && !document.hidden && !reduced.matches);
    marquee.classList.toggle('paused', paused);
    toggle.hidden = reduced.matches;
    toggle.textContent = paused ? 'Play cards' : 'Pause cards';
    toggle.setAttribute('aria-pressed', String(paused));
  };
  const watch = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  });
  watch.observe(marquee);
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
