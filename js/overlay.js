/* ==========================================================================
   Log process overlay — opens from the + button.

   Open: sheet slides up (300ms ease-in) and the 25% backdrop fades in.
   Close: the X, the backdrop or Esc reverses it.
   While open, the screen behind is made inert so keyboard focus and screen
   readers stay inside the sheet; on close, focus returns to the + button.
   ========================================================================== */

window.HH = window.HH || {};

HH.overlay = (function () {
  const layer = document.querySelector('[data-sheet]');
  const sheet = layer.querySelector('.sheet');
  const opener = document.querySelector('[data-action="open-log"]');
  const behind = () => document.querySelector('.screen:not([hidden])');

  function open() {
    layer.classList.add('is-open');
    const screen = behind();
    if (screen) screen.inert = true;
    // Focus the title once the sheet is showing, so screen readers announce it.
    requestAnimationFrame(() => sheet.querySelector('h2').focus({ preventScroll: true }));
    document.addEventListener('keydown', onKey);
  }

  function close({ restoreFocus = true } = {}) {
    if (!layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    document.querySelectorAll('.screen').forEach((s) => { s.inert = false; });
    document.removeEventListener('keydown', onKey);
    if (restoreFocus) opener.focus();
  }

  function onKey(e) {
    if (e.key === 'Escape') close();
  }

  // The title receives focus for screen readers; it isn't a tab stop.
  sheet.querySelector('h2').setAttribute('tabindex', '-1');

  opener.addEventListener('click', open);
  layer.querySelectorAll('[data-action="close-log"]').forEach((el) =>
    el.addEventListener('click', () => close()));

  // Next steps in the flow — these screens aren't built yet.
  layer.querySelector('[data-action="start-record"]').addEventListener('click', () => {
    if (HH.goTo('record-setup')) close({ restoreFocus: false });
  });
  layer.querySelectorAll('[data-action="log-activity"]').forEach((btn) =>
    btn.addEventListener('click', () => {
      HH.state.setDraft({ activity: btn.dataset.activity, source: 'manual' });
      if (HH.goTo('log-details')) close({ restoreFocus: false });
    }));

  return { open, close };
})();
