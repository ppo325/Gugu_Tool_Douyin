const record = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? value : {};
const number = (v, d, min, max) =>
  Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : d;
export const MAX_ORBIT_GIFTS = 20;

export const DEFAULT_CALIBRATION = {
  headX: 0,
  headY: 0.5,
  headWidth: 0.3,
  headHeight: 0.25,
  orbitHitOffsetX: 0,
  orbitHitOffsetY: 0,
  centerX: 0,
  centerY: 0,
  width: 0.7,
  height: 0.3,
  reference: { positionX: 0, positionY: 0, rotation: 0, size: 0, aspect:1 },
};
export function normalizeCalibration(v = {}) {
  v = record(v);
  return {
    headX: number(v.headX, 0, -3, 3),
    headY: number(v.headY, 0.5, -3, 3),
    headWidth: number(v.headWidth, 0.3, 0.02, 4),
    headHeight: number(v.headHeight, 0.25, 0.02, 4),
    orbitHitOffsetX: number(v.orbitHitOffsetX, 0, -3, 3),
    orbitHitOffsetY: number(v.orbitHitOffsetY, 0, -3, 3),
    centerX: number(v.centerX, 0, -3, 3),
    centerY: number(v.centerY, 0, -3, 3),
    width: number(v.width, 0.7, 0.05, 4),
    height: number(v.height, 0.3, 0.02, 4),
    reference: {
      positionX: number(v.reference?.positionX, 0, -1000, 1000),
      positionY: number(v.reference?.positionY, 0, -1000, 1000),
      rotation: number(v.reference?.rotation, 0, -360, 360),
      size: number(v.reference?.size, 0, -100, 100),
      aspect: number(v.reference?.aspect, 1, 0.1, 10),
    },
  };
}
export function normalizeOrbitConfig(v = {}) {
  v = record(v);
  const sound = (s = {}) => ({
    enabled: record(s).enabled !== false,
    path: String(record(s).path ?? ""),
    volume: number(record(s).volume, 0.7, 0, 1),
  });
  return {
    enabled: v.enabled === true,
    triggerMode: v.triggerMode === "specified" ? "specified" : "all",
    minimumValue: number(v.minimumValue, 1, 0, 1e9),
    rules: (Array.isArray(v.rules) ? v.rules : [])
      .filter((r) => r && typeof r === "object")
      .slice(0, 500)
      .map((r) => ({
        giftId: String(r.giftId ?? ""),
        giftName: String(r.giftName ?? ""),
        enabled: r.enabled !== false,
      })),
    animationMode: v.animationMode === "persistent" ? "persistent" : "impact",
    maxConcurrent: Math.floor(number(v.maxConcurrent, 3, 1, MAX_ORBIT_GIFTS)),
    orbitDurationMs: number(v.orbitDurationMs, 4000, 2000, 30000),
    itemSize: number(v.itemSize, 0.18, 0.03, 0.6),
    impactStrength: number(v.impactStrength, 1, 0.1, 5),
    impactMaxStrength: number(v.impactMaxStrength, 3, 0.1, 10),
    clearHotkey: String(v.clearHotkey ?? ""),
    sounds: {
      flight: sound(v.sounds?.flight),
      impact: sound(v.sounds?.impact),
    },
    calibrations: Object.fromEntries(
      Object.entries(record(v.calibrations))
        .slice(0, 200)
        .map(([id, c]) => [id, normalizeCalibration(c)]),
    ),
    ui: { ...(v.ui ?? {}) },
  };
}
export function mergeOrbitConfig(current = {}, patch = {}) {
  current = record(current);
  patch = record(patch);
  return normalizeOrbitConfig({
    ...current,
    ...patch,
    sounds: {
      flight: { ...current.sounds?.flight, ...patch.sounds?.flight },
      impact: { ...current.sounds?.impact, ...patch.sounds?.impact },
    },
    calibrations: { ...current.calibrations, ...patch.calibrations },
    ui: { ...current.ui, ...patch.ui },
  });
}
