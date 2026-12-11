(() => {
  'use strict';
  const figure = document.querySelector('.device-video-presentation');
  if (!figure) return;
  const videos = [...figure.querySelectorAll('.page-scroll-video')];
  const control = figure.querySelector('.preview-playback');
  const label = control.querySelector('.playback-label');
  const icon = control.querySelector('.playback-icon');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let wantsPlayback = !motion.matches;
  let explicitPlay = false;
  let destroyed = false;

  const shouldPlay = video => !destroyed && wantsPlayback && !document.hidden && visible.has(video);
  function updateLabel() {
    label.textContent = wantsPlayback ? 'Pause previews' : 'Play previews';
    icon.textContent = wantsPlayback ? 'Ⅱ' : '▶';
  }
  function sync() {
    updateLabel();
    for (const video of videos) {
      if (!shouldPlay(video)) { video.pause(); continue; }
      const attempt = video.play();
      if (attempt) attempt.then(() => {
        if (!shouldPlay(video)) video.pause();
      }).catch(() => {
        // Keep an operable native player when browser autoplay is unavailable.
        video.controls = true;
        if (!videos.some(item => !item.paused)) {
          wantsPlayback = false;
          updateLabel();
        }
      });
    }
  }
  for (const video of videos) {
    video.muted = true;
    video.controls = false;
    video.addEventListener('error', () => { video.controls = true; });
  }
  control.hidden = false;
  control.addEventListener('click', () => {
    wantsPlayback = !wantsPlayback;
    explicitPlay = wantsPlayback;
    sync();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      sync();
    }, { threshold: 0.1 });
    videos.forEach(video => observer.observe(video));
  } else {
    // Older browsers get deliberate playback through the same control.
    videos.forEach(video => visible.add(video));
    wantsPlayback = false;
  }
  motion.addEventListener('change', () => {
    if (motion.matches) { wantsPlayback = false; explicitPlay = false; }
    else if (!explicitPlay) wantsPlayback = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  addEventListener('pagehide', () => { destroyed = true; videos.forEach(video => video.pause()); });
  addEventListener('pageshow', () => { destroyed = false; sync(); });
  sync();
})();
