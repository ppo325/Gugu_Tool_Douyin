export function roomLikeAdvance({previousTotal, total} = {}) {
  if (!Number.isSafeInteger(previousTotal) || previousTotal < 0 || !Number.isSafeInteger(total)) return 0;
  return Math.max(0, total - previousTotal);
}
