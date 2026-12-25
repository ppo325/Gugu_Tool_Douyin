export function nextRetryDelay(attempt, baseMs = 1000, maxMs = 30000) {
  const safeAttempt = Math.max(0, Math.floor(Number(attempt) || 0));
  return Math.min(maxMs, baseMs * (2 ** safeAttempt));
}
