/* ==========================================================================
   Homepage — draws the progress ring, the week's day pills, today's date
   and the stat rings from saved state. Version B (default) also fills in the
   Habit Points balance and the streak badge; A (?home=a) is the original.
   Rings come from js/progress-ring.js.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const fmt = (n) => n.toLocaleString('en-GB');

  // A: the ring shows this week's Habit Points.
  function renderPointsRing(state) {
    const { weeklyGoalPoints } = HH.state.RULES;
    const el = document.querySelector('[data-ring="points"]');
    el.style.width = el.style.height = '184px';
    el.setAttribute('aria-label', `${fmt(state.points)} of ${fmt(weeklyGoalPoints)} Habit Points this week`);
    el.innerHTML = HH.pointsRing(state.points, weeklyGoalPoints);
  }

  // B: the ring shows sessions done against the weekly goal; Habit Points
  // are the balance in the header; the streak badge shows once there is one.
  function renderSessions(state) {
    const goal = HH.state.RULES.weeklyGoalSessions;
    const done = Math.min(state.doneDays.length, goal);
    const el = document.querySelector('[data-ring="points"]');
    el.style.width = el.style.height = '184px';
    el.setAttribute('aria-label', `${done} of ${goal} workouts done this week`);
    el.innerHTML = HH.sessionsRing(done, goal);

    document.querySelector('[data-points-balance]').textContent = fmt(state.points);

    const badge = document.querySelector('[data-streak-badge]');
    badge.hidden = state.streakWeeks < 1;
    badge.querySelector('[data-streak-text]').textContent = `${state.streakWeeks}-week streak`;
  }

  function renderWeek(state) {
    document.querySelector('[data-week-days]').innerHTML = HH.weekDays(state.doneDays);
  }

  function renderStats() {
    // Static demo values; Figma shows every stat ring full.
    document.querySelectorAll('[data-ring="stat"]').forEach((el) => {
      el.style.width = el.style.height = '68px';
      el.innerHTML = HH.dailyRing(el.dataset.icon);
    });
  }

  HH.onRender('home', (state) => {
    const b = HH.state.HOME === 'b';
    if (b) renderSessions(state); else renderPointsRing(state);
    document.querySelector('[data-points-title]').textContent = b ? 'Weekly progress' : 'Habit Points';
    document.querySelector('[data-week-title]').textContent = b ? 'Exercise days' : 'This week';
    renderWeek(state);
    document.querySelector('[data-today]').textContent = HH.state.DEMO_WEEK.todayLabel;
  });

  renderStats();
})();
