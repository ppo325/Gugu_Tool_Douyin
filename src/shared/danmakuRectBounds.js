const minimumVisibleRatio = 0.1;

export function normalizeDanmakuRect(value = {}, stage = {}) {
  const stageWidth = dimension(stage.width, 1280);
  const stageHeight = dimension(stage.height, 720);
  const width = Math.max(160, integer(value.width, stageWidth));
  const height = Math.max(120, integer(value.height, stageHeight));
  const visibleWidth = Math.min(stageWidth, Math.max(1, Math.ceil(width * minimumVisibleRatio)));
  const visibleHeight = Math.min(stageHeight, Math.max(1, Math.ceil(height * minimumVisibleRatio)));

  return {
    x: clamp(integer(value.x, 0), visibleWidth - width, stageWidth - visibleWidth),
    y: clamp(integer(value.y, 0), visibleHeight - height, stageHeight - visibleHeight),
    width,
    height
  };
}

function dimension(value, fallback) {
  return Math.max(1, integer(value, fallback));
}

function integer(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number) : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
