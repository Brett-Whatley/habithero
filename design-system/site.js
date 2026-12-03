/* ==========================================================================
   Design system site — fills in the foundations from the live CSS tokens and
   draws the component examples. Everything is read from css/tokens.css, so
   the page can't drift from the code.
   ========================================================================== */

(function () {
  const root = document.documentElement;

  /* ---- Light / dark switch ---------------------------------------------- */
  const toggle = document.querySelector('[data-theme-toggle]');
  const setTheme = (theme) => {
    root.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    localStorage.setItem('hh-ds-theme', theme);
  };
  toggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));

  /* ---- Side nav: collapsible sections ----------------------------------
     Each section header is a button (aria-expanded) that opens its panel.
     Several can be open at once. The section holding the part of the page in
     the address (#c-slider…) opens itself on load and whenever you follow a
     link, and that link is marked as where you are. */
  const nav = document.querySelector('.ds-nav');
  const setOpen = (button, open) => button.setAttribute('aria-expanded', String(open));
  nav.querySelectorAll('.ds-nav__toggle').forEach((button) => {
    button.addEventListener('click', () => setOpen(button, button.getAttribute('aria-expanded') !== 'true'));
  });
  function showInNav() {
    nav.querySelectorAll('a[aria-current]').forEach((a) => a.removeAttribute('aria-current'));
    const link = [...nav.querySelectorAll('a')].find((a) => location.hash && a.getAttribute('href') === location.hash);
    if (!link) return;
    link.setAttribute('aria-current', 'location');
    for (let panel = link.closest('.ds-nav__panel'); panel; panel = panel.parentElement.closest('.ds-nav__panel')) {
      setOpen(panel.previousElementSibling.querySelector('.ds-nav__toggle'), true);
    }
  }
  showInNav();
  addEventListener('hashchange', showInNav);

  /* ---- Helpers ------------------------------------------------------------ */
  // Resolve a token to #RRGGBB inside a light or dark scope.
  const scopes = {};
  ['light', 'dark'].forEach((t) => {
    const el = document.createElement('div');
    el.dataset.theme = t;
    el.hidden = true;
    document.body.appendChild(el);
    scopes[t] = el;
  });
  function hex(token, theme = 'light') {
    const probe = document.createElement('i');
    probe.style.color = `var(--${token})`;
    scopes[theme].appendChild(probe);
    const [r, g, b] = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g).map(Number);
    probe.remove();
    return '#' + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  const cssValue = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---- Colour: primitives ------------------------------------------------- */
  const RAMPS = {
    blue: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    grey: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900],
    ice: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    green: [100, 200, 300, 400],
    yellow: [100, 200, 300, 400],
    red: [100, 200, 300, 400],
  };
  const hexToName = {};
  document.getElementById('primitives').innerHTML = Object.entries(RAMPS).map(([ramp, steps]) => {
    const items = steps.map((s) => {
      const h = hex(`${ramp}-${s}`);
      hexToName[h] = hexToName[h] || `${ramp}/${s}`;
      return `<div class="ds-swatch"><i style="background:var(--${ramp}-${s})"></i>${ramp}/${s}<code>${h}</code></div>`;
    }).join('');
    return `<p class="ds-label">${ramp}</p><div class="ds-swatches">${items}</div>`;
  }).join('');

  /* ---- Colour: semantic, light and dark ---------------------------------- */
  // [token, what it's for]
  const SEMANTIC = [
    ['surface-brand', 'Brand-coloured surfaces'],
    ['surface-primary', 'Cards, headers, the navigation bar and day pills'],
    ['surface-contrast', 'Highlighted surfaces, e.g. a done day pill'],
    ['surface-background', 'Screen background'],
    ['surface-track', 'Progress ring tracks'],
    ['text-primary', 'Body text'],
    ['text-contrast', 'Titles and high-emphasis text'],
    ['text-brand', 'Brand text: links, the current tab, Habit Points'],
    ['text-secondary', 'Text on surface/contrast'],
    ['text-invert', 'Text on brand fills, e.g. the primary button'],
    ['icon-secondary', 'Icons on surface/contrast, e.g. the day pill tick'],
    ['icon-invert', 'Icons on brand fills, e.g. add Primary'],
    ['icon-contrast', 'High-emphasis icons, e.g. header and stat card icons'],
    ['icon-primary', 'Brand icons, e.g. activityStats rows, add Secondary'],
    ['border-brand', 'Brand borders, e.g. the activity dropdown'],
    ['border-focus', 'Keyboard focus ring'],
    ['border-secondary', 'Secondary borders'],
    ['func-error-background', 'Error: background'],
    ['func-error-contrast', 'Error: text and icons'],
    ['func-error-border', 'Error: border'],
    ['func-positive-background', 'Success: background'],
    ['func-positive-contrast', 'Success: text and icons'],
    ['func-positive-border', 'Success: border'],
    ['func-signal-background', 'Warning: background'],
    ['func-signal-contrast', 'Warning: fills and icons, e.g. pausedHeader, the discard warning icon'],
    ['func-signal-border', 'Warning: border'],
    ['components-button-brand', 'Primary button'],
    ['components-button-brand-pressed', 'Primary button, pressed'],
    ['components-button-secondary', 'Secondary button'],
    ['components-button-secondary-pressed', 'Secondary button, pressed'],
    ['components-button-secondary-pressed-content', 'Label, icon and border on a pressed secondary button, tag or activity row'],
    ['components-add-primary', 'add Primary fill'],
    ['components-button-discard', 'Discard button text'],
    ['components-activity-list', 'Activity dropdown list: labels, pictograms and borders'],
    ['components-slider-step', 'Slider step dots'],
    ['components-slider-fill', 'Slider fill and knob'],
    ['components-placeholder', 'Placeholder text in inputs'],
    ['components-input-border', 'Text box border'],
    ['components-paused-header-text', 'pausedHeader text'],
  ];
  // "components-button-brand-pressed" → "components/button/brand-pressed" (the token's design name)
  const figmaName = (t) => t
    .replace(/^(surface|text|icon|border)-/, '$1/')
    .replace(/^func-(error|positive|signal)-/, 'func/$1/')
    .replace(/^components-(tags|button|add)-/, 'components/$1-')
    .replace('components/button-', 'components/button/');
  const cell = (t, theme) => {
    const h = hex(t, theme);
    return `<td><span class="chip"><i style="background:${h}"></i>${hexToName[h] || h}</span></td>`;
  };
  document.querySelector('#semantic tbody').innerHTML = SEMANTIC.map(([t, use]) =>
    `<tr><td>${figmaName(t)}<br><small>${use}</small></td><td><code>--${t}</code></td>${cell(t, 'light')}${cell(t, 'dark')}</tr>`).join('');

  /* ---- Typography --------------------------------------------------------- */
  const TYPE = [
    ['heading 1', 'heading-1', 'heading-1', 'Futura · 500'],
    ['heading 2', 'heading-2', 'heading-2', 'Futura · 500'],
    ['heading 3', 'heading-3', 'heading-3', 'Futura · 500'],
    ['heading 4', 'heading-4', 'heading-4', 'Futura · 500'],
    ['body large', 'body-large', 'body-large', 'SF Pro · 510'],
    ['body medium', 'body-medium', 'body-medium', 'SF Pro · 510'],
    ['body base', 'body-base', 'body-base', 'SF Pro · 510'],
    ['caption 1', 'caption-1', 'caption', 'SF Pro · 590'],
    ['caption 2', 'caption-2', 'caption', 'SF Pro · 510'],
  ];
  document.getElementById('type-scale').innerHTML = TYPE.map(([label, cls, key, font]) =>
    `<div class="ds-type-row"><small>${label}<br>${cssValue(`--${key}-size`)} / ${cssValue(`--${key}-line`)} · ${font}<br><code>.${cls}</code></small>
     <span class="${cls}">Habit Points this week</span></div>`).join('') + `
    <div class="ds-type-row"><small>number large<br>82px · SF Pro · 590<br><code>.number-large</code></small><span class="number-large">00:00</span></div>
    <div class="ds-type-row"><small>number small<br>40px · SF Pro · 590<br><code>.number-small</code></small><span class="number-small">5.00</span></div>
    <div class="ds-type-row"><small>Habit Points numbers<br>32 / 48 · Futura · 500<br><code>.points-numbers</code></small><span class="points-numbers" style="flex-direction:row;gap:12px">1,000</span></div>`;

  /* ---- Spacing ------------------------------------------------------------ */
  document.getElementById('spacing-scale').innerHTML = [4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64].map((n) =>
    `<div class="ds-box"><i class="ds-space" style="width:var(--space-${n})"></i><code>${n}</code></div>`).join('');

  /* ---- Icons and illustrations ------------------------------------------ */
  // All 32 Figma icons, each at 24 and 16. Class = Figma name.
  const ICONS = ('add alert bell calendar cancel check chevronDown chevronLeft chevronRight chevronUp clock drag edit ' +
    'feet fire flag heartbeat hide home journal pause phone pin play profile pulse sort tag trash trophy visible watch').split(' ');
  document.getElementById('icon-list').innerHTML = ICONS.map((n) => `
    <div class="ds-asset">
      <span style="display:flex;gap:8px;align-items:center">
        <span class="icon icon-${n}" aria-hidden="true"></span><span class="icon icon-16 icon-${n}" aria-hidden="true"></span>
      </span>${n}</div>`).join('');

  const ILLS = 'boxing cycle football run swim tennis walk weights workout yoga'.split(' ');
  document.getElementById('ill-list').innerHTML = ILLS.map((n) =>
    `<div class="ds-asset"><span style="display:flex;gap:8px;align-items:center">
      <span class="illustration illustration-24 illustration-${n}" aria-hidden="true"></span>
      <span class="illustration illustration-${n}" aria-hidden="true"></span></span>${n}</div>`).join('');

  /* ---- Contrast ----------------------------------------------------------- */
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };

  // [foreground, background, where it's used]
  const PAIRS = [
    ['text-primary', 'surface-background', 'Body text, headings'],
    ['text-contrast', 'surface-background', 'Titles'],
    ['text-brand', 'surface-background', 'Links, brand text'],
    ['text-primary', 'surface-primary', 'Header title, nav labels, activityStats text'],
    ['text-contrast', 'surface-primary', 'Stat cards, activity row label and border'],
    ['text-brand', 'surface-primary', 'Day pill, active nav'],
    ['icon-contrast', 'surface-primary', 'Stat card icons'],
    ['icon-primary', 'surface-primary', 'activityStats icons and chevrons'],
    ['text-invert', 'components-button-brand', 'Primary button, label and icon'],
    ['text-invert', 'components-button-brand-pressed', 'Primary button, pressed'],
    ['text-brand', 'components-button-secondary', 'Secondary button and tag, label and border'],
    ['components-button-secondary-pressed-content', 'components-button-secondary-pressed', 'Secondary button, tag and activity row, pressed'],
    ['icon-invert', 'components-add-primary', 'add Primary, icon'],
    ['icon-primary', 'components-button-secondary', 'add Secondary, icon and border'],
    ['text-secondary', 'surface-contrast', 'Day pill, done'],
    ['icon-secondary', 'surface-contrast', 'Day pill tick'],
    ['components-slider-fill', 'surface-primary', 'Slider fill and knob on track (UI)'],
    ['components-slider-step', 'surface-primary', 'Slider step dots on track (UI)'],
    ['components-button-discard', 'surface-background', 'Discard button'],
    ['components-activity-list', 'surface-primary', 'Dropdown list chips'],
    ['components-placeholder', 'surface-background', 'Placeholder text (Journal box)'],
    ['components-input-border', 'surface-background', 'Text box border (UI)'],
    ['func-error-contrast', 'func-error-background', 'Error'],
    ['func-positive-contrast', 'func-positive-background', 'Positive'],
    ['func-signal-contrast', 'func-signal-background', 'Signal'],
    ['components-paused-header-text', 'func-signal-contrast', 'pausedHeader text'],
  ];
  const verdict = (r) => (r >= 4.5 ? '<span class="ds-pass">AA</span>'
    : r >= 3 ? '<span class="ds-pass">AA large / UI</span>' : '<span class="ds-fail">Fail</span>');
  const result = (fg, bg, theme) => {
    const f = hex(fg, theme), b = hex(bg, theme), r = ratio(f, b);
    return `<td><span class="ds-sample" style="color:${f};background:${b}">Aa</span> ${r.toFixed(2)}:1 ${verdict(r)}</td>`;
  };
  document.querySelector('#contrast-table tbody').innerHTML = PAIRS.map(([fg, bg, use]) =>
    `<tr><td>${figmaName(fg)}${use ? `<br><small>${use}</small>` : ''}</td><td>${figmaName(bg)}</td>
     ${result(fg, bg, 'light')}${result(fg, bg, 'dark')}</tr>`).join('');

  /* ---- Component examples ------------------------------------------------- */
  document.querySelectorAll('[data-ds-ring]').forEach((el) => {
    el.style.width = el.style.height = '96px';
    el.innerHTML = HH.ring({ size: 96, stroke: 8, progress: Number(el.dataset.dsRing) });
  });
  document.querySelectorAll('[data-ds-points]').forEach((el) => {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${el.dataset.dsPoints} of 1,000 Habit Points`);
    el.innerHTML = HH.pointsRing(Number(el.dataset.dsPoints), 1000);
  });
  document.querySelectorAll('[data-ds-daily]').forEach((el) => {
    el.innerHTML = HH.dailyRing(el.dataset.dsDaily);
  });

  document.querySelectorAll('[data-ds-week]').forEach((el) => {
    el.innerHTML = HH.weekDays([0, 2, 4]);
  });

  const METRICS = [['Steps', '10,000', 'feet'], ['Distance', '12.3km', 'pin'], ['Active Zone', '23mins', 'heartbeat'], ['Calories', '3123cal', 'fire']];
  document.querySelectorAll('[data-ds-metrics]').forEach((el) => {
    el.innerHTML = METRICS.map(([title, value, icon]) => `
      <li class="stat-card">
        <div class="stat-card__header"><p class="stat-card__title">${title}</p><span class="icon icon-drag" aria-hidden="true"></span></div>
        <div class="stat-card__body"><p class="stat-card__value">${value}</p>
          <div class="ring" style="width:68px;height:68px">${HH.dailyRing(icon)}</div></div>
      </li>`).join('');
  });

  /* ---- Modals: reopen buttons ------------------------------------------- */
  document.querySelectorAll('[data-modal]').forEach((layer) => {
    const modal = HH.modal(layer);
    document.querySelectorAll(`[data-ds-open-modal="${layer.dataset.modal}"]`)
      .forEach((btn) => btn.addEventListener('click', () => modal.open(btn)));
  });

  /* ---- Sync device sheet ------------------------------------------------ */
  document.querySelectorAll('[data-sync]').forEach((layer) => {
    const sync = HH.syncDevice(layer);
    layer.closest('.ds-specimen').querySelector('[data-ds-open-sync]')
      .addEventListener('click', (e) => sync.open(e.currentTarget));
  });

  /* ---- pausedHeader entrance: replay ------------------------------------ */
  document.querySelectorAll('[data-ds-replay-btn]').forEach((btn) => btn.addEventListener('click', () => {
    const h = btn.closest('.ds-specimen').querySelector('[data-ds-replay]');
    h.classList.remove('paused-header--enter');
    void h.offsetWidth; // restart the animation
    h.classList.add('paused-header--enter');
  }));

  /* ---- Confirmation: play and replay ------------------------------------ */
  document.querySelectorAll('[data-ds-confirmation]').forEach((el) => {
    const play = () => HH.confirmation(el, { doneDays: [0, 2, 4, 6], streakWeeks: 1 });
    play();
    el.closest('.ds-specimen').querySelector('[data-ds-confirmation-replay]').addEventListener('click', play);
  });

  /* ---- Single-section view: ?only=c-button -------------------------------
     Shows just one section (no header, nav or scrolling). Used for case study
     screenshots and for embedding one component elsewhere. */
  const only = new URLSearchParams(location.search).get('only');
  const target = only && document.getElementById(only);
  if (target) {
    const wrap = document.createElement('main');
    wrap.className = 'ds-only';
    wrap.appendChild(target);
    const defs = document.getElementById('hh-gradient')?.closest('svg'); // keep the ring gradients
    document.body.replaceChildren(...(defs ? [defs] : []), wrap);
    // Height for screenshot cropping, measured once animations have settled.
    setTimeout(() => { document.body.dataset.shotHeight = Math.ceil(wrap.getBoundingClientRect().height); }, 3500);
  }
})();
