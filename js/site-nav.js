/* Site switch (css/site-nav.css). When the page is embedded in an iframe
   (e.g. the Framer portfolio), the other view opens in a new browser tab, so
   the full design system site doesn't load inside a phone-sized embed. */
(function () {
  let embedded = true;
  try { embedded = window.self !== window.top; } catch (e) { /* cross-origin parent: embedded */ }
  if (!embedded) return;
  document.querySelectorAll('.site-nav__tab:not([aria-current])').forEach((a) => {
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', `${a.textContent} (opens in a new tab)`);
  });
})();
