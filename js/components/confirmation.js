/* ==========================================================================
   Confirmation — fills in and plays the confirmation screen.

     HH.confirmation(el, { doneDays: [0, 2, 4, 6], streakWeeks: 1 });
     HH.confirmation(el, { doneDays: [0, 2, 4, 6], streakWeeks: 1,
                          earned: { workout: 100, bonus: 50 } });   homepage B
     el.querySelector('[data-action="continue"]') → back to the homepage

   Needs js/progress-ring.js and js/components/exercise-days.js.
   Calling it again replays the animation.
   ========================================================================== */

window.HH = window.HH || {};

HH.confirmation = function (el, { doneDays = [], streakWeeks = 0, earned = null } = {}) {
  // With `earned` (homepage B), the message lists the Habit Points earned and
  // the streak shows as a badge above the day pills. Without it (A), the
  // original message and the capitalised streak line below the pills.
  const weeks = `${streakWeeks} week${streakWeeks === 1 ? '' : 's'} streak`;
  const message = earned
    ? `<p class="confirmation__earned heading-4">+${earned.workout} workout${
        earned.bonus ? `<br>+${earned.bonus} streak bonus` : ''}</p>`
    : `<p class="confirmation__text">You've completed your workout</p>`;
  const badge = earned && streakWeeks > 0
    ? `<p class="streak-badge confirmation__badge">
         <span class="icon icon-20 icon-fire" aria-hidden="true"></span><span>${streakWeeks}-week streak</span>
       </p>`
    : '';
  const streakLine = !earned && streakWeeks > 0
    ? `<p class="confirmation__streak heading-4">${weeks}</p>`
    : '';
  el.classList.remove('confirmation--play');
  el.innerHTML = `
    <div class="confirmation__top">
      <div class="ring confirmation__ring" style="width:184px;height:184px" aria-hidden="true">
        ${HH.ring({ size: 184, stroke: 18, progress: 1 })}
        <div class="ring__content"><span class="icon icon-check confirmation__check"></span></div>
      </div>
      <h1 class="heading-1 confirmation__title" tabindex="-1">Good Job!</h1>
      ${message}
    </div>
    <div class="confirmation__bottom">
      ${badge}
      <ol class="week-days" aria-label="This week">${HH.weekDays(doneDays)}</ol>
      ${streakLine}
      <button type="button" class="button button--brand" data-action="continue">Continue</button>
    </div>`;
  void el.offsetWidth; // restart the animation if it already ran
  el.classList.add('confirmation--play');
};
