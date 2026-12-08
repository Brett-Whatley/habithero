/* ==========================================================================
   progressRing (Figma: progressRing / habitPoints, progressRing / dailyRings)

   HH.ring({ size, stroke, progress, core }) returns the ring's SVG.
   A track circle, a gradient arc whose length shows progress, and an
   optional core circle. Sizes are from Figma, snapped to the 4px grid.

   The shared SVG definitions (brand gradient, ring gradient, inner shadow)
   are added to the page once, so any page that loads this file can draw rings.
   ========================================================================== */

window.HH = window.HH || {};

(function () {
  const DEFS = `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
         width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
      <defs>
        <!-- Brand gradient, 135° (top-left → bottom-right); stops match --gradient -->
        <linearGradient id="hh-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%"   style="stop-color: var(--gradient-stop-start)" />
          <stop offset="50%"  style="stop-color: var(--gradient-stop-mid)" />
          <stop offset="100%" style="stop-color: var(--gradient-stop-end)" />
        </linearGradient>
        <!-- Same gradient for ring arcs. Rings are rotated -90° so they start at
             12 o'clock; this pre-rotates the gradient +90° so it still reads 135°. -->
        <linearGradient id="hh-ring-gradient" href="#hh-gradient" xlink:href="#hh-gradient"
                        gradientTransform="rotate(90 0.5 0.5)" />
        <!-- Figma inner shadow on rings: 0 4px 4px, 25% black -->
        <filter id="hh-inner-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feOffset dy="4" in="SourceAlpha" result="off" />
          <feGaussianBlur stdDeviation="2" in="off" result="blur" />
          <feComposite in="SourceAlpha" in2="blur" operator="out" result="inverse" />
          <feFlood flood-color="#000" flood-opacity="0.25" />
          <feComposite in2="inverse" operator="in" result="shadow" />
          <feComposite in="shadow" in2="SourceAlpha" operator="in" result="inner" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge>
        </filter>
      </defs>
    </svg>`;

  if (!document.getElementById('hh-gradient')) {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
  }

  HH.ring = function ({ size, stroke, progress, core = false }) {
    const r = (size - stroke) / 2;
    const c = size / 2;
    const length = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(1, progress));
    const coreCircle = core
      ? `<circle class="ring__core" cx="${c}" cy="${c}" r="${r - stroke / 2}" filter="url(#hh-inner-shadow)" />`
      : '';
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">
        ${coreCircle}
        <g filter="url(#hh-inner-shadow)">
          <circle class="ring__track" cx="${c}" cy="${c}" r="${r}" fill="none" stroke-width="${stroke}" />
          <circle class="ring__arc" cx="${c}" cy="${c}" r="${r}" fill="none" stroke-width="${stroke}"
                  style="--ring-length: ${length}"
                  stroke-dasharray="${length}" stroke-dashoffset="${length * (1 - clamped)}"
                  transform="rotate(-90 ${c} ${c})" />
        </g>
      </svg>`;
  };

  /** habitPoints ring: 184px, 18px stroke, "points / goal" in the middle */
  HH.pointsRing = function (points, goal) {
    const fmt = (n) => n.toLocaleString('en-GB');
    return HH.ring({ size: 184, stroke: 18, progress: points / goal }) + `
      <div class="ring__content" aria-hidden="true">
        <div class="points-numbers">
          <span>${fmt(points)}</span>
          <span class="points-numbers__divider"></span>
          <span>${fmt(goal)}</span>
        </div>
      </div>`;
  };

  /** sessions ring (homepage B): 184px, 18px stroke, "done / goal" in the middle */
  HH.sessionsRing = function (done, goal) {
    return HH.ring({ size: 184, stroke: 18, progress: done / goal }) + `
      <div class="ring__content" aria-hidden="true">
        <span class="sessions-numbers">${done} / ${goal}</span>
      </div>`;
  };

  /** dailyRings: 68px, 7px stroke, card-coloured core, 20px icon in the middle */
  HH.dailyRing = function (icon, progress = 1) {
    return HH.ring({ size: 68, stroke: 7, progress, core: true }) + `
      <div class="ring__content">
        <span class="icon icon-20 icon-${icon}" aria-hidden="true"></span>
      </div>`;
  };
})();
