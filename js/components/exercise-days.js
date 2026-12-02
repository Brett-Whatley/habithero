/* ==========================================================================
   exerciseDays — the week's seven day pills (dayToggle / day), as list items.
   Used on the homepage and the confirmation screen.

     list.innerHTML = HH.weekDays([0, 2, 4]); // Monday, Wednesday, Friday done
   ========================================================================== */

window.HH = window.HH || {};

HH.DAYS = [
  ['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'],
  ['F', 'Friday'], ['S', 'Saturday'], ['S', 'Sunday'],
];

HH.weekDays = function (doneDays) {
  return HH.DAYS.map(([letter, name], i) => {
    const done = doneDays.includes(i);
    return `
      <li class="day${done ? ' day--done' : ''}">
        <span aria-hidden="true">${letter}</span>
        <span class="icon icon-16 icon-check" aria-hidden="true"></span>
        <span class="visually-hidden">${name}: ${done ? 'done' : 'not done'}</span>
      </li>`;
  }).join('');
};
