const outlines = new Map();

// Circular offsets avoid native stroke miters and the corners/gaps of eight
// square shadows. Inner rings also fill outlines around thin font strokes.
export function roundedTextOutline(width, color = "#000000") {
  const radius = typeof width === "number" && Number.isFinite(width) ? Math.max(0, width) : 0;
  if (!radius) return "none";
  const key = `${radius}:${color}`;
  if (outlines.has(key)) return outlines.get(key);
  const shadows = [`0px 0px 0 ${color}`];
  const rings = Math.min(16, Math.ceil(radius / 1.5));
  for (let ring = 1; ring <= rings; ring++) {
    const distance = radius * ring / rings;
    // Bound paint work even when a legacy configuration contains a huge width.
    const count = Math.min(128, Math.max(12, Math.ceil(2 * Math.PI * distance)));
    for (let index = 0; index < count; index++) {
      const angle = 2 * Math.PI * index / count;
      const x = Number((Math.cos(angle) * distance).toFixed(3));
      const y = Number((Math.sin(angle) * distance).toFixed(3));
      shadows.push(`${x}px ${y}px 0 ${color}`);
    }
  }
  const result = shadows.join(", ");
  if (outlines.size >= 64) outlines.delete(outlines.keys().next().value);
  outlines.set(key, result);
  return result;
}
