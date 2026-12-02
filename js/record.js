/* ==========================================================================
   Record setup (Figma: record1) — choose the activity, optionally sync a
   device, then Start. Opened from Start in the + overlay.

   The chosen activity goes into the draft (HH.state draft, memory only), so
   the recording and log details screens know what is being logged.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const screen = document.querySelector('[data-screen="record-setup"]');
  const dropdown = screen.querySelector('[data-activity-selection]');
  HH.activitySelection(dropdown);

  // Sync Device opens the sync sheet; focus comes back to the button on close.
  const sync = HH.syncDevice(document.querySelector('[data-sync]'));
  const syncButton = screen.querySelector('[data-action="open-sync"]');
  syncButton.addEventListener('click', () => sync.open(syncButton));

  HH.onRender('record-setup', () => {
    HH.state.setDraft({ source: 'record', activity: dropdown.dataset.value || 'run' });
  });

  dropdown.addEventListener('activitychange', (e) => {
    dropdown.dataset.value = e.detail.value;
    HH.state.setDraft({ ...HH.state.getDraft(), activity: e.detail.value });
  });

  screen.querySelector('[data-action="back-home"]').addEventListener('click', () => {
    HH.state.clearDraft();
    HH.goTo('home');
  });

  // Start: a fresh recording every time.
  screen.querySelector('[data-action="start-recording"]').addEventListener('click', () => {
    HH.timer.reset();
    const now = new Date();
    HH.state.setDraft({ ...HH.state.getDraft(), startedAt: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}` });
    HH.goTo('recording');
    HH.timer.start(showLive);
  });

  /* ---- Recording (Figma: record2) ---------------------------------------
     The timer really counts; distance and pace are simulated (js/timer.js).
     Screen readers aren't sent every tick (role="timer" is polite by default
     and silent); the values are there when they read the screen. */
  const recording = document.querySelector('[data-screen="recording"]');
  const stat = (name) => recording.querySelector(`[data-stat="${name}"]`);

  // Figma record2 shows pace as 0'00" (minutes not padded), with curly marks.
  const pace = (ms, km) => {
    if (km < 0.01) return '0\u201900\u201d';
    const secPerKm = Math.round(ms / 1000 / km);
    return `${Math.floor(secPerKm / 60)}\u2019${String(secPerKm % 60).padStart(2, '0')}\u201d`;
  };

  function showLive({ ms, km }) {
    stat('time').textContent = HH.timer.formatTime(ms);
    stat('distance').textContent = HH.timer.formatDistance(km);
    stat('pace').textContent = pace(ms, km);
  }

  // Pause stops the clock and moves to the stopped screen.
  recording.querySelector('[data-action="pause-recording"]').addEventListener('click', () => {
    HH.timer.pause();
    const { ms, km } = HH.timer.snapshot();
    HH.state.setDraft({ ...HH.state.getDraft(), ms, km });
    HH.goTo('stopped');
  });

  /* ---- Stopped (Figma: record3 → record4) --------------------------------
     The yellow pausedHeader slides down with the paused time, then "Stopped"
     follows (component animation). Resume carries on from the same time;
     Finish keeps the recording in the draft for log details. */
  const stopped = document.querySelector('[data-screen="stopped"]');
  const pausedHeader = stopped.querySelector('[data-paused-header]');
  const stoppedStat = (name) => stopped.querySelector(`[data-stopped="${name}"]`);

  HH.onRender('stopped', (saved, draft) => {
    const { ms = 0, km = 0 } = draft || {};
    stoppedStat('time').textContent = HH.timer.formatTime(ms);
    stoppedStat('distance').textContent = HH.timer.formatDistance(km);
    stoppedStat('pace').textContent = pace(ms, km);
    // replay the entrance every time the recording stops
    pausedHeader.classList.remove('paused-header--enter');
    void pausedHeader.offsetWidth;
    pausedHeader.classList.add('paused-header--enter');
  });

  stopped.querySelector('[data-action="resume-recording"]').addEventListener('click', () => {
    HH.goTo('recording');
    HH.timer.start(showLive);
  });

  stopped.querySelector('[data-action="finish-recording"]').addEventListener('click', () => {
    HH.goTo('log-details');
  });

  HH.recording = { showLive, pace };
})();
