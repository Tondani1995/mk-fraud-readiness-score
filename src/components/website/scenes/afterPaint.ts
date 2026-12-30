/**
 * Work that can wait until the reader has the page: building the model renderer and lighting each model. It starts
 * after the first paint, one piece at a time in the browser's idle moments, so the words never wait for a drawing and a
 * tap is never held up behind several models at once. The line drawing is on the page throughout.
 */
const waiting: (() => void)[] = [];
let running = false;

const idle = (run: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 400 });
  else window.setTimeout(run, 32);
};

const next = () => {
  const task = waiting.shift();
  if (!task) {
    running = false;
    return;
  }
  task();
  idle(next);
};

/** Queues one piece of work and returns a way to withdraw it. */
export function afterPaint(task: () => void): () => void {
  waiting.push(task);
  if (!running) {
    running = true;
    // The second frame only comes once the first has been drawn.
    requestAnimationFrame(() => requestAnimationFrame(() => idle(next)));
  }
  return () => {
    const at = waiting.indexOf(task);
    if (at >= 0) waiting.splice(at, 1);
  };
}
