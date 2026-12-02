/* ==========================================================================
   modal — opens and closes a .modal-layer (e.g. the discard warning).

     const discard = HH.modal(document.querySelector('[data-modal="discard"]'));
     discard.open(buttonThatOpenedIt);
     layer.addEventListener('modalconfirm', () => { … erase the activity … });

   While open: everything else in the same container is inert, so focus and
   screen readers stay in the modal; focus starts on the [data-modal-initial] button
   (Cancel). Esc, the backdrop or [data-modal-close] cancels; [data-modal-confirm]
   fires "modalconfirm". On close, focus returns to the opener.
   ========================================================================== */

window.HH = window.HH || {};

HH.modal = function (layer) {
  const dialog = layer.querySelector('.modal');
  let opener = null;
  const others = () => [...layer.parentElement.children].filter((el) => el !== layer);

  function open(from) {
    opener = from || document.activeElement;
    layer.classList.add('is-open');
    others().forEach((el) => { el.inert = true; });
    // data-modal-initial marks the button that gets focus when it opens (the safe
    // choice). Not autofocus: browsers act on that at page load, which made the
    // design system page jump to its always-open example.
    const first = dialog.querySelector('[data-modal-initial]') || dialog.querySelector('button');
    requestAnimationFrame(() => first.focus());
    document.addEventListener('keydown', onKey);
  }

  function close() {
    if (!layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    others().forEach((el) => { el.inert = false; });
    document.removeEventListener('keydown', onKey);
    if (opener && opener.isConnected) opener.focus();
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  }

  layer.querySelectorAll('[data-modal-close]').forEach((el) => el.addEventListener('click', close));
  layer.querySelectorAll('[data-modal-confirm]').forEach((el) => el.addEventListener('click', () => {
    close();
    layer.dispatchEvent(new CustomEvent('modalconfirm', { bubbles: true }));
  }));

  return { open, close };
};
