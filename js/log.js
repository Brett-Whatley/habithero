/* ==========================================================================
   Log details (Figma: logActivity → completedActivity).

   Reached two ways (the draft's "source"):
   - record: Finish on the stopped screen. The rows come filled with the
     recording's values, simulated where the recording can't measure them: active zone mins and calories scale with the time,
     at Figma's demo rate (30 min → 25 mins, 330 cal).
   - manual: Run / Swim / Cycle in the + overlay. The rows start empty and you
     type into them.
   Either way every row stays editable. The form is filled once per draft, so
   coming back from the journal screen keeps what was typed.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const screen = document.querySelector('[data-screen="log-details"]');
  const form = screen.querySelector('[data-log-form]');
  const field = (name) => form.querySelector(`[data-field="${name}"]`);
  const chips = form.querySelector('[data-activity-select]');

  HH.activitySelect(chips);
  const sliders = [...form.querySelectorAll('[data-slider]')].map((input) => ({ input, ...HH.slider(input) }));
  const discardModal = HH.modal(document.querySelector('[data-modal="discard"]'));

  // ---- Simulated values for a recording -----------------------------------
  const DEMO_DAY = 'Sun, 9th'; // fixed demo week: "today" is always Sun 9th
  function recordedValues({ ms = 0, km = 0, startedAt = '9:00' }) {
    const minutes = ms / 60000;
    return {
      date: `${DEMO_DAY}, ${startedAt}`,
      distance: `${HH.timer.formatDistance(km)}km`,
      time: HH.timer.formatTime(ms),
      'active-zone-mins': `${Math.round((minutes * 25) / 30)}mins`,
      calories: String(Math.round(minutes * 11)),
    };
  }

  function selectActivity(key) {
    const radio = chips.querySelector(`input[value="${key}"]`);
    if (radio) {
      radio.checked = true;
      radio.closest('label').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  function fill(draft) {
    const values = draft.source === 'record' ? recordedValues(draft) : {};
    ['date', 'distance', 'time', 'active-zone-mins', 'calories'].forEach((name) => {
      field(name).value = values[name] || '';
    });
    form.querySelector('[data-journal-preview]').textContent = '';
    form.querySelector('[data-journal-tags]').innerHTML = '';
    if (HH.journal) HH.journal.reset(); // fresh tag groups for a new activity
    sliders.forEach((s) => { s.input.value = 0; s.update(); }); // Effort and Feel start empty
    selectActivity(draft.activity || 'run');
    form.scrollTop = 0;
  }

  HH.onRender('log-details', (saved, draft) => {
    if (!draft) return;
    if (!draft.formReady) {
      fill(draft);
      HH.state.setDraft({ ...draft, formReady: true, journal: '', tags: [] });
    }
  });

  chips.addEventListener('activitychange', (e) => {
    HH.state.setDraft({ ...HH.state.getDraft(), activity: e.detail.value });
  });

  // ---- Navigation ----------------------------------------------------------
  screen.querySelector('[data-action="log-back"]').addEventListener('click', () => {
    const draft = HH.state.getDraft();
    if (draft && draft.source === 'record') {
      HH.state.setDraft({ ...draft, formReady: false });
      HH.goTo('stopped');
    } else {
      HH.state.clearDraft();
      HH.goTo('home');
    }
  });

  // The whole Journal card opens the journal screen (the header button is the
  // keyboard / screen-reader way in; its click bubbles up to here).
  form.querySelector('.activity-journal').addEventListener('click', () => HH.goTo('journal'));

  // Discard asks first (discardWarning); confirming throws the activity away.
  const discardButton = form.querySelector('[data-action="discard-log"]');
  discardButton.addEventListener('click', () => discardModal.open(discardButton));
  document.querySelector('[data-modal="discard"]').addEventListener('modalconfirm', () => {
    HH.timer.reset();
    HH.state.clearDraft();
    HH.goTo('home');
  });

  /* Add saves the workout (demo rules, js/state.js), then the confirmation
     plays. Today (Sunday) is ticked; a second workout on a ticked day leaves
     the pill as it is but still adds points.
       A: +250 Habit Points; a weekly streak once the points goal is met.
       B: +100 Habit Points; completing the sessions goal starts the streak
          and adds the streak bonus, once per week. */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const draft = HH.state.getDraft() || {};
    const entry = { activity: draft.activity || 'run', source: draft.source, journal: draft.journal || '', tags: draft.tags || [] };
    form.querySelectorAll('[data-field]').forEach((el) => { entry[el.dataset.field] = el.value; });

    const { HOME, RULES } = HH.state;
    const today = HH.state.DEMO_WEEK.todayIndex;
    HH.state.update((s) => {
      s.points += RULES.pointsPerWorkout;
      if (!s.doneDays.includes(today)) s.doneDays = [...s.doneDays, today].sort();
      let bonus = 0;
      if (HOME === 'a') {
        if (s.points >= RULES.weeklyGoalPoints && s.streakWeeks === 0) s.streakWeeks = 1;
      } else if (s.doneDays.length >= RULES.weeklyGoalSessions && s.streakWeeks === 0) {
        s.streakWeeks = 1;
        bonus = HH.state.streakBonus(s.streakWeeks);
        s.points += bonus;
      }
      s.lastEarned = { workout: RULES.pointsPerWorkout, bonus };
      s.activities = [...s.activities, entry];
    });
    HH.timer.reset();
    HH.state.clearDraft();
    HH.goTo('confirmation');
  });

  HH.logDetails = { recordedValues };
})();
