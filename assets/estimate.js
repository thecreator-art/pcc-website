// The bundled rate and minimum come from the visible price list.
(() => {
  const area = document.querySelector('#clean-area');
  const range = document.querySelector('#clean-range');
  const note = document.querySelector('#clean-note');
  if (!area || !range || !note) return;
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });
  const {minCents, maxCents, minimum} = range.dataset;
  function update() {
    const feet = area.valueAsNumber;
    if (!area.validity.valid || !Number.isSafeInteger(feet) || feet < 1) {
      range.textContent = 'Enter a whole number';
      note.textContent = 'Use the square footage of the area to be cleaned.';
      return;
    }
    const cost = cents => Math.max(Number(minimum), Math.round(feet * cents / 100));
    const low = cost(minCents);
    const high = cost(maxCents);
    range.textContent = low === high ? usd.format(low) : usd.format(low) + ' to ' + usd.format(high);
    note.textContent = high === Number(minimum)
      ? 'The $450 package minimum applies at this size.'
      : 'For ' + feet.toLocaleString('en-US') + ' sq ft across all three visits. Rounded to the nearest dollar.';
  }
  area.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();
