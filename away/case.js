(() => {

  const readingProgress = document.querySelector('#reading-progress');
  const chapterNav = document.querySelector('.chapter-nav');
  const chapterLinks = [...document.querySelectorAll('.chapter-links a')];
  const chapters = chapterLinks.map(link => document.querySelector(link.getAttribute('href')));
  const chapterTrack = document.querySelector('.chapter-links');
  const readingChapter = document.querySelector('#reading-chapter');
  const readingPercent = document.querySelector('#reading-percent');
  let scheduled = false;
  let activeChapter = -1;
  function updateReadingProgress() {
    scheduled = false;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportValue = viewportWidth + 'px';
    if (chapterNav.style.getPropertyValue('--reading-viewport-width') !== viewportValue) chapterNav.style.setProperty('--reading-viewport-width', viewportValue);
    const distance = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const percent = distance ? Math.min(100, Math.max(0, scrollY / distance * 100)) : 100;
    readingProgress.value = percent;
    readingPercent.textContent = Math.round(percent) + '%';
    const offset = Math.max(144, chapterNav.offsetHeight + 28);
    let nextChapter = -1;
    chapters.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= offset) nextChapter = index;
    });
    if (percent >= 99.9) nextChapter = chapters.length - 1;
    if (nextChapter !== activeChapter) {
      activeChapter = nextChapter;
      chapterLinks.forEach((link, index) => {
        if (index === activeChapter) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      readingChapter.textContent = activeChapter < 0 ? 'Introduction' : chapterLinks[activeChapter].textContent.replace(/^\d+\s*/, '');
      if (activeChapter >= 0 && chapterTrack.scrollWidth > chapterTrack.clientWidth) {
        const link = chapterLinks[activeChapter];
        const linkRect = link.getBoundingClientRect();
        const trackRect = chapterTrack.getBoundingClientRect();
        if (linkRect.left < trackRect.left || linkRect.right > trackRect.right) {
          chapterTrack.scrollLeft += linkRect.left - trackRect.left;
        }
      }
    }
  }
  function scheduleReadingProgress() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateReadingProgress); }
  }
  if (readingProgress && chapterNav) {
    addEventListener('scroll', scheduleReadingProgress, { passive: true });
    addEventListener('resize', scheduleReadingProgress);
    addEventListener('load', scheduleReadingProgress);
    new ResizeObserver(scheduleReadingProgress).observe(document.body);
    document.fonts.ready.then(scheduleReadingProgress);
    updateReadingProgress();
  }

  const explorer = document.querySelector('.metric-explorer');
  const tabs = [...document.querySelectorAll('.metric-tabs [role="tab"]')];
  const panels = [...document.querySelectorAll('.metric-panel')];
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next, true); }
    });
  });
  if (tabs.length) { select(0); explorer.classList.add('ready'); }
  const dialog = document.querySelector('#image-dialog');
  let trigger;
  document.querySelectorAll('.zoom-image').forEach(button => {
    button.addEventListener('click', () => {
      trigger = button;
      dialog.querySelector('img').src = button.dataset.full;
      dialog.querySelector('img').alt = button.querySelector('img').alt;
      dialog.showModal();
    });
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => trigger?.focus());
})();
