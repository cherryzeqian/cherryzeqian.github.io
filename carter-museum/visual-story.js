(() => {
  'use strict';
  for (const figure of document.querySelectorAll('.annotated-design')) {
    const controls = figure.querySelector('.story-controls');
    const caption = figure.querySelector('.story-active-caption');
    if (!controls || !caption) continue;
    const captions = {
      floor: 'A · The visible floor choices keep the current context explicit. In the live preview, changing the floor changes its map and list together.',
      number: 'B · Marker 03 on the map matches 03 beside American Roots. The number is a cross-reference, not a walking route.',
      text: 'C · American Roots has a named text card. The live preview also provides a map description and a full-size image.',
      all: 'A floor selection, a shared number, and a named card connect the planning task.'
    };
    controls.hidden = false;
    controls.addEventListener('click', event => {
      const button = event.target.closest('button[data-story-go]');
      if (!button || !controls.contains(button)) return;
      const step = button.dataset.storyGo;
      if (!(step in captions)) return;
      figure.dataset.storyStep = step;
      for (const item of controls.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === button));
      caption.textContent = captions[step];
    });
  }
})();
