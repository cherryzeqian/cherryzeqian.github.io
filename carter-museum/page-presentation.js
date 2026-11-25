(() => {
  'use strict';
  const figure = document.querySelector('.page-presentation');
  if (!figure) return;
  const controls = figure.querySelector('.presentation-controls');
  const frames = [...figure.querySelectorAll('.original-page-viewport')];
  let view = 'map';
  function showView(next) {
    view = next;
    for (const frame of frames) {
      const image = frame.querySelector('img');
      const scale = image.clientWidth / Number(image.getAttribute('width'));
      frame.scrollTop = next === 'map' ? Number(frame.dataset.mapOffset) * scale : 0;
    }
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.pageView === next));
    }
  }
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-page-view]');
    if (button && controls.contains(button)) showView(button.dataset.pageView);
  });
  for (const image of figure.querySelectorAll('img')) image.addEventListener('load', () => showView(view));
  addEventListener('resize', () => showView(view));
  requestAnimationFrame(() => showView(view));
})();
