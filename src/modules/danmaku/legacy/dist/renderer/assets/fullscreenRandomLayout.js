// Keep the random point whenever possible. Rectangle edges cover narrow free
// slots that repeated random sampling can miss. The visible queue is capped at 80.
export function placeRandomCard(preferred, size, bounds, occupied, gap = 8, edge = {}) {
  const maxX = Math.max(0, bounds.width - size.width);
  const maxY = Math.max(0, bounds.height - size.height);
  // If the decorated card is larger than the surface, use the available
  // padding on both sides instead of pinning the whole effect to one edge.
  const axis = (space, start = 0, end = 0) => {
    const ratio = start + end > space ? space / (start + end) : 1;
    return [Math.floor(start * ratio), space - Math.floor(end * ratio)];
  };
  const [minX, safeMaxX] = axis(maxX, edge.left, edge.right);
  const [minY, safeMaxY] = axis(maxY, edge.top, edge.bottom);
  const clampX = value => Math.max(minX, Math.min(safeMaxX, Math.round(value)));
  const clampY = value => Math.max(minY, Math.min(safeMaxY, Math.round(value)));
  const left = clampX(preferred.left), top = clampY(preferred.top);
  const xs = new Set([left, minX, safeMaxX]), ys = new Set([top, minY, safeMaxY]);
  for (const other of occupied) {
    xs.add(clampX(other.right + gap)); xs.add(clampX(other.left - size.width - gap));
    ys.add(clampY(other.bottom + gap)); ys.add(clampY(other.top - size.height - gap));
    // Near-full outputs may fit the card only without the preferred spacing.
    xs.add(clampX(other.right)); xs.add(clampX(other.left - size.width));
    ys.add(clampY(other.bottom)); ys.add(clampY(other.top - size.height));
  }
  let best, leastOverlap = Infinity, nearest = Infinity;
  for (const x of xs) for (const y of ys) {
    const candidate = { left: x, top: y, right: x + size.width, bottom: y + size.height };
    let free = true, overlap = 0;
    for (const other of occupied) {
      if (candidate.left < other.right + gap && candidate.right + gap > other.left &&
          candidate.top < other.bottom + gap && candidate.bottom + gap > other.top) free = false;
      overlap += Math.max(0, Math.min(candidate.right, other.right) - Math.max(x, other.left)) *
        Math.max(0, Math.min(candidate.bottom, other.bottom) - Math.max(y, other.top));
    }
    if (free) return candidate;
    const distance = (x - left) ** 2 + (y - top) ** 2;
    if (overlap < leastOverlap || (overlap === leastOverlap && distance < nearest)) {
      best = candidate; leastOverlap = overlap; nearest = distance;
    }
  }
  return best;
}
