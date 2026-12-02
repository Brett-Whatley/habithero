/* ==========================================================================
   Timer — a real stopwatch, plus simulated distance and pace.

   Time is worked out from the clock (Date.now), not by counting ticks, so it
   stays accurate even if the browser tab sleeps.
   ========================================================================== */

window.HH = window.HH || {};

HH.timer = (function () {
  // Simulated steady running speed: 10 km/h → 6'00" per km.
  const SIMULATED_KM_PER_HOUR = 10;

  // Prototype only: the clock runs at 4× real time so a short demo recording
  // still gives sensible numbers on log details (Brett, 2026-11-26: was 2×).
  // Distance follows the sped-up time, so pace still reads 6'00".
  // Set to 1 for real time.
  const SPEED = 4;

  let startedAt = null;   // when the current running stretch began
  let banked = 0;         // ms from earlier stretches (before pauses)
  let intervalId = null;
  let onTick = null;

  function elapsedMs() {
    return (banked + (startedAt ? Date.now() - startedAt : 0)) * SPEED;
  }

  function tick() {
    if (onTick) onTick(snapshot());
  }

  function snapshot() {
    const ms = elapsedMs();
    const km = (ms / 3600000) * SIMULATED_KM_PER_HOUR;
    return { ms, km, running: startedAt !== null };
  }

  return {
    start(tickHandler) {
      onTick = tickHandler || onTick;
      if (startedAt) return;
      startedAt = Date.now();
      intervalId = setInterval(tick, 250);
      tick();
    },

    pause() {
      if (!startedAt) return;
      banked += Date.now() - startedAt; // real ms; SPEED is applied in elapsedMs()
      startedAt = null;
      clearInterval(intervalId);
      tick();
    },

    reset() {
      clearInterval(intervalId);
      startedAt = null;
      banked = 0;
      onTick = null;
    },

    snapshot,

    // ---- Formatting ----
    /** 00:00, or 0:00:00 past an hour */
    formatTime(ms) {
      const total = Math.floor(ms / 1000);
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      const pad = (n) => String(n).padStart(2, '0');
      return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    },

    /** 0.00 */
    formatDistance(km) {
      return km.toFixed(2);
    },

    /** 06'00" per km — 00'00" until there's distance to measure */
    formatPace(ms, km) {
      if (km < 0.01) return `00'00"`;
      const secPerKm = Math.round(ms / 1000 / km);
      const m = Math.floor(secPerKm / 60);
      const s = secPerKm % 60;
      return `${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
    },
  };
})();
