const minimumWidth = 320;
const minimumHeight = 180;

export function resolveWindowBounds(savedBounds, fallbackBounds, displays = []) {
  const isValid = ["width", "height"].every(key => Number.isFinite(savedBounds?.[key]))
    && savedBounds.width >= minimumWidth
    && savedBounds.height >= minimumHeight;
  if (!isValid) return { ...fallbackBounds };
  const { width, height } = savedBounds;
  const hasPosition = ["x", "y"].every(key => Number.isFinite(savedBounds[key]));
  if (hasPosition && (displays.length === 0 || displays.some(display => intersects(savedBounds, display.workArea ?? display.bounds)))) {
    return { x: savedBounds.x, y: savedBounds.y, width, height };
  }
  // A missing monitor invalidates the desktop position, not the saved output resolution.
  const area = displays[0]?.workArea ?? displays[0]?.bounds;
  return area
    ? { x: area.x + Math.max(0, Math.floor((area.width - width) / 2)), y: area.y + Math.max(0, Math.floor((area.height - height) / 2)), width, height }
    : { ...fallbackBounds, width, height };
}

function intersects(bounds, display) {
  return bounds.x < display.x + display.width
    && bounds.x + bounds.width > display.x
    && bounds.y < display.y + display.height
    && bounds.y + bounds.height > display.y;
}
