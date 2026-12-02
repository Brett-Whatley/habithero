/* ==========================================================================
   activitySelect — sideways-scrolling row of activity chips; one selected.

   Markup: <fieldset class="activity-select" data-activity-select data-value="run"></fieldset>
   Fires "activitychange" on the element: e.detail.value = "swim".
   Arrow keys move the choice (native radio buttons); the chosen chip
   scrolls into view. All ten activities, in the same order as the
   activitySelection dropdown (Brett). Needs js/activities.js loaded first.
   ========================================================================== */

window.HH = window.HH || {};

HH.activitySelect = function (root) {
  const name = `activity-${Math.random().toString(36).slice(2, 8)}`;
  const label = (key) => HH.ACTIVITIES.find(([k]) => k === key)[1];
  let value = root.dataset.value || 'run';

  root.innerHTML = `<legend class="visually-hidden">Activity</legend>` +
    HH.ACTIVITIES.map(([k]) => `
      <label class="activity-row">
        <input type="radio" name="${name}" value="${k}" class="visually-hidden"${k === value ? ' checked' : ''}>
        <span class="illustration illustration-${k}" aria-hidden="true"></span>${label(k)}
      </label>`).join('');

  function reveal(smooth) {
    const chip = root.querySelector('input:checked').closest('.activity-row');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Scroll only the row, not the page (the row is position: relative).
    const left = chip.offsetLeft - 16;
    root.scrollTo({ left: Math.max(0, left), behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }

  root.addEventListener('change', (e) => {
    value = e.target.value;
    root.dataset.value = value;
    reveal(true);
    root.dispatchEvent(new CustomEvent('activitychange', { detail: { value }, bubbles: true }));
  });

  reveal(false);
  return {
    get value() { return value; },
    set(v) { root.querySelector(`input[value="${v}"]`).checked = true; value = v; root.dataset.value = v; reveal(true); },
  };
};

document.querySelectorAll('[data-activity-select]').forEach((el) => HH.activitySelect(el));
