export const ornamentOffsetLimit = 2000;

export function normalizeExclusiveRocket(value, defaults = { scale: 1, offsetX: 25, offsetY: 0 }) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const number = (key, fallback, min, max) => Number.isFinite(source[key])
    ? Math.min(max, Math.max(min, source[key])) : fallback;
  return {
    scale: number("scale", defaults.scale, .1, 5),
    offsetX: number("offsetX", defaults.offsetX, -ornamentOffsetLimit, ornamentOffsetLimit),
    offsetY: number("offsetY", defaults.offsetY, -ornamentOffsetLimit, ornamentOffsetLimit)
  };
}

export function exclusiveRocketStyle(value) {
  const { scale, offsetX, offsetY } = normalizeExclusiveRocket(value);
  return { scale: String(scale), right: (-46 - offsetX) + "px", top: (-72 + offsetY) + "px" };
}
