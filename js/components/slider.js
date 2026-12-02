/* ==========================================================================
   slider — keeps the blue fill in step with the knob and tells screen
   readers the value in words.

   <input type="range" class="slider" min="0" max="2" step="1" value="1"
          aria-label="Effort" data-slider>
   Optional: data-labels="0%,50%,100%" (the spoken value for each step).
   ========================================================================== */

window.HH = window.HH || {};

HH.slider = function (input) {
  const labels = (input.dataset.labels || '0%,50%,100%').split(',');
  function update() {
    const min = Number(input.min || 0);
    const max = Number(input.max || 2);
    const v = Number(input.value);
    input.style.setProperty('--p', (v - min) / (max - min));
    input.setAttribute('aria-valuetext', labels[v - min] || String(v));
  }
  input.addEventListener('input', update);
  update();
  return { update };
};

document.querySelectorAll('[data-slider]').forEach((el) => HH.slider(el));
