/* The same New York clock is used across the site. */
(() => {
  const clock = document.querySelector('[data-site-clock]');
  if (!clock) return;
  const format = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
  const tick = () => {
    const now = new Date();
    clock.textContent = format.format(now).toLowerCase();
    clock.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 60000);
})();
