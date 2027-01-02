/*
 * Browser throw timing and fall-off helpers adapted from
 * LuiScreaMed/karasubonk (MIT License).
 *
 * VTS connection and model actions are implemented by the main-process
 * KarasubonkImpact controller; these helpers only animate the browser item.
 */

export function impactDelayMs(flightDurationMs) {
  return Math.round(Math.max(0, Number(flightDurationMs) || 0) * .5);
}

export function signedThrowAngle(rawAngle, fromLeft) {
  return Number(rawAngle) * (fromLeft ? 1 : -1);
}
