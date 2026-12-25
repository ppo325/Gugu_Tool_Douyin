export function createConfigSaveQueue({ write, delayMs = 120, setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
  if (typeof write !== "function") throw new TypeError("config save queue requires a write function");
  let pending;
  let timer;

  const flush = () => {
    if (timer !== undefined) {
      clearTimer(timer);
      timer = undefined;
    }
    if (pending === undefined) return undefined;
    const value = pending;
    pending = undefined;
    return write(value);
  };

  const enqueue = value => {
    pending = value;
    if (timer === undefined) {
      timer = setTimer(() => {
        timer = undefined;
        const next = pending;
        pending = undefined;
        if (next !== undefined) write(next);
      }, Math.max(0, Number(delayMs) || 0));
    }
    return value;
  };

  return { enqueue, flush, hasPending: () => pending !== undefined };
}
