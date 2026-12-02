/* ==========================================================================
   syncDevice — opens the Sync device sheet (css/components/sync-device.css).

     const sync = HH.syncDevice(document.querySelector('[data-sync]'));
     syncButton.addEventListener('click', () => sync.open(syncButton));

   Views: "devices" (the list) and "connected". Tapping a [data-sync-connect]
   card shows "connected"; back returns to the list; Done, the backdrop or Esc
   closes the sheet and focus goes back to the button that opened it.
   While open, everything else in the same container is inert.
   Fires "syncconnect" (detail: { device, time }) when a device is connected.

   Once synced, the device's card in the list (and the Connected card) reads
   "Synced today, HH:MM" with the real time it was synced, and the list card
   drops its raised look to match the other synced device (Brett, 2026-11-26).
   It stays tappable, so it reopens Connected.
   ========================================================================== */

window.HH = window.HH || {};

HH.syncDevice = function (layer) {
  const views = layer.querySelectorAll('[data-sync-view]');
  let opener = null;
  const others = () => [...layer.parentElement.children].filter((el) => el !== layer);

  function show(name) {
    views.forEach((v) => { v.hidden = v.dataset.syncView !== name; });
    const title = layer.querySelector(`[data-sync-view="${name}"] h2`);
    layer.querySelector('[role="dialog"]').setAttribute('aria-labelledby', title.id);
    requestAnimationFrame(() => title.focus({ preventScroll: true }));
  }

  function open(from) {
    opener = from || document.activeElement;
    show('devices');
    layer.classList.add('is-open');
    others().forEach((el) => { el.inert = true; });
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

  layer.querySelectorAll('[data-sync-close]').forEach((el) => el.addEventListener('click', close));
  layer.querySelectorAll('[data-sync-back]').forEach((el) => el.addEventListener('click', () => show('devices')));
  const timeNow = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  layer.querySelectorAll('[data-sync-connect]').forEach((card) => card.addEventListener('click', () => {
    const time = timeNow();
    if (!card.classList.contains('is-synced')) {
      card.classList.add('is-synced');
      layer.querySelectorAll('[data-sync-status]').forEach((el) => { el.textContent = `Synced today, ${time}`; });
    }
    show('connected');
    layer.dispatchEvent(new CustomEvent('syncconnect', { bubbles: true, detail: { device: card.dataset.syncConnect, time } }));
  }));

  return { open, close, show };
};
