/* ==========================================================================
   State — what the prototype remembers.

   Saved (localStorage, one store per homepage version): Habit Points, the
   week's done days, the streak and logged activities. Survives a page reload.
   Draft (memory only): the recording in progress and the unsaved log form.
   Thrown away on reload or Discard.
   ========================================================================== */

window.HH = window.HH || {};

HH.state = (function () {
  // Two homepage versions, for comparing them with testers:
  //   B (default): the ring counts sessions (3 / 4); Habit Points are a
  //     separate balance that keeps growing, with a streak bonus.
  //   A (?home=a): the original, where the ring shows weekly Habit Points.
  const HOME = new URLSearchParams(location.search).get('home') === 'a' ? 'a' : 'b';
  document.documentElement.dataset.home = HOME;

  const STORAGE_KEY = `habithero-prototype-${HOME}`;
  const VERSION = 2;

  // Demo rules
  const RULES = HOME === 'a'
    ? { pointsPerWorkout: 250, weeklyGoalSessions: 4, weeklyGoalPoints: 1000 }
    : { pointsPerWorkout: 100, weeklyGoalSessions: 4 };

  /** B only: the bonus for completing the weekly goal, by streak length.
      The same for every goal size: it rewards consistency, not volume. */
  function streakBonus(streakWeeks) {
    if (HOME === 'a' || streakWeeks < 1) return 0;
    if (streakWeeks <= 2) return 50;
    if (streakWeeks <= 4) return 75;
    return 100; // cap: never worth more than a workout
  }

  // Fixed demo week, matching Figma: "Today" is always Sunday 9th Sept.
  // doneDays and todayIndex use 0 = Monday … 6 = Sunday.
  const DEMO_WEEK = {
    todayIndex: 6,
    todayLabel: 'Sun, 9th Sept',
  };

  // Starting point: Mon, Wed, Fri done (3 of 4 sessions).
  // The workout logged in the flow ticks Sunday, completes the weekly goal
  // and starts a streak.
  //   A: 750 → 1,000 Habit Points.
  //   B: 300 → 450 (+100 workout, +50 streak bonus).
  function defaults() {
    return {
      version: VERSION,
      points: HOME === 'a' ? 750 : 300,
      doneDays: [0, 2, 4],
      streakWeeks: 0,
      lastEarned: null, // B: what the latest workout earned, for the confirmation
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
    HOME,
    RULES,
    DEMO_WEEK,
    streakBonus,

    get() { return saved; },

    /** Change saved state: HH.state.update(s => { s.points += 100; }) */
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
