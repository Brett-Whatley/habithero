/* ==========================================================================
   activitySelection — dropdown for choosing the activity (record setup).

   Markup: <div class="activity-selection" data-activity-selection data-value="run"></div>
   The component fills itself in. When the choice changes it fires an
   "activitychange" event on the element: e.detail.value = "swim".

   Keyboard: Enter/Space opens; Tab or arrows move through the list;
   Esc or picking an activity closes it and returns focus to the trigger.
   ========================================================================== */

window.HH = window.HH || {};

/* Needs js/activities.js (HH.ACTIVITIES) loaded first. */

HH.activitySelection = function (root) {
  const label = (key) => HH.ACTIVITIES.find(([k]) => k === key)[1];
  const listId = `activity-list-${Math.random().toString(36).slice(2, 8)}`;
  let value = root.dataset.value || 'run';

  root.innerHTML = `
    <button type="button" class="activity-selection__trigger" aria-expanded="false" aria-controls="${listId}">
      <span class="activity-selection__value"></span>
      <span class="icon icon-chevronDown" aria-hidden="true"></span>
    </button>
    <ul class="activity-selection__list" id="${listId}" hidden></ul>`;

  const trigger = root.querySelector('.activity-selection__trigger');
  const list = root.querySelector('.activity-selection__list');
  const chevron = trigger.querySelector('.icon');

  function render() {
    trigger.querySelector('.activity-selection__value').innerHTML =
      `<span class="illustration illustration-${value}" aria-hidden="true"></span>${label(value)}`;
    trigger.setAttribute('aria-label', `Activity: ${label(value)}. Change activity`);
    // Figma lists the other activities, not the one already chosen.
    list.innerHTML = HH.ACTIVITIES.filter(([k]) => k !== value).map(([k, name]) => `
      <li><button type="button" class="activity-row" data-value="${k}">
        <span class="illustration illustration-${k}" aria-hidden="true"></span>${name}
      </button></li>`).join('');
  }

  function setOpen(open, { focusTrigger = false } = {}) {
    list.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    chevron.classList.toggle('icon-chevronDown', !open);
    chevron.classList.toggle('icon-chevronUp', open);
    if (open) list.querySelector('button').focus();
    if (focusTrigger) trigger.focus();
  }

  trigger.addEventListener('click', () => setOpen(list.hidden));

  list.addEventListener('click', (e) => {
    const option = e.target.closest('button[data-value]');
    if (!option) return;
    value = option.dataset.value;
    root.dataset.value = value;
    render();
    setOpen(false, { focusTrigger: true });
    root.dispatchEvent(new CustomEvent('activitychange', { detail: { value }, bubbles: true }));
  });

  root.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    const options = [...list.querySelectorAll('button')];
    const i = options.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false, { focusTrigger: true }); }
    if (e.key === 'ArrowDown') { e.preventDefault(); options[Math.min(i + 1, options.length - 1)].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); i <= 0 ? trigger.focus() : options[i - 1].focus(); }
  });

  // Close when focus or a tap goes elsewhere.
  document.addEventListener('pointerdown', (e) => { if (!root.contains(e.target)) setOpen(false); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) setOpen(false); });

  render();
  return { get value() { return value; }, close: () => setOpen(false) };
};

document.querySelectorAll('[data-activity-selection]').forEach((el) => HH.activitySelection(el));
