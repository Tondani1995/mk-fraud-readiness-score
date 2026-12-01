// Native range controls retain browser keyboard, focus and assistive technology behaviour.
export function rangePercent(value, min, max) {
  return max > min ? Math.max(0, Math.min(100, 100 * (value - min) / (max - min))) : 0;
}
export function syncRange(input) {
  if (!input) return;
  input.style.setProperty("--range-progress", rangePercent(input.valueAsNumber, Number(input.min || 0), Number(input.max || 100)) + "%");
}
