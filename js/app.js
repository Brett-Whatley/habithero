/* ==========================================================================
   App — screen navigation and wiring.

   Every screen is a <section class="screen" data-screen="name">.
   HH.goTo('name') shows that screen, hides the rest, re-renders it from
   state and moves keyboard/screen-reader focus to its heading.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const screens = document.querySelectorAll('.screen');
  const renderers = {}; // screen name → function that fills it from state

  /** Screens register how to draw themselves: HH.onRender('home', fn) */
  HH.onRender = function (name, fn) {
    renderers[name] = fn;
  };

  HH.goTo = function (name, { focus = true } = {}) {
    const screen = document.querySelector(`[data-screen="${name}"]`);
    if (!screen) {
      console.info(`[HabitHero] "${name}" screen isn't built yet.`);
      return false;
    }

    screens.forEach((s) => {
      s.hidden = s.dataset.screen !== name;
    });

    if (renderers[name]) renderers[name](HH.state.get(), HH.state.getDraft());
    screen.scrollTop = 0;

    // Move focus to the new screen's heading so keyboard and screen-reader
    // users land at the top of what just appeared.
    const heading = screen.querySelector('h1');
    if (focus && heading) heading.focus({ preventScroll: true });

    HH.current = name;
    return true;
  };

  // ---- Reset demo -------------------------------------------------------
  document.querySelector('[data-action="reset-demo"]')
    .addEventListener('click', () => {
      HH.timer.reset();
      HH.state.reset();
      if (HH.overlay) HH.overlay.close({ restoreFocus: false });
      HH.goTo('home');
    });

  // ---- Light / dark switch (above the phone, like the design system's) ----
  // Switches the whole page, like the design system site (Brett, 2026-12-02;
  // until then only the app switched and the page stayed white). A toggle button:
  // aria-pressed says whether dark mode is on (css/theme-switch.css).
  // Reset demo leaves it alone: it's a viewing choice, not demo data.
  const root = document.documentElement;
  const themeButton = document.querySelector('[data-action="toggle-theme"]');
  const showThemeLabel = () => {
    themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  };
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hh-prototype-theme', root.dataset.theme); } catch (e) { /* not saved */ }
    showThemeLabel();
  });
  showThemeLabel();

  // ---- Desktop frame scaling ---------------------------------------------
  // Fit the 393×852 frame (plus page padding and the Reset link) into the
  // window without distorting it, with the site switch above it. Mobile (under 480px wide) is full-screen.
  const FRAME = { w: 393 + 30, h: 852 + 30 }; // screen + the drawn iPhone edge (shell.css)
  const ROOM = { x: 48, y: 48 + 44 + 16 + 16 + 44 }; // page padding, site switch, gaps, Reset link
  function fitFrame() {
    const scale = innerWidth < 480 ? 1 : Math.min(
      1,
      (innerWidth - ROOM.x) / FRAME.w,
      (innerHeight - ROOM.y) / FRAME.h,
    );
    document.documentElement.style.setProperty('--frame-scale', scale.toFixed(3));
  }
  fitFrame();
  addEventListener('resize', fitFrame);

  // ---- Start -------------------------------------------------------------
  // Runs after every screen script has registered its renderer.
  document.addEventListener('DOMContentLoaded', () => HH.goTo('home', { focus: false }));
})();
