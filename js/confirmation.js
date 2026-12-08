/* ==========================================================================
   Confirmation screen (Figma: confirmation1 → 2 → Final), after Add on log
   details. Plays the confirmation component with this week's days and the
   streak (B also lists the Habit Points earned); Continue returns to the
   homepage, which now shows the new points and today's pill.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const el = document.querySelector('[data-screen="confirmation"] [data-confirmation]');

  HH.onRender('confirmation', (saved) => {
    HH.confirmation(el, {
      doneDays: saved.doneDays,
      streakWeeks: saved.streakWeeks,
      earned: HH.state.HOME === 'b' ? saved.lastEarned : null,
    });
  });

  // Continue is drawn by the component, so listen on the container.
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="continue"]')) HH.goTo('home');
  });
})();
