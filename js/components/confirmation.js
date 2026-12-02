/* ==========================================================================
   Confirmation — fills in and plays the confirmation screen.

     HH.confirmation(el, { doneDays: [0, 2, 4, 6], streakWeeks: 1 });
     el.querySelector('[data-action="continue"]') → back to the homepage

   Needs js/progress-ring.js and js/components/exercise-days.js.
   Calling it again replays the animation.
   ========================================================================== */

window.HH = window.HH || {};

HH.confirmation = function (el, { doneDays = [], streakWeeks = 0 } = {}) {
  const weeks = `${streakWeeks} week${streakWeeks === 1 ? '' : 's'} streak`;
  el.classList.remove('confirmation--play');
  el.innerHTML = `
    <div class="confirmation__top">
      <div class="ring confirmation__ring" style="width:184px;height:184px" aria-hidden="true">
        ${HH.ring({ size: 184, stroke: 18, progress: 1 })}
        <div class="ring__content"><span class="icon icon-check confirmation__check"></span></div>
      </div>
      <h1 class="heading-1 confirmation__title" tabindex="-1">Good Job!</h1>
      <p class="confirmation__text">You've completed your workout</p>
    </div>
    <div class="confirmation__bottom">
      <ol class="week-days" aria-label="This week">${HH.weekDays(doneDays)}</ol>
      ${streakWeeks > 0 ? `<p class="confirmation__streak heading-4">${weeks}</p>` : ''}
      <button type="button" class="button button--brand" data-action="continue">Continue</button>
    </div>`;
  void el.offsetWidth; // restart the animation if it already ran
  el.classList.add('confirmation--play');
};
