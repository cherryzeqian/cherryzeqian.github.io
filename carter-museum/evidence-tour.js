/* Evidence highlights explain original artifacts without changing their content. */
(() => {
  'use strict';
  for (const figure of document.querySelectorAll('[data-evidence-tour]')) {
    const buttons = [...figure.querySelectorAll('[data-evidence-step]')];
    const marks = [...figure.querySelectorAll('[data-evidence-mark]')];
    if (!buttons.length || buttons.some(button => !marks.some(mark => mark.dataset.evidenceMark === button.dataset.evidenceStep))) continue;
    for (const heading of figure.querySelectorAll('.tour-fallback')) heading.hidden = true;
    for (const button of buttons) {
      button.hidden = false;
      button.addEventListener('click', () => {
        const step = button.dataset.evidenceStep;
        const selected = button.getAttribute('aria-pressed') !== 'true';
        for (const other of buttons) other.setAttribute('aria-pressed', String(selected && other === button));
        for (const mark of marks) mark.classList.toggle('is-selected', selected && mark.dataset.evidenceMark === step);
      });
    }
  }
})();
