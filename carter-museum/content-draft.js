(() => {
  for (const reference of document.querySelectorAll('.draft-reference')) {
    reference.addEventListener('toggle', () => {
      if (reference.open) requestAnimationFrame(() => dispatchEvent(new Event('resize')));
    });
  }
})();
