export const achievementScaleRange = Object.freeze({min:0.4, max:3});


export function normalizeAchievementLayout(value) {
  const {min, max} = achievementScaleRange;
  const coord = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
  return {
    x: coord(value?.x, 1),
    y: coord(value?.y, 0),
    scale: Number.isFinite(value?.scale) ? Math.max(min, Math.min(max, value.scale)) : 1
  };
}

export function normalizeAchievementPresentation(value) {
  return {
    ...normalizeAchievementLayout(value),
    volume: Number.isFinite(value?.volume) ? Math.max(0, Math.min(100, Math.round(value.volume))) : 100
  };
}
