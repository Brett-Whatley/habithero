/* ==========================================================================
   Journal (Figma: journal) — opened from the Journal card on log details.

   "How did it go?" text plus tag groups. Tags are the tag component (a label
   around a checkbox). Each group's + (add, Secondary) opens a small text
   field; Enter or leaving the field saves it as a new tag, already selected
   (Brett, 2026-11-26). Esc or an empty field cancels.
   Add saves the text and selected tags to the draft and shows them on the
   Journal card on log details (which only previews them);
   Back returns without saving.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const GROUPS = [
    ['Company', ['Solo', 'Partner', 'Friends', 'Family', 'Group', 'Coach/PT']],
    ['Emotions', ['Motivated', 'Relaxed', 'Tired', 'Energised', 'Stressed', 'Content']],
    ['Fueling', ['Fasted', 'Full meal', 'Snack', 'Caffeinated', 'Supplement']],
    ['Sleep', ['9hrs+', '7–8hrs', '5–6hrs', '3–4hrs', '<3hrs']],
    ['Injuries / Symptoms', []],
  ];

  const screen = document.querySelector('[data-screen="journal"]');
  const form = screen.querySelector('[data-journal-form]');
  const text = form.querySelector('[data-journal-text]');
  const groupsEl = form.querySelector('[data-journal-groups]');
  const logForm = document.querySelector('[data-log-form]');

  const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tagHTML = (label, checked = false) =>
    `<label class="tag"><input type="checkbox" value="${escape(label)}" class="visually-hidden"${checked ? ' checked' : ''}>${escape(label)}</label>`;

  function build() {
    groupsEl.innerHTML = GROUPS.map(([title, tags], i) => `
      <div class="journal-group" role="group" aria-labelledby="journal-group-${i}">
        <h2 class="journal-group__title" id="journal-group-${i}">${escape(title)}</h2>
        <div class="journal-group__tags" data-tags>${tags.map((t) => tagHTML(t)).join('')}</div>
        <button type="button" class="fab fab--secondary" data-action="new-tag" aria-label="Add a ${escape(title.toLowerCase())} tag">
          <span class="icon icon-add" aria-hidden="true"></span>
        </button>
      </div>`).join('');
  }

  // ---- + → text field → new tag --------------------------------------------
  groupsEl.addEventListener('click', (e) => {
    const plus = e.target.closest('[data-action="new-tag"]');
    if (!plus) return;
    const group = plus.closest('.journal-group');
    const tags = group.querySelector('[data-tags]');
    const input = document.createElement('input');
    input.className = 'journal-group__new';
    input.placeholder = 'New tag';
    input.maxLength = 24;
    input.setAttribute('aria-label', `New ${group.querySelector('h2').textContent.toLowerCase()} tag`);
    tags.append(input);
    plus.hidden = true;
    input.focus();

    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const value = input.value.trim();
      input.remove();
      plus.hidden = false;
      if (save && value) {
        tags.insertAdjacentHTML('beforeend', tagHTML(value, true));
        tags.lastElementChild.querySelector('input').focus();
      } else {
        plus.focus();
      }
    };
    input.addEventListener('keydown', (k) => {
      if (k.key === 'Enter') { k.preventDefault(); finish(true); }
      if (k.key === 'Escape') { k.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  });

  // ---- open / add / back ---------------------------------------------------
  HH.onRender('journal', () => {
    // start from what the Journal card on log details already says
    text.value = (HH.state.getDraft() || {}).journal || '';
    const saved = (HH.state.getDraft() || {}).tags || [];
    groupsEl.querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = saved.includes(c.value); });
    form.scrollTop = 0;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const selected = [...groupsEl.querySelectorAll('input[type="checkbox"]:checked')].map((c) => c.value);
    logForm.querySelector('[data-journal-preview]').textContent = text.value.trim();
    logForm.querySelector('[data-journal-tags]').innerHTML =
      selected.map((t) => `<span class="tag is-selected">${escape(t)}</span>`).join('');
    HH.state.setDraft({ ...HH.state.getDraft(), journal: text.value, tags: selected });
    HH.goTo('log-details');
  });

  screen.querySelector('[data-action="journal-back"]').addEventListener('click', () => HH.goTo('log-details'));

  build();
  HH.journal = { reset: build };
})();
