(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('[data-floor]')];
  const tabList = document.querySelector('.floor-tabs');
  if (tabs.length && tabList) {
    document.documentElement.classList.add('js');
    tabList.hidden = false;
    function updateTabOrientation() {
      tabList.setAttribute('aria-orientation', getComputedStyle(tabList).flexDirection === 'column' ? 'vertical' : 'horizontal');
    }
    updateTabOrientation();
    addEventListener('resize', updateTabOrientation);
    function selectTab(tab, focus = false) {
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = !selected;
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', item.id);
          panel.tabIndex = 0;
        }
      });
      if (focus) tab.focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', event => {
        let next;
        const vertical = tabList.getAttribute('aria-orientation') === 'vertical';
        if (event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown')) next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp')) next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
      });
    });
    selectTab(tabs[0]);
    // The handoff specimen performs the behavior described beside it.
    document.getElementById('focus-example')?.addEventListener('click', () => {
      const target = tabs[0];
      for (let ancestor = target.parentElement; ancestor; ancestor = ancestor.parentElement) {
        if (ancestor.tagName === 'DETAILS') ancestor.open = true;
      }
      selectTab(target);
      requestAnimationFrame(() => {
        updateTabOrientation();
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
        target.focus({ preventScroll: true });
      });
    });
  }
  const chapterNavigation = document.querySelector('.chapter-nav');
  const chapterList = document.querySelector('.chapter-links');
  const contentsToggle = document.querySelector('.contents-toggle');
  const compactContents = matchMedia(chapterNavigation?.classList.contains('away-reading') ? '(max-width: 0px)' : '(max-width: 1100px)');
  function setContentsOpen(open) {
    if (!chapterList || !contentsToggle) return;
    chapterList.hidden = !open;
    contentsToggle.setAttribute('aria-expanded', String(open));
    contentsToggle.textContent = open ? 'Hide contents' : 'Show contents';
  }
  function syncContents() {
    if (!chapterList || !contentsToggle) return;
    contentsToggle.hidden = !compactContents.matches;
    setContentsOpen(!compactContents.matches || chapterList.contains(document.activeElement));
  }
  syncContents();
  compactContents.addEventListener('change', syncContents);
  contentsToggle?.addEventListener('click', () => setContentsOpen(chapterList.hidden));
  chapterNavigation?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compactContents.matches && !chapterList.hidden) {
      event.preventDefault();
      setContentsOpen(false);
      contentsToggle.focus();
    }
  });
  const chapterLinks = [...document.querySelectorAll('.chapter-links a')];
  for (const link of chapterLinks) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const heading = document.querySelector(link.getAttribute('href'))?.querySelector('h2');
      if (compactContents.matches) setContentsOpen(false);
      if (heading) requestAnimationFrame(() => { heading.tabIndex = -1; heading.focus({ preventScroll: true }); });
    });
  }
  function updateNavigationOffset() {
    if (!chapterNavigation) return;
    const sticky = getComputedStyle(chapterNavigation).position === 'sticky';
    document.documentElement.style.setProperty('--chapter-offset', (sticky ? chapterNavigation.getBoundingClientRect().height + 24 : 24) + 'px');
  }
  if (chapterNavigation && 'ResizeObserver' in window) new ResizeObserver(updateNavigationOffset).observe(chapterNavigation);
  addEventListener('resize', updateNavigationOffset);
  updateNavigationOffset();
  document.addEventListener('focusin', event => {
    const element = event.target;
    if (!chapterNavigation || chapterNavigation.contains(element) || getComputedStyle(chapterNavigation).position !== 'sticky') return;
    const nav = chapterNavigation.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    if (nav.top <= 1 && box.top < nav.bottom + 12 && box.bottom > nav.top) scrollBy({ top: box.top - nav.bottom - 12, behavior: 'instant' });
  });
  const sections = chapterLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const progress = document.querySelector('#reading-progress');
  const readingChapter = document.querySelector('#reading-chapter');
  const readingPercent = document.querySelector('#reading-percent');
  let lastReadingChapter = null;
  let scheduled = false;
  function updateReadingState() {
    const reference = Math.max(144, (chapterNavigation?.offsetHeight || 0) + 28);
    let current = null;
    for (const section of sections) if (section.getBoundingClientRect().top <= reference) current = section.id;
    for (const link of chapterLinks) {
      if (link.getAttribute('href') === '#' + current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, scrollY / max * 100)) : 0;
    if (progress) progress.value = percent;
    if (readingPercent) readingPercent.textContent = Math.round(percent) + '%';
    const activeLink = chapterLinks.find(link => link.getAttribute('aria-current') === 'location');
    if (readingChapter) readingChapter.textContent = activeLink ? activeLink.textContent.replace(/^\d+\s*/, '') : 'Introduction';
    if (activeLink && current !== lastReadingChapter && chapterList.scrollWidth > chapterList.clientWidth) {
      const item = activeLink.getBoundingClientRect(), track = chapterList.getBoundingClientRect();
      if (item.left < track.left || item.right > track.right) chapterList.scrollLeft += item.left - track.left;
    }
    lastReadingChapter = current;
    scheduled = false;
  }
  function scheduleUpdate() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateReadingState); } }
  addEventListener('scroll', scheduleUpdate, { passive: true });
  addEventListener('resize', scheduleUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(document.body);
  updateReadingState();
  // Keep the shared header's default appearance; reflow only when its links collide.
  const siteNavigation = document.getElementById('portfolio-nav');
  if (siteNavigation) {
    let navigationFrame = 0;
    function updateSiteNavigation() {
      navigationFrame = 0;
      siteNavigation.removeAttribute('data-reflow');
      const links = [...siteNavigation.querySelectorAll('a')]
        .filter(link => link.getClientRects().length);
      const bounds = siteNavigation.getBoundingClientRect();
      const boxes = links.map(link => link.getBoundingClientRect());
      const outside = boxes.some(box => box.left < bounds.left || box.right > bounds.right);
      const collision = boxes.some((box, index) => boxes.slice(index + 1).some(other =>
        box.left < other.right && box.right > other.left &&
        box.top < other.bottom && box.bottom > other.top));
      if (outside || collision) siteNavigation.setAttribute('data-reflow', 'stacked');
    }
    function scheduleSiteNavigation() {
      if (!navigationFrame) navigationFrame = requestAnimationFrame(updateSiteNavigation);
    }
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleSiteNavigation);
      observer.observe(siteNavigation);
      observer.observe(document.body);
      for (const link of siteNavigation.querySelectorAll('a')) observer.observe(link);
    }
    addEventListener('resize', scheduleSiteNavigation);
    document.fonts?.ready.then(scheduleSiteNavigation);
    scheduleSiteNavigation();
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
