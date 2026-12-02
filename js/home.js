/* ==========================================================================
   Homepage — draws the Habit Points ring, the week's day pills, today's
   date and the stat rings from saved state.
   Rings come from js/progress-ring.js.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const fmt = (n) => n.toLocaleString('en-GB');

  function renderPoints(state) {
    const { weeklyGoalPoints } = HH.state.RULES;
    const el = document.querySelector('[data-ring="points"]');
    el.style.width = el.style.height = '184px';
    el.setAttribute('aria-label', `${fmt(state.points)} of ${fmt(weeklyGoalPoints)} Habit Points this week`);
    el.innerHTML = HH.pointsRing(state.points, weeklyGoalPoints);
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
    renderPoints(state);
    renderWeek(state);
    document.querySelector('[data-today]').textContent = HH.state.DEMO_WEEK.todayLabel;
  });

  renderStats();
})();
