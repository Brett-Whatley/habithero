/* ==========================================================================
   State — what the prototype remembers.

   Saved (localStorage): Habit Points, the week's done days, the streak and
   logged activities. Survives a page reload.
   Draft (memory only): the recording in progress and the unsaved log form.
   Thrown away on reload or Discard.
   ========================================================================== */

window.HH = window.HH || {};

HH.state = (function () {
  const STORAGE_KEY = 'habithero-prototype';
  const VERSION = 1;

  // Demo rules
  const RULES = {
    pointsPerWorkout: 250,
    weeklyGoalSessions: 4,
    weeklyGoalPoints: 1000,
  };

  // Fixed demo week, matching Figma: "Today" is always Sunday 9th Sept.
  // doneDays and todayIndex use 0 = Monday … 6 = Sunday.
  const DEMO_WEEK = {
    todayIndex: 6,
    todayLabel: 'Sun, 9th Sept',
  };

  // Starting point: Mon, Wed, Fri done (3 of 4 sessions, 750 points).
  // The workout logged in the flow ticks Sunday, completes the weekly goal
  // and starts a streak — ending on the Figma homepage (M W F S, 1,000).
  function defaults() {
    return {
      version: VERSION,
      points: 750,
      doneDays: [0, 2, 4],
      streakWeeks: 0,
      activities: [],
    };
  }

  let saved = load();
  let draft = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      return parsed.version === VERSION ? parsed : defaults();
    } catch (e) {
      // Private browsing or blocked storage: run without saving.
      return defaults();
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (e) {
      /* storage unavailable — state still works for this visit */
    }
  }

  return {
    RULES,
    DEMO_WEEK,

    get() { return saved; },

    /** Change saved state: HH.state.update(s => { s.points += 250; }) */
    update(change) {
      change(saved);
      persist();
    },

    reset() {
      saved = defaults();
      draft = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    },

    getDraft() { return draft; },
    setDraft(value) { draft = value; },
    clearDraft() { draft = null; },
  };
})();
